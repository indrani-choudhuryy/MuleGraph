import { useState } from 'react';
import { Moon, Save, Sun } from 'lucide-react';
import { SliderControl } from '../components/ui/SliderControl';
import { useInvestigation } from '../context/InvestigationContext';
import { useTheme } from '../context/ThemeContext';

export function SettingsPage() {
  const { settings, updateSettings } = useInvestigation();
  const { theme, setTheme } = useTheme();
  const [form, setForm] = useState(settings);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
  };

  return (
    <form onSubmit={handleSave} className="mg-fade-in max-w-3xl space-y-5">
      {/* Appearance */}
      <div
        className="rounded-lg border p-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-default)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2
              className="text-[13px] font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              Appearance
            </h2>
            <p className="mt-0.5 text-[12px]" style={{ color: 'var(--text-muted)' }}>
              Light mode is the default for new sessions.
            </p>
          </div>
          <div
            className="inline-flex rounded-md border p-0.5"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-default)',
            }}
          >
            <button
              type="button"
              onClick={() => setTheme('light')}
              className="inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-[12px] font-medium transition-colors"
              style={{
                backgroundColor: theme === 'light' ? 'var(--bg-surface)' : 'transparent',
                color: theme === 'light' ? 'var(--text-primary)' : 'var(--text-secondary)',
                boxShadow: theme === 'light' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
              }}
            >
              <Sun className="h-3.5 w-3.5" />
              Light
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className="inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-[12px] font-medium transition-colors"
              style={{
                backgroundColor: theme === 'dark' ? 'var(--bg-surface)' : 'transparent',
                color: theme === 'dark' ? 'var(--text-primary)' : 'var(--text-secondary)',
                boxShadow: theme === 'dark' ? '0 1px 2px rgba(0,0,0,0.2)' : 'none',
              }}
            >
              <Moon className="h-3.5 w-3.5" />
              Dark
            </button>
          </div>
        </div>
      </div>

      {/* Analyst Profile */}
      <div
        className="rounded-lg border p-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-default)',
        }}
      >
        <h2
          className="text-[13px] font-semibold"
          style={{ color: 'var(--text-primary)' }}
        >
          Investigator Profile
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              className="text-[12px] font-medium"
              style={{ color: 'var(--text-secondary)' }}
              htmlFor="set-name"
            >
              Display Name
            </label>
            <input
              id="set-name"
              type="text"
              value={form.analystName}
              onChange={(e) => setForm({ ...form, analystName: e.target.value })}
              className="mt-1.5 w-full rounded-md border px-3 py-1.5 text-[13px] focus:outline-none"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-default)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
          <div>
            <label
              className="text-[12px] font-medium"
              style={{ color: 'var(--text-secondary)' }}
              htmlFor="set-role"
            >
              Role
            </label>
            <input
              id="set-role"
              type="text"
              value={form.analystRole}
              onChange={(e) => setForm({ ...form, analystRole: e.target.value })}
              className="mt-1.5 w-full rounded-md border px-3 py-1.5 text-[13px] focus:outline-none"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-default)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Defaults */}
      <div
        className="rounded-lg border p-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-default)',
        }}
      >
        <h2
          className="text-[13px] font-semibold"
          style={{ color: 'var(--text-primary)' }}
        >
          Triage Defaults
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <SliderControl
            id="set-threshold"
            label="Default threshold"
            value={form.defaultAlertThreshold}
            min={20}
            max={95}
            step={1}
            displayValue={`≥ ${form.defaultAlertThreshold}`}
            leftHint="More"
            rightHint="Fewer"
            onChange={(val) => setForm({ ...form, defaultAlertThreshold: val })}
          />
          <SliderControl
            id="set-alpha"
            label="Default damping (α)"
            value={form.defaultDampingAlpha}
            min={0}
            max={1}
            step={0.05}
            displayValue={form.defaultDampingAlpha.toFixed(2)}
            leftHint="0.00"
            rightHint="1.00"
            onChange={(val) => setForm({ ...form, defaultDampingAlpha: val })}
          />
        </div>
      </div>

      {/* Options */}
      <div
        className="rounded-lg border p-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-default)',
        }}
      >
        <h2
          className="text-[13px] font-semibold"
          style={{ color: 'var(--text-primary)' }}
        >
          Preferences
        </h2>
        <div className="mt-4 space-y-2.5">
          {[
            {
              key: 'includeDisclaimerInExports' as const,
              label: 'Include demo-data notice in JSON exports',
            },
            {
              key: 'autoHighlightCycles' as const,
              label: 'Highlight temporal cycle edges by default',
            },
            {
              key: 'compactTables' as const,
              label: 'Compact table rows',
            },
          ].map((opt) => (
            <label
              key={opt.key}
              className="flex cursor-pointer items-center justify-between rounded-md border px-3.5 py-2.5"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-default)',
              }}
            >
              <span className="text-[12.5px] font-medium" style={{ color: 'var(--text-primary)' }}>
                {opt.label}
              </span>
              <input
                type="checkbox"
                checked={form[opt.key]}
                onChange={(e) => setForm({ ...form, [opt.key]: e.target.checked })}
                className="h-4 w-4 accent-[#3B82F6]"
              />
            </label>
          ))}
        </div>

        <div
          className="mt-5 flex justify-end border-t pt-4"
          style={{ borderColor: 'var(--border-default)' }}
        >
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-[12.5px] font-medium text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <Save className="h-3.5 w-3.5" />
            Save
          </button>
        </div>
      </div>
    </form>
  );
}
