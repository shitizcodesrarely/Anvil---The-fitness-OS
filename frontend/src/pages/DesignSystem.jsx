import { useState } from "react";
import {
  Flame,
  Dumbbell,
  TrendingUp,
  Calendar,
  Settings,
  Search,
  Plus,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  Button,
  Input,
  Select,
  Tabs,
  Card,
  Modal,
  ProgressRing,
  Badge,
  Checkbox,
} from "../components/ui";

const COLOR_TOKENS = [
  { name: "bg", var: "--color-bg" },
  { name: "surface", var: "--color-surface" },
  { name: "surface-elevated", var: "--color-surface-elevated" },
  { name: "border", var: "--color-border" },
  { name: "ink", var: "--color-ink" },
  { name: "ink-muted", var: "--color-ink-muted" },
  { name: "ink-faint", var: "--color-ink-faint" },
  { name: "ember", var: "--color-ember" },
  { name: "steel", var: "--color-steel" },
  { name: "success", var: "--color-success" },
  { name: "warning", var: "--color-warning" },
  { name: "danger", var: "--color-danger" },
];

const TYPE_SCALE = [
  { label: "text-4xl / display", className: "font-display text-4xl font-semibold" },
  { label: "text-3xl / display", className: "font-display text-3xl font-semibold" },
  { label: "text-2xl", className: "text-2xl font-semibold" },
  { label: "text-xl", className: "text-xl font-semibold" },
  { label: "text-lg", className: "text-lg font-medium" },
  { label: "text-base", className: "text-base font-normal" },
  { label: "text-sm", className: "text-sm text-ink-muted" },
];

function Section({ id, title, description, children }) {
  return (
    <section id={id} className="scroll-mt-24 mb-16">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-ink font-display">{title}</h2>
        {description && (
          <p className="text-sm text-ink-muted mt-1 max-w-xl">{description}</p>
        )}
      </div>
      {children}
    </section>
  );
}

function Swatch({ name, cssVar }) {
  return (
    <div className="flex flex-col gap-2">
      <div
        className="h-16 rounded-sm border border-border"
        style={{ background: `var(${cssVar})` }}
      />
      <div>
        <div className="text-sm text-ink font-medium">{name}</div>
        <div className="text-xs text-ink-faint">{cssVar}</div>
      </div>
    </div>
  );
}

