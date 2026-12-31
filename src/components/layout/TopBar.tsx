import { Download, Menu, Moon, Sun } from 'lucide-react';
import { useInvestigation } from '../../context/InvestigationContext';
import { useTheme } from '../../context/ThemeContext';
import type { NavPage } from '../../types/investigation';
import { buildCaseExportPayload, downloadCaseJson } from '../../utils/exportCase';

const PAGE_TITLES: Record<NavPage, string> = {
  overview: 'Overview',
  alerts: 'Ranked Alerts',
  investigations: 'Investigations',
  network: 'Transaction Network',
  'risk-analysis': 'Risk Analysis',
  'case-reports': 'Case Reports',
  settings: 'Settings',
};

export function TopBar({ onOpenMobile }: { onOpenMobile: () => void }) {
  const {
    activePage,
    selectedAccount,
    decisions,
    dampingAlpha,
    alertThreshold,
    settings,
    getEffectiveNeighbourScore,
    showToast,
  } = useInvestigation();
  const { theme, toggleTheme } = useTheme();

  const handleQuickExport = () => {
    const elevatedCount = selectedAccount.nodes.filter(
      (n) =>
        n.hopDistance > 0 &&
        getEffectiveNeighbourScore(selectedAccount, n.id, n.baseScore, n.hopDistance)
          .elevatedByPropagation
    ).length;

    const payload = buildCaseExportPayload(
      selectedAccount,
      decisions[selectedAccount.accountId] ?? 'pending',
      dampingAlpha,
      alertThreshold,
      elevatedCount,
      settings.includeDisclaimerInExports
    );
    downloadCaseJson(payload);
    showToast(`Exported case JSON for ${selectedAccount.accountId}.`, 'success');
  };

  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-sm"
      style={{
        backgroundColor: 'var(--bg-topbar)',
        borderColor: 'var(--border-default)',
      }}
    >
      <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobile}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border lg:hidden"
            style={{
              borderColor: 'var(--border-default)',
              color: 'var(--text-secondary)',
              backgroundColor: 'var(--bg-surface)',
            }}
            aria-label="Open menu"
          >
            <Menu className="h-4 w-4" />
          </button>
          <h1
            className="text-[16px] font-semibold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            {PAGE_TITLES[activePage]}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors"
            style={{
              borderColor: 'var(--border-default)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-secondary)',
            }}
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={handleQuickExport}
            className="inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-[12px] font-medium text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Export JSON</span>
          </button>
        </div>
      </div>
    </header>
  );
}
