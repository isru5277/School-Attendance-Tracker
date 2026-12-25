import { ArrowRight, CalendarCheck2, Clock3, GraduationCap, UserRoundX } from 'lucide-react';
import { Link } from 'react-router-dom';
import AttendanceChart from '../components/AttendanceChart.jsx';
import StatCard from '../components/StatCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useAttendance } from '../context/AttendanceContext.jsx';
import { useAttendanceSummary } from '../hooks/useAttendanceSummary.js';
import { formatDate, getRecentDates, toDateInputValue } from '../utils/date.js';

export default function DashboardPage() {
  const { students, records } = useAttendance();
  const today = toDateInputValue();
  const todayRecords = records.filter((record) => record.date === today);
  const summary = useAttendanceSummary(students, todayRecords);
  const recentDates = getRecentDates(7);
  const recentActivity = [...records].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 6);

  return (
    <div className="page-stack">
      <section className="stats-grid">
        <StatCard label="Total students" value={summary.total} note="Enrolled this school year" icon={GraduationCap} tone="blue" />
        <StatCard label="Present today" value={summary.present} note="Checked in for today" icon={CalendarCheck2} tone="green" footnote={`${summary.total ? Math.round((summary.present / summary.total) * 100) : 0}% of students`} />
        <StatCard label="Absent today" value={summary.absent} note="Not in class today" icon={UserRoundX} tone="red" />
        <StatCard label="Late arrivals" value={summary.late} note="Arrived after start time" icon={Clock3} tone="orange" />
      </section>

      <section className="content-grid dashboard-grid">
        <article className="panel chart-panel">
          <div className="panel-heading">
            <div><h2>Attendance overview</h2><p>Daily attendance activity over the last 7 days</p></div>
            <Link className="subtle-link" to="/reports">View reports <ArrowRight size={15} /></Link>
          </div>
          <AttendanceChart dates={recentDates} records={records} compact />
          <div className="chart-summary"><span><i className="summary-dot summary-dot-blue" />Attendance rate</span><strong>{summary.percentage}% <small>today</small></strong></div>
        </article>
        <article className="panel breakdown-panel">
          <div className="panel-heading"><div><h2>Today’s snapshot</h2><p>Attendance by status</p></div></div>
          <div className="donut-wrap">
            <div className="donut-chart">
              <svg className="donut-svg" viewBox="0 0 140 140" aria-hidden="true">
                {(() => {
                  const circumference = 326.73;
                  const segments = [
                    { value: summary.present, className: 'donut-segment-present' },
                    { value: summary.late, className: 'donut-segment-late' },
                    { value: summary.absent, className: 'donut-segment-absent' },
                    { value: summary.excused, className: 'donut-segment-excused' },
                  ];
                  let offset = 0;
                  return <>
                    <circle className="donut-track" cx="70" cy="70" r="52" />
                    {segments.map(({ value, className }) => {
                      const length = summary.total ? (value / summary.total) * circumference : 0;
                      const segment = <circle key={className} className={`donut-segment ${className}`} cx="70" cy="70" r="52" strokeDasharray={`${length} ${circumference - length}`} strokeDashoffset={-offset} />;
                      offset += length;
                      return segment;
                    })}
                  </>;
                })()}
              </svg>
              <div className="donut-center"><strong>{summary.percentage}%</strong><span>attendance</span></div>
            </div>
          </div>
          <div className="snapshot-legend">
            <div><span className="legend-name"><i className="legend-present" />Present</span><strong>{summary.present}</strong></div>
            <div><span className="legend-name"><i className="legend-late" />Late</span><strong>{summary.late}</strong></div>
            <div><span className="legend-name"><i className="legend-absent" />Absent</span><strong>{summary.absent}</strong></div>
            <div><span className="legend-name"><i className="legend-excused" />Excused</span><strong>{summary.excused}</strong></div>
            <div><span className="legend-name"><i className="legend-unmarked" />Not marked</span><strong>{summary.unmarked}</strong></div>
          </div>
        </article>
      </section>

      <section className="panel activity-panel">
        <div className="panel-heading">
          <div><h2>Recent attendance</h2><p>Latest student check-ins and updates</p></div>
          <Link className="subtle-link" to="/attendance">Take attendance <ArrowRight size={15} /></Link>
        </div>
        {recentActivity.length ? <div className="table-scroll">
          <table><thead><tr><th>Student</th><th>Student ID</th><th>Date</th><th>Status</th></tr></thead>
            <tbody>{recentActivity.map((record) => {
              const student = students.find((item) => item.id === record.studentId);
              if (!student) return null;
              return <tr key={record.id}><td><div className="person-cell"><span className="person-avatar">{student.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</span><strong>{student.name}</strong></div></td><td className="muted-cell">{student.id}</td><td className="muted-cell">{formatDate(record.date)}</td><td><StatusBadge status={record.status} /></td></tr>;
            })}</tbody>
          </table>
        </div> : <div className="empty-state">No attendance records yet. <Link to="/attendance">Take attendance</Link> to get started.</div>}
      </section>
    </div>
  );
}
