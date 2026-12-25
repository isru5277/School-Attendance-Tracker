import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Check, CheckCheck, ClipboardCheck } from 'lucide-react';
import StatusBadge from '../components/StatusBadge.jsx';
import { ATTENDANCE_STATUSES, getAttendanceAvailability, isSchoolDay, useAttendance } from '../context/AttendanceContext.jsx';
import { formatDate, toDateInputValue } from '../utils/date.js';

export default function AttendancePage() {
  const { students, records, saveAttendanceBatch, settings } = useAttendance();
  const [date, setDate] = useState(toDateInputValue());
  const [draft, setDraft] = useState({});
  const [saved, setSaved] = useState(false);
  const savedRecords = useMemo(() => records.filter((record) => record.date === date), [records, date]);
  const statuses = ATTENDANCE_STATUSES.filter((status) => settings.statuses[status]);
  const today = toDateInputValue();
  const schoolDay = isSchoolDay(date, settings);
  const availability = getAttendanceAvailability(date, settings);
  const saveBlocked = !schoolDay || availability !== 'open';
  const saveHint = !schoolDay
    ? 'Attendance is not recorded on this day.'
    : availability === 'not-open'
      ? `Attendance opens at ${settings.attendanceStart}.`
      : availability === 'closed'
        ? `Attendance closed at ${settings.attendanceClose}.`
        : '';

  useEffect(() => {
    const savedByStudent = new Map(savedRecords.map((record) => [record.studentId, record.status]));
    let defaultStatus = settings.defaultStatus;
    if (date === today && defaultStatus === 'present' && settings.statuses.late) {
      const now = new Date();
      const nowMinutes = now.getHours() * 60 + now.getMinutes();
      const [hours, minutes] = settings.lateAfter.split(':').map(Number);
      if (nowMinutes >= hours * 60 + minutes) defaultStatus = 'late';
    }
    setDraft(Object.fromEntries(students.map((student) => [student.id, savedByStudent.get(student.id) || defaultStatus])));
  }, [date, savedRecords, settings, students, today]);

  function mark(studentId, status) {
    setDraft((current) => ({ ...current, [studentId]: status }));
    setSaved(false);
  }

  function markAllPresent() {
    setDraft(Object.fromEntries(students.map((student) => [student.id, 'present'])));
    setSaved(false);
  }

  function save() {
    if (saveBlocked) return;
    saveAttendanceBatch(date, Object.entries(draft).map(([studentId, status]) => ({ studentId, status })));
    setSaved(true);
  }

  const markedCount = Object.keys(draft).length;
  const latestDates = [...new Set(records.map((record) => record.date))].sort((a, b) => b.localeCompare(a)).slice(0, 5);

  return (
    <div className="page-stack">
      <section className="panel attendance-toolbar">
        <div className="attendance-date-block"><span className="date-icon"><CalendarDays size={19} /></span><div><strong>Attendance register</strong><span>Record each student’s attendance for the selected date.</span></div></div>
        <label className="date-input-wrap"><span>Date</span><input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
      </section>
      <section className="panel register-panel">
        <div className="register-heading">
          <div><h2>{formatDate(date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</h2><p>{students.length} students <span>·</span> {markedCount} marked</p></div>
          <div className="register-actions">{settings.statuses.present && <button className="button button-secondary mark-all-present" onClick={markAllPresent}><CheckCheck size={16} /> Mark all present</button>}<button className="button button-primary" onClick={save} disabled={saveBlocked}><Check size={16} /> Save attendance</button></div>
        </div>
        <div className="table-scroll">
          <table><thead><tr><th>Student</th><th>Student ID</th><th>Class</th><th>Attendance status</th></tr></thead>
            <tbody>{students.map((student, index) => <tr key={student.id}>
              <td><div className="person-cell"><span className={`person-avatar avatar-${index % 5}`}>{student.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</span><strong>{student.name}</strong></div></td>
              <td className="muted-cell">{student.id}</td><td>{student.className}</td>
              <td><div className="attendance-cell"><div className="status-options" role="group" aria-label={`Attendance status for ${student.name}`}>
                {statuses.map((status) => <button key={status} className={`status-option${draft[student.id] === status ? ` status-option-${status} selected` : ''}`} onClick={() => mark(student.id, status)} aria-pressed={draft[student.id] === status}>{status[0].toUpperCase() + status.slice(1)}</button>)}
              </div><span className="mobile-status-badge"><StatusBadge status={draft[student.id]} /></span></div></td>
            </tr>)}</tbody>
          </table>
          {!students.length && <div className="empty-state">Add students to your directory before taking attendance.</div>}
        </div>
        <div className="register-footer"><span><ClipboardCheck size={16} /> {saveHint || 'Attendance is saved separately for each date.'}</span>{saved && <strong className="saved-message"><Check size={15} /> Attendance saved</strong>}</div>
      </section>
      <section className="panel history-panel">
        <div className="panel-heading"><div><h2>Recent attendance history</h2><p>Quickly revisit recently recorded days</p></div></div>
        {latestDates.length ? <div className="history-list">{latestDates.map((historyDate) => {
          const dayRecords = records.filter((record) => record.date === historyDate);
          const counts = Object.fromEntries(ATTENDANCE_STATUSES.map((status) => [status, dayRecords.filter((record) => record.status === status).length]));
          return <button key={historyDate} className={`history-item${date === historyDate ? ' history-item-active' : ''}`} onClick={() => setDate(historyDate)}>
            <span className="history-calendar"><CalendarDays size={17} /></span><span className="history-date"><strong>{formatDate(historyDate, { weekday: 'short', month: 'short', day: 'numeric' })}</strong><small>{dayRecords.length} of {students.length} students marked</small></span>
            <span className="history-counts"><span className="history-present">{counts.present} present</span><span className="history-absent">{counts.absent} absent</span><span className="history-late">{counts.late} late</span><span className="history-excused">{counts.excused} excused</span></span>
          </button>;
        })}</div> : <div className="empty-state">No attendance history yet. Save your first register above.</div>}
      </section>
    </div>
  );
}
