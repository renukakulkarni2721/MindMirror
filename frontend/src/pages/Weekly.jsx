import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import './Weekly.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Emotion colors matching the design system
const emotionColors = {
    joy: '#CF9893', happy: '#CF9893', happiness: '#CF9893',
    calm: '#6968A6', peace: '#6968A6', peaceful: '#6968A6',
    sad: '#7b9eb8', sadness: '#7b9eb8',
    anxiety: '#d4a5a5', anxious: '#d4a5a5',
    hope: '#8ab17d', hopeful: '#8ab17d',
    frustration: '#c97c7c', anger: '#c97c7c',
    gratitude: '#b49cca',
    overwhelm: '#8b8b9e', stress: '#8b8b9e',
    neutral: '#71717a'
};

const intensityValue = { low: 1, medium: 2, high: 3 };

export default function Weekly() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [weeklyData, setWeeklyData] = useState(null);
    const [reflections, setReflections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [hoveredBar, setHoveredBar] = useState(null);
    const [hoveredPoint, setHoveredPoint] = useState(null);

    // Moved outside useEffect for retry capability
    const fetchWeeklyData = useCallback(async () => {
        if (!user) return;

        setLoading(true);
        setError(null);

        try {
            // Use API to get reflections (backend already handles this correctly)
            const reflectionsRes = await fetch(`${API_URL}/reflections/${user.uid}?limit=7`);
            if (reflectionsRes.ok) {
                const reflectionsData = await reflectionsRes.json();
                if (reflectionsData.success) {
                    setReflections(reflectionsData.reflections || []);
                }
            }

            // Get weekly analysis with timeout
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 30000); // 30s timeout

            const response = await fetch(`${API_URL}/analyze-weekly`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: user.uid }),
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) throw new Error('Failed to fetch');
            const data = await response.json();

            if (!data.success) {
                throw new Error(data.error || 'Analysis failed');
            }

            setWeeklyData(data);
        } catch (err) {
            console.error('Weekly fetch error:', err);
            if (err.name === 'AbortError') {
                setError('Analysis is taking longer than expected. Please try again.');
            } else {
                setError('Unable to load weekly analysis. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchWeeklyData();
    }, [fetchWeeklyData]);

    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        return {
            day: date.toLocaleDateString('en-US', { weekday: 'short' }),
            date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        };
    };

    if (loading) {
        return (
            <div className="weekly-page">
                <div className="weekly-center">
                    <LoadingSpinner message="Analyzing your patterns..." />
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="weekly-page">
                <div className="weekly-center">
                    <div className="error-card fade-in">
                        <div className="error-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                <path d="M3 3v18h18" />
                                <path d="M7 12l4-4 4 4 4-4" />
                            </svg>
                        </div>
                        <h2>Unable to load analysis</h2>
                        <p>{error}</p>
                        <button className="btn-primary" onClick={fetchWeeklyData}>
                            Try again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (!weeklyData?.hasEnoughData) {
        return (
            <div className="weekly-page">
                <div className="weekly-center">
                    <div className="empty-card fade-in">
                        <div className="empty-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                <path d="M3 3v18h18" />
                                <path d="M7 12l4-4 4 4 4-4" />
                            </svg>
                        </div>
                        <h2>Building Your Patterns</h2>
                        <p>{weeklyData?.message || 'Need at least 3 reflections for analysis'}</p>
                        <div className="progress-bar">
                            <div
                                className="progress-fill"
                                style={{ width: `${((weeklyData?.reflectionCount || 0) / 3) * 100}%` }}
                            />
                        </div>
                        <span className="progress-text">
                            {weeklyData?.reflectionCount || 0} of 3 reflections
                        </span>
                        <Link to="/reflect" className="btn-primary">Write a reflection</Link>
                    </div>
                </div>
            </div>
        );
    }

    const analysis = weeklyData.analysis;
    const sortedReflections = [...reflections].sort((a, b) => new Date(a.date) - new Date(b.date));

    return (
        <div className="weekly-page">
            <div className="weekly-container">
                {/* Header */}
                <header className="weekly-header fade-in">
                    <span className="header-badge">Weekly Patterns</span>
                    <h1>Your Week in Reflection</h1>
                    <p>A gentle overview of your emotional patterns</p>
                </header>

                <div className="weekly-content">
                    {/* Emotion Trend Chart */}
                    <section className="chart-section slide-up">
                        <h2 className="section-label">Emotional Journey</h2>
                        <div className="chart-container">
                            <div className="chart-y-axis">
                                <span>High</span>
                                <span>Med</span>
                                <span>Low</span>
                            </div>
                            <div className="chart-bars">
                                {sortedReflections.map((r, index) => {
                                    const emotion = r.primaryEmotion?.toLowerCase() || 'neutral';
                                    const intensity = r.emotionalIntensity?.toLowerCase() || 'medium';
                                    const color = emotionColors[emotion] || emotionColors.neutral;
                                    const height = (intensityValue[intensity] || 2) * 33;
                                    const { day, date } = formatDate(r.date);

                                    return (
                                        <div
                                            key={r.id || index}
                                            className="bar-wrapper"
                                            onMouseEnter={() => setHoveredBar(index)}
                                            onMouseLeave={() => setHoveredBar(null)}
                                        >
                                            <div className="bar-column">
                                                <div
                                                    className="bar"
                                                    style={{
                                                        height: `${height}%`,
                                                        backgroundColor: color,
                                                        boxShadow: hoveredBar === index
                                                            ? `0 0 20px ${color}`
                                                            : 'none'
                                                    }}
                                                />
                                            </div>
                                            <div className="bar-label">
                                                <span className="bar-day">{day}</span>
                                                <span className="bar-date">{date}</span>
                                            </div>
                                            {hoveredBar === index && (
                                                <div className="chart-tooltip">
                                                    <span className="tooltip-emotion">{r.primaryEmotion}</span>
                                                    <span className="tooltip-intensity">{intensity}</span>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </section>

                    {/* Line Chart - Emotional Trend */}
                    {sortedReflections.length > 1 && (
                        <section className="line-chart-section slide-up">
                            <h2 className="section-label">Emotional Trend</h2>
                            <div className="line-chart-container">
                                <svg
                                    className="line-chart"
                                    viewBox={`0 0 ${sortedReflections.length * 80} 140`}
                                    preserveAspectRatio="xMidYMid meet"
                                >
                                    <defs>
                                        <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                            <stop offset="0%" stopColor="#6968A6" />
                                            <stop offset="100%" stopColor="#CF9893" />
                                        </linearGradient>
                                        <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                            <stop offset="0%" stopColor="#6968A6" stopOpacity="0.3" />
                                            <stop offset="100%" stopColor="#CF9893" stopOpacity="0.05" />
                                        </linearGradient>
                                    </defs>

                                    {/* Area fill */}
                                    <path
                                        d={`M 40 ${120 - ((intensityValue[sortedReflections[0]?.emotionalIntensity?.toLowerCase()] || 2) * 35)} 
                                            ${sortedReflections.map((r, i) => {
                                            const y = 120 - ((intensityValue[r.emotionalIntensity?.toLowerCase()] || 2) * 35);
                                            return `L ${40 + i * 80} ${y}`;
                                        }).join(' ')}
                                            L ${40 + (sortedReflections.length - 1) * 80} 120 
                                            L 40 120 Z`}
                                        fill="url(#areaGradient)"
                                    />

                                    {/* Line */}
                                    <path
                                        d={`M ${sortedReflections.map((r, i) => {
                                            const y = 120 - ((intensityValue[r.emotionalIntensity?.toLowerCase()] || 2) * 35);
                                            return `${40 + i * 80} ${y}`;
                                        }).join(' L ')}`}
                                        fill="none"
                                        stroke="url(#lineGradient)"
                                        strokeWidth="3"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />

                                    {/* Points */}
                                    {sortedReflections.map((r, i) => {
                                        const y = 120 - ((intensityValue[r.emotionalIntensity?.toLowerCase()] || 2) * 35);
                                        const color = emotionColors[r.primaryEmotion?.toLowerCase()] || '#6968A6';
                                        return (
                                            <g key={i}>
                                                <circle
                                                    cx={40 + i * 80}
                                                    cy={y}
                                                    r={hoveredPoint === i ? 8 : 6}
                                                    fill={color}
                                                    stroke="var(--color-bg)"
                                                    strokeWidth="2"
                                                    style={{
                                                        cursor: 'pointer',
                                                        transition: 'all 0.2s ease',
                                                        filter: hoveredPoint === i ? `drop-shadow(0 0 8px ${color})` : 'none'
                                                    }}
                                                    onMouseEnter={() => setHoveredPoint(i)}
                                                    onMouseLeave={() => setHoveredPoint(null)}
                                                />
                                                {hoveredPoint === i && (
                                                    <text
                                                        x={40 + i * 80}
                                                        y={y - 15}
                                                        textAnchor="middle"
                                                        fill="var(--color-text)"
                                                        fontSize="11"
                                                        fontWeight="500"
                                                    >
                                                        {r.primaryEmotion}
                                                    </text>
                                                )}
                                            </g>
                                        );
                                    })}
                                </svg>
                                <div className="line-chart-labels">
                                    {sortedReflections.map((r, i) => (
                                        <span key={i} className="line-chart-label">
                                            {formatDate(r.date).day}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </section>
                    )}

                    {/* Dominant Patterns */}
                    <section className="patterns-section slide-up">
                        <div className="pattern-card">
                            <div className="pattern-icon">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                    <circle cx="12" cy="12" r="10" />
                                    <path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01" />
                                </svg>
                            </div>
                            <h3>Dominant Emotions</h3>
                            <div className="pattern-tags">
                                {analysis?.dominantEmotions?.map((emotion, i) => (
                                    <span
                                        key={i}
                                        className="pattern-tag"
                                        style={{
                                            borderColor: emotionColors[emotion.toLowerCase()] || '#6968A6',
                                            color: emotionColors[emotion.toLowerCase()] || '#6968A6'
                                        }}
                                    >
                                        {emotion}
                                    </span>
                                ))}
                            </div>
                        </div>
                        <div className="pattern-card">
                            <div className="pattern-icon">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                    <circle cx="12" cy="12" r="10" />
                                    <path d="M12 16v-4M12 8h.01" />
                                </svg>
                            </div>
                            <h3>Key Themes</h3>
                            <div className="pattern-tags">
                                {analysis?.dominantThemes?.map((theme, i) => (
                                    <span key={i} className="pattern-tag theme">
                                        {theme}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Emotional Flow */}
                    {analysis?.emotionalPattern && (
                        <section className="flow-section slide-up">
                            <div className="flow-card">
                                <div className="flow-icon">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                        <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                                    </svg>
                                </div>
                                <div className="flow-content">
                                    <h3>Emotional Flow</h3>
                                    <p>{analysis.emotionalPattern}</p>
                                </div>
                            </div>
                        </section>
                    )}

                    {/* Weekly Insight */}
                    <section className="insight-section slide-up">
                        <div className="weekly-insight-card">
                            <div className="insight-header">
                                <div className="insight-icon">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                    </svg>
                                </div>
                                <h3>Weekly Insight</h3>
                            </div>
                            <p className="insight-text">{analysis?.weeklyInsight}</p>
                            {analysis?.reflectiveQuestion && (
                                <p className="insight-question">{analysis.reflectiveQuestion}</p>
                            )}
                        </div>
                    </section>

                    {/* This Week's Reflections */}
                    <section className="reflections-section slide-up">
                        <h2 className="section-label">This Week's Reflections</h2>
                        <div className="reflections-list">
                            {reflections.map((r, i) => {
                                const { day, date } = formatDate(r.date);
                                const color = emotionColors[r.primaryEmotion?.toLowerCase()] || emotionColors.neutral;
                                return (
                                    <Link
                                        key={r.id || i}
                                        to={`/daily/${r.date}`}
                                        className="reflection-item"
                                    >
                                        <div
                                            className="reflection-dot"
                                            style={{ backgroundColor: color }}
                                        />
                                        <div className="reflection-info">
                                            <span className="reflection-date">{day}, {date}</span>
                                            <span className="reflection-emotion">{r.primaryEmotion}</span>
                                        </div>
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="reflection-arrow">
                                            <path d="M9 18l6-6-6-6" />
                                        </svg>
                                    </Link>
                                );
                            })}
                        </div>
                    </section>

                    {/* Disclaimer */}
                    <div className="disclaimer-card fade-in">
                        <p>MindMirror is a reflection tool and does not provide medical or therapeutic advice.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
