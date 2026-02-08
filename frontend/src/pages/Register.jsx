import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import Disclaimer from '../components/Disclaimer';
import LoadingSpinner from '../components/LoadingSpinner';
import './Register.css';

// Field options (shared with Profile)
const GENDER_OPTIONS = [
    { value: '', label: 'Select (optional)...' },
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'non-binary', label: 'Non-binary' },
    { value: 'prefer-not-to-say', label: 'Prefer not to say' }
];

const AGE_RANGE_OPTIONS = [
    { value: '', label: 'Select (optional)...' },
    { value: 'under-18', label: 'Under 18' },
    { value: '18-24', label: '18-24' },
    { value: '25-34', label: '25-34' },
    { value: '35-44', label: '35-44' },
    { value: '45+', label: '45+' }
];

export default function Register() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [agreedToTerms, setAgreedToTerms] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [validationError, setValidationError] = useState('');
    const { register, loginWithGoogle, error, clearError } = useAuth();
    const navigate = useNavigate();

    // Optional profile fields
    const [profileData, setProfileData] = useState({
        name: '',
        gender: '',
        ageRange: '',
        country: ''
    });

    const saveProfileData = async (userId) => {
        try {
            const userRef = doc(db, 'users', userId);
            await setDoc(userRef, {
                name: profileData.name?.trim() || null,
                email: email,
                gender: profileData.gender || null,
                ageRange: profileData.ageRange || null,
                country: profileData.country?.trim() || null,
                createdAt: new Date(),
                lastActive: new Date()
            }, { merge: true });
        } catch (error) {
            console.error('Error saving profile:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setValidationError('');
        clearError();

        // Validation
        if (password !== confirmPassword) {
            setValidationError('Passwords do not match.');
            return;
        }

        if (password.length < 6) {
            setValidationError('Password must be at least 6 characters.');
            return;
        }

        if (!agreedToTerms) {
            setValidationError('Please agree to the privacy notice to continue.');
            return;
        }

        setIsLoading(true);

        const result = await register(email, password);

        if (result.success) {
            await saveProfileData(result.user.uid);
            navigate('/home');
        }

        setIsLoading(false);
    };

    const handleGoogleLogin = async () => {
        if (!agreedToTerms) {
            setValidationError('Please agree to the privacy notice to continue.');
            return;
        }

        setIsLoading(true);
        clearError();

        const result = await loginWithGoogle();

        if (result.success) {
            await saveProfileData(result.user.uid);
            navigate('/home');
        }

        setIsLoading(false);
    };

    const displayError = validationError || error;

    return (
        <div className="register-page page-center">
            <div className="register-container fade-in">
                <div className="register-header">
                    <div className="logo">
                        <span className="logo-icon">🪞</span>
                        <h1>MindMirror</h1>
                    </div>
                    <p className="tagline">Start your reflection journey</p>
                </div>

                <form className="register-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label" htmlFor="email">Email</label>
                        <input
                            id="email"
                            type="email"
                            className="form-input"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            autoComplete="email"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="password">Password</label>
                        <input
                            id="password"
                            type="password"
                            className="form-input"
                            placeholder="At least 6 characters"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            autoComplete="new-password"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="confirmPassword">Confirm Password</label>
                        <input
                            id="confirmPassword"
                            type="password"
                            className="form-input"
                            placeholder="Confirm your password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            autoComplete="new-password"
                        />
                    </div>

                    {/* Optional Profile Fields */}
                    <div className="optional-fields-section">
                        <p className="optional-fields-label">Optional — Tell us about yourself</p>
                        <div className="optional-fields-grid">
                            <div className="form-group">
                                <label className="form-label" htmlFor="name">Full Name</label>
                                <input
                                    id="name"
                                    type="text"
                                    className="form-input"
                                    placeholder="Your name (optional)"
                                    value={profileData.name}
                                    onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                                    autoComplete="name"
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label" htmlFor="gender">Gender</label>
                                <select
                                    id="gender"
                                    className="form-select"
                                    value={profileData.gender}
                                    onChange={(e) => setProfileData({ ...profileData, gender: e.target.value })}
                                >
                                    {GENDER_OPTIONS.map(opt => (
                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label" htmlFor="ageRange">Age Range</label>
                                <select
                                    id="ageRange"
                                    className="form-select"
                                    value={profileData.ageRange}
                                    onChange={(e) => setProfileData({ ...profileData, ageRange: e.target.value })}
                                >
                                    {AGE_RANGE_OPTIONS.map(opt => (
                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label" htmlFor="country">Country / Region</label>
                                <input
                                    id="country"
                                    type="text"
                                    className="form-input"
                                    placeholder="Your country (optional)"
                                    value={profileData.country}
                                    onChange={(e) => setProfileData({ ...profileData, country: e.target.value })}
                                    autoComplete="country"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="privacy-notice">
                        <div className="privacy-icon">🔒</div>
                        <div className="privacy-content">
                            <h4>Your Privacy Matters</h4>
                            <p>
                                Your reflections are private. We use end-to-end encryption and
                                never share your personal data. Audio recordings are processed
                                securely and stored only for your personal use.
                            </p>
                            <p>
                                Reflections are kept for a 7-day rolling cycle to help identify
                                patterns while respecting your privacy.
                            </p>
                        </div>
                    </div>

                    <label className="checkbox-label">
                        <input
                            type="checkbox"
                            checked={agreedToTerms}
                            onChange={(e) => setAgreedToTerms(e.target.checked)}
                        />
                        <span>I understand and agree to the privacy notice</span>
                    </label>

                    {displayError && (
                        <div className="form-error-message">
                            <span>⚠️</span> {displayError}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="btn btn-primary btn-large"
                        disabled={isLoading}
                    >
                        {isLoading ? <LoadingSpinner size="small" /> : 'Create Account'}
                    </button>
                </form>

                <div className="register-divider">
                    <span>or</span>
                </div>

                <button
                    className="btn btn-secondary btn-large google-btn"
                    onClick={handleGoogleLogin}
                    disabled={isLoading}
                >
                    <svg className="google-icon" viewBox="0 0 24 24" width="20" height="20">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                    Continue with Google
                </button>

                <p className="register-footer">
                    Already have an account? <Link to="/login">Sign in</Link>
                </p>

                <Disclaimer variant="subtle" />
            </div>
        </div>
    );
}
