import { useState } from 'react';
import { Menu } from 'lucide-react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';

const pageTitles = {
  '/': ['Overview', 'Here’s what’s happening at your school today.'],
  '/students': ['Students', 'Manage your student directory and class details.'],
  '/attendance': ['Attendance', 'Take the register and review attendance history.'],
  '/reports': ['Reports', 'Explore attendance trends and student summaries.'],
};

export default function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const [title, subtitle] = pageTitles[location.pathname] || pageTitles['/'];

  return (
    <div className="app-shell">
      {sidebarOpen && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}
      <Sidebar open={sidebarOpen} onNavigate={() => setSidebarOpen(false)} />
      <div className="main-area">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="page-content">
          <div className="page-heading">
            <div className="page-title-wrap">
              <button className="mobile-menu-button" onClick={() => setSidebarOpen(true)} aria-label="Open navigation"><Menu size={20} /></button>
              <div>
                <h1>{title}</h1>
                <p>{subtitle}</p>
              </div>
            </div>
            <div className="today-label">{new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())}</div>
          </div>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
