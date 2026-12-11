import { toDateInputValue } from './date.js';

const roster = [
  ['GHS-00001', 'Amara Johnson', 'Grade 10', 'Natural', 'amara.johnson@example.test'],
  ['GHS-00002', 'Ethan Chen', 'Grade 10', 'Natural', 'ethan.chen@example.test'],
  ['GHS-00003', 'Sofia Martinez', 'Grade 9', 'N/A', 'sofia.martinez@example.test'],
  ['GHS-00004', 'Noah Williams', 'Grade 11', 'Social', 'noah.williams@example.test'],
  ['GHS-00005', 'Olivia Patel', 'Grade 9', 'N/A', 'olivia.patel@example.test'],
  ['GHS-00006', 'Liam Thompson', 'Grade 12', 'Social', 'liam.thompson@example.test'],
  ['GHS-00007', 'Isabella Kim', 'Grade 11', 'Natural', 'isabella.kim@example.test'],
  ['GHS-00008', 'Mason Davis', 'Grade 10', 'Social', 'mason.davis@example.test'],
  ['GHS-00009', 'Ava Wilson', 'Grade 12', 'Natural', 'ava.wilson@example.test'],
  ['GHS-00010', 'Lucas Brown', 'Grade 9', 'N/A', 'lucas.brown@example.test'],
  ['GHS-00011', 'Mia Garcia', 'Grade 11', 'Natural', 'mia.garcia@example.test'],
  ['GHS-00012', 'James Anderson', 'Grade 12', 'Social', 'james.anderson@example.test'],
].map(([id, name, className, department, email]) => ({
  id,
  name,
  className,
  department,
  email,
}));

const statusPatterns = [
  ['present', 'present', 'present', 'late', 'present', 'absent', 'present', 'present', 'present', 'late', 'present', 'present'],
  ['present', 'absent', 'present', 'present', 'late', 'present', 'present', 'present', 'absent', 'present', 'present', 'present'],
  ['late', 'present', 'present', 'present', 'present', 'present', 'absent', 'present', 'present', 'present', 'late', 'present'],
  ['present', 'present', 'late', 'present', 'absent', 'present', 'present', 'present', 'present', 'present', 'present', 'absent'],
  ['present', 'present', 'present', 'present', 'present', 'late', 'present', 'absent', 'present', 'present', 'present', 'present'],
  ['absent', 'present', 'present', 'late', 'present', 'present', 'present', 'present', 'late', 'present', 'present', 'present'],
  ['present', 'present', 'present', 'present', 'absent', 'present', 'late', 'present', 'present', 'present', 'present', 'present'],
];

export const demoStudents = roster;

export function createDemoAttendance() {
  return Array.from({ length: 7 }, (_, dayIndex) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - dayIndex));
    const dateKey = toDateInputValue(date);
    return roster.map((student, studentIndex) => ({
      id: `${dateKey}-${student.id}`,
      studentId: student.id,
      date: dateKey,
      status: statusPatterns[dayIndex][studentIndex],
      updatedAt: new Date(`${dateKey}T09:00:00`).toISOString(),
    }));
  }).flat();
}
