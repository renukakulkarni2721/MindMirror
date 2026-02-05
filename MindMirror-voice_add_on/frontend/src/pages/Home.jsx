import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import WeeklyInsights from '../components/WeeklyInsights';
import DailyReflections from '../components/DailyReflections';
import EmotionalTimeline from '../components/EmotionalTimeline';
import LoadingSpinner from '../components/LoadingSpinner';
import './Home.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function Home() {
    const { user } = useAuth();
    const [recentReflections, setRecentReflections] = useState([]);
    const [weeklyData, setWeeklyData] = useState(null);
    const [loading, setLoading] = useState(true);

    // Get time-based greeting
    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good morning';
        if (hour < 17) return 'Good afternoon';
        return 'Good evening';
    };

    const greeting = getGreeting();
    const today = new Date().toISOString().split('T')[0];

    useEffect(() => {
        const fetchData = async () => {
            if (!user) return;

            try {
                // Fetch recent reflections
                const reflectionsRes = await fetch(`${API_URL}/reflections/${user.uid}?limit=14`);
                if (reflectionsRes.ok) {
                    const reflectionsData = await reflectionsRes.json();
                    if (reflectionsData.success) {
                        setRecentReflections(reflectionsData.reflections || []);
                    }
                }

                // Fetch weekly analysis
                const weeklyRes = await fetch(`${API_URL}/analyze-weekly`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ userId: user.uid })
                });
                if (weeklyRes.ok) {
                    const data = await weeklyRes.json();
                    setWeeklyData(data);
                }
            } catch (err) {
                console.error('Failed to fetch data:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user, today]);

    if (loading) {
        return (
            <div className="home-page">
                <Navbar />
                <div className="home-loading">
                    <LoadingSpinner message="Loading your space..." />
                </div>
            </div>
        );
    }

    const userName = user?.displayName?.split(' ')[0] || 'there';
    const currentDate = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric'
    });

    return (
        <div className="home-page">
            <Navbar />

            <main className="home-content">
                {/* Greeting Section */}
                <section className="greeting-section fade-in">
                    <h1 className="greeting-text">
                        {greeting}, {userName}
                    </h1>
                    <p className="greeting-meta">{currentDate}</p>
                </section>

                {/* Primary CTA Card */}
                <Link to="/reflect" className="primary-cta slide-up">
                    <div className="cta-icon-container">
                        <svg className="cta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <path d="M16 3H8a2 2 0 0 0-2 2v16l6-3 6 3V5a2 2 0 0 0-2-2z" />
                        </svg>
                    </div>
                    <div className="cta-content">
                        <h2>Write today's reflection</h2>
                        <p>Take a moment to check in with yourself</p>
                    </div>
                    <span className="cta-arrow">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M9 18l6-6-6-6" />
                        </svg>
                    </span>
                </Link>

                {/* Weekly Insights */}
                <WeeklyInsights
                    reflections={recentReflections}
                    weeklyData={weeklyData}
                />

                {/* Daily Reflections */}
                <DailyReflections reflections={recentReflections.slice(0, 7)} />

                {/* Emotional History */}
                <EmotionalTimeline reflections={recentReflections} />
            </main>
        </div>
    );
}
