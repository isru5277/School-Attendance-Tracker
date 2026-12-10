import { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, UserPlus } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import Modal from '../components/Modal.jsx';
import StudentForm from '../components/StudentForm.jsx';
import { useAttendance } from '../context/AttendanceContext.jsx';

const classOptions = ['All classes', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'];
const departmentOptions = ['All departments', 'Science', 'Arts', 'Commerce'];

export default function StudentsPage() {
  const { students, addStudent, updateStudent, deleteStudent } = useAttendance();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get('search') || '');
  const [classFilter, setClassFilter] = useState('All classes');
  const [departmentFilter, setDepartmentFilter] = useState('All departments');
  const [activeStudent, setActiveStudent] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    setQuery(searchParams.get('search') || '');
  }, [searchParams]);

  const visibleStudents = useMemo(() => students.filter((student) => {
    const search = query.trim().toLowerCase();
    const matchesSearch = !search || student.name.toLowerCase().includes(search) || student.id.toLowerCase().includes(search);
    return matchesSearch
      && (classFilter === 'All classes' || student.className === classFilter)
      && (departmentFilter === 'All departments' || student.department === departmentFilter);
  }).sort((a, b) => a.name.localeCompare(b.name)), [students, query, classFilter, departmentFilter]);

  function openAdd() {
    setActiveStudent(null);
    setModalOpen(true);
  }

  function saveStudent(student) {
    const result = activeStudent ? updateStudent(activeStudent.id, student) : addStudent(student);
    if (!result.error) setModalOpen(false);
    return result;
  }

  function removeStudent(student) {
    if (window.confirm(`Remove ${student.name} and their attendance history? This cannot be undone.`)) {
      deleteStudent(student.id);
    }
  }

  return (
    <div className="page-stack">
      <section className="panel roster-panel">
        <div className="roster-toolbar">
          <div className="roster-count"><strong>Student directory</strong><span>{students.length} students enrolled</span></div>
          <button className="button button-primary" onClick={openAdd}><UserPlus size={17} /> Add student</button>
        </div>
        <div className="filter-toolbar">
          <label className="search-field"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name or student ID..." aria-label="Search students" /></label>
          <span className="filter-label"><SlidersHorizontal size={16} /> Filters</span>
          <select aria-label="Filter by class" value={classFilter} onChange={(event) => setClassFilter(event.target.value)}>{classOptions.map((option) => <option key={option}>{option}</option>)}</select>
          <select aria-label="Filter by department" value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)}>{departmentOptions.map((option) => <option key={option}>{option}</option>)}</select>
        </div>
        <div className="table-scroll">
          <table className="students-table"><thead><tr><th>Student</th><th>Student ID</th><th>Class</th><th>Department</th><th>Email</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>{visibleStudents.map((student, index) => <tr key={student.id}>
              <td><div className="person-cell"><span className={`person-avatar avatar-${index % 5}`}>{student.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</span><strong>{student.name}</strong></div></td>
              <td className="muted-cell">{student.id}</td><td><span className="class-tag">{student.className}</span></td><td>{student.department}</td><td className="muted-cell">{student.email}</td>
              <td><div className="row-actions"><button className="text-action" onClick={() => { setActiveStudent(student); setModalOpen(true); }}>Edit</button><button className="text-action text-danger" onClick={() => removeStudent(student)}>Remove</button></div></td>
            </tr>)}</tbody>
          </table>
          {!visibleStudents.length && <div className="empty-state">No students match those filters. Try another search or add a student.</div>}
        </div>
        <div className="table-footer"><span>Showing <strong>{visibleStudents.length}</strong> of <strong>{students.length}</strong> students</span><span className="footer-page">Directory <span>•</span> All records</span></div>
      </section>
      {modalOpen && <Modal title={activeStudent ? 'Edit student' : 'Add a student'} description={activeStudent ? 'Update this student’s details.' : 'Add a student to your school directory.'} onClose={() => setModalOpen(false)}>
        <StudentForm student={activeStudent} onSubmit={saveStudent} onCancel={() => setModalOpen(false)} />
      </Modal>}
    </div>
  );
}
