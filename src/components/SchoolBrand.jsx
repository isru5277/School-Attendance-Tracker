import { Link } from 'react-router-dom';

export default function SchoolBrand({ compact = false }) {
  return (
    <Link className={`school-brand${compact ? ' school-brand-compact' : ''}`} to="/" aria-label="Ghion General Secondary School home">
      <span className="school-seal" aria-hidden="true">GHS</span>
      <span className="school-brand-copy">
        <strong>Ghion General Secondary School</strong>
        {!compact && <small>Attendance Tracker</small>}
      </span>
    </Link>
  );
}
