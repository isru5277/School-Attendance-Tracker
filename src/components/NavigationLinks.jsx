import { CalendarDays, ClipboardCheck, GraduationCap, House, Info, ChartNoAxesCombined, Settings } from 'lucide-react';
import { NavLink } from 'react-router-dom';

export const navigationItems = [
  { to: '/', label: 'Home', icon: House, end: true },
  { to: '/attendance', label: 'Attendance', icon: ClipboardCheck },
  { to: '/students', label: 'Students', icon: GraduationCap },
  { to: '/schedule', label: 'Time Schedule', icon: CalendarDays },
  { to: '/about', label: 'About', icon: Info },
  { to: '/reports', label: 'Reports', icon: ChartNoAxesCombined },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function NavigationLinks({ onNavigate }) {
  return (
    <nav className="main-nav" aria-label="Main navigation">
      {navigationItems.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) => `main-nav-link${isActive ? ' main-nav-link-active' : ''}`}
        >
          <Icon size={17} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
