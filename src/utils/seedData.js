import { toDateInputValue } from './date.js';

const roster = [
  ['STU-1024', 'Amara Johnson', 'Grade 10', 'Science', 'amara.johnson@school.edu'],
  ['STU-1025', 'Ethan Chen', 'Grade 10', 'Science', 'ethan.chen@school.edu'],
  ['STU-1026', 'Sofia Martinez', 'Grade 9', 'Arts', 'sofia.martinez@school.edu'],
  ['STU-1027', 'Noah Williams', 'Grade 11', 'Commerce', 'noah.williams@school.edu'],
  ['STU-1028', 'Olivia Patel', 'Grade 9', 'Science', 'olivia.patel@school.edu'],
  ['STU-1029', 'Liam Thompson', 'Grade 12', 'Commerce', 'liam.thompson@school.edu'],
  ['STU-1030', 'Isabella Kim', 'Grade 11', 'Arts', 'isabella.kim@school.edu'],
  ['STU-1031', 'Mason Davis', 'Grade 10', 'Commerce', 'mason.davis@school.edu'],
  ['STU-1032', 'Ava Wilson', 'Grade 12', 'Science', 'ava.wilson@school.edu'],
  ['STU-1033', 'Lucas Brown', 'Grade 9', 'Arts', 'lucas.brown@school.edu'],
  ['STU-1034', 'Mia Garcia', 'Grade 11', 'Science', 'mia.garcia@school.edu'],
  ['STU-1035', 'James Anderson', 'Grade 12', 'Commerce', 'james.anderson@school.edu'],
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
