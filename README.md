# Ghion General Secondary School Attendance Tracker

A responsive React attendance application for Ghion General Secondary School in Bahir Dar, Ethiopia. It preserves the existing student directory, daily register, dashboard, and reports while applying the school’s verified public identity.

The project is an independent learning application. It is not represented as an official or authorized school deployment.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Create a production bundle with `npm run build`.

## Project structure

```text
src/
  components/       Shared layout, forms, badges, cards, and chart
  context/          Shared student and attendance state with localStorage persistence
  hooks/            Reusable attendance summary calculation
  pages/            Home, dashboard, students, attendance, schedule, about, and reports
  utils/            Date helpers and demonstration data
  App.jsx           Route definitions
  main.jsx          React application entry point
  styles.css        Responsive layout and solid-color visual theme
public/
  images/ghoin.jpg  Uploaded Ghion school photograph used by the homepage
```

## React concepts used

- **Components:** `Sidebar`, `Topbar`, `StatCard`, `Modal`, and other files in `src/components/` are reusable UI pieces. Page components compose them into complete screens.
- **React Router:** `src/App.jsx` defines the dashboard, student directory, attendance register, and reports as navigable routes. The shared `AppShell` keeps the navigation and page heading consistent.
- **Context API:** `AttendanceProvider` in `src/context/AttendanceContext.jsx` owns the student roster and dated attendance records. `useAttendance()` lets pages and components share the same data and update actions without passing them through every layer.
- **Custom hook:** `useAttendanceSummary()` in `src/hooks/useAttendanceSummary.js` centralizes attendance totals and percentage calculations for reuse.
- **State and effects:** `useState` keeps interactive form, filter, and register drafts in sync with the UI. `useEffect` persists changes and refreshes the register when its selected date changes. `useMemo` avoids recalculating filtered lists until their inputs change.

## Included features

- Student creation, editing, removal, search by name or ID, and class/department filters. IDs use the `GHS-00001` format.
- Date-specific attendance drafts with Present, Absent, and Late statuses. Saving updates the existing student/date record instead of creating duplicates.
- Dashboard totals, attendance rate, recent activity, and a seven-day chart.
- Daily, weekly, and monthly reports, individual student percentages, attendance charts, and CSV export.
- Fixed responsive navigation, a verified Ghion identity, a professional footer, and persistent light/dark themes.
- A Time Schedule page that reproduces the official grade and section choices without inventing timetable data.

On the first visit, the app adds clearly fictional sample students and a week of sample attendance. The existing `classly.students.v1` and `classly.attendance.v1` localStorage keys are retained for persistence; prior generic IDs are migrated to the GHS format when the app opens. The dashboard attendance rate counts Present and Late as attended against the total student roster; report percentages count Present and Late against that student’s recorded attendance days. This is a frontend-only app: localStorage is per browser and does not synchronize data between devices.
