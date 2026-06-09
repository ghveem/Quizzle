import {useState, useRef, useCallback, useEffect} from "react";
import {motion, AnimatePresence} from "framer-motion";
import {createPortal} from "react-dom";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {
    faWandMagicSparkles,
    faFilePdf,
    faLink,
    faBookOpen,
    faPenToSquare,
    faUpload,
    faTimes,
    faSignal,
    faHashtag
} from "@fortawesome/free-solid-svg-icons";
import Button from "@/common/components/Button";
import SelectBox from "@/common/components/SelectBox";
import {postRequest} from "@/common/utils/RequestUtil.js";
import toast from "react-hot-toast";
import "./styles.sass";

const TABS = [
    {id: "topic", label: "Emne", icon: faPenToSquare, description: "Generer spørsmål fra et emne"},
    {id: "pdf", label: "PDF", icon: faFilePdf, description: "Spørsmål fra et PDF-dokument"},
    {id: "url", label: "URL", icon: faLink, description: "Spørsmål fra en nettside"},
    {id: "wikipedia", label: "Wikipedia", icon: faBookOpen, description: "Spørsmål fra en Wikipedia-artikkel"}
];

const DIFFICULTIES = [
    {value: "none", label: "Automatisk"},
    {value: "easy", label: "Enkelt"},
    {value: "medium", label: "Middels"},
    {value: "hard", label: "Vanskelig"}
];

const WIKI_LANGUAGES = [
    {value: "no", label: "Norsk"},
    {value: "en", label: "English"},
    {value: "de", label: "Tysk"},
    {value: "fr", label: "Français"},
    {value: "es", label: "Español"},
    {value: "it", label: "Italiano"}
];

const MAX_PDF_SIZE = 25 * 1024 * 1024;

const fileToBase64 = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
});

