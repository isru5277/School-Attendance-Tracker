import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createDemoAttendance, demoStudents } from '../utils/seedData.js';

const STUDENTS_KEY = 'classly.students.v1';
const ATTENDANCE_KEY = 'classly.attendance.v1';
const SETTINGS_KEY = 'ghs.attendance-settings.v1';
const AttendanceContext = createContext(null);
const studentIdPattern = /^GHS-\d{5}$/;
export const ATTENDANCE_STATUSES = ['present', 'absent', 'late', 'excused'];
export const DEFAULT_ATTENDANCE_SETTINGS = {
  statuses: {
    present: true,
    absent: true,
    late: true,
    excused: true,
  },
  schoolDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
  attendanceStart: '08:00',
  attendanceClose: '16:00',
  lateAfter: '08:30',
  defaultStatus: 'present',
};

const schoolDayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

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

function normalizeSettings(value) {
  const candidate = value && typeof value === 'object' ? value : {};
  const statuses = candidate.statuses && typeof candidate.statuses === 'object'
    ? { ...DEFAULT_ATTENDANCE_SETTINGS.statuses, ...candidate.statuses }
    : { ...DEFAULT_ATTENDANCE_SETTINGS.statuses };
  const schoolDays = Array.isArray(candidate.schoolDays)
    ? candidate.schoolDays.filter((day) => schoolDayNames.includes(day))
    : [...DEFAULT_ATTENDANCE_SETTINGS.schoolDays];
  return {
    statuses: Object.fromEntries(ATTENDANCE_STATUSES.map((status) => [status, statuses[status] !== false])),
    schoolDays: [...new Set(schoolDays)],
    attendanceStart: candidate.attendanceStart || DEFAULT_ATTENDANCE_SETTINGS.attendanceStart,
    attendanceClose: candidate.attendanceClose || DEFAULT_ATTENDANCE_SETTINGS.attendanceClose,
    lateAfter: candidate.lateAfter || DEFAULT_ATTENDANCE_SETTINGS.lateAfter,
    defaultStatus: ATTENDANCE_STATUSES.includes(candidate.defaultStatus)
      ? candidate.defaultStatus
      : DEFAULT_ATTENDANCE_SETTINGS.defaultStatus,
  };
}

function readSettings() {
  const stored = readStorage(SETTINGS_KEY, DEFAULT_ATTENDANCE_SETTINGS);
  const normalized = normalizeSettings(stored);
  return validateSettings(normalized) ? normalizeSettings(DEFAULT_ATTENDANCE_SETTINGS) : normalized;
}

function timeToMinutes(time) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function validateSettings(settings) {
  const enabledStatuses = ATTENDANCE_STATUSES.filter((status) => settings.statuses[status]);
  if (!enabledStatuses.length) return 'Enable at least one attendance status.';
  if (!settings.schoolDays.length) return 'Select at least one school day.';
  const start = timeToMinutes(settings.attendanceStart);
  const close = timeToMinutes(settings.attendanceClose);
  const late = timeToMinutes(settings.lateAfter);
  if (start === null || close === null || late === null) return 'Enter valid attendance times.';
  if (close <= start) return 'Closing time must be after the attendance start time.';
  if (late < start || late > close) return 'Late time must be within the attendance window.';
  if (!settings.statuses[settings.defaultStatus]) return 'The default status must be enabled.';
  return null;
}

export function isSchoolDay(date, settings) {
  const day = new Date(`${date}T12:00:00`).getDay();
  return settings.schoolDays.includes(schoolDayNames[day]);
}

export function getAttendanceAvailability(date, settings) {
  const today = new Date();
  const todayValue = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  if (date !== todayValue) return 'open';
  const now = today.getHours() * 60 + today.getMinutes();
  const start = timeToMinutes(settings.attendanceStart);
  const close = timeToMinutes(settings.attendanceClose);
  if (now < start) return 'not-open';
  if (now > close) return 'closed';
  return 'open';
}

export function AttendanceProvider({ children }) {
  const [initialData] = useState(migrateStoredData);
  const [students, setStudents] = useState(initialData.students);
  const [records, setRecords] = useState(initialData.records);
  const [settings, setSettings] = useState(readSettings);

  useEffect(() => {
    window.localStorage.setItem(STUDENTS_KEY, JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    window.localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(records));
  }, [records]);

  useEffect(() => {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

  const saveSettings = useCallback((changes) => {
    const nextSettings = normalizeSettings(changes);
    const error = validateSettings(nextSettings);
    if (error) return { error };
    setSettings(nextSettings);
    return { error: null };
  }, []);

  const resetSettings = useCallback(() => {
    setSettings({
      ...DEFAULT_ATTENDANCE_SETTINGS,
      statuses: { ...DEFAULT_ATTENDANCE_SETTINGS.statuses },
      schoolDays: [...DEFAULT_ATTENDANCE_SETTINGS.schoolDays],
    });
  }, []);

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
    if (!ATTENDANCE_STATUSES.includes(status) || !settings.statuses[status]) {
      return { error: 'Choose an enabled attendance status.' };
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
  }, [settings.statuses, students]);

  const saveAttendanceBatch = useCallback((date, entries) => {
    const validIds = new Set(students.map((student) => student.id));
    setRecords((current) => {
      const byStudent = new Map(current.filter((record) => record.date === date).map((record) => [record.studentId, record]));
      entries.forEach(({ studentId, status }) => {
        if (!validIds.has(studentId) || !ATTENDANCE_STATUSES.includes(status) || !settings.statuses[status]) return;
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
  }, [settings.statuses, students]);

  const value = useMemo(() => ({
    students,
    records,
    addStudent,
    updateStudent,
    deleteStudent,
    saveAttendance,
    saveAttendanceBatch,
    settings,
    saveSettings,
    resetSettings,
  }), [students, records, addStudent, updateStudent, deleteStudent, saveAttendance, saveAttendanceBatch, settings, saveSettings, resetSettings]);

  return <AttendanceContext.Provider value={value}>{children}</AttendanceContext.Provider>;
}

export function useAttendance() {
  const context = useContext(AttendanceContext);
  if (!context) throw new Error('useAttendance must be used within AttendanceProvider.');
  return context;
}
