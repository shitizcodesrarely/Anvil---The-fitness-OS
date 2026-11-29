import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { chartColors } from "../../lib/chartColors";
import { formatShortDate } from "../../lib/date";

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { date, volumeKg } = payload[0].payload;
  return (
    <div className="bg-surface-elevated border border-border rounded-sm px-2.5 py-1.5 text-xs">
      <div className="text-ink-faint">{formatShortDate(date)}</div>
      <div className="text-ink font-medium font-display">{volumeKg.toLocaleString()} kg</div>
    </div>
  );
}

export default function VolumeChart({ series }) {
  return (
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={series} barCategoryGap="30%">
          <XAxis
            dataKey="date"
            tickFormatter={formatShortDate}
            axisLine={false}
            tickLine={false}
            tick={{ fill: chartColors.inkFaint, fontSize: 12 }}
          />
          <YAxis
            width={44}
            axisLine={false}
            tickLine={false}
            tick={{ fill: chartColors.inkFaint, fontSize: 12 }}
          />
          <Tooltip cursor={{ fill: chartColors.surfaceElevated }} content={<ChartTooltip />} />
          <Bar dataKey="volumeKg" fill={chartColors.ember} radius={[4, 4, 4, 4]} maxBarSize={48} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
