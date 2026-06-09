import {faListUl, faToggleOn, faKeyboard, faSort, faSliders} from "@fortawesome/free-solid-svg-icons";

export const QUESTION_TYPES = {
    MULTIPLE_CHOICE: 'multiple-choice',
    TRUE_FALSE: 'true-false',
    TEXT: 'text',
    SEQUENCE: 'sequence',
    SLIDER: 'slider'
};

export const DEFAULT_QUESTION_TYPE = QUESTION_TYPES.MULTIPLE_CHOICE;

export const QUESTION_TYPE_CONFIG = [
    {type: QUESTION_TYPES.MULTIPLE_CHOICE, icon: faListUl, name: 'Flervalgsspørsmål', description: 'Spillere velger blant forhåndsbestemte svaralternativer'},
    {type: QUESTION_TYPES.TRUE_FALSE, icon: faToggleOn, name: 'Sant/Usant', description: 'Spillere velger mellom sant og usant'},
    {type: QUESTION_TYPES.TEXT, icon: faKeyboard, name: 'Tekstinndata', description: 'Spillere skriver inn svaret sitt som tekst'},
    {type: QUESTION_TYPES.SEQUENCE, icon: faSort, name: 'Rekkefølge', description: 'Spillere sorterer svar i riktig rekkefølge'},
    {type: QUESTION_TYPES.SLIDER, icon: faSliders, name: 'Glidebryter', description: 'Spillere anslår en verdi på en glidebryter'}
];

const getQuestionTypeConfig = (type) => QUESTION_TYPE_CONFIG.find(config => config.type === type) || QUESTION_TYPE_CONFIG[0];
export const getQuestionTypeIcon = (type) => getQuestionTypeConfig(type).icon;
export const getQuestionTypeName = (type) => getQuestionTypeConfig(type).name;

export const getDefaultAnswersForType = (type) => {
    switch (type) {
        case QUESTION_TYPES.TRUE_FALSE: return [{type: QUESTION_TYPES.TEXT, content: 'Sant', is_correct: false}, {type: QUESTION_TYPES.TEXT, content: 'Usant', is_correct: false}];
        case QUESTION_TYPES.TEXT: return [{content: ''}];
        case QUESTION_TYPES.SEQUENCE: return [];
        case QUESTION_TYPES.SLIDER: return [{correctValue: 50, min: 0, max: 100, step: 1, answerMargin: 'medium'}];
        case QUESTION_TYPES.MULTIPLE_CHOICE:
        default: return [];
    }
};

export const ANSWER_LIMITS = {
    [QUESTION_TYPES.MULTIPLE_CHOICE]: 6,
    [QUESTION_TYPES.TRUE_FALSE]: 2,
    [QUESTION_TYPES.TEXT]: 10,
    [QUESTION_TYPES.SEQUENCE]: 8,
    [QUESTION_TYPES.SLIDER]: 1
};

export const MINIMUM_ANSWERS = {
    [QUESTION_TYPES.MULTIPLE_CHOICE]: 2,
    [QUESTION_TYPES.TRUE_FALSE]: 2,
    [QUESTION_TYPES.TEXT]: 1,
    [QUESTION_TYPES.SEQUENCE]: 2,
    [QUESTION_TYPES.SLIDER]: 1
};

export const SLIDER_MARGIN_CONFIG = {
    none: { label: 'Ingen', description: 'Kun det eksakte svaret aksepteres', factor: 0 },
    low: { label: 'Lav', description: 'Lav feiltoleranse', factor: 0.05 },
    medium: { label: 'Middels', description: 'Middels feiltoleranse', factor: 0.1 },
    high: { label: 'Høy', description: 'Høy feiltoleranse', factor: 0.2 },
    maximum: { label: 'Maksimum', description: 'Nærmeste svar gir flere poeng', factor: 0.4 }
};