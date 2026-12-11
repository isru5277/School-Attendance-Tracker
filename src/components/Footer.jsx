import SchoolBrand from './SchoolBrand.jsx';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <SchoolBrand compact />
        <p>Attendance tracking for Ghion General Secondary School.</p>
        <p className="footer-disclaimer">This application is an independent learning project and is not represented as an official school deployment.</p>
      </div>
    </footer>
  );
}
