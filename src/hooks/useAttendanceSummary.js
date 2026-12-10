export function summarizeAttendance(students, records) {
  const total = students.length;
  const present = records.filter((record) => record.status === 'present').length;
  const absent = records.filter((record) => record.status === 'absent').length;
  const late = records.filter((record) => record.status === 'late').length;
  const marked = present + absent + late;
  return {
    total,
    present,
    absent,
    late,
    marked,
    unmarked: Math.max(total - marked, 0),
    percentage: total ? Math.round(((present + late) / total) * 100) : 0,
  };
}

export function useAttendanceSummary(students, records) {
  return summarizeAttendance(students, records);
}
