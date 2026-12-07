/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { AppStoreProvider } from './hooks/useAppStore';
import { ThemeProvider } from './hooks/useTheme';
import { ApplicationDetailPage } from './pages/Applications/ApplicationDetailPage';
import { ApplicationsListPage } from './pages/Applications/ApplicationsListPage';
import { CoachingPage } from './pages/Coaching/CoachingPage';
import { DocumentsPage } from './pages/Documents/DocumentsPage';
import { EntrepreneurDetailPage } from './pages/Entrepreneurs/EntrepreneurDetailPage';
import { EntrepreneursListPage } from './pages/Entrepreneurs/EntrepreneursListPage';
import { EvaluationsPage } from './pages/Evaluations/EvaluationsPage';
import { ResultsPage } from './pages/Evaluations/ResultsPage';
import { JourneysPage } from './pages/Journeys/JourneysPage';
import { ObjectivesPage } from './pages/Objectives/ObjectivesPage';
import { OverviewPage } from './pages/Overview/OverviewPage';
import { ProgramDetailPage } from './pages/Programs/ProgramDetailPage';
import { ProgramsListPage } from './pages/Programs/ProgramsListPage';
import { ReportsPage } from './pages/Reports/ReportsPage';
import { SettingsPage } from './pages/Settings/SettingsPage';
import { TeamPage } from './pages/Team/TeamPage';

export default function App() {
  return (
    <ThemeProvider>
      <AppStoreProvider>
        <BrowserRouter>
          <AppLayout>
            <Routes>
              <Route path="/" element={<OverviewPage />} />
              <Route path="/programmes" element={<ProgramsListPage />} />
              <Route path="/programmes/:id" element={<ProgramDetailPage />} />

              <Route path="/candidatures" element={<ApplicationsListPage mode="all" />} />
              <Route
                path="/candidatures/evaluations"
                element={<ApplicationsListPage mode="evaluations" />}
              />
              <Route
                path="/candidatures/admissions"
                element={<ApplicationsListPage mode="admissions" />}
              />
              <Route path="/candidatures/:id" element={<ApplicationDetailPage />} />

              <Route path="/entrepreneurs" element={<EntrepreneursListPage />} />
              <Route path="/entrepreneurs/:id" element={<EntrepreneurDetailPage />} />

              <Route path="/parcours" element={<JourneysPage />} />
              <Route path="/coaching" element={<CoachingPage defaultView="list" />} />
              <Route path="/rendez-vous" element={<CoachingPage defaultView="calendar" />} />

              <Route path="/objectifs" element={<ObjectivesPage />} />
              <Route path="/evaluations" element={<EvaluationsPage />} />
              <Route path="/resultats" element={<ResultsPage />} />
              <Route path="/rapports" element={<ReportsPage />} />

              <Route path="/documents" element={<DocumentsPage />} />
              <Route path="/equipe" element={<TeamPage />} />
              <Route path="/parametres" element={<SettingsPage />} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AppLayout>
        </BrowserRouter>
      </AppStoreProvider>
    </ThemeProvider>
  );
}
