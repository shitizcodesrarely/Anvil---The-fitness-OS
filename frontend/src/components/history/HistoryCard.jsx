import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import Card from "../ui/Card";
import Badge from "../ui/Badge";
import { formatWeekdayDate, formatDuration } from "../../lib/date";
import { MODE_LABEL } from "../../lib/modes";

export default function HistoryCard({ session }) {
  return (
    <Link to={`/history/${session.id}`} className="block rounded-md">
      <Card interactive className="p-4 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h3 className="font-display text-base font-semibold text-ink truncate">{session.name}</h3>
          <p className="text-xs text-ink-faint mt-0.5">
            {formatWeekdayDate(session.completedAt)} · {formatDuration(session.startedAt, session.completedAt)}
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="hidden sm:block text-right text-xs text-ink-muted font-display">
            {session.exerciseCount} {session.exerciseCount === 1 ? "exercise" : "exercises"} · {session.completedSetCount} {session.completedSetCount === 1 ? "set" : "sets"}
          </div>
          <div className="text-right">
            <div className="font-display text-sm font-semibold text-ink">
              {session.totalVolumeKg.toLocaleString(undefined, { maximumFractionDigits: 1 })} kg
            </div>
            <div className="text-xs text-ink-faint">volume</div>
          </div>
          <Badge variant="neutral" className="hidden md:inline-flex">{MODE_LABEL[session.trainingMode]}</Badge>
          <ChevronRight className="size-4 text-ink-faint" />
        </div>
      </Card>
    </Link>
  );
}
