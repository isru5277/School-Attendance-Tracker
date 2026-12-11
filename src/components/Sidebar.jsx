import { X } from 'lucide-react';
import NavigationLinks from './NavigationLinks.jsx';
import SchoolBrand from './SchoolBrand.jsx';

export default function Sidebar({ open, onNavigate }) {
  return (
    <aside className={`sidebar${open ? ' sidebar-open' : ''}`}>
      <div className="sidebar-header">
        <SchoolBrand />
        <button className="sidebar-close" type="button" aria-label="Close navigation" onClick={(event) => { event.stopPropagation(); onNavigate(); }}><X size={19} /></button>
      </div>
      <div className="workspace-label">ATTENDANCE WORKSPACE</div>
      <NavigationLinks onNavigate={onNavigate} />
      <div className="sidebar-bottom">
        <div className="school-profile">
          <div className="school-avatar">GHS</div>
          <div className="school-profile-copy"><strong>Ghion General Secondary School</strong><span>Attendance tracker</span></div>
        </div>
      </div>
    </aside>
  );
}
