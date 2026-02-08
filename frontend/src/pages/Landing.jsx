import { Link } from 'react-router-dom';
import './Landing.css';

export default function Landing() {
    return (
        <div className="landing-page">
            {/* Navigation */}
            <nav className="landing-nav">
                <div className="nav-container">
                    <div className="nav-logo">
                        <span className="logo-icon">🪞</span>
                        <span className="logo-text">MindMirror</span>
                    </div>
                    <div className="nav-links">
                        <a href="#features" className="nav-link">Features</a>
                        <a href="#how-it-works" className="nav-link">How it Works</a>
                        <a href="#privacy" className="nav-link">Privacy</a>
                    </div>
                    <Link to="/register" className="nav-cta">
                        Start Reflecting
                    </Link>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="hero-section">
                <div className="hero-container">
                    <span className="hero-badge">✨ AI-POWERED SELF-REFLECTION</span>
                    <h1 className="hero-title">
                        Discover the patterns of your{' '}
                        <span className="gradient-text">inner world.</span>
                    </h1>
                    <p className="hero-subtitle">
                        MindMirror uses gentle AI to help you uncover emotional insights through
                        daily reflection. A private space to think, speak, and understand.
                    </p>
                    <div className="hero-ctas">
                        <Link to="/register" className="btn-hero-primary">
                            Begin Your Journey
                        </Link>
                        <a href="#features" className="btn-hero-secondary">
                            See the Demo
                        </a>
                    </div>
                </div>
            </section>

            {/* Product Preview Section */}
            <section className="preview-section">
                <div className="preview-container">
                    <div className="preview-card">
                        <div className="preview-mockup">
                            <div className="mockup-header">
                                <div className="mockup-dots">
                                    <span></span><span></span><span></span>
                                </div>
                                <span className="mockup-title">Today's Insights</span>
                            </div>
                            <div className="mockup-content">
                                <div className="mockup-chart">
                                    <div className="chart-bar" style={{ height: '40%' }}></div>
                                    <div className="chart-bar" style={{ height: '65%' }}></div>
                                    <div className="chart-bar" style={{ height: '80%' }}></div>
                                    <div className="chart-bar" style={{ height: '55%' }}></div>
                                    <div className="chart-bar" style={{ height: '70%' }}></div>
                                    <div className="chart-bar" style={{ height: '45%' }}></div>
                                    <div className="chart-bar" style={{ height: '60%' }}></div>
                                </div>
                                <div className="mockup-emotions">
                                    <span className="emotion-pill calm">Calm</span>
                                    <span className="emotion-pill hope">Hope</span>
                                    <span className="emotion-pill gratitude">Gratitude</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="features-section">
                <div className="features-container">
                    <h2 className="section-title">Mirror your mind</h2>
                    <p className="section-subtitle">
                        Tools designed to help you explore your mind. Understand patterns or focus on daily awareness.
                    </p>
                    <div className="features-grid">
                        <div className="feature-card">
                            <div className="feature-icon">🧠</div>
                            <h3 className="feature-title">AI Insights</h3>
                            <p className="feature-description">
                                Our AI analyzes text for emotional patterns, triggers, and growth areas in your reflections.
                            </p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">🎙️</div>
                            <h3 className="feature-title">Voice Journaling</h3>
                            <p className="feature-description">
                                Don't like writing? Simply speak your mind. We capture the nuance and tone of your voice.
                            </p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">📊</div>
                            <h3 className="feature-title">Pattern Tracking</h3>
                            <p className="feature-description">
                                Visualize your emotional journey over weeks and months to understand yourself better.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* How it Works Section */}
            <section id="how-it-works" className="path-section">
                <div className="path-container">
                    <div className="path-content">
                        <h2 className="section-title">
                            The path to self-awareness,{' '}
                            <span className="gradient-text">simplified.</span>
                        </h2>
                        <div className="path-steps">
                            <div className="path-step">
                                <span className="step-number">1</span>
                                <div className="step-content">
                                    <h4>Take a moment</h4>
                                    <p>Find a quiet moment. Let your thoughts settle and begin by slowly feeling.</p>
                                </div>
                            </div>
                            <div className="path-step">
                                <span className="step-number">2</span>
                                <div className="step-content">
                                    <h4>Reflect naturally</h4>
                                    <p>Write or speak. Answer simple prompts designed to bring out the noise.</p>
                                </div>
                            </div>
                            <div className="path-step">
                                <span className="step-number">3</span>
                                <div className="step-content">
                                    <h4>Gain perspective</h4>
                                    <p>Receive mindful "Mirror" summary of your emotional trends and insights.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="path-preview">
                        <div className="path-mockup">
                            <div className="mockup-prompt">
                                <p className="prompt-text">"What's been on your mind today?"</p>
                                <div className="prompt-input">
                                    <span className="input-placeholder">Share your thoughts...</span>
                                </div>
                                <button className="prompt-btn">Start Reflecting</button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Privacy Section */}
            <section id="privacy" className="privacy-section">
                <div className="privacy-container">
                    <span className="privacy-badge">🔒 PRIVACY FIRST</span>
                    <h2 className="section-title">Your thoughts are yours alone.</h2>
                    <p className="section-subtitle">
                        We believe emotional reflection is sacred. MindMirror prioritizes end-to-end encryption.
                        Your data is never sold, and our AI is designed to analyze patterns without storing personal identifiers.
                    </p>
                    <div className="privacy-badges">
                        <div className="privacy-pill">
                            <span className="pill-icon">🔐</span>
                            <span>End-to-end encrypted</span>
                        </div>
                        <div className="privacy-pill">
                            <span className="pill-icon">🚫</span>
                            <span>No data selling</span>
                        </div>
                        <div className="privacy-pill">
                            <span className="pill-icon">💾</span>
                            <span>Local storage</span>
                        </div>
                        <div className="privacy-pill">
                            <span className="pill-icon">🤖</span>
                            <span>Anonymized AI</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Final CTA Section */}
            <section className="cta-section">
                <div className="cta-container">
                    <div className="cta-card">
                        <h2 className="cta-title">
                            Start your reflection journey{' '}
                            <span className="gradient-text">today.</span>
                        </h2>
                        <p className="cta-subtitle">
                            Join thousands of others using MindMirror to find clarity in the chaos of daily life.
                        </p>
                        <div className="cta-actions">
                            <Link to="/register" className="btn-cta-primary">
                                Get Started for Free
                            </Link>
                            <span className="cta-note">No credit card required</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="landing-footer">
                <div className="footer-container">
                    <div className="footer-logo">
                        <span className="logo-icon">🪞</span>
                        <span>MindMirror</span>
                    </div>
                    <div className="footer-links">
                        <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">Twitter</a>
                        <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">Instagram</a>
                        <a href="#privacy">Privacy Policy</a>
                        <a href="#privacy">Terms of Service</a>
                    </div>
                    <p className="footer-copy">© 2026 MindMirror. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}
