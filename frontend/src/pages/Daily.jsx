import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import './Daily.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Emotion colors for warm pastel tints
const emotionColors = {
    // Happy emotions - Pink
    joy: { bg: 'rgba(207, 152, 147, 0.15)', border: 'rgba(207, 152, 147, 0.3)', text: '#CF9893' },
    happy: { bg: 'rgba(207, 152, 147, 0.15)', border: 'rgba(207, 152, 147, 0.3)', text: '#CF9893' },
    happiness: { bg: 'rgba(207, 152, 147, 0.15)', border: 'rgba(207, 152, 147, 0.3)', text: '#CF9893' },
    excited: { bg: 'rgba(207, 152, 147, 0.15)', border: 'rgba(207, 152, 147, 0.3)', text: '#CF9893' },

    // Sad emotions - Blue
    sad: { bg: 'rgba(123, 158, 184, 0.15)', border: 'rgba(123, 158, 184, 0.3)', text: '#7b9eb8' },
    sadness: { bg: 'rgba(123, 158, 184, 0.15)', border: 'rgba(123, 158, 184, 0.3)', text: '#7b9eb8' },

    // Calm emotions - Lavender
    calm: { bg: 'rgba(105, 104, 166, 0.15)', border: 'rgba(105, 104, 166, 0.3)', text: '#8887ba' },
    peace: { bg: 'rgba(105, 104, 166, 0.15)', border: 'rgba(105, 104, 166, 0.3)', text: '#8887ba' },
    peaceful: { bg: 'rgba(105, 104, 166, 0.15)', border: 'rgba(105, 104, 166, 0.3)', text: '#8887ba' },

    // Anxious emotions
    anxiety: { bg: 'rgba(212, 165, 165, 0.15)', border: 'rgba(212, 165, 165, 0.3)', text: '#d4a5a5' },
    anxious: { bg: 'rgba(212, 165, 165, 0.15)', border: 'rgba(212, 165, 165, 0.3)', text: '#d4a5a5' },
    worry: { bg: 'rgba(212, 165, 165, 0.15)', border: 'rgba(212, 165, 165, 0.3)', text: '#d4a5a5' },

    // Positive emotions
    hope: { bg: 'rgba(138, 177, 125, 0.15)', border: 'rgba(138, 177, 125, 0.3)', text: '#8ab17d' },
    gratitude: { bg: 'rgba(180, 156, 202, 0.15)', border: 'rgba(180, 156, 202, 0.3)', text: '#b49cca' },

    // Negative emotions
    frustration: { bg: 'rgba(201, 124, 124, 0.15)', border: 'rgba(201, 124, 124, 0.3)', text: '#c97c7c' },
    anger: { bg: 'rgba(201, 124, 124, 0.15)', border: 'rgba(201, 124, 124, 0.3)', text: '#c97c7c' },
    overwhelm: { bg: 'rgba(139, 139, 158, 0.15)', border: 'rgba(139, 139, 158, 0.3)', text: '#8b8b9e' },
    stress: { bg: 'rgba(201, 124, 124, 0.15)', border: 'rgba(201, 124, 124, 0.3)', text: '#c97c7c' },

    // Neutral - Grey
    neutral: { bg: 'rgba(113, 113, 122, 0.15)', border: 'rgba(113, 113, 122, 0.3)', text: '#71717a' },
    default: { bg: 'rgba(105, 104, 166, 0.15)', border: 'rgba(105, 104, 166, 0.3)', text: '#8887ba' }
};

