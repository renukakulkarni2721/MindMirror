import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import LoadingSpinner from '../components/LoadingSpinner';
import VoiceRecorder from '../components/VoiceRecorder';
import './Reflect.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Supportive messages based on emotion (no emojis)
const supportiveMessages = {
    joy: "Your joy is worth celebrating",
    happiness: "Happiness looks good on you",
    calm: "Finding peace in the moment",
    peace: "Serenity is a strength",
    sadness: "It's okay to feel this way",
    anxiety: "You're facing your feelings bravely",
    worry: "Acknowledging worry is the first step",
    hope: "Hope is a beautiful thing to nurture",
    frustration: "Your feelings are valid",
    anger: "It's okay to feel strongly",
    gratitude: "Gratitude transforms perspective",
    overwhelm: "One breath at a time",
    stress: "You're handling more than you know",
    love: "Love is what connects us",
    confusion: "It's okay to not have all answers",
    fear: "Courage is feeling the fear anyway",
    default: "Thank you for sharing"
};

// Reflection prompts
const prompts = [
    "How are you really feeling right now?",
    "What's been on your mind today?",
    "What moment stood out to you?"
];

export default function Reflect() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [inputMode, setInputMode] = useState('text');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [analysisResult, setAnalysisResult] = useState(null);
    const [analysisStatus, setAnalysisStatus] = useState(null);
    const [currentReflectionId, setCurrentReflectionId] = useState(null);
    const [error, setError] = useState(null);
    const [showResult, setShowResult] = useState(false);
    const [textInput, setTextInput] = useState('');
    const [activePrompt, setActivePrompt] = useState(0);

    // Rotate prompts gently
    useEffect(() => {
        if (textInput.length === 0) {
            const interval = setInterval(() => {
                setActivePrompt(prev => (prev + 1) % prompts.length);
            }, 4000);
            return () => clearInterval(interval);
        }
    }, [textInput]);

    // Firebase real-time listener
    useEffect(() => {
        if (!currentReflectionId || !user) return;

        const docRef = doc(db, 'users', user.uid, 'reflections', currentReflectionId);

        const unsubscribe = onSnapshot(docRef, (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.data();
                setAnalysisStatus(data.analysisStatus);

                if (data.analysisStatus === 'completed') {
                    setAnalysisResult({ id: currentReflectionId, ...data });
                    setIsAnalyzing(false);
                    setShowResult(true);
                } else if (data.analysisStatus === 'failed') {
                    setError('Analysis could not be completed. Your reflection was saved.');
                    setIsAnalyzing(false);
                }
            }
        });

        return () => unsubscribe();
    }, [currentReflectionId, user]);

    const getProgressMessage = () => {
        const len = textInput.length;
        if (len < 20) return null;
        if (len < 50) return "You're taking a meaningful step";
        if (len < 100) return "Keep going, you're doing great";
        return "Beautiful reflection";
    };

    const handleTextSubmit = async () => {
        if (!textInput.trim() || textInput.trim().length < 20) {
            setError('Please write at least 20 characters to express your thoughts.');
            return;
        }

        setIsAnalyzing(true);
        setError(null);

        try {
            const response = await fetch(`${API_URL}/analyze-daily`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: user.uid,
                    userName: user.displayName || 'Anonymous',
                    userEmail: user.email,
                    date: new Date().toISOString().split('T')[0],
                    textInput: textInput.trim()
                })
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.error || 'Analysis failed');
            }

            setAnalysisResult(result.analysis);
            setShowResult(true);
            setTextInput('');
        } catch (err) {
            setError(err.message || 'Something went wrong. Please try again.');
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleVoiceTranscript = async (transcript) => {
        setIsSaving(true);
        setError(null);

        try {
            const response = await fetch(`${API_URL}/save-transcript`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: user.uid,
                    userName: user.displayName || 'Anonymous',
                    userEmail: user.email,
                    date: new Date().toISOString().split('T')[0],
                    transcript: transcript
                })
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.error || 'Failed to save');
            }

            setCurrentReflectionId(result.reflection.id);
            setIsSaving(false);
            setIsAnalyzing(true);

            // Fallback polling
            const pollInterval = setInterval(async () => {
                const checkRes = await fetch(`${API_URL}/reflection-by-id/${user.uid}/${result.reflection.id}`);
                if (checkRes.ok) {
                    const checkData = await checkRes.json();
                    if (checkData.success && checkData.found && checkData.reflection?.analysisStatus === 'completed') {
                        clearInterval(pollInterval);
                        setAnalysisResult(checkData.reflection);
                        setIsAnalyzing(false);
                        setShowResult(true);
                    }
                }
            }, 3000);

            setTimeout(() => clearInterval(pollInterval), 60000);
        } catch (err) {
            setError(err.message || 'Failed to save your reflection.');
            setIsSaving(false);
        }
    };

    const getMessage = (emotion) => {
        const key = emotion?.toLowerCase() || 'default';
        return supportiveMessages[key] || supportiveMessages.default;
    };

    const handleViewDetails = () => {
        navigate(`/daily/${new Date().toISOString().split('T')[0]}`);
    };

    const handleNewReflection = () => {
        setAnalysisResult(null);
        setShowResult(false);
        setError(null);
        setTextInput('');
        setCurrentReflectionId(null);
        setAnalysisStatus(null);
        setIsSaving(false);
        setIsAnalyzing(false);
    };

    // Loading states
    if (isSaving || isAnalyzing) {
        return (
            <div className="reflect-page">
                <div className="reflect-center">
                    <div className="analyzing-card fade-in">
                        <div className="analyzing-spinner">
                            <LoadingSpinner size="large" />
                        </div>
                        <h2>{isSaving ? 'Saving your reflection...' : 'Understanding your emotions...'}</h2>
                        <p>We're processing your thoughts with care</p>
                        <div className="analyzing-steps">
                            <span className={`step ${analysisStatus ? 'active' : ''}`}>Processing text</span>
                            <span className={`step ${analysisStatus === 'pending' || analysisStatus === 'completed' ? 'active' : ''}`}>Understanding emotions</span>
                            <span className={`step ${analysisStatus === 'completed' ? 'active' : ''}`}>Generating insight</span>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Result state
    if (analysisResult && showResult) {
        return (
            <div className="reflect-page">
                <div className="reflect-center">
                    <div className="result-card fade-in">
                        <div className="result-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                <circle cx="12" cy="12" r="10" />
                                <path d="M12 6v6l4 2" />
                            </svg>
                        </div>
                        <h2>{getMessage(analysisResult.primaryEmotion)}</h2>

                        <div className="result-emotions">
                            <span className="emotion-badge primary">
                                {analysisResult.primaryEmotion}
                            </span>
                            {analysisResult.secondaryEmotion && analysisResult.secondaryEmotion !== 'null' && (
                                <span className="emotion-badge secondary">
                                    {analysisResult.secondaryEmotion}
                                </span>
                            )}
                        </div>

                        <p className="result-reassurance">No judgment. This is private.</p>

                        <p className="result-insight">{analysisResult.dailyInsight}</p>

                        <div className="result-actions">
                            <button className="btn-primary" onClick={handleViewDetails}>
                                View Full Analysis
                            </button>
                            <button className="btn-secondary" onClick={handleNewReflection}>
                                Write Another
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Main input view
    return (
        <div className="reflect-page">
            <div className="reflect-container">
                {/* Header */}
                <header className="reflect-header fade-in">
                    <button className="back-btn" onClick={() => navigate('/home')}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M15 18l-6-6 6-6" />
                        </svg>
                        Back
                    </button>
                    <div className="header-text">
                        <h1>Today's Reflection</h1>
                        <p>Take a moment to check in with yourself</p>
                    </div>
                </header>

                {/* Input Mode Toggle */}
                <div className="mode-toggle slide-up">
                    <button
                        className={`mode-btn ${inputMode === 'text' ? 'active' : ''}`}
                        onClick={() => setInputMode('text')}
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                        </svg>
                        Write
                    </button>
                    <button
                        className={`mode-btn ${inputMode === 'voice' ? 'active' : ''}`}
                        onClick={() => setInputMode('voice')}
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                            <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8" />
                        </svg>
                        Speak
                    </button>
                </div>

                {/* Prompts */}
                <div className="prompts-section fade-in">
                    <p className="prompt-label">Reflection prompts</p>
                    <div className="prompts-list">
                        {prompts.map((prompt, idx) => (
                            <p
                                key={idx}
                                className={`prompt ${idx === activePrompt && textInput.length === 0 ? 'active' : ''}`}
                            >
                                {prompt}
                            </p>
                        ))}
                    </div>
                </div>

                {/* Error */}
                {error && (
                    <div className="error-card fade-in">
                        <p>{error}</p>
                        <button onClick={() => setError(null)}>Dismiss</button>
                    </div>
                )}

                {/* Input Section */}
                {inputMode === 'text' ? (
                    <div className="input-card slide-up">
                        <textarea
                            className="reflection-input"
                            placeholder="Write your thoughts here..."
                            value={textInput}
                            onChange={(e) => setTextInput(e.target.value)}
                            rows={6}
                            maxLength={2000}
                        />

                        <div className="input-footer">
                            <div className="input-meta">
                                <span className="char-count">{textInput.length} / 2000</span>
                                {textInput.length < 20 && (
                                    <span className="min-hint">Minimum 20 characters</span>
                                )}
                            </div>

                            {getProgressMessage() && (
                                <p className="progress-message">{getProgressMessage()}</p>
                            )}

                            <button
                                className="btn-submit"
                                onClick={handleTextSubmit}
                                disabled={textInput.trim().length < 20}
                            >
                                Submit Reflection
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="input-card slide-up">
                        <VoiceRecorder onTranscriptReady={handleVoiceTranscript} />
                    </div>
                )}

                {/* Disclaimer */}
                <div className="disclaimer-card fade-in">
                    <p>MindMirror is a reflection tool and does not provide medical or therapeutic advice.</p>
                </div>
            </div>
        </div>
    );
}
