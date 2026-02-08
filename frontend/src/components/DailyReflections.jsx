import { Link } from 'react-router-dom';
import './DailyReflections.css';

export default function DailyReflections({ reflections = [] }) {
    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric'
        });
    };

    if (reflections.length === 0) {
        return (
            <section className="daily-reflections">
                <h2 className="section-title">Daily Reflections</h2>
                <div className="reflections-empty">
                    <p>No reflections yet. Start your first one today.</p>
                </div>
            </section>
        );
    }

    return (
        <section className="daily-reflections">
            <h2 className="section-title">Daily Reflections</h2>
            <div className="reflections-stack">
                {reflections.map((reflection) => (
                    <Link
                        key={reflection.id}
                        to={`/daily/${reflection.date}`}
                        className="reflection-card"
                    >
                        <div className="reflection-date">
                            {formatDate(reflection.date)}
                        </div>
                        <div className="reflection-emotion">
                            {reflection.primaryEmotion || 'Processing...'}
                        </div>
                        <div className="reflection-type">
                            {reflection.inputType === 'voice' ? 'Voice reflection' : 'Text reflection'}
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    );
}
