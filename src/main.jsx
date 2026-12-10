import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { AttendanceProvider } from './context/AttendanceContext.jsx';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AttendanceProvider>
        <App />
      </AttendanceProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
