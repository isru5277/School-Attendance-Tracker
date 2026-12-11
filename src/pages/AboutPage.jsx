import { Building2, MapPin, School } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="about-page page-stack">
      <section className="panel about-intro">
        <p className="eyebrow">About Ghion General Secondary School</p>
        <h2>A school serving Grades 9–12 in Bahir Dar</h2>
        <p>
          The official school website describes Ghion General Secondary School as a place of opportunity,
          discipline, and excellence for students from Grade 9 through Grade 12.
        </p>
      </section>
      <section className="about-details">
        <article className="panel about-detail-card"><School size={22} /><div><h2>Established</h2><p>1989 E.C.</p></div></article>
        <article className="panel about-detail-card"><MapPin size={22} /><div><h2>Location</h2><p>Bahir Dar, Ethiopia</p></div></article>
        <article className="panel about-detail-card"><Building2 size={22} /><div><h2>Grade levels</h2><p>Grade 9–12</p></div></article>
      </section>
      <section className="panel about-note">
        <h2>About this attendance tracker</h2>
        <p>
          This application is a student-led development project. It uses the school’s verified public identity
          and keeps attendance records in the current browser. It is not represented as an official or authorized
          school deployment.
        </p>
      </section>
    </div>
  );
}
