import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AppStateProvider } from './context/AppStateContext';
import { ThemeProvider } from './context/ThemeContext';
import { ActivityHistoryPage } from './pages/ActivityHistoryPage';
import { AnnouncementsPage } from './pages/AnnouncementsPage';
import { IncidentCommandPage } from './pages/IncidentCommandPage';
import { LiveTimetablePage } from './pages/LiveTimetablePage';
import { OverviewPage } from './pages/OverviewPage';
import { RecoveryCenterPage } from './pages/RecoveryCenterPage';
import { VerificationCenterPage } from './pages/VerificationCenterPage';

export function App() {
  return (
    <ThemeProvider>
      <AppStateProvider>
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<OverviewPage />} />
              <Route path="/timetable" element={<LiveTimetablePage />} />
              <Route path="/incidents" element={<IncidentCommandPage />} />
              <Route path="/recovery" element={<RecoveryCenterPage />} />
              <Route path="/verification" element={<VerificationCenterPage />} />
              <Route path="/announcements" element={<AnnouncementsPage />} />
              <Route path="/history" element={<ActivityHistoryPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </AppStateProvider>
    </ThemeProvider>
  );
}

export default App;
