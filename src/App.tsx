import { useState } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { InvestigationProvider, useInvestigation } from './context/InvestigationContext';
import { CaseReportsPage } from './pages/CaseReportsPage';
import { InvestigationsPage } from './pages/InvestigationsPage';
import { OverviewPage } from './pages/OverviewPage';
import { RankedAlertsPage } from './pages/RankedAlertsPage';
import { RiskAnalysisPage } from './pages/RiskAnalysisPage';
import { SettingsPage } from './pages/SettingsPage';
import { TransactionNetworkPage } from './pages/TransactionNetworkPage';

function DashboardShell() {
  const { activePage, toast } = useInvestigation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const renderPage = () => {
    switch (activePage) {
      case 'overview':
        return <OverviewPage />;
      case 'alerts':
        return <RankedAlertsPage />;
      case 'investigations':
        return <InvestigationsPage />;
      case 'network':
        return <TransactionNetworkPage />;
      case 'risk-analysis':
        return <RiskAnalysisPage />;
      case 'case-reports':
        return <CaseReportsPage />;
      case 'settings':
        return <SettingsPage />;
    }
  };

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
    >
      <Sidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar onOpenMobile={() => setMobileOpen(true)} />

        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1440px]">{renderPage()}</div>
        </main>
      </div>

      {toast && (
        <div
          className="fixed right-5 bottom-5 z-50 max-w-sm rounded-md border px-3.5 py-2.5 text-[12px] font-medium shadow-md"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor:
              toast.tone === 'warning'
                ? 'var(--risk-med-border)'
                : toast.tone === 'success'
                ? 'var(--risk-low-border)'
                : 'var(--border-strong)',
            color: 'var(--text-primary)',
          }}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <InvestigationProvider>
      <DashboardShell />
    </InvestigationProvider>
  );
}
