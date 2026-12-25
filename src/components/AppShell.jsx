import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Footer from './Footer.jsx';
import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';

const pageTitles = {
  '/dashboard': ['Attendance overview', 'Review today’s attendance and recent activity.'],
  '/students': ['Students', 'Manage your student directory and class details.'],
  '/attendance': ['Attendance', 'Take the register and review attendance history.'],
  '/schedule': ['Time Schedule', 'Review the official grade and section schedule choices.'],
  '/about': ['About', 'Learn about Ghion General Secondary School and this project.'],
  '/reports': ['Reports', 'Explore attendance trends and student summaries.'],
  '/settings': ['Attendance Settings', 'Configure attendance statuses, school days, and timing.'],
};

export default function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState(() => window.localStorage.getItem('ghs.theme') || 'light');
  const location = useLocation();
  const [title, subtitle] = pageTitles[location.pathname] || pageTitles['/dashboard'];
  const isHome = location.pathname === '/';

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem('ghs.theme', theme);
  }, [theme]);

  return (
    <div className="app-shell">
      {sidebarOpen && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}
      <Sidebar open={sidebarOpen} onNavigate={() => setSidebarOpen(false)} />
      <div className="main-area">
        <Topbar onMenuClick={() => setSidebarOpen(true)} theme={theme} onThemeChange={setTheme} />
        <main className={`page-content${isHome ? ' home-page-content' : ''}`}>
          {!isHome && <div className="page-heading">
            <div className="page-title-wrap">
              <div>
                <h1>{title}</h1>
                <p>{subtitle}</p>
              </div>
            </div>
            <div className="today-label">{new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())}</div>
          </div>}
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
}
