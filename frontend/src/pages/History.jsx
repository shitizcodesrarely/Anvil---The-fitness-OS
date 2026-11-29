import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { List, CalendarDays, Search, History as HistoryIcon, SearchX } from "lucide-react";
import PageHeader from "../components/layout/PageHeader";
import { Button, EmptyState, Input, Select, Skeleton, Tabs } from "../components/ui";
import HistoryCard from "../components/history/HistoryCard";
import HistoryCalendar from "../components/history/HistoryCalendar";
import { useWorkoutHistory } from "../hooks/useWorkoutHistory";
import { localDateKey, monthLabel } from "../lib/date";
import { MODE_OPTIONS } from "../lib/modes";

const PAGE_SIZE = 50;
const ALL_MODES = [{ value: "", label: "All modes" }, ...MODE_OPTIONS];

const startOfMonth = (d) => new Date(d.getFullYear(), d.getMonth(), 1);
const addMonths = (d, n) => new Date(d.getFullYear(), d.getMonth() + n, 1);

export default function History() {
  const navigate = useNavigate();
  const [view, setView] = useState("timeline");
  const [search, setSearch] = useState("");
  const [mode, setMode] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selectedKey, setSelectedKey] = useState(null);

  // The calendar asks for exactly the visible month; month edges follow the
  // viewer's local timezone, so a late-night workout lands on the right day.
  const range =
    view === "calendar"
      ? { from: month.toISOString(), to: addMonths(month, 1).toISOString(), limit: 200 }
      : { limit };

  const { sessions, total, loading, error } = useWorkoutHistory({ search, mode, ...range });
  const hasFilters = Boolean(search || mode);

  const groups = useMemo(() => {
    const byMonth = new Map();
    for (const s of sessions) {
      const label = monthLabel(new Date(s.completedAt));
      byMonth.set(label, [...(byMonth.get(label) ?? []), s]);
    }
    return [...byMonth.entries()];
  }, [sessions]);

  const sessionsByDay = useMemo(() => {
    const map = new Map();
    for (const s of sessions) {
      const key = localDateKey(s.completedAt);
      map.set(key, [...(map.get(key) ?? []), s]);
    }
    return map;
  }, [sessions]);

  const changeSearch = (value) => { setSearch(value); setLimit(PAGE_SIZE); };
  const changeMode = (value) => { setMode(value); setLimit(PAGE_SIZE); };
  const clearFilters = () => { setSearch(""); setMode(""); setLimit(PAGE_SIZE); };
  const moveMonth = (n) => { setMonth((m) => addMonths(m, n)); setSelectedKey(null); };

  return (
    <>
      <PageHeader title="History" />

      <div className="p-5 md:p-8 flex flex-col gap-5">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <Tabs
            value={view}
            onChange={setView}
            items={[
              { value: "timeline", label: "Timeline", icon: List },
              { value: "calendar", label: "Calendar", icon: CalendarDays },
            ]}
          />
          <div className="lg:flex-1 lg:max-w-sm">
            <Input
              icon={Search}
              placeholder="Search workouts or exercises"
              value={search}
              onChange={(e) => changeSearch(e.target.value)}
            />
          </div>
          <div className="lg:w-44">
            <Select value={mode} onChange={changeMode} options={ALL_MODES} />
          </div>
        </div>

        {error && <p className="text-sm text-danger">{error}</p>}

        {view === "timeline" ? (
          loading ? (
            <div className="flex flex-col gap-3 max-w-3xl">
              {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-20" />)}
            </div>
          ) : sessions.length === 0 ? (
            hasFilters ? (
              <EmptyState
                icon={SearchX}
                message="No workouts match those filters."
                actionLabel="Clear filters"
                onAction={clearFilters}
              />
            ) : (
              <EmptyState
                icon={HistoryIcon}
                message="No completed workouts yet."
                actionLabel="Start workout"
                onAction={() => navigate("/workout")}
              />
            )
          ) : (
            <div className="flex flex-col gap-6 max-w-3xl">
              <p className="text-xs text-ink-faint">
                {total} {total === 1 ? "workout" : "workouts"}
              </p>
              {groups.map(([label, items]) => (
                <section key={label} className="flex flex-col gap-3">
                  <h2 className="text-sm font-medium text-ink-muted">{label}</h2>
                  {items.map((s) => <HistoryCard key={s.id} session={s} />)}
                </section>
              ))}
              {sessions.length < total && (
                <Button variant="outline" className="self-start" onClick={() => setLimit((l) => l + PAGE_SIZE)}>
                  Show more
                </Button>
              )}
            </div>
          )
        ) : (
          <div className="grid lg:grid-cols-5 gap-5 items-start">
            <div className="lg:col-span-3">
              <HistoryCalendar
                month={month}
                sessionsByDay={sessionsByDay}
                selectedKey={selectedKey}
                onSelect={setSelectedKey}
                onPrev={() => moveMonth(-1)}
                onNext={() => moveMonth(1)}
              />
            </div>
            <div className="lg:col-span-2 flex flex-col gap-3">
              <p className="text-xs text-ink-faint">
                {loading ? "Loading…" : `${total} ${total === 1 ? "workout" : "workouts"} in ${monthLabel(month)}`}
              </p>
              {selectedKey &&
                (sessionsByDay.get(selectedKey)?.length ? (
                  sessionsByDay.get(selectedKey).map((s) => <HistoryCard key={s.id} session={s} />)
                ) : (
                  <p className="text-sm text-ink-muted">No workouts on this day.</p>
                ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
