export default function StatusBadge({ status }) {
  if (!status) return <span className="status-badge status-unmarked">Not marked</span>;
  return <span className={`status-badge status-${status}`}>{status[0].toUpperCase() + status.slice(1)}</span>;
}
