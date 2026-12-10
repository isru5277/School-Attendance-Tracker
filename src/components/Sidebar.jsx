import { BookOpenCheck, CalendarCheck2, ChartNoAxesCombined, GraduationCap, LayoutDashboard, School } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const navigation = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/students', label: 'Students', icon: GraduationCap },
  { to: '/attendance', label: 'Attendance', icon: CalendarCheck2 },
  { to: '/reports', label: 'Reports', icon: ChartNoAxesCombined },
];

export default function Sidebar({ open, onNavigate }) {
  return (
    <aside className={`sidebar${open ? ' sidebar-open' : ''}`}>
      <div className="brand">
        <span className="brand-icon"><School size={21} strokeWidth={2.2} /></span>
        <span className="brand-name">classly<span className="brand-period">.</span></span>
      </div>
      <div className="workspace-label">SCHOOL WORKSPACE</div>
      <nav className="side-nav" aria-label="Main navigation">
        {navigation.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} onClick={onNavigate} className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`}>
            <Icon size={19} strokeWidth={1.9} />
            <span>{label}</span>
            {label === 'Attendance' && <span className="nav-indicator" />}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-note">
          <span className="sidebar-note-icon"><BookOpenCheck size={17} /></span>
          <div><strong>Stay in sync</strong><span>Your school records, all in one place.</span></div>
        </div>
        <div className="school-profile">
          <div className="school-avatar">N</div>
          <div className="school-profile-copy"><strong>Northwood Academy</strong><span>School administrator</span></div>
          <span className="profile-menu">•••</span>
        </div>
      </div>
    </aside>
  );
}
