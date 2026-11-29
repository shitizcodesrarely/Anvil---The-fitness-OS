import { useState } from "react";
import { Dumbbell } from "lucide-react";
import Card from "../ui/Card";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";
import { MODE_OPTIONS } from "../../lib/modes";


export default function StartWorkoutCard({ onStart, pending }) {
  const [name, setName] = useState("");
  const [trainingMode, setTrainingMode] = useState("aesthetics");

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    onStart(name.trim(), trainingMode);
  }

  return (
    <Card elevated className="max-w-md">
      <div className="size-11 rounded-sm bg-ember-muted flex items-center justify-center mb-4">
        <Dumbbell className="size-5 text-ember" strokeWidth={2} />
      </div>
      <h2 className="font-display text-lg font-semibold text-ink mb-1">Start a workout</h2>
      <p className="text-sm text-ink-muted mb-5">
        Name it, pick a mode, and add exercises once it's running.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Workout name"
          placeholder="Push Day"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <Select
          label="Training mode"
          options={MODE_OPTIONS}
          value={trainingMode}
          onChange={setTrainingMode}
        />
        <Button type="submit" variant="primary" loading={pending} disabled={!name.trim()}>
          Start workout
        </Button>
      </form>
    </Card>
  );
}
