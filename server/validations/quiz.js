const Joi = require('joi');

module.exports.questionValidation = Joi.object({
    title: Joi.string().required().min(1).max(200)
        .custom((value, helpers) => {
            const trimmed = value.trim();
            if (trimmed.length === 0) {
                return helpers.error('string.min');
            }
            return trimmed;
        })
        .messages({
            'string.min': 'Spørsmålstittel kan ikke være tom',
            'string.max': 'Spørsmålstittel kan maks være 200 tegn'
        }),
    type: Joi.string().valid('multiple-choice', 'true-false', 'text', 'sequence', 'slider').required(),
    timer: Joi.number().integer().min(-1).max(3600).optional()
        .messages({
            'number.min': 'Timer må være -1 (ubegrenset) eller et positivt tall',
            'number.max': 'Timer kan maks være 3600 sekunder (1 time)'
        }),
    pointMultiplier: Joi.string().valid('none', 'double').optional()
        .messages({
            'any.only': 'Poengangivelse må være "none" eller "double"'
        }),
    b64_image: Joi.string().max(10000000),
    answers: Joi.when('type', {
        is: 'slider',
        then: Joi.array().items(Joi.object({
            correctValue: Joi.number().required(),
            min: Joi.number().required(),
            max: Joi.number().required(),
            step: Joi.number().positive().optional().default(1),
            answerMargin: Joi.string().valid('none', 'low', 'medium', 'high', 'maximum').optional().default('medium'),
            type: Joi.string().optional()
        })).length(1),
        otherwise: Joi.when('type', {
        is: 'text',
        then: Joi.array().items(Joi.object({
            content: Joi.string().required().min(1).max(150)
                .custom((value, helpers) => {
                    const trimmed = value.trim();
                    if (trimmed.length === 0) {
                        return helpers.error('string.min');
                    }
                    return trimmed;
                })
                .messages({
                    'string.min': 'Svar kan ikke være tomt',
                    'string.max': 'Svar kan maks være 150 tegn'
                })
        })).min(1).max(10),
        otherwise: Joi.when('type', {
            is: 'sequence',
            then: Joi.array().items(Joi.object({
                content: Joi.string().required().min(1).max(150)
                    .custom((value, helpers) => {
                        const trimmed = value.trim();
                        if (trimmed.length === 0) {
                            return helpers.error('string.min');
                        }
                        return trimmed;
                    })
                    .messages({
                        'string.min': 'Antwort darf nicht leer sein',
                        'string.max': 'Antwort darf maximal 150 Zeichen lang sein'
                    }),
                order: Joi.number().integer().min(1).optional()
            })).min(2).max(8),
            otherwise: Joi.when('type', {
                is: 'true-false',
                then: Joi.array().items(Joi.object({
                type: Joi.string().valid('text', 'image').required(),
                content: Joi.string().required().min(1).max(150)
                    .custom((value, helpers) => {
                        const trimmed = value.trim();
                        if (trimmed.length === 0) {
                            return helpers.error('string.min');
                        }
                        return trimmed;
                    })
                    .messages({
                        'string.min': 'Antwort darf nicht leer sein',
                        'string.max': 'Antwort darf maximal 150 Zeichen lang sein'
                    }),
                is_correct: Joi.boolean().required()
            })).length(2).custom((answers, helpers) => {
                const correctCount = answers.filter(a => a.is_correct).length;
                if (correctCount !== 1) {
                    return helpers.error('array.correctCount');
                }
                return answers;
            }).messages({
                'array.correctCount': 'Sant/Usant-spørsmål må ha nøyaktig ett riktig svar'
            }),
            otherwise: Joi.array().items(Joi.object({
                type: Joi.string().valid('text', 'image').required(),
                content: Joi.string().required().min(1).max(10000000)
                    .messages({
                        'string.min': 'Bilde-URL kan ikke være tom',
                        'string.max': 'Bildet er for stort'
                    }),
                is_correct: Joi.boolean().required()
            })).min(2).max(6)
            })
        })
    })
    })
});

module.exports.settingsValidation = Joi.object({
    description: Joi.string().allow('').max(300).optional(),
    coverImage: Joi.string().max(10000000).allow(null).optional(),
    difficulty: Joi.string().valid('easy', 'medium', 'hard').allow(null).optional(),
    shuffleQuestions: Joi.boolean().optional(),
    shuffleAnswers: Joi.boolean().optional(),
    defaultTimer: Joi.number().integer().min(-1).max(3600).optional(),
    scoringMode: Joi.string().valid('time-based', 'flat').optional()
});

module.exports.quizUpload = Joi.object({
    title: Joi.string().required().min(1).max(100)
        .custom((value, helpers) => {
            const trimmed = value.trim();
            if (trimmed.length === 0) {
                return helpers.error('string.min');
            }
            return trimmed;
        })
        .messages({
            'string.min': 'Quiz-tittel kan ikke være tom',
            'string.max': 'Quiz-tittel kan maks være 100 tegn'
        }),
    settings: module.exports.settingsValidation.optional(),
    questions: Joi.array().items(module.exports.questionValidation).min(1).max(50).required()
        .messages({
            'array.min': 'Quiz må inneholde minst ett spørsmål',
            'array.max': 'Quiz kan maks inneholde 50 spørsmål'
        })
});