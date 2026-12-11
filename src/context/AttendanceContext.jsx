import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createDemoAttendance, demoStudents } from '../utils/seedData.js';

const STUDENTS_KEY = 'classly.students.v1';
const ATTENDANCE_KEY = 'classly.attendance.v1';
const AttendanceContext = createContext(null);
const studentIdPattern = /^GHS-\d{5}$/;

function readStorage(key, fallback) {
  try {
    const stored = window.localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch (error) {
    console.error(`Unable to read ${key} from local storage.`, error);
    return fallback;
  }
}

function migrateStoredData() {
  const storedStudents = readStorage(STUDENTS_KEY, demoStudents);
  const storedRecords = readStorage(ATTENDANCE_KEY, createDemoAttendance());
  const idMap = new Map();
  const students = storedStudents.map((student, index) => {
    const nextId = studentIdPattern.test(student.id) ? student.id : `GHS-${String(index + 1).padStart(5, '0')}`;
    idMap.set(student.id, nextId);
    return { ...student, id: nextId };
  });
  const records = storedRecords.map((record) => ({
    ...record,
    studentId: idMap.get(record.studentId) || record.studentId,
  })).map((record) => ({ ...record, id: `${record.date}-${record.studentId}` }));
  return { students, records };
}

export function AttendanceProvider({ children }) {
  const [initialData] = useState(migrateStoredData);
  const [students, setStudents] = useState(initialData.students);
  const [records, setRecords] = useState(initialData.records);

  useEffect(() => {
    window.localStorage.setItem(STUDENTS_KEY, JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    window.localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(records));
  }, [records]);

  const addStudent = useCallback((student) => {
    const newStudent = { ...student, id: student.id.trim().toUpperCase() };
    if (!studentIdPattern.test(newStudent.id)) {
      return { error: 'Use the student ID format GHS-00001.' };
    }
    if (students.some((item) => item.id.toLowerCase() === newStudent.id.toLowerCase())) {
      return { error: 'A student with this ID already exists.' };
    }
    setStudents((current) => [...current, newStudent]);
    return { error: null };
  }, [students]);

  const updateStudent = useCallback((id, changes) => {
    const nextId = changes.id.trim().toUpperCase();
    if (!studentIdPattern.test(nextId)) {
      return { error: 'Use the student ID format GHS-00001.' };
    }
    if (students.some((item) => item.id !== id && item.id.toLowerCase() === nextId.toLowerCase())) {
      return { error: 'A student with this ID already exists.' };
    }
    setStudents((current) => current.map((item) => item.id === id ? { ...changes, id: nextId } : item));
    if (nextId !== id) {
      setRecords((current) => current.map((record) => record.studentId === id
        ? { ...record, studentId: nextId, id: `${record.date}-${nextId}` }
        : record));
    }
    return { error: null };
  }, [students]);

  const deleteStudent = useCallback((id) => {
    setStudents((current) => current.filter((student) => student.id !== id));
    setRecords((current) => current.filter((record) => record.studentId !== id));
  }, []);

  const saveAttendance = useCallback((date, studentId, status) => {
    if (!students.some((student) => student.id === studentId)) {
      return { error: 'This student is no longer in the roster.' };
    }
    if (!['present', 'absent', 'late'].includes(status)) {
      return { error: 'Choose Present, Absent, or Late.' };
    }
    setRecords((current) => {
      const existing = current.find((record) => record.date === date && record.studentId === studentId);
      if (existing) {
        return current.map((record) => record.id === existing.id
          ? { ...record, status, updatedAt: new Date().toISOString() }
          : record);
      }
      return [...current, {
        id: `${date}-${studentId}`,
        studentId,
        date,
        status,
        updatedAt: new Date().toISOString(),
      }];
    });
    return { error: null };
  }, [students]);

  const saveAttendanceBatch = useCallback((date, entries) => {
    const validIds = new Set(students.map((student) => student.id));
    setRecords((current) => {
      const byStudent = new Map(current.filter((record) => record.date === date).map((record) => [record.studentId, record]));
      entries.forEach(({ studentId, status }) => {
        if (!validIds.has(studentId) || !['present', 'absent', 'late'].includes(status)) return;
        byStudent.set(studentId, {
          id: `${date}-${studentId}`,
          studentId,
          date,
          status,
          updatedAt: new Date().toISOString(),
        });
      });
      return [...current.filter((record) => record.date !== date), ...Array.from(byStudent.values()).filter((record) => record.date === date)];
    });
  }, [students]);

  const value = useMemo(() => ({
    students,
    records,
    addStudent,
    updateStudent,
    deleteStudent,
    saveAttendance,
    saveAttendanceBatch,
  }), [students, records, addStudent, updateStudent, deleteStudent, saveAttendance, saveAttendanceBatch]);

  return <AttendanceContext.Provider value={value}>{children}</AttendanceContext.Provider>;
}

export function useAttendance() {
  const context = useContext(AttendanceContext);
  if (!context) throw new Error('useAttendance must be used within AttendanceProvider.');
  return context;
}
