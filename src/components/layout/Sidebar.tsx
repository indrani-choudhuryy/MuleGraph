import {
  Activity,
  FileJson,
  LayoutDashboard,
  ListOrdered,
  Network,
  SearchCheck,
  Settings,
  X,
} from 'lucide-react';
import { useInvestigation } from '../../context/InvestigationContext';
import type { NavPage } from '../../types/investigation';

interface NavItem {
  id: NavPage;
  label: string;
  icon: typeof LayoutDashboard;
  count?: number;
}

export function Sidebar({
  mobileOpen,
  onCloseMobile,
}: {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const { activePage, setActivePage, filteredAlerts, auditLog } = useInvestigation();

  const navItems: NavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'alerts', label: 'Ranked Alerts', icon: ListOrdered, count: filteredAlerts.length },
    { id: 'investigations', label: 'Investigations', icon: SearchCheck },
    { id: 'network', label: 'Transaction Network', icon: Network },
    { id: 'risk-analysis', label: 'Risk Analysis', icon: Activity },
    { id: 'case-reports', label: 'Case Reports', icon: FileJson, count: auditLog.length },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleNav = (id: NavPage) => {
    setActivePage(id);
    onCloseMobile();
  };

  const content = (
    <div
      className="flex h-full flex-col border-r"
      style={{
        backgroundColor: 'var(--sidebar-bg)',
        borderColor: 'var(--sidebar-border)',
      }}
    >
      {/* Brand header */}
      <div
        className="flex h-14 items-center justify-between border-b px-5"
        style={{ borderColor: 'var(--sidebar-border)' }}
      >
        <button
          type="button"
          onClick={() => handleNav('overview')}
          className="flex items-center gap-2 text-left"
        >
          <span
            className="h-2.5 w-2.5 rounded-xs"
            style={{ backgroundColor: '#3B82F6' }}
          />
          <span className="text-[15px] font-semibold tracking-tight text-white">
            MuleGraph
          </span>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-[13px] font-medium transition-colors"
              style={{
                backgroundColor: isActive ? 'var(--sidebar-active-bg)' : 'transparent',
                color: isActive ? 'var(--sidebar-active-text)' : 'var(--sidebar-text)',
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'var(--sidebar-hover)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }
              }}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4 shrink-0 opacity-85" />
                <span>{item.label}</span>
              </span>
              {item.count !== undefined && (
                <span
                  className="tabular-nums text-[11px] font-medium"
                  style={{
                    color: isActive ? 'rgba(255,255,255,0.88)' : 'var(--sidebar-text-muted)',
                  }}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      <aside className="hidden w-[236px] shrink-0 lg:block">{content}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[252px] max-w-[85vw]">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
