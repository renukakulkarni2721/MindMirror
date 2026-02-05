import './QuickStatCard.css';

export default function QuickStatCard({ icon, title, subtitle, trend }) {
    return (
        <div className="quick-stat-card">
            <div className="stat-icon">{icon}</div>
            <div className="stat-content">
                <span className="stat-title">{title}</span>
                {subtitle && <span className="stat-subtitle">{subtitle}</span>}
            </div>
            {trend && <div className="stat-trend">{trend}</div>}
            <span className="stat-arrow">›</span>
        </div>
    );
}
