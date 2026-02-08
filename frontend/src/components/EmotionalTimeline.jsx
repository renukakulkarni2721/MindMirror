import { useState, useEffect } from 'react';
import './EmotionalTimeline.css';

const emotionColors = {
    // Happy emotions - Pink
    joy: '#CF9893',
    happy: '#CF9893',
    happiness: '#CF9893',
    excited: '#CF9893',
    content: '#CF9893',

    // Sad emotions - Blue
    sad: '#7b9eb8',
    sadness: '#7b9eb8',
    melancholy: '#7b9eb8',

    // Calm emotions - Lavender
    calm: '#6968A6',
    peace: '#6968A6',
    peaceful: '#6968A6',
    relaxed: '#6968A6',

    // Anxious emotions - Light rose
    anxiety: '#d4a5a5',
    anxious: '#d4a5a5',
    worry: '#d4a5a5',
    worried: '#d4a5a5',

    // Positive emotions - Soft green
    hope: '#8ab17d',
    hopeful: '#8ab17d',
    gratitude: '#b49cca',
    grateful: '#b49cca',

    // Negative emotions - Amber
    frustration: '#c97c7c',
    frustrated: '#c97c7c',
    anger: '#c97c7c',
    angry: '#c97c7c',
    overwhelm: '#8b8b9e',
    overwhelmed: '#8b8b9e',
    stress: '#c97c7c',
    stressed: '#c97c7c',

    // Neutral - Grey
    neutral: '#71717a',
};

const emotionLabels = {
    joy: 'Joy',
    happy: 'Happy',
    happiness: 'Happiness',
    excited: 'Excited',
    content: 'Content',
    calm: 'Calm',
    peace: 'Peace',
    peaceful: 'Peaceful',
    relaxed: 'Relaxed',
    sad: 'Sad',
    sadness: 'Sadness',
    melancholy: 'Melancholy',
    anxiety: 'Anxiety',
    anxious: 'Anxious',
    worry: 'Worry',
    worried: 'Worried',
    hope: 'Hope',
    hopeful: 'Hopeful',
    frustration: 'Frustration',
    frustrated: 'Frustrated',
    anger: 'Anger',
    angry: 'Angry',
    gratitude: 'Gratitude',
    grateful: 'Grateful',
    overwhelm: 'Overwhelm',
    overwhelmed: 'Overwhelmed',
    stress: 'Stress',
    stressed: 'Stressed',
    neutral: 'Neutral',
};

export default function EmotionalTimeline({ reflections = [] }) {
    const [selectedIndex, setSelectedIndex] = useState(null);
    const [hoveredIndex, setHoveredIndex] = useState(null);

    // Default to most recent reflection on load
    useEffect(() => {
        if (reflections.length > 0 && selectedIndex === null) {
            setSelectedIndex(reflections.length - 1);
        }
    }, [reflections, selectedIndex]);

    // Extract data from reflections
    const timelineData = reflections.map(r => ({
        date: r.date,
        emotion: r.primaryEmotion?.toLowerCase() || 'neutral',
        secondaryEmotion: r.secondaryEmotion,
        intensity: r.emotionalIntensity,
        insight: r.dailyInsight,
    }));

    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric'
        });
    };

    const handleDotClick = (index) => {
        setSelectedIndex(index);
    };

    if (timelineData.length === 0) {
        return (
            <section className="emotional-timeline">
                <h2 className="section-title">Emotional History</h2>
                <div className="timeline-empty">
                    <p>Your emotional journey will appear here.</p>
                </div>
            </section>
        );
    }

    const selectedReflection = selectedIndex !== null ? timelineData[selectedIndex] : null;

    return (
        <section className="emotional-timeline">
            <h2 className="section-title">Emotional History</h2>

            {/* Timeline Dots */}
            <div className="timeline-container">
                <div className="timeline-dots">
                    {timelineData.map((item, index) => {
                        const isSelected = selectedIndex === index;
                        const isHovered = hoveredIndex === index;
                        const color = emotionColors[item.emotion] || emotionColors.neutral;

                        return (
                            <div
                                key={index}
                                className="timeline-dot-wrapper"
                                onMouseEnter={() => setHoveredIndex(index)}
                                onMouseLeave={() => setHoveredIndex(null)}
                                onClick={() => handleDotClick(index)}
                            >
                                <div
                                    className={`timeline-dot ${isSelected ? 'selected' : ''}`}
                                    style={{
                                        backgroundColor: color,
                                        boxShadow: isSelected
                                            ? `0 0 20px ${color}, 0 4px 12px rgba(0,0,0,0.3)`
                                            : '0 2px 8px rgba(0,0,0,0.2)'
                                    }}
                                />
                                {(isHovered && !isSelected) && (
                                    <div className="timeline-tooltip">
                                        <span className="tooltip-emotion">
                                            {emotionLabels[item.emotion] || 'Neutral'}
                                        </span>
                                        <span className="tooltip-date">
                                            {formatDate(item.date)}
                                        </span>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Insight Panel */}
            {selectedReflection && (
                <div className="insight-panel fade-in" key={selectedIndex}>
                    <div className="insight-header">
                        <div
                            className="insight-emotion-badge"
                            style={{
                                borderColor: emotionColors[selectedReflection.emotion],
                                color: emotionColors[selectedReflection.emotion]
                            }}
                        >
                            {emotionLabels[selectedReflection.emotion] || 'Neutral'}
                        </div>
                        <span className="insight-date">{formatDate(selectedReflection.date)}</span>
                    </div>

                    {selectedReflection.insight ? (
                        <p className="insight-text">{selectedReflection.insight}</p>
                    ) : (
                        <p className="insight-text insight-placeholder">
                            No insight available for this reflection.
                        </p>
                    )}
                </div>
            )}
        </section>
    );
}
