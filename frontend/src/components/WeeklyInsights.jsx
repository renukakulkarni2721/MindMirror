import './WeeklyInsights.css';

export default function WeeklyInsights({ reflections = [], weeklyData = null }) {
    // Calculate dominant emotions from reflections
    const emotionCounts = {};
    reflections.forEach(r => {
        const emotion = r.primaryEmotion?.toLowerCase();
        if (emotion) {
            emotionCounts[emotion] = (emotionCounts[emotion] || 0) + 1;
        }
    });

    const sortedEmotions = Object.entries(emotionCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([emotion]) => emotion);

    // Get themes from weekly data if available
    const themes = weeklyData?.analysis?.dominantThemes || [];
    const insight = weeklyData?.analysis?.emotionalPattern ||
        'Continue reflecting to uncover your emotional patterns.';

    const hasData = reflections.length > 0;

    return (
        <section className="weekly-insights">
            <h2 className="section-title">Weekly Insights</h2>

            {hasData ? (
                <div className="insights-card">
                    {sortedEmotions.length > 0 && (
                        <div className="insight-group">
                            <span className="insight-label">Dominant emotions</span>
                            <div className="emotion-tags">
                                {sortedEmotions.map(emotion => (
                                    <span
                                        key={emotion}
                                        className={`emotion-tag emotion-${emotion}`}
                                    >
                                        {emotion}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {themes.length > 0 && (
                        <div className="insight-group">
                            <span className="insight-label">Recurring themes</span>
                            <div className="theme-tags">
                                {themes.slice(0, 3).map((theme, idx) => (
                                    <span key={idx} className="theme-tag">
                                        {theme}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    <p className="insight-text">{insight}</p>
                </div>
            ) : (
                <div className="insights-card insights-empty">
                    <p className="insight-text">
                        Your weekly insights will appear once you've shared a few reflections.
                    </p>
                </div>
            )}
        </section>
    );
}
