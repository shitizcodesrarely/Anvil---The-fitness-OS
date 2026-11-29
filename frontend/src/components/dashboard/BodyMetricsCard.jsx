import { useNavigate } from "react-router-dom";
import { LineChart, Line, ResponsiveContainer, YAxis } from "recharts";
import { TrendingDown, TrendingUp } from "lucide-react";
import Card from "../ui/Card";
import Badge from "../ui/Badge";
import { chartColors } from "../../lib/chartColors";
import { cn } from "../../lib/cn";

export default function BodyMetricsCard({ metrics, className }) {
  const navigate = useNavigate();
  const isDown = metrics.changeFourWeeksKg < 0;

  return (
    <Card className={cn(className)}>
      <Card.Header>
        <Card.Title>Body weight</Card.Title>
        <Card.Action>
          <button
            onClick={() => navigate("/profile")}
            className="text-sm text-ink-muted hover:text-ink transition-colors duration-150"
          >
            Details
          </button>
        </Card.Action>
      </Card.Header>

      <div className="flex items-end justify-between gap-3">
        <div>
          <div className="font-display text-2xl font-semibold text-ink">
            {metrics.currentWeightKg} kg
          </div>
          <Badge variant={isDown ? "success" : "steel"} icon={isDown ? TrendingDown : TrendingUp} className="mt-1.5">
            {Math.abs(metrics.changeFourWeeksKg)} kg / 4 wks
          </Badge>
        </div>

        <div className="w-24 h-12">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={metrics.history}>
              <YAxis hide domain={["dataMin - 1", "dataMax + 1"]} />
              <Line
                type="monotone"
                dataKey="weightKg"
                stroke={chartColors.steel}
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Card>
  );
}