export default function DesignSystem() {
  const [tab, setTab] = useState("aesthetics");
  const [unit, setUnit] = useState("kg");
  const [checked, setChecked] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const navItems = [
    { id: "colors", label: "Color" },
    { id: "type", label: "Typography" },
    { id: "buttons", label: "Buttons" },
    { id: "fields", label: "Fields" },
    { id: "tabs-badges", label: "Tabs & Badges" },
    { id: "rings", label: "Progress Rings" },
    { id: "cards", label: "Cards" },
    { id: "modal", label: "Modal" },
  ];

  return (
    <div className="min-h-screen bg-bg text-ink">
      <header className="sticky top-0 z-10 border-b border-border bg-bg/90 backdrop-blur">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="size-7 rounded-xs bg-ember flex items-center justify-center">
              <Flame className="size-4 text-bg" strokeWidth={2.5} />
            </div>
            <span className="font-display font-semibold tracking-tight">ANVIL</span>
            <span className="text-ink-faint text-sm">Design System</span>
          </div>
          <div className="flex items-center gap-5">
            <nav className="hidden md:flex items-center gap-5">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="text-sm text-ink-muted hover:text-ink transition-colors duration-150"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <Link
              to="/dashboard"
              className="text-sm font-medium text-ink border border-border rounded-sm px-3 h-8 flex items-center hover:bg-surface transition-colors duration-150"
            >
              Open app
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        <Section
          id="colors"
          title="Color"
          description="One palette, defined once as tokens. Ember is the only warm accent and is reserved for primary actions and key highlights; steel carries secondary emphasis."
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
            {COLOR_TOKENS.map((t) => (
              <Swatch key={t.name} name={t.name} cssVar={t.var} />
            ))}
          </div>
        </Section>

        <Section
          id="type"
          title="Typography"
          description="Space Grotesk for headings and numeric data, Inter for UI text and body copy. Stat figures use tabular numerals so columns align."
        >
          <div className="flex flex-col gap-4">
            {TYPE_SCALE.map((t) => (
              <div key={t.label} className="flex items-baseline gap-6 border-b border-border-subtle pb-4">
                <span className="w-40 shrink-0 text-xs text-ink-faint">{t.label}</span>
                <span className={t.className}>Forge Your Progress</span>
              </div>
            ))}
          </div>
        </Section>

        <Section id="buttons" title="Buttons" description="One primary action per view. Everything else is secondary, outline, ghost or danger.">
          <Card>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" icon={Plus}>Start workout</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">Delete</Button>
              <Button variant="primary" loading>Saving</Button>
              <Button variant="primary" disabled>Disabled</Button>
            </div>
            <div className="flex flex-wrap items-center gap-3 mt-4">
              <Button size="sm" variant="secondary">Small</Button>
              <Button size="md" variant="secondary">Medium</Button>
              <Button size="lg" variant="secondary">Large</Button>
            </div>
          </Card>
        </Section>

        <Section id="fields" title="Fields" description="Inputs and selects share height, radius and border behavior so forms read as one system.">
          <Card>
            <div className="grid sm:grid-cols-2 gap-5">
              <Input label="Exercise name" placeholder="Barbell back squat" icon={Search} />
              <Input label="Working weight" placeholder="102.5" suffix="kg" />
              <Select
                label="Training mode"
                value={unit}
                onChange={setUnit}
                options={[
                  { value: "kg", label: "Kilograms" },
                  { value: "lb", label: "Pounds" },
                ]}
              />
              <Input label="Session name" placeholder="" error="Required" />
              <Input label="Notes" placeholder="Left knee felt tight on set 3" />
              <Checkbox label="Log as personal record" checked={checked} onChange={setChecked} />
            </div>
          </Card>
        </Section>

        <Section id="tabs-badges" title="Tabs & badges">
          <Card>
            <Tabs
              items={[
                { value: "aesthetics", label: "Aesthetics", icon: Dumbbell },
                { value: "powerlifting", label: "Powerlifting", icon: TrendingUp },
                { value: "crossfit", label: "CrossFit", icon: Calendar },
              ]}
              value={tab}
              onChange={setTab}
            />
            <div className="flex flex-wrap items-center gap-2 mt-5">
              <Badge variant="ember">New PR</Badge>
              <Badge variant="steel">Selected</Badge>
              <Badge variant="success">Completed</Badge>
              <Badge variant="warning">Deload</Badge>
              <Badge variant="danger">Missed</Badge>
              <Badge variant="neutral">Draft</Badge>
            </div>
          </Card>
        </Section>

        <Section id="rings" title="Progress rings" description="Used for daily targets — workout completion, calorie and macro totals.">
          <Card>
            <div className="flex flex-wrap items-center gap-8">
              <ProgressRing value={72} color="ember">
                <div className="text-center">
                  <div className="font-display text-lg font-semibold">72%</div>
                  <div className="text-xs text-ink-faint">Volume</div>
                </div>
              </ProgressRing>
              <ProgressRing value={45} color="steel">
                <div className="text-center">
                  <div className="font-display text-lg font-semibold">45%</div>
                  <div className="text-xs text-ink-faint">Protein</div>
                </div>
              </ProgressRing>
              <ProgressRing value={100} color="success" size={72} strokeWidth={6}>
                <Flame className="size-5 text-success" />
              </ProgressRing>
            </div>
          </Card>
        </Section>

        <Section id="cards" title="Cards" description="Base surface with a consistent header pattern: title on the left, one action on the right.">
          <div className="grid sm:grid-cols-2 gap-5">
            <Card>
              <Card.Header>
                <Card.Title>Weekly volume</Card.Title>
                <Card.Action>
                  <Badge variant="success">On track</Badge>
                </Card.Action>
              </Card.Header>
              <div className="font-display text-3xl font-semibold">18,420 kg</div>
              <div className="text-sm text-ink-muted mt-1">Across 4 sessions</div>
            </Card>

            <Card interactive>
              <Card.Header>
                <Card.Title>Back squat</Card.Title>
                <Card.Action>
                  <Settings className="size-4 text-ink-faint" />
                </Card.Action>
              </Card.Header>
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-display text-2xl font-semibold">140 kg</div>
                  <div className="text-sm text-ink-muted">Estimated 1RM</div>
                </div>
                <Badge variant="ember">+5 kg</Badge>
              </div>
            </Card>
          </div>
        </Section>

        <Section id="modal" title="Modal">
          <Card>
            <Button variant="secondary" onClick={() => setModalOpen(true)}>
              Open modal
            </Button>
            <Modal
              open={modalOpen}
              onClose={() => setModalOpen(false)}
              title="Discard workout"
              footer={
                <>
                  <Button variant="ghost" onClick={() => setModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button variant="danger" onClick={() => setModalOpen(false)}>
                    Discard
                  </Button>
                </>
              }
            >
              <p className="text-sm text-ink-muted">
                This session has logged sets that have not been saved. Discarding
                removes them permanently.
              </p>
            </Modal>
          </Card>
        </Section>
      </main>
    </div>
  );
}
