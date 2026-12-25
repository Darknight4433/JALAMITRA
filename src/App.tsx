import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { FarmProvider } from '@/context/FarmContext';
import { Sidebar } from '@/components/Sidebar';
import { TopNavigation } from '@/components/TopNavigation';
import { DashboardPage } from '@/pages/DashboardPage';
import { SensorsPage } from '@/pages/SensorsPage';
import { IrrigationPage } from '@/pages/IrrigationPage';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
import { AlertsPage } from '@/pages/AlertsPage';
import { LogsPage } from '@/pages/LogsPage';
import { SettingsPage } from '@/pages/SettingsPage';

export default function App() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <ErrorBoundary>
      <FarmProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-charcoal-950 text-zinc-100">
            <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
            <div className="flex min-h-screen flex-col lg:pl-64">
              <TopNavigation onOpenMenu={() => setMobileOpen(true)} />
              <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
                <Routes>
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/sensors" element={<SensorsPage />} />
                  <Route path="/irrigation" element={<IrrigationPage />} />
                  <Route path="/analytics" element={<AnalyticsPage />} />
                  <Route path="/alerts" element={<AlertsPage />} />
                  <Route path="/logs" element={<LogsPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Routes>
              </main>
            </div>
          </div>
        </BrowserRouter>
      </FarmProvider>
    </ErrorBoundary>
  );
}
