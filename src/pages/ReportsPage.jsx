import { useEffect, useMemo, useState } from 'react';
import { Download, FileBarChart2 } from 'lucide-react';
import AttendanceChart from '../components/AttendanceChart.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useAttendance } from '../context/AttendanceContext.jsx';
import { getDateRange, toDateInputValue } from '../utils/date.js';

const periods = [
  { id: 'day', label: 'Daily' },
  { id: 'week', label: 'Weekly' },
  { id: 'month', label: 'Monthly' },
];

function daysBetween(start, end) {
  const dates = [];
  const cursor = new Date(`${start}T12:00:00`);
  const last = new Date(`${end}T12:00:00`);
  while (cursor <= last && dates.length < 32) {
    dates.push(toDateInputValue(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return dates;
}

export default function ReportsPage() {
  const { students, records } = useAttendance();
  const [period, setPeriod] = useState('week');
  const [referenceDate, setReferenceDate] = useState(toDateInputValue());
  const [range, setRange] = useState(() => getDateRange('week'));

  useEffect(() => {
    const reference = new Date(`${referenceDate}T12:00:00`);
    if (period === 'day') setRange({ start: referenceDate, end: referenceDate });
    else setRange(getDateRange(period, reference));
  }, [period, referenceDate]);

  const filtered = useMemo(() => records.filter((record) => record.date >= range.start && record.date <= range.end), [records, range]);
  const reportDates = daysBetween(range.start, range.end);
  const reportSummary = {
    present: filtered.filter((record) => record.status === 'present').length,
    absent: filtered.filter((record) => record.status === 'absent').length,
    late: filtered.filter((record) => record.status === 'late').length,
    excused: filtered.filter((record) => record.status === 'excused').length,
  };
  const marked = reportSummary.present + reportSummary.absent + reportSummary.late + reportSummary.excused;
  const attendanceRate = marked ? Math.round(((reportSummary.present + reportSummary.late) / marked) * 100) : 0;
  const latestStatus = new Map([...filtered].sort((a, b) => a.date.localeCompare(b.date)).map((record) => [record.studentId, record]));

  function downloadCsv() {
    const rows = [['Student ID', 'Student name', 'Class', 'Department', 'Present', 'Absent', 'Late', 'Excused', 'Attendance %']];
    students.forEach((student) => {
      const studentRecords = filtered.filter((record) => record.studentId === student.id);
      const present = studentRecords.filter((record) => record.status === 'present').length;
      const absent = studentRecords.filter((record) => record.status === 'absent').length;
      const late = studentRecords.filter((record) => record.status === 'late').length;
      const excused = studentRecords.filter((record) => record.status === 'excused').length;
      const total = present + absent + late + excused;
      rows.push([student.id, student.name, student.className, student.department, present, absent, late, excused, total ? `${Math.round(((present + late) / total) * 100)}%` : '—']);
    });
    const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\r\n');
    const link = document.createElement('a');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    link.href = url;
    link.download = `attendance-${period}-${range.start}.csv`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="page-stack">
      <section className="panel reports-controls">
        <div className="period-tabs" role="group" aria-label="Report period">{periods.map((option) => <button key={option.id} className={`period-tab${period === option.id ? ' period-tab-active' : ''}`} onClick={() => setPeriod(option.id)}>{option.label}</button>)}</div>
        <label className="date-input-wrap"><span>{period === 'day' ? 'Report date' : 'Based on date'}</span><input type="date" value={referenceDate} onChange={(event) => setReferenceDate(event.target.value)} /></label>
        <button className="button button-secondary export-button" onClick={downloadCsv}><Download size={16} /> Export CSV</button>
      </section>
      <section className="report-period-note"><FileBarChart2 size={17} /><span>Showing {period} report from <strong>{range.start}</strong> to <strong>{range.end}</strong></span></section>
      <section className="stats-grid report-stats">
        <article className="stat-card"><div className="stat-card-top"><span className="stat-label">Attendance rate</span><span className="stat-icon stat-icon-blue"><FileBarChart2 size={19} /></span></div><div className="stat-value">{attendanceRate}%</div><div className="stat-note">{marked} attendance records</div></article>
        <article className="stat-card"><div className="stat-card-top"><span className="stat-label">Present</span><span className="stat-icon stat-icon-green">✓</span></div><div className="stat-value">{reportSummary.present}</div><div className="stat-note">Marked as present</div></article>
        <article className="stat-card"><div className="stat-card-top"><span className="stat-label">Absent</span><span className="stat-icon stat-icon-red">–</span></div><div className="stat-value">{reportSummary.absent}</div><div className="stat-note">Marked as absent</div></article>
        <article className="stat-card"><div className="stat-card-top"><span className="stat-label">Late</span><span className="stat-icon stat-icon-orange">↗</span></div><div className="stat-value">{reportSummary.late}</div><div className="stat-note">Late arrivals</div></article>
        <article className="stat-card"><div className="stat-card-top"><span className="stat-label">Excused</span><span className="stat-icon stat-icon-purple">✓</span></div><div className="stat-value">{reportSummary.excused}</div><div className="stat-note">Excused absences</div></article>
      </section>
      <section className="panel chart-panel report-chart-panel">
        <div className="panel-heading"><div><h2>Attendance trends</h2><p>Student attendance status over the selected period</p></div></div>
        <AttendanceChart dates={reportDates} records={filtered} />
      </section>
      <section className="panel report-table-panel">
        <div className="panel-heading"><div><h2>Individual student report</h2><p>Attendance percentage is based on recorded days. Late counts as attended.</p></div></div>
        <div className="table-scroll"><table><thead><tr><th>Student</th><th>Class</th><th>Present</th><th>Absent</th><th>Late</th><th>Excused</th><th>Attendance rate</th><th>Latest status</th></tr></thead>
          <tbody>{students.map((student, index) => {
            const studentRecords = filtered.filter((record) => record.studentId === student.id);
            const present = studentRecords.filter((record) => record.status === 'present').length;
            const absent = studentRecords.filter((record) => record.status === 'absent').length;
            const late = studentRecords.filter((record) => record.status === 'late').length;
            const excused = studentRecords.filter((record) => record.status === 'excused').length;
            const total = present + absent + late + excused;
            const percentage = total ? Math.round(((present + late) / total) * 100) : null;
            return <tr key={student.id}><td><div className="person-cell"><span className={`person-avatar avatar-${index % 5}`}>{student.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</span><div className="report-student-name"><strong>{student.name}</strong><small>{student.id}</small></div></div></td><td>{student.className}</td><td>{present}</td><td>{absent}</td><td>{late}</td><td>{excused}</td><td>{percentage === null ? <span className="muted-cell">No records</span> : <div className="percentage-cell"><strong>{percentage}%</strong><span className="percentage-track"><i style={{ width: `${percentage}%` }} /></span></div>}</td><td><StatusBadge status={latestStatus.get(student.id)?.status} /></td></tr>;
          })}</tbody>
        </table>{!students.length && <div className="empty-state">No students in the directory.</div>}</div>
      </section>
    </div>
  );
}
