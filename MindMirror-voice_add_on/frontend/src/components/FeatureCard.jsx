import { Link } from 'react-router-dom';
import './FeatureCard.css';

export default function FeatureCard({ icon, label, to }) {
    return (
        <Link to={to} className="feature-card">
            <div className="feature-icon">{icon}</div>
            <span className="feature-label">{label}</span>
            <span className="feature-arrow">›</span>
        </Link>
    );
}
