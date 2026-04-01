"use client";

interface BandBarProps {
  green: number;
  amber: number;
  red: number;
  showLabels?: boolean;
}

export function BandBar({
  green,
  amber,
  red,
  showLabels = true,
}: BandBarProps) {
  const total = green + amber + red;
  if (total === 0) {
    return (
      <div className="h-3 rounded-full bg-ps-card-elevated overflow-hidden" />
    );
  }

  const greenPct = (green / total) * 100;
  const amberPct = (amber / total) * 100;
  const redPct = (red / total) * 100;

  return (
    <div>
      <div className="h-3 rounded-full bg-ps-card-elevated overflow-hidden flex">
        {greenPct > 0 && (
          <div
            className="bg-ps-green transition-all duration-500"
            style={{ width: `${greenPct}%` }}
          />
        )}
        {amberPct > 0 && (
          <div
            className="bg-ps-amber transition-all duration-500"
            style={{ width: `${amberPct}%` }}
          />
        )}
        {redPct > 0 && (
          <div
            className="bg-ps-red transition-all duration-500"
            style={{ width: `${redPct}%` }}
          />
        )}
      </div>
      {showLabels && (
        <div className="flex justify-between mt-2 text-xs text-ps-text-secondary">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-ps-green" />
            {greenPct.toFixed(0)}% GREEN
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-ps-amber" />
            {amberPct.toFixed(0)}% AMBER
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-ps-red" />
            {redPct.toFixed(0)}% RED
          </span>
        </div>
      )}
    </div>
  );
}
