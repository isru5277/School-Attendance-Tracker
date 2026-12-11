import { useMemo, useState } from 'react';
import { CalendarDays, Info } from 'lucide-react';

const sections = Array.from({ length: 26 }, (_, index) => String.fromCharCode(65 + index));

export default function SchedulePage() {
  const [grade, setGrade] = useState('');
  const [section, setSection] = useState('');
  const [selection, setSelection] = useState(null);

  const streamRequired = useMemo(() => grade === '11' || grade === '12', [grade]);

  function submit(event) {
    event.preventDefault();
    setSelection({ grade, section });
  }

  return (
    <div className="page-stack">
      <section className="panel schedule-intro">
        <span className="schedule-icon"><CalendarDays size={24} /></span>
        <div><h2>Class time schedule</h2><p>Select a grade and section using the choices published on the official school schedule page.</p></div>
      </section>
      <section className="panel schedule-form-panel">
        <form className="schedule-form" onSubmit={submit}>
          <label className="field"><span>Grade <b>*</b></span>
            <select value={grade} required onChange={(event) => { setGrade(event.target.value); setSection(''); setSelection(null); }}>
              <option value="">-- Select --</option>
              {[9, 10, 11, 12].map((value) => <option key={value} value={value}>Grade {value}</option>)}
            </select>
          </label>
          <label className="field"><span>Section <b>*</b></span>
            <select value={section} required disabled={!grade} onChange={(event) => { setSection(event.target.value); setSelection(null); }}>
              <option value="">-- Select --</option>
              {sections.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          {streamRequired && <label className="field"><span>Stream <b>*</b></span><select defaultValue="" required><option value="" disabled>-- Select --</option><option>Natural</option><option>Social</option></select></label>}
          <button className="button button-primary" type="submit">Show schedule</button>
        </form>
      </section>
      <section className="panel schedule-result" aria-live="polite">
        <Info size={22} />
        {selection ? (
          <div><h2>No published timetable is available here</h2><p>Grade {selection.grade}, Section {selection.section} was selected. The official page currently publishes the selector but no verified timetable rows, so this tracker does not invent a schedule.</p></div>
        ) : (
          <div><h2>Choose a grade and section</h2><p>The official schedule page provides these choices. A timetable will appear only when verified schedule data is available.</p></div>
        )}
      </section>
    </div>
  );
}
