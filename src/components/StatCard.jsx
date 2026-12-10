export default function StatCard({ label, value, note, icon: Icon, tone = 'blue', footnote }) {
  return (
    <article className="stat-card">
      <div className="stat-card-top">
        <span className="stat-label">{label}</span>
        <span className={`stat-icon stat-icon-${tone}`}><Icon size={19} strokeWidth={1.9} /></span>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-note">{note}{footnote && <span className="stat-footnote">{footnote}</span>}</div>
    </article>
  );
}
