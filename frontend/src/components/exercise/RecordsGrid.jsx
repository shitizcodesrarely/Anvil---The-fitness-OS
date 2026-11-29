import { MetricCard } from "../ui";
import { formatShortDate } from "../../lib/date";

const num = (n) => Number(n).toLocaleString(undefined, { maximumFractionDigits: 1 });

export default function RecordsGrid({ records }) {
  const { heaviestWeight, bestOneRepMax, bestSetVolume, mostReps } = records;

  return (
    <div className="grid grid-cols-2 gap-3">
      <MetricCard
        label="Heaviest"
        value={num(heaviestWeight.weightKg)}
        unit="kg"
        caption={`${heaviestWeight.reps} reps · ${formatShortDate(heaviestWeight.date)}`}
      />
      <MetricCard
        label="Est. 1RM"
        value={num(bestOneRepMax.value)}
        unit="kg"
        caption={`${num(bestOneRepMax.weightKg)} × ${bestOneRepMax.reps}`}
      />
      <MetricCard
        label="Best set volume"
        value={num(bestSetVolume.value)}
        unit="kg"
        caption={`${num(bestSetVolume.weightKg)} × ${bestSetVolume.reps}`}
      />
      <MetricCard
        label="Most reps"
        value={mostReps.reps}
        caption={`at ${num(mostReps.weightKg)} kg`}
      />
    </div>
  );
}
