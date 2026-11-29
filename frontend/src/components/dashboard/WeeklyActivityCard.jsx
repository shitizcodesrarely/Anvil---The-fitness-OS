import { BarChart, Bar, XAxis, ResponsiveContainer, Tooltip, Cell } from "recharts";
import Card from "../ui/Card";
import { chartColors } from "../../lib/chartColors";
import { cn } from "../../lib/cn";

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { day, volumeKg } = payload[0].payload;
  return (
    <div className="bg-surface-elevated border border-border rounded-sm px-2.5 py-1.5 text-xs">
      <div className="text-ink-faint">{day}</div>
      <div className="text-ink font-medium font-display">
        {volumeKg > 0 ? `${volumeKg.toLocaleString()} kg` : "Rest"}
      </div>
    </div>
  );
}

export default function WeeklyActivityCard({ days, className }) {
  const trainedDays = days.filter((d) => d.completed).length;
  const totalVolume = days.reduce((sum, d) => sum + d.volumeKg, 0);

  return (
    <Card className={cn(className)}>
      <Card.Header>
        <Card.Title>Weekly activity</Card.Title>
        <Card.Action>
          <span className="text-sm text-ink-muted">
            {trainedDays}/7 days · {totalVolume.toLocaleString()} kg
          </span>
        </Card.Action>
      </Card.Header>

      <div className="h-36">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={days} barCategoryGap="28%">
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: chartColors.inkFaint, fontSize: 12 }}
            />
            <Tooltip cursor={{ fill: chartColors.surfaceElevated }} content={<ChartTooltip />} />
            <Bar dataKey="volumeKg" radius={[4, 4, 4, 4]}>
              {days.map((d) => (
                <Cell key={d.day} fill={d.completed ? chartColors.ember : chartColors.border} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
