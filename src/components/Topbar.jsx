import { useEffect, useRef, useState } from 'react';
import { Menu, Moon, Search, Sun } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import NavigationLinks from './NavigationLinks.jsx';
import SchoolBrand from './SchoolBrand.jsx';

export default function Topbar({ onMenuClick, theme, onThemeChange }) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const searchInput = useRef(null);
  const schoolYear = new Date().getMonth() >= 7 ? new Date().getFullYear() : new Date().getFullYear() - 1;

  useEffect(() => {
    function handleShortcut(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInput.current?.focus();
      }
    }
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  return (
    <header className="topbar">
      <button className="mobile-menu-button" aria-label="Open navigation" onClick={onMenuClick}><Menu size={20} /></button>
      <SchoolBrand compact />
      <NavigationLinks />
      <div className="topbar-search">
        <Search size={17} />
        <input ref={searchInput} aria-label="Search students" value={query} placeholder="Search students..." onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => {
          if (event.key === 'Enter' && query.trim()) navigate(`/students?search=${encodeURIComponent(query.trim())}`);
        }} />
        <kbd>⌘ K</kbd>
      </div>
      <div className="topbar-actions">
        <span className="term-label"><span className="term-dot" /> {schoolYear}–{schoolYear + 1}</span>
        <button className="icon-button" aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`} onClick={() => onThemeChange(theme === 'light' ? 'dark' : 'light')}>
          {theme === 'light' ? <Moon size={19} /> : <Sun size={19} />}
        </button>
      </div>
    </header>
  );
}
