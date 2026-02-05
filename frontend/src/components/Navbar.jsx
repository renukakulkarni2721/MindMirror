import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import logo from '../assets/mind mirror logo.PNG';
import './Navbar.css';

export default function Navbar() {
    const { user } = useAuth();
    const location = useLocation();

    const userName = user?.displayName?.split(' ')[0] || 'User';

    const navLinks = [
        { path: '/home', label: 'Home' },
        { path: '/reflect', label: 'Journal' },
        { path: '/weekly', label: 'Weekly Insights' },
    ];

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/home" className="navbar-brand">
                    <img src={logo} alt="MindMirror" className="navbar-logo" />
                    <span className="brand-text">MindMirror</span>
                </Link>

                <div className="navbar-links">
                    {navLinks.map(link => (
                        <Link
                            key={link.path}
                            to={link.path}
                            className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}
                        >
                            {link.label}
                        </Link>
                    ))}
                </div>

                <div className="navbar-actions">
                    <Link to="/reflect" className="btn-cta">
                        Start Reflecting
                    </Link>
                    <Link to="/profile" className="navbar-avatar">
                        {user?.photoURL ? (
                            <img src={user.photoURL} alt="Profile" />
                        ) : (
                            <span>{userName[0]?.toUpperCase()}</span>
                        )}
                    </Link>
                </div>
            </div>
        </nav>
    );
}
