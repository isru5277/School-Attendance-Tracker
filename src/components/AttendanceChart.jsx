import { formatDate } from '../utils/date.js';

const chartColors = { present: '#16A34A', absent: '#DC2626', late: '#EA580C', excused: '#7C3AED' };

export default function AttendanceChart({ dates, records, compact = false }) {
  const width = 720;
  const height = compact ? 190 : 250;
  const padding = { top: 16, right: 12, bottom: 34, left: 36 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const daily = dates.map((date) => {
    const onDay = records.filter((record) => record.date === date);
    const count = (status) => onDay.filter((record) => record.status === status).length;
    return { date, present: count('present'), absent: count('absent'), late: count('late'), excused: count('excused'), total: onDay.length };
  });
  const max = Math.max(4, ...daily.map((day) => day.total));
  const x = (index) => padding.left + (daily.length <= 1 ? plotWidth / 2 : (index * plotWidth) / (daily.length - 1));
  const y = (value) => padding.top + plotHeight - (value / max) * plotHeight;
  const path = (key) => daily.map((day, index) => `${index ? 'L' : 'M'} ${x(index)} ${y(day[key])}`).join(' ');

  return (
    <div className="chart-wrap">
      <div className="chart-legend">
        {Object.entries(chartColors).map(([name, color]) => <span key={name}><i style={{ backgroundColor: color }} />{name[0].toUpperCase() + name.slice(1)}</span>)}
      </div>
      <svg className="attendance-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Attendance by date chart">
        {[0, 0.25, 0.5, 0.75, 1].map((fraction) => {
          const value = Math.round(max * fraction);
          const lineY = y(value);
          return <g key={fraction}><line x1={padding.left} y1={lineY} x2={width - padding.right} y2={lineY} stroke="#E2E8F0" strokeDasharray="3 5" /><text x={padding.left - 10} y={lineY + 4} textAnchor="end" className="chart-axis-text">{value}</text></g>;
        })}
        {Object.keys(chartColors).map((status) => <path key={status} d={path(status)} fill="none" stroke={chartColors[status]} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />)}
        {daily.map((day, index) => <g key={day.date}>
          {Object.keys(chartColors).map((status) => <circle key={status} cx={x(index)} cy={y(day[status])} r="3.5" fill="#FFFFFF" stroke={chartColors[status]} strokeWidth="2" />)}
          {(daily.length <= 10 || index === 0 || index === daily.length - 1 || index % Math.ceil(daily.length / 6) === 0) && <text x={x(index)} y={height - 8} textAnchor="middle" className="chart-axis-text">{formatDate(day.date, { month: 'short', day: 'numeric' })}</text>}
        </g>)}
      </svg>
    </div>
  );
}
