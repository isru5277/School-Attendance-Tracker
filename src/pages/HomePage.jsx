import { ArrowRight, CalendarCheck2, GraduationCap, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="home-hero-copy">
          <p className="eyebrow">Welcome to Ghion General Secondary School · Bahir Dar, Ethiopia</p>
          <h1>Ghion General Secondary School Attendance Tracker</h1>
          <p className="home-lead">
            A focused digital register for recording daily attendance, managing the student directory, and reviewing attendance reports
            for students in Grades 9–12.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" to="/attendance">Take attendance <ArrowRight size={17} /></Link>
            <Link className="button button-primary" to="/students">View students <ArrowRight size={17} /></Link>
          </div>
        </div>
        <figure className="home-hero-image">
          <img src="/images/ghoin.jpg" alt="Students gathered at the Ghion General Secondary School entrance" />
          <figcaption>Ghion General Secondary School community at the school entrance.</figcaption>
        </figure>
      </section>

      <section className="school-summary" aria-labelledby="school-summary-title">
        <div>
          <p className="eyebrow">About the school</p>
          <h2 id="school-summary-title">Ghion General Secondary School</h2>
        </div>
        <p>
          Ghion General Secondary School was established in 1989 E.C. and is located in Bahir Dar, Ethiopia.
          The school serves students from Grade 9 through Grade 12.
        </p>
      </section>

      <section className="home-feature-grid" aria-label="Attendance tracker features">
        <article className="home-feature-card">
          <span><CalendarCheck2 size={22} /></span>
          <h2>Daily attendance</h2>
          <p>Record Present, Absent, Late, and Excused status for each student by date.</p>
        </article>
        <article className="home-feature-card">
          <span><Users size={22} /></span>
          <h2>Student directory</h2>
          <p>Maintain student details and identify each learner with a GHS-00001 style ID.</p>
        </article>
        <article className="home-feature-card">
          <span><GraduationCap size={22} /></span>
          <h2>Grade 9–12 focus</h2>
          <p>Keep the system centered on the school’s current grade-level structure.</p>
        </article>
      </section>
    </div>
  );
}
