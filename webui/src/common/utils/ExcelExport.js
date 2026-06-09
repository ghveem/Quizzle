import * as XLSX from 'xlsx';

const autoSizeColumns = (worksheet, data) => {
    const colWidths = [];

    data.forEach(row => {
        row.forEach((cell, colIndex) => {
            const cellValue = String(cell || '');
            const cellWidth = Math.max(cellValue.length + 2, 10);

            if (!colWidths[colIndex] || cellWidth > colWidths[colIndex]) {
                colWidths[colIndex] = Math.min(cellWidth, 50);
            }
        });
    });

    worksheet['!cols'] = colWidths.map(width => ({width}));
};

const exportAnalyticsToExcel = (analyticsData, quizData = null, isLiveQuiz = false, quizName = 'Quiz') => {
    const {classAnalytics, questionAnalytics, studentAnalytics} = analyticsData;

    const workbook = XLSX.utils.book_new();

    const overviewData = [
        ['Quizzle Analytics Export'],
        [''],
        ['Quizinformasjon'],
        ['Quiztype', isLiveQuiz ? 'Live Quiz' : 'Øvingsquiz'],
        ['Quiznavn', quizName],
        ['Eksportdato', new Date().toLocaleDateString('nb-NO')],
        ['Eksporttid', new Date().toLocaleTimeString('nb-NO')],
        [''],
        ['Klasseoversikt'],
        ['Totalt elever', classAnalytics.totalStudents],
        ['Totalt spørsmål', classAnalytics.totalQuestions],
        ['Gjennomsnittlig poengsum', classAnalytics.averageScore],
        ['Gjennomsnittlig nøyaktighet (%)', classAnalytics.averageAccuracy],
        ['Spørsmål som trenger gjennomgang', classAnalytics.questionsNeedingReview],
        ['Elever som trenger oppfølging', classAnalytics.studentsNeedingAttention],
        ['Deltakelsesrate (%)', classAnalytics.participationRate || 100]
    ];

    if (isLiveQuiz) {
        overviewData.push(['Totalt forsøk', classAnalytics.totalAttempts || 'N/A']);
    } else {
        overviewData.push(['Totalt forsøk', classAnalytics.totalAttempts]);
    }

    const overviewSheet = XLSX.utils.aoa_to_sheet(overviewData);
    autoSizeColumns(overviewSheet, overviewData);
    XLSX.utils.book_append_sheet(workbook, overviewSheet, 'Übersicht');

    const studentHeaders = [
        'Elevnavn',
        'Karakter',
        'Totale poeng',
        'Riktige svar',
        'Delvis riktige svar',
        'Gale svar',
        'Totalt besvart',
        'Nøyaktighet (%)',
        'Trenger oppfølging',
        'Prestasjonsnivå'
    ];

    if (!isLiveQuiz) {
        studentHeaders.splice(8, 0, 'Versuche', 'Gjennomsnittlig poengsum');
    }

    const studentData = [studentHeaders];

    studentAnalytics.forEach(student => {
        const performanceLevel = student.accuracy >= 80 ? 'Utmerket' :
            student.accuracy >= 60 ? 'Bra' : 'Trenger forbedring';

        const row = [
            student.name,
            student.character,
            student.totalPoints,
            student.correctAnswers,
            student.partialAnswers || 0,
            student.incorrectAnswers,
            student.totalAnswered,
            student.accuracy,
            student.needsAttention ? 'Ja' : 'Nei',
            performanceLevel
        ];

        if (!isLiveQuiz) {
            row.splice(8, 0, student.attempts || 1, student.avgScore || student.totalPoints);
        }

        studentData.push(row);
    });

    const studentSheet = XLSX.utils.aoa_to_sheet(studentData);
    autoSizeColumns(studentSheet, studentData);
    XLSX.utils.book_append_sheet(workbook, studentSheet, 'Elevanalyse');

    const questionHeaders = [
        'Spørsmål nr.',
        'Spørsmålstittel',
        'Spørsmålstype',
        'Totalt svar',
        'Antall riktige',
        'Antall delvis riktige',
        'Antall gale',
        'Riktig prosent (%)',
        'Vanskelighetsgrad',
        'Trenger gjennomgang'
    ];

    const questionData = [questionHeaders];

    questionAnalytics.forEach(question => {
        const difficultyGerman = question.difficulty === 'easy' ? 'Enkelt' :
            question.difficulty === 'medium' ? 'Middels' :
                question.difficulty === 'hard' ? 'Vanskelig' : 'Ukjent';

        questionData.push([
            question.questionIndex + 1,
            question.title,
            question.type,
            question.totalResponses,
            question.correctCount,
            question.partialCount || 0,
            question.incorrectCount,
            question.correctPercentage,
            difficultyGerman,
            question.needsReview ? 'Ja' : 'Nei'
        ]);
    });

    const questionSheet = XLSX.utils.aoa_to_sheet(questionData);
    autoSizeColumns(questionSheet, questionData);
    XLSX.utils.book_append_sheet(workbook, questionSheet, 'Spørsmålsanalyse');

    const summaryData = [
        ['Sammendrag statistikk'],
        [''],
        ['Spørsmålsvanskelighetsfordeling'],
        ['Enkle spørsmål', questionAnalytics.filter(q => q.difficulty === 'easy').length],
        ['Middels spørsmål', questionAnalytics.filter(q => q.difficulty === 'medium').length],
        ['Vanskelige spørsmål', questionAnalytics.filter(q => q.difficulty === 'hard').length],
        [''],
        ['Elevprestasjonsfordeling'],
        ['Utmerket (≥80%)', studentAnalytics.filter(s => s.accuracy >= 80).length],
        ['Bra (60-79%)', studentAnalytics.filter(s => s.accuracy >= 60 && s.accuracy < 80).length],
        ['Trenger forbedring (<60%)', studentAnalytics.filter(s => s.accuracy < 60).length],
        [''],
        ['Topp 5 elever'],
        ['Rang', 'Name', 'Punktzahl', 'Nøyaktighet (%)']
    ];

    const sortedStudents = [...studentAnalytics]
        .sort((a, b) => b.totalPoints - a.totalPoints)
        .slice(0, 5);

    sortedStudents.forEach((student, index) => {
        summaryData.push([
            index + 1,
            student.name,
            student.totalPoints,
            student.accuracy
        ]);
    });

    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
    autoSizeColumns(summarySheet, summaryData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Sammendrag');

    const timestamp = new Date().toISOString().slice(0, 19).replace(/[:-]/g, '');
    const filename = `${quizName}_Analytics_${timestamp}.xlsx`;

    XLSX.writeFile(workbook, filename);

    return filename;
};

export const exportPracticeResultsToExcel = (results, practiceCode) => {
    const analyticsData = results.analytics;
    const quizName = `Oevingsquiz_${practiceCode}`;

    return exportAnalyticsToExcel(analyticsData, results.quiz, false, quizName);
};

export const exportLiveQuizToExcel = (analyticsData, quizName = 'LiveQuiz') => {
    return exportAnalyticsToExcel(analyticsData, null, true, quizName);
};