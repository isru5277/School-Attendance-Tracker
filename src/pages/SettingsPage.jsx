import { useEffect, useState } from 'react';
import { Check, RotateCcw, Save } from 'lucide-react';
import { ATTENDANCE_STATUSES, DEFAULT_ATTENDANCE_SETTINGS, useAttendance } from '../context/AttendanceContext.jsx';

const statusDetails = {
  present: 'Student is present.',
  absent: 'Student is absent.',
  late: 'Student arrived after the late time.',
  excused: 'Student has an excused absence.',
};

const dayOptions = [
  ['monday', 'Monday'],
  ['tuesday', 'Tuesday'],
  ['wednesday', 'Wednesday'],
  ['thursday', 'Thursday'],
  ['friday', 'Friday'],
  ['saturday', 'Saturday'],
  ['sunday', 'Sunday'],
];

function copySettings(settings) {
  return {
    ...settings,
    statuses: { ...settings.statuses },
    schoolDays: [...settings.schoolDays],
  };
}

export default function SettingsPage() {
  const { settings, saveSettings, resetSettings } = useAttendance();
  const [draft, setDraft] = useState(() => copySettings(settings));
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setDraft(copySettings(settings));
  }, [settings]);

  function updateStatus(status) {
    setDraft((current) => ({
      ...current,
      statuses: { ...current.statuses, [status]: !current.statuses[status] },
    }));
    setSaved(false);
    setError('');
  }

  function toggleDay(day) {
    setDraft((current) => ({
      ...current,
      schoolDays: current.schoolDays.includes(day)
        ? current.schoolDays.filter((item) => item !== day)
        : [...current.schoolDays, day],
    }));
    setSaved(false);
    setError('');
  }

  function updateField(field, value) {
    setDraft((current) => ({ ...current, [field]: value }));
    setSaved(false);
    setError('');
  }

  function save(event) {
    event.preventDefault();
    const result = saveSettings(draft);
    if (result.error) {
      setError(result.error);
      setSaved(false);
      return;
    }
    setError('');
    setSaved(true);
  }

  function reset() {
    if (!window.confirm('Restore the default attendance settings? Existing attendance records will not be changed.')) return;
    resetSettings();
    setDraft(copySettings(DEFAULT_ATTENDANCE_SETTINGS));
    setError('');
    setSaved(true);
  }

  const enabledStatuses = ATTENDANCE_STATUSES.filter((status) => draft.statuses[status]);

  return (
    <form className="panel settings-panel" onSubmit={save}>
      <section className="settings-section">
        <div className="settings-section-heading"><div><h2>Attendance status</h2><p>Choose which statuses can be recorded.</p></div></div>
        <div className="settings-status-grid">
          {ATTENDANCE_STATUSES.map((status) => (
            <label key={status} className={`settings-status-card${draft.statuses[status] ? ' settings-status-card-enabled' : ''}`}>
              <span><strong>{status[0].toUpperCase() + status.slice(1)}</strong><small>{statusDetails[status]}</small></span>
              <input type="checkbox" checked={draft.statuses[status]} disabled={draft.defaultStatus === status} onChange={() => updateStatus(status)} />
            </label>
          ))}
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading"><div><h2>School days</h2><p>Select the days when attendance can be recorded.</p></div></div>
        <div className="settings-days">
          {dayOptions.map(([day, label]) => (
            <label key={day}><input type="checkbox" checked={draft.schoolDays.includes(day)} onChange={() => toggleDay(day)} /><span>{label}</span></label>
          ))}
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading"><div><h2>Attendance time</h2><p>Set the daily attendance window.</p></div></div>
        <div className="settings-time-grid">
          <label className="field"><span>Attendance start time</span><input type="time" value={draft.attendanceStart} onChange={(event) => updateField('attendanceStart', event.target.value)} required /></label>
          <label className="field"><span>Closing time</span><input type="time" value={draft.attendanceClose} onChange={(event) => updateField('attendanceClose', event.target.value)} required /></label>
          <label className="field"><span>Late attendance after</span><input type="time" value={draft.lateAfter} onChange={(event) => updateField('lateAfter', event.target.value)} required /></label>
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading"><div><h2>Default status</h2><p>Used for new daily attendance records.</p></div></div>
        <label className="field settings-default-field"><span>Default attendance status</span>
          <select value={draft.defaultStatus} onChange={(event) => updateField('defaultStatus', event.target.value)}>
            {enabledStatuses.map((status) => <option key={status} value={status}>{status[0].toUpperCase() + status.slice(1)}</option>)}
          </select>
        </label>
      </section>

      <div className="settings-footer">
        <div className="settings-feedback">{error && <span className="settings-error">{error}</span>}{saved && !error && <span className="settings-saved"><Check size={15} /> Settings saved</span>}</div>
        <div className="settings-actions">
          <button type="button" className="button button-secondary" onClick={reset}><RotateCcw size={16} /> Reset settings</button>
          <button type="submit" className="button button-primary"><Save size={16} /> Save settings</button>
        </div>
      </div>
    </form>
  );
}
