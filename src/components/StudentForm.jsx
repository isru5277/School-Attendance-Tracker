import { useState } from 'react';

const emptyStudent = { id: '', name: '', className: 'Grade 9', department: 'Science', email: '' };
const classes = ['Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'];
const departments = ['N/A', 'Natural', 'Social'];

export default function StudentForm({ student, onSubmit, onCancel }) {
  const [form, setForm] = useState(student || emptyStudent);
  const [error, setError] = useState('');

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function submit(event) {
    event.preventDefault();
    if (!form.id.trim() || !form.name.trim() || !form.email.trim()) {
      setError('Please complete the student ID, name, and email.');
      return;
    }
    const result = onSubmit({ ...form, id: form.id.trim(), name: form.name.trim(), email: form.email.trim() });
    if (result?.error) setError(result.error);
  }

  return (
    <form className="form-content" onSubmit={submit}>
      <div className="form-grid">
        <label className="field"><span>Student ID <b>*</b></span><input name="id" value={form.id} onChange={updateField} placeholder="e.g. GHS-00013" pattern="GHS-[0-9]{5}" title="Use the format GHS-00001" required /></label>
        <label className="field"><span>Full name <b>*</b></span><input name="name" value={form.name} onChange={updateField} placeholder="Student name" required /></label>
        <label className="field"><span>Class</span><select name="className" value={form.className} onChange={updateField}>{classes.map((value) => <option key={value}>{value}</option>)}</select></label>
        <label className="field"><span>Department</span><select name="department" value={form.department} onChange={updateField}>{departments.map((value) => <option key={value}>{value}</option>)}</select></label>
        <label className="field field-full"><span>Email address <b>*</b></span><input name="email" type="email" value={form.email} onChange={updateField} placeholder="student@school.edu" required /></label>
      </div>
      {error && <div className="form-error" role="alert">{error}</div>}
      <div className="form-actions"><button type="button" className="button button-secondary" onClick={onCancel}>Cancel</button><button type="submit" className="button button-primary">{student ? 'Save changes' : 'Add student'}</button></div>
    </form>
  );
}
