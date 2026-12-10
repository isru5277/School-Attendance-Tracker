import { useEffect, useRef, useState } from 'react';
import { Bell, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Topbar({ onMenuClick }) {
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
      <button className="topbar-mobile-spacer" aria-label="Open navigation" onClick={onMenuClick} />
      <div className="topbar-search">
        <Search size={17} />
        <input ref={searchInput} aria-label="Search students" value={query} placeholder="Search students..." onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => {
          if (event.key === 'Enter' && query.trim()) navigate(`/students?search=${encodeURIComponent(query.trim())}`);
        }} />
        <kbd>⌘ K</kbd>
      </div>
      <div className="topbar-actions">
        <span className="term-label"><span className="term-dot" /> {schoolYear} – {schoolYear + 1}</span>
        <button className="icon-button notification-button" aria-label="Notifications"><Bell size={19} /><i /></button>
        <div className="user-avatar">JD</div>
      </div>
    </header>
  );
}
