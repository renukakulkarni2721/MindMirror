import './InsightChart.css';

export default function InsightChart({ data = [] }) {
    // Default placeholder data if none provided
    const chartData = data.length > 0 ? data : [
        { value: 30, color: 'pink' },
        { value: 50, color: 'purple' },
        { value: 40, color: 'pink' },
        { value: 70, color: 'purple' },
        { value: 60, color: 'purple' },
        { value: 85, color: 'purple' },
        { value: 75, color: 'purple' },
    ];

    const maxValue = Math.max(...chartData.map(d => d.value));

    return (
        <div className="insight-chart-container">
            <h3 className="chart-title">Insight & Trends</h3>
            <div className="chart-bars">
                {chartData.map((item, index) => (
                    <div
                        key={index}
                        className={`chart-bar ${item.color}`}
                        style={{ height: `${(item.value / maxValue) * 100}%` }}
                    >
                        <div className="bar-glow"></div>
                    </div>
                ))}
            </div>
        </div>
    );
}
