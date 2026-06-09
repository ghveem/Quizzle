import React from 'react';
import './styles.sass';

const ClassOverview = ({analyticsData, isLiveQuiz}) => {
    const {classAnalytics, questionAnalytics} = analyticsData;

    const difficulty = questionAnalytics.reduce((acc, q) => {
        acc[q.difficulty] = (acc[q.difficulty] || 0) + 1;
        return acc;
    }, {});
    const total = questionAnalytics.length || 1;
    const easy = difficulty.easy || 0;
    const medium = difficulty.medium || 0;
    const hard = difficulty.hard || 0;

    const stats = [
        {label: 'Deltakere', value: classAnalytics.totalStudents},
        {label: 'Spørsmål', value: classAnalytics.totalQuestions},
        {label: 'Ø Nøyaktighet', value: `${classAnalytics.averageAccuracy}%`, accent: classAnalytics.averageAccuracy >= 80 ? 'green' : classAnalytics.averageAccuracy >= 60 ? 'orange' : 'red'},
        ...(isLiveQuiz ? [{label: 'Ø Poeng', value: classAnalytics.averageScore}] : [])
    ];

    return (
        <div className="class-overview">
            <div className="overview-stats">
                {stats.map((s) => (
                    <div key={s.label} className={`overview-stat ${s.accent || ''}`}>
                        <div className="overview-stat-value">{s.value}</div>
                        <div className="overview-stat-label">{s.label}</div>
                    </div>
                ))}
            </div>

            <div className="overview-card">
                <h3>Vanskelighetsfordeling</h3>
                <div className="difficulty-bar">
                    {easy > 0 && <div className="difficulty-seg easy" style={{flex: easy}} title={`${easy} enkle`}/>}
                    {medium > 0 && <div className="difficulty-seg medium" style={{flex: medium}} title={`${medium} middels`}/>}
                    {hard > 0 && <div className="difficulty-seg hard" style={{flex: hard}} title={`${hard} vanskelige`}/>}
                </div>
                <div className="difficulty-legend">
                    <span><span className="dot easy"/>Enkelt · {easy}</span>
                    <span><span className="dot medium"/>Middels · {medium}</span>
                    <span><span className="dot hard"/>Vanskelig · {hard}</span>
                </div>
            </div>
        </div>
    );
};

export default ClassOverview;