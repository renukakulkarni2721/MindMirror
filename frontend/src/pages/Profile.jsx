import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { updateProfile } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import Disclaimer from '../components/Disclaimer';
import './Profile.css';

// Field options
const GENDER_OPTIONS = [
    { value: '', label: 'Select...' },
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'non-binary', label: 'Non-binary' },
    { value: 'prefer-not-to-say', label: 'Prefer not to say' }
];

const AGE_RANGE_OPTIONS = [
    { value: '', label: 'Select...' },
    { value: 'under-18', label: 'Under 18' },
    { value: '18-24', label: '18-24' },
    { value: '25-34', label: '25-34' },
    { value: '35-44', label: '35-44' },
    { value: '45+', label: '45+' }
];

export default function Profile() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    // Profile data state
    const [profileData, setProfileData] = useState({
        name: '',
        gender: '',
        ageRange: '',
        country: ''
    });
    const [isLoading, setIsLoading] = useState(true);

    // Edit mode state
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState({});
    const [isSaving, setIsSaving] = useState(false);

    // Load profile data from Firestore
    useEffect(() => {
        const loadProfile = async () => {
            if (!user) return;

            try {
                const userRef = doc(db, 'users', user.uid);
                const userDoc = await getDoc(userRef);

                if (userDoc.exists()) {
                    const data = userDoc.data();
                    setProfileData({
                        name: data.name || user.displayName || '',
                        gender: data.gender || '',
                        ageRange: data.ageRange || '',
                        country: data.country || ''
                    });
                } else {
                    // Initialize with Firebase Auth data
                    setProfileData({
                        name: user.displayName || '',
                        gender: '',
                        ageRange: '',
                        country: ''
                    });
                }
            } catch (error) {
                console.error('Error loading profile:', error);
            } finally {
                setIsLoading(false);
            }
        };

        loadProfile();
    }, [user]);

    const handleLogout = async () => {
        setIsLoggingOut(true);
        const result = await logout();
        if (result.success) {
            navigate('/login');
        }
        setIsLoggingOut(false);
    };

    const handleDeleteAccount = () => {
        alert('Account deletion would be implemented here. For now, please contact support.');
        setShowDeleteConfirm(false);
    };

    const handleEditToggle = () => {
        if (isEditing) {
            // Cancel editing - reset to saved data
            setEditData({});
        } else {
            // Start editing - copy current data
            setEditData({ ...profileData });
        }
        setIsEditing(!isEditing);
    };

    const handleSave = async () => {
        if (!user) return;

        setIsSaving(true);
        try {
            // Update Firebase Auth display name if changed
            if (editData.name !== profileData.name && editData.name.trim()) {
                await updateProfile(user, { displayName: editData.name.trim() });
            }

            // Update Firestore profile
            const userRef = doc(db, 'users', user.uid);
            await setDoc(userRef, {
                name: editData.name?.trim() || profileData.name,
                email: user.email,
                gender: editData.gender || null,
                ageRange: editData.ageRange || null,
                country: editData.country?.trim() || null,
                lastActive: new Date()
            }, { merge: true });

            // Update local state
            setProfileData({
                name: editData.name?.trim() || profileData.name,
                gender: editData.gender || '',
                ageRange: editData.ageRange || '',
                country: editData.country?.trim() || ''
            });

            setIsEditing(false);
            setEditData({});
        } catch (error) {
            console.error('Failed to update profile:', error);
        } finally {
            setIsSaving(false);
        }
    };

    const getInitials = () => {
        const name = profileData.name || user?.displayName;
        if (name) {
            return name.split(' ').map(n => n[0]).join('').toUpperCase();
        }
        return user?.email?.[0]?.toUpperCase() || '?';
    };

    const getMemberSince = () => {
        if (user?.metadata?.creationTime) {
            const date = new Date(user.metadata.creationTime);
            return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        }
        return 'Recently';
    };

    const getDisplayValue = (value, options) => {
        if (!value) return '—';
        const option = options.find(o => o.value === value);
        return option ? option.label : value;
    };

    if (isLoading) {
        return (
            <div className="profile-page">
                <div className="profile-container">
                    <div className="profile-loading">Loading profile...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="profile-page">
            <div className="profile-container">
                <header className="profile-header fade-in">
                    <h1>Profile</h1>
                </header>

                <div className="profile-content">
                    {/* User Info Card */}
                    <section className="user-card slide-up">
                        <div className="user-card-main">
                            <div className="avatar-large">
                                {user?.photoURL ? (
                                    <img src={user.photoURL} alt="Profile" />
                                ) : (
                                    <span>{getInitials()}</span>
                                )}
                            </div>
                            <div className="user-info">
                                {isEditing ? (
                                    <input
                                        type="text"
                                        className="edit-input"
                                        value={editData.name || ''}
                                        onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                                        placeholder="Your name"
                                        autoFocus
                                    />
                                ) : (
                                    <h2>{profileData.name || 'MindMirror User'}</h2>
                                )}
                                <p className="user-email">{user?.email}</p>
                                <p className="member-since">Member since {getMemberSince()}</p>
                            </div>
                        </div>

                        {/* Extended Profile Fields */}
                        <div className="profile-fields">
                            <div className="profile-field">
                                <label className="field-label">Gender</label>
                                {isEditing ? (
                                    <select
                                        className="edit-select"
                                        value={editData.gender || ''}
                                        onChange={(e) => setEditData({ ...editData, gender: e.target.value })}
                                    >
                                        {GENDER_OPTIONS.map(opt => (
                                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                                        ))}
                                    </select>
                                ) : (
                                    <span className="field-value">{getDisplayValue(profileData.gender, GENDER_OPTIONS)}</span>
                                )}
                            </div>

                            <div className="profile-field">
                                <label className="field-label">Age Range</label>
                                {isEditing ? (
                                    <select
                                        className="edit-select"
                                        value={editData.ageRange || ''}
                                        onChange={(e) => setEditData({ ...editData, ageRange: e.target.value })}
                                    >
                                        {AGE_RANGE_OPTIONS.map(opt => (
                                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                                        ))}
                                    </select>
                                ) : (
                                    <span className="field-value">{getDisplayValue(profileData.ageRange, AGE_RANGE_OPTIONS)}</span>
                                )}
                            </div>

                            <div className="profile-field">
                                <label className="field-label">Country</label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        className="edit-input"
                                        value={editData.country || ''}
                                        onChange={(e) => setEditData({ ...editData, country: e.target.value })}
                                        placeholder="Your country"
                                    />
                                ) : (
                                    <span className="field-value">{profileData.country || '—'}</span>
                                )}
                            </div>
                        </div>

                        <div className="user-card-actions">
                            {isEditing ? (
                                <>
                                    <button
                                        className="btn-edit-cancel"
                                        onClick={handleEditToggle}
                                        disabled={isSaving}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        className="btn-edit-save"
                                        onClick={handleSave}
                                        disabled={isSaving}
                                    >
                                        {isSaving ? 'Saving...' : 'Save Info'}
                                    </button>
                                </>
                            ) : (
                                <button className="btn-edit" onClick={handleEditToggle}>
                                    Edit Profile
                                </button>
                            )}
                        </div>
                    </section>

                    {/* Data Notice */}
                    <section className="notice-card slide-up">
                        <div className="notice-icon">🔒</div>
                        <div className="notice-content">
                            <h3>Your Privacy</h3>
                            <p>
                                Your reflections are stored securely and are only accessible to you.
                                We use a <strong>7-day rolling cycle</strong> for data retention,
                                meaning older reflections are automatically removed to protect your privacy.
                            </p>
                        </div>
                    </section>

                    {/* App Info */}
                    <section className="info-section slide-up">
                        <h3>About MindMirror</h3>
                        <div className="info-grid">
                            <div className="info-item">
                                <span className="info-label">Version</span>
                                <span className="info-value">1.0.0</span>
                            </div>
                            <div className="info-item">
                                <span className="info-label">Data Retention</span>
                                <span className="info-value">7 days</span>
                            </div>
                            <div className="info-item">
                                <span className="info-label">AI Model</span>
                                <span className="info-value">Gemini</span>
                            </div>
                        </div>
                    </section>

                    {/* Actions */}
                    <section className="actions-section slide-up">
                        <button
                            className="btn-logout"
                            onClick={handleLogout}
                            disabled={isLoggingOut}
                        >
                            {isLoggingOut ? 'Signing out...' : 'Sign Out'}
                        </button>

                        <button
                            className="btn-delete"
                            onClick={() => setShowDeleteConfirm(true)}
                        >
                            Delete Account
                        </button>
                    </section>

                    <Disclaimer />
                </div>

                {/* Delete Confirmation Modal */}
                {showDeleteConfirm && (
                    <div className="modal-overlay" onClick={() => setShowDeleteConfirm(false)}>
                        <div className="modal-content" onClick={e => e.stopPropagation()}>
                            <h3>Delete Account?</h3>
                            <p>
                                This will permanently delete your account and all your reflections.
                                This action cannot be undone.
                            </p>
                            <div className="modal-actions">
                                <button
                                    className="btn-modal-cancel"
                                    onClick={() => setShowDeleteConfirm(false)}
                                >
                                    Cancel
                                </button>
                                <button
                                    className="btn-modal-danger"
                                    onClick={handleDeleteAccount}
                                >
                                    Delete Account
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
