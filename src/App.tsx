import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Toaster } from 'sonner';
import { Header } from '@/components/Header';
import { Sidebar } from '@/components/Sidebar';
import { useSitePulseData } from '@/hooks/useSitePulseData';
import { useTheme } from '@/hooks/useTheme';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { HelpPage } from '@/pages/HelpPage';
import { MonitoringHistoryPage } from '@/pages/MonitoringHistoryPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { WebsiteMonitorPage } from '@/pages/WebsiteMonitorPage';
import type { PageId } from '@/types/monitoring';

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const {
    monitors,
    history,
    health,
    backendConnected,
    checkingUrl,
    latestCheck,
    checkingMonitorIds,
    batchChecking,
    stats,
    refreshAll,
    runInstantCheck,
    createMonitor,
    recheckMonitor,
    recheckMultipleMonitors,
    removeMonitor,
    wipeHistory,
  } = useSitePulseData();

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Toaster
        position="top-right"
        theme={theme}
        richColors
        closeButton
      />

      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        monitorCount={monitors.length}
        backendConnected={backendConnected}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          activePage={activePage}
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onRefresh={refreshAll}
          refreshing={batchChecking}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              {activePage === 'dashboard' && (
                <DashboardPage
                  stats={stats}
                  monitors={monitors}
                  history={history}
                  checkingUrl={checkingUrl}
                  latestCheck={latestCheck}
                  checkingMonitorIds={checkingMonitorIds}
                  batchChecking={batchChecking}
                  onCheckWebsite={runInstantCheck}
                  onAddMonitor={createMonitor}
                  onRecheckMonitor={recheckMonitor}
                  onRecheckAll={() => recheckMultipleMonitors()}
                  onNavigate={setActivePage}
                />
              )}

              {activePage === 'monitors' && (
                <WebsiteMonitorPage
                  monitors={monitors}
                  checkingMonitorIds={checkingMonitorIds}
                  batchChecking={batchChecking}
                  onAddMonitor={createMonitor}
                  onRecheckMonitor={recheckMonitor}
                  onRecheckMultiple={recheckMultipleMonitors}
                  onRemoveMonitor={removeMonitor}
                />
              )}

              {activePage === 'history' && (
                <MonitoringHistoryPage
                  history={history}
                  onClearHistory={wipeHistory}
                />
              )}

              {activePage === 'analytics' && (
                <AnalyticsPage history={history} />
              )}

              {activePage === 'settings' && (
                <SettingsPage
                  theme={theme}
                  onToggleTheme={toggleTheme}
                  historyCount={history.length}
                  monitors={monitors}
                  health={health}
                  backendConnected={backendConnected}
                  onClearHistory={wipeHistory}
                  onRemoveMonitor={removeMonitor}
                  onNavigate={setActivePage}
                />
              )}

              {activePage === 'help' && <HelpPage />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
