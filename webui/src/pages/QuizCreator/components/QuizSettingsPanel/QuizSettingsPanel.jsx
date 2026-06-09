import "./styles.sass";
import SelectBox from "@/common/components/SelectBox";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {
    faClock,
    faShuffle,
    faCoins,
    faAlignLeft,
    faSignal,
} from "@fortawesome/free-solid-svg-icons";
import {motion} from "framer-motion";
import {DEFAULT_QUIZ_SETTINGS} from "@/common/constants/QuizSettings.js";

export const QuizSettingsPanel = ({settings, onChange}) => {
    const s = {...DEFAULT_QUIZ_SETTINGS, ...settings};

    const update = (key, value) => {
        onChange({...s, [key]: value});
    };

    const difficultyOptions = [
        {value: "none", label: "Ikke angitt", description: "Ingen vanskelighetsgrad angitt", icon: faSignal},
        {value: "easy", label: "Enkelt", description: "For nybegynnere", icon: faSignal},
        {value: "medium", label: "Middels", description: "Avanserte spørsmål", icon: faSignal},
        {value: "hard", label: "Vanskelig", description: "Krevende spørsmål", icon: faSignal},
    ];

    const timerOptions = [
        {value: "15", label: "15 sekunder", description: "Veldig raske spørsmål", icon: faClock},
        {value: "30", label: "30 sekunder", description: "Raske spørsmål", icon: faClock},
        {value: "60", label: "60 sekunder", description: "Ett minutt per spørsmål", icon: faClock},
        {value: "120", label: "2 minutter", description: "Mer tid til å tenke", icon: faClock},
        {value: "-1", label: "Ubegrenset", description: "Ingen tidsbegrensning", icon: faClock},
    ];

    const scoringOptions = [
        {value: "time-based", label: "Tidsbasert", description: "Raskere svar = flere poeng", icon: faCoins},
        {value: "flat", label: "Lik fordeling", description: "Faste poeng per riktig svar", icon: faCoins},
    ];

    return (
        <motion.div
            className="quiz-settings-panel"
            initial={{opacity: 0, x: -20}}
            animate={{opacity: 1, x: 0}}
            transition={{duration: 0.25, delay: 0.1, ease: "easeOut"}}
        >
            <div className="settings-header">
                <h3>Quiz-innstillinger</h3>
            </div>

            <div className="settings-section">
                <div className="section-title">Om quizen</div>

                <div className="setting-group">
                    <div className="setting-label">
                        <FontAwesomeIcon icon={faAlignLeft}/>
                        <span>Beskrivelse</span>
                    </div>
                    <textarea
                        className="settings-textarea"
                        placeholder="Hva handler denne quizen om?"
                        value={s.description}
                        onChange={(e) => update("description", e.target.value)}
                        maxLength={300}
                        rows={3}
                    />
                    <div className="char-count">{s.description.length}/300</div>
                </div>

                <div className="setting-group">
                    <div className="setting-label">
                        <FontAwesomeIcon icon={faSignal}/>
                        <span>Vanskelighetsgrad</span>
                    </div>
                    <SelectBox
                        value={s.difficulty || "none"}
                        onChange={(v) => update("difficulty", v === "none" ? null : v)}
                        options={difficultyOptions}
                        placeholder="Velg vanskelighetsgrad..."
                    />
                </div>
            </div>

            <div className="settings-section">
                <div className="section-title">Spillflyt</div>

                <div className="setting-group">
                    <div className="setting-label">
                        <FontAwesomeIcon icon={faShuffle}/>
                        <span>Bland spørsmål</span>
                    </div>
                    <div className="toggle-row" onClick={() => update("shuffleQuestions", !s.shuffleQuestions)}>
                        <div className={`toggle ${s.shuffleQuestions ? "active" : ""}`}>
                            <div className="toggle-knob"/>
                        </div>
                        <span className="toggle-text">{s.shuffleQuestions ? "På" : "Av"}</span>
                    </div>
                </div>

                <div className="setting-group">
                    <div className="setting-label">
                        <FontAwesomeIcon icon={faShuffle}/>
                        <span>Bland svar</span>
                    </div>
                    <div className="toggle-row" onClick={() => update("shuffleAnswers", !s.shuffleAnswers)}>
                        <div className={`toggle ${s.shuffleAnswers ? "active" : ""}`}>
                            <div className="toggle-knob"/>
                        </div>
                        <span className="toggle-text">{s.shuffleAnswers ? "På" : "Av"}</span>
                    </div>
                </div>

                <div className="setting-group">
                    <div className="setting-label">
                        <FontAwesomeIcon icon={faClock}/>
                        <span>Standard tidsbegrensning</span>
                    </div>
                    <SelectBox
                        value={String(s.defaultTimer)}
                        onChange={(v) => update("defaultTimer", parseInt(v))}
                        options={timerOptions}
                        placeholder="Velg tidsbegrensning..."
                    />
                </div>

                <div className="setting-group">
                    <div className="setting-label">
                        <FontAwesomeIcon icon={faCoins}/>
                        <span>Poengtildeling</span>
                    </div>
                    <SelectBox
                        value={s.scoringMode}
                        onChange={(v) => update("scoringMode", v)}
                        options={scoringOptions}
                        placeholder="Velg poengtildeling..."
                    />
                </div>
            </div>
        </motion.div>
    );
};