export const AIAdvancedDialog = ({isOpen, onClose, onGenerate, hasExistingMetadata}) => {
    const [activeTab, setActiveTab] = useState("topic");
    const [topic, setTopic] = useState("");
    const [url, setUrl] = useState("");
    const [wikiQuery, setWikiQuery] = useState("");
    const [wikiLang, setWikiLang] = useState("no");
    const [pdfFile, setPdfFile] = useState(null);
    const [extracting, setExtracting] = useState(false);
    const [questionCount, setQuestionCount] = useState("");
    const [difficulty, setDifficulty] = useState("none");
    const [autoMetadata, setAutoMetadata] = useState(true);
    const [dragActive, setDragActive] = useState(false);
    const fileInputRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return;
        setPdfFile(null);
        setUrl("");
        setWikiQuery("");
        setTopic("");
        setQuestionCount("");
        setDifficulty("none");
        setAutoMetadata(true);
        setActiveTab("topic");
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;
        const handleKey = (e) => {
            if (e.key === 'Escape') onClose?.();
        };
        document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);
    }, [isOpen, onClose]);

    const handlePdfSelect = (file) => {
        if (!file) return;
        if (file.type && file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
            toast.error("Velg en PDF-fil.");
            return;
        }
        if (file.size > MAX_PDF_SIZE) {
            toast.error("PDF er for stor (maks 25 MB).");
            return;
        }
        setPdfFile(file);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setDragActive(true);
    };
    const handleDragLeave = (e) => {
        e.preventDefault();
        setDragActive(false);
    };
    const handleDrop = (e) => {
        e.preventDefault();
        setDragActive(false);
        const file = e.dataTransfer.files?.[0];
        if (file) handlePdfSelect(file);
    };

    const extractSource = useCallback(async () => {
        setExtracting(true);
        try {
            let body;
            if (activeTab === "url") {
                if (!url.trim()) throw new Error("Skriv inn en URL.");
                body = {type: "url", url: url.trim()};
            } else if (activeTab === "wikipedia") {
                if (!wikiQuery.trim()) throw new Error("Skriv inn et søkeord.");
                body = {type: "wikipedia", query: wikiQuery.trim(), lang: wikiLang};
            } else if (activeTab === "pdf") {
                if (!pdfFile) throw new Error("Velg en PDF-fil.");
                const base64 = await fileToBase64(pdfFile);
                body = {type: "pdf", pdfBase64: base64};
            } else {
                return null;
            }
            const result = await postRequest("/ai/extract", body);
            if (!result?.text) throw new Error("Ingen tekstdata mottatt.");
            return result;
        } catch (e) {
            toast.error(e.message || "Kunne ikke laste kilden.");
            return null;
        } finally {
            setExtracting(false);
        }
    }, [activeTab, url, wikiQuery, wikiLang, pdfFile]);

    const canSubmit = () => {
        if (extracting) return false;
        if (activeTab === "topic") return topic.trim().length >= 2;
        if (activeTab === "url") return url.trim().length > 0;
        if (activeTab === "wikipedia") return wikiQuery.trim().length > 0;
        if (activeTab === "pdf") return !!pdfFile;
        return false;
    };

    const handleSubmit = async () => {
        if (!canSubmit()) return;

        let context, derivedTopic, sourceLabel;
        if (activeTab === "topic") {
            derivedTopic = topic.trim();
        } else {
            const source = await extractSource();
            if (!source) return;
            context = source.text;
            derivedTopic = source.title || (activeTab === "wikipedia" ? wikiQuery.trim() : (activeTab === "url" ? url.trim() : "PDF-Dokument"));
            sourceLabel = source.source;
        }

        const parsedCount = questionCount ? parseInt(questionCount, 10) : undefined;
        const payload = {
            topic: derivedTopic,
            context,
            questionCount: parsedCount && parsedCount >= 1 && parsedCount <= 50 ? parsedCount : undefined,
            difficulty: difficulty !== "none" ? difficulty : undefined,
            generateMetadata: autoMetadata && !hasExistingMetadata,
            sourceLabel
        };
        onClose?.();
        onGenerate(payload);
    };

    if (!isOpen) return null;

    const dialogContent = (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    className="ai-advanced-overlay"
                    onClick={(e) => e.target === e.currentTarget && onClose?.()}
                    initial={{opacity: 0}}
                    animate={{opacity: 1}}
                    exit={{opacity: 0}}
                    transition={{duration: 0.2}}
                >
                    <motion.div
                        className="ai-advanced-dialog"
                        role="dialog"
                        aria-modal="true"
                        initial={{opacity: 0, scale: 0.95, y: -20}}
                        animate={{opacity: 1, scale: 1, y: 0}}
                        exit={{opacity: 0, scale: 0.95, y: -20}}
                        transition={{duration: 0.2, ease: "easeOut"}}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="ai-ad-header">
                            <div className="ai-ad-icon">
                                <FontAwesomeIcon icon={faWandMagicSparkles}/>
                            </div>
                            <div className="ai-ad-title">
                                <h2>Generer KI-quiz</h2>
                                <p>Velg en kilde og la KI lage en quiz</p>
                            </div>
                            <button className="ai-ad-close" onClick={onClose} aria-label="Lukk">
                                <FontAwesomeIcon icon={faTimes}/>
                            </button>
                        </div>

                        <div className="ai-ad-tabs">
                            {TABS.map(tab => (
                                <button
                                    key={tab.id}
                                    className={`ai-ad-tab ${activeTab === tab.id ? 'active' : ''}`}
                                    onClick={() => setActiveTab(tab.id)}
                                    type="button"
                                >
                                    <FontAwesomeIcon icon={tab.icon}/>
                                    <span>{tab.label}</span>
                                </button>
                            ))}
                        </div>

                        <div className="ai-ad-body">
                            {activeTab === "topic" && (
                                <div className="ai-ad-section">
                                    <label className="ai-ad-label">Emne</label>
                                    <textarea
                                        className="ai-ad-textarea"
                                        placeholder="f.eks. Den franske revolusjon, fotosyntese, romerriket..."
                                        value={topic}
                                        onChange={(e) => setTopic(e.target.value)}
                                        maxLength={400}
                                        rows={3}
                                        autoFocus
                                    />
                                    <div className="ai-ad-hint">Beskriv emnet – jo mer presist, jo bedre quiz. ({topic.length}/400)</div>
                                </div>
                            )}

                            {activeTab === "pdf" && (
                                <div className="ai-ad-section">
                                    <label className="ai-ad-label">PDF-dokument</label>
                                    <div
                                        className={`ai-ad-dropzone ${dragActive ? 'active' : ''} ${pdfFile ? 'has-file' : ''}`}
                                        onDragOver={handleDragOver}
                                        onDragLeave={handleDragLeave}
                                        onDrop={handleDrop}
                                        onClick={() => fileInputRef.current?.click()}
                                    >
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept="application/pdf,.pdf"
                                            style={{display: 'none'}}
                                            onChange={(e) => handlePdfSelect(e.target.files?.[0])}
                                        />
                                        {pdfFile ? (
                                            <div className="ai-ad-file">
                                                <FontAwesomeIcon icon={faFilePdf} className="ai-ad-file-icon"/>
                                                <div className="ai-ad-file-info">
                                                    <div className="ai-ad-file-name">{pdfFile.name}</div>
                                                    <div className="ai-ad-file-size">{(pdfFile.size / 1024 / 1024).toFixed(2)} MB</div>
                                                </div>
                                                <button
                                                    type="button"
                                                    className="ai-ad-file-remove"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setPdfFile(null);
                                                    }}
                                                    aria-label="Fjern"
                                                >
                                                    <FontAwesomeIcon icon={faTimes}/>
                                                </button>
                                            </div>
                                        ) : (
                                            <>
                                                <FontAwesomeIcon icon={faUpload} className="ai-ad-dropzone-icon"/>
                                                <div className="ai-ad-dropzone-text">
                                                    <strong>Slipp PDF her</strong>
                                                    <span>eller klikk for å velge (maks 25 MB)</span>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            )}

                            {activeTab === "url" && (
                                <div className="ai-ad-section">
                                    <label className="ai-ad-label">Nettside-URL</label>
                                    <input
                                        className="ai-ad-input"
                                        type="url"
                                        placeholder="https://example.com/artikel"
                                        value={url}
                                        onChange={(e) => setUrl(e.target.value)}
                                        autoFocus
                                    />
                                    <div className="ai-ad-hint">Nettsiden leses og brukes som kilde.</div>
                                </div>
                            )}

                            {activeTab === "wikipedia" && (
                                <div className="ai-ad-section">
                                    <label className="ai-ad-label">Wikipedia-artikkel</label>
                                    <div className="ai-ad-row">
                                        <input
                                            className="ai-ad-input ai-ad-input-grow"
                                            type="text"
                                            placeholder="f.eks. Albert Einstein"
                                            value={wikiQuery}
                                            onChange={(e) => setWikiQuery(e.target.value)}
                                            autoFocus
                                        />
                                        <div className="ai-ad-lang">
                                            <SelectBox
                                                value={wikiLang}
                                                onChange={setWikiLang}
                                                options={WIKI_LANGUAGES}
                                                ariaLabel="Språk"
                                            />
                                        </div>
                                    </div>
                                    <div className="ai-ad-hint">Artikkelteksten brukes som faktagrunnlag.</div>
                                </div>
                            )}

                            <div className="ai-ad-options">
                                <div className="ai-ad-option">
                                    <label className="ai-ad-label-sm">
                                        <FontAwesomeIcon icon={faHashtag}/> Antall spørsmål
                                    </label>
                                    <input
                                        className="ai-ad-input ai-ad-input-sm"
                                        type="number"
                                        placeholder="Auto"
                                        min={1}
                                        max={50}
                                        value={questionCount}
                                        onChange={(e) => setQuestionCount(e.target.value)}
                                    />
                                </div>
                                <div className="ai-ad-option">
                                    <label className="ai-ad-label-sm">
                                        <FontAwesomeIcon icon={faSignal}/> Vanskelighetsgrad
                                    </label>
                                    <SelectBox
                                        value={difficulty}
                                        onChange={setDifficulty}
                                        options={DIFFICULTIES}
                                        ariaLabel="Vanskelighetsgrad"
                                    />
                                </div>
                            </div>

                            <label className={`ai-ad-toggle ${hasExistingMetadata ? 'disabled' : ''}`}>
                                <input
                                    type="checkbox"
                                    checked={autoMetadata && !hasExistingMetadata}
                                    disabled={hasExistingMetadata}
                                    onChange={(e) => setAutoMetadata(e.target.checked)}
                                />
                                <span className="ai-ad-toggle-slider"/>
                                <div className="ai-ad-toggle-label">
                                    <strong>Lag tittel og beskrivelse automatisk</strong>
                                    <span>
                                        {hasExistingMetadata
                                            ? "Tittel eller beskrivelse er allerede satt"
                                            : "KI fyller ut quiz-tittel og beskrivelse før spørsmålene lages"}
                                    </span>
                                </div>
                            </label>
                        </div>

                        <div className="ai-ad-footer">
                            <Button onClick={onClose} type="secondary compact" text="Avbryt"/>
                            <Button
                                onClick={handleSubmit}
                                type="primary compact"
                                icon={faWandMagicSparkles}
                                text={extracting ? "Vennligst vent..." : "Generer quiz"}
                                disabled={!canSubmit()}
                            />
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );

    return createPortal(dialogContent, document.body);
};
