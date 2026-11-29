import { useEffect, useState } from "react";
import { Search, Plus } from "lucide-react";
import Modal from "../ui/Modal";
import Input from "../ui/Input";
import { searchExercises } from "../../lib/exercisesApi";

export default function ExercisePickerModal({ open, onClose, onAdd }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    const timer = setTimeout(() => {
      searchExercises(query)
        .then(setResults)
        .finally(() => setLoading(false));
    }, 200);
    return () => clearTimeout(timer);
  }, [query, open]);

  function handleClose() {
    setQuery("");
    onClose();
  }

  return (
    <Modal open={open} onClose={handleClose} title="Add exercise" size="lg">
      <Input
        icon={Search}
        placeholder="Search exercises"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        autoFocus
      />

      <div className="mt-4 max-h-80 overflow-y-auto flex flex-col gap-1 -mx-2">
        {loading && (
          <p className="text-sm text-ink-faint px-2 py-3">Searching…</p>
        )}

        {!loading && results.length === 0 && (
          <p className="text-sm text-ink-faint px-2 py-3">No exercises found.</p>
        )}

        {!loading &&
          results.map((ex) => (
            <button
              key={ex.id}
              onClick={() => {
                onAdd(ex.id);
                handleClose();
              }}
              className="flex items-center justify-between gap-3 px-2 py-2.5 rounded-sm hover:bg-surface transition-colors duration-150 text-left"
            >
              <div className="min-w-0">
                <div className="text-sm text-ink truncate">{ex.name}</div>
                <div className="text-xs text-ink-faint">
                  {ex.primary_muscle} · {ex.equipment}
                </div>
              </div>
              <Plus className="size-4 text-ink-faint shrink-0" />
            </button>
          ))}
      </div>
    </Modal>
  );
}
