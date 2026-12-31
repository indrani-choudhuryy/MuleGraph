interface SliderControlProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  displayValue: string;
  leftHint: string;
  centerHint?: string;
  rightHint: string;
  onChange: (value: number) => void;
}

export function SliderControl({
  id,
  label,
  value,
  min,
  max,
  step,
  displayValue,
  leftHint,
  centerHint,
  rightHint,
  onChange,
}: SliderControlProps) {
  const pct = ((value - min) / (max - min)) * 100;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-[12px] font-medium"
          style={{ color: 'var(--text-primary)' }}
        >
          {label}
        </label>
        <span
          className="tabular-nums rounded border px-1.5 py-0.5 text-[11px] font-semibold"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: 'var(--border-default)',
            color: 'var(--text-primary)',
          }}
        >
          {displayValue}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="mg-slider"
        style={{
          background: `linear-gradient(to right, var(--accent) 0%, var(--accent) ${pct}%, var(--border-default) ${pct}%, var(--border-default) 100%)`,
        }}
      />
      <div
        className="flex items-center justify-between text-[11px]"
        style={{ color: 'var(--text-muted)' }}
      >
        <span>{leftHint}</span>
        {centerHint && (
          <span className="font-medium" style={{ color: 'var(--text-secondary)' }}>
            {centerHint}
          </span>
        )}
        <span>{rightHint}</span>
      </div>
    </div>
  );
}