export default function Daily() {
    const { date } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [reflection, setReflection] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchReflection = async () => {
            if (!user || !date) return;

            try {
                const response = await fetch(`${API_URL}/reflection/${user.uid}/${date}`);
                if (!response.ok) throw new Error('Failed to fetch');

                const data = await response.json();
                if (!data.success || !data.found) {
                    setError('No reflection found for this date.');
                    setLoading(false);
                    return;
                }

                setReflection(data.reflection);
            } catch (err) {
                setError('Unable to load reflection. Please try again.');
            } finally {
                setLoading(false);
            }
        };

        fetchReflection();
    }, [user, date]);

    const formatDate = (dateStr) => {
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const isToday = (dateStr) => dateStr === new Date().toISOString().split('T')[0];

    const getEmotionStyle = (emotion) => {
        const key = emotion?.toLowerCase() || 'default';
        return emotionColors[key] || emotionColors.default;
    };

    if (loading) {
        return (
            <div className="daily-page">
                <div className="daily-center">
                    <LoadingSpinner message="Loading your reflection..." />
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="daily-page">
                <div className="daily-center">
                    <div className="error-card fade-in">
                        <div className="error-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                            </svg>
                        </div>
                        <h2>No reflection found</h2>
                        <p>{error}</p>
                        <div className="error-actions">
                            <Link to="/reflect" className="btn-primary">Write a reflection</Link>
                            <button className="btn-secondary" onClick={() => navigate('/home')}>
                                Go home
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const primaryStyle = getEmotionStyle(reflection.primaryEmotion);
    const secondaryStyle = getEmotionStyle(reflection.secondaryEmotion);

    return (
        <div className="daily-page">
            <div className="daily-container">
                {/* Header */}
                <header className="daily-header fade-in">
                    <button className="back-btn" onClick={() => navigate('/home')}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M15 18l-6-6 6-6" />
                        </svg>
                        Back
                    </button>
                    <div className="header-content">
                        <span className="header-badge">
                            {isToday(date) ? "Today's Reflection" : 'Past Reflection'}
                        </span>
                        <h1>{formatDate(date)}</h1>
                    </div>
                </header>

                <div className="daily-content">
                    {/* Emotional State */}
                    <section className="emotions-section slide-up">
                        <h2 className="section-label">Emotional State</h2>
                        <div className="emotions-grid">
                            <div
                                className="emotion-card"
                                style={{
                                    background: primaryStyle.bg,
                                    borderColor: primaryStyle.border
                                }}
                            >
                                <span className="emotion-type">Primary</span>
                                <span className="emotion-name" style={{ color: primaryStyle.text }}>
                                    {reflection.primaryEmotion}
                                </span>
                                {reflection.emotionalIntensity && (
                                    <span className={`intensity-pill ${reflection.emotionalIntensity.toLowerCase()}`}>
                                        {reflection.emotionalIntensity}
                                    </span>
                                )}
                            </div>

                            {reflection.secondaryEmotion && reflection.secondaryEmotion !== 'null' && (
                                <div
                                    className="emotion-card secondary"
                                    style={{
                                        background: secondaryStyle.bg,
                                        borderColor: secondaryStyle.border
                                    }}
                                >
                                    <span className="emotion-type">Secondary</span>
                                    <span className="emotion-name" style={{ color: secondaryStyle.text }}>
                                        {reflection.secondaryEmotion}
                                    </span>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Theme & Intensity */}
                    <section className="details-section slide-up">
                        <div className="detail-card">
                            <div className="detail-icon">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                    <circle cx="12" cy="12" r="10" />
                                    <path d="M12 16v-4M12 8h.01" />
                                </svg>
                            </div>
                            <div className="detail-content">
                                <span className="detail-label">Theme</span>
                                <span className="detail-value">{reflection.theme}</span>
                            </div>
                        </div>
                        <div className="detail-card">
                            <div className="detail-icon">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                    <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                                </svg>
                            </div>
                            <div className="detail-content">
                                <span className="detail-label">Intensity</span>
                                <span className={`intensity-pill ${reflection.emotionalIntensity?.toLowerCase()}`}>
                                    {reflection.emotionalIntensity}
                                </span>
                            </div>
                        </div>
                    </section>

                    {/* Your Words */}
                    {reflection.transcript && (
                        <section className="words-section slide-up">
                            <h2 className="section-label">Your Words</h2>
                            <div className="words-card">
                                <blockquote>"{reflection.transcript}"</blockquote>
                            </div>
                        </section>
                    )}

                    {/* Today's Insight - The Emotional Reward */}
                    <section className="insight-section slide-up">
                        <div className="insight-card">
                            <div className="insight-header">
                                <div className="insight-icon">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                    </svg>
                                </div>
                                <h3>Today's Insight</h3>
                            </div>
                            <p className="insight-text">{reflection.dailyInsight}</p>
                        </div>
                    </section>

                    {/* Navigation */}
                    <nav className="daily-nav fade-in">
                        <Link to="/weekly" className="nav-link">
                            View weekly patterns
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M9 18l6-6-6-6" />
                            </svg>
                        </Link>
                    </nav>

                    {/* Disclaimer */}
                    <div className="disclaimer-card fade-in">
                        <p>MindMirror is a reflection tool and does not provide medical or therapeutic advice.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
