import { useEffect, useState } from "react";
import { Search, Star, Library, SearchX } from "lucide-react";
import PageHeader from "../components/layout/PageHeader";
import { Skeleton, Tabs, Input, Select } from "../components/ui";
import ExerciseCard from "../components/exercise/ExerciseCard";
import { EmptyState } from "../components/ui";
import { useExerciseLibrary } from "../hooks/useExerciseLibrary";
import { getFilterOptions } from "../lib/exercisesApi";

const withAll = (label, values) => [
  { value: "", label },
  ...values.map((v) => ({ value: v, label: v.charAt(0).toUpperCase() + v.slice(1) })),
];

const EMPTY_FILTERS = { search: "", category: "", equipment: "", muscle: "", difficulty: "" };

export default function ExerciseLibrary() {
  const [tab, setTab] = useState("all");
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [options, setOptions] = useState(null);

  useEffect(() => {
    getFilterOptions().then(setOptions).catch(() => setOptions(null));
  }, []);

  const { exercises, loading, error, toggleFavorite } = useExerciseLibrary({
    ...filters,
    favoritesOnly: tab === "favorites",
  });

  const set = (field) => (value) => setFilters((f) => ({ ...f, [field]: value }));
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <>
      <PageHeader title="Exercise Library" />

      <div className="p-5 md:p-8 flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <Tabs
            value={tab}
            onChange={setTab}
            items={[
              { value: "all", label: "All" },
              { value: "favorites", label: "Favorites", icon: Star },
            ]}
          />
          <div className="sm:flex-1 sm:max-w-sm">
            <Input
              icon={Search}
              placeholder="Search exercises"
              value={filters.search}
              onChange={(e) => set("search")(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Select
            value={filters.muscle}
            onChange={set("muscle")}
            options={withAll("All muscles", options?.muscles ?? [])}
          />
          <Select
            value={filters.equipment}
            onChange={set("equipment")}
            options={withAll("All equipment", options?.equipment ?? [])}
          />
          <Select
            value={filters.category}
            onChange={set("category")}
            options={withAll("All categories", options?.categories ?? [])}
          />
          <Select
            value={filters.difficulty}
            onChange={set("difficulty")}
            options={withAll("All levels", options?.difficulties ?? [])}
          />
        </div>

        {error && <p className="text-sm text-danger">{error}</p>}

        {loading ? (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
        ) : exercises.length === 0 ? (
          tab === "favorites" && !hasFilters ? (
            <EmptyState
              icon={Star}
              message="No favorites yet."
              actionLabel="Browse all exercises"
              onAction={() => setTab("all")}
            />
          ) : hasFilters ? (
            <EmptyState
              icon={SearchX}
              message="No exercises match those filters."
              actionLabel="Clear filters"
              onAction={() => setFilters(EMPTY_FILTERS)}
            />
          ) : (
            <EmptyState icon={Library} message="The library is empty." />
          )
        ) : (
          <>
            <p className="text-xs text-ink-faint">
              {exercises.length} exercise{exercises.length === 1 ? "" : "s"}
            </p>
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {exercises.map((exercise) => (
                <ExerciseCard key={exercise.id} exercise={exercise} onToggleFavorite={toggleFavorite} />
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}
