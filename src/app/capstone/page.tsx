import type { CapstoneProbe } from "@/lib/capstone-helpers";
import { simulateAll } from "@/lib/capstone-simulate";
import { loadLatest } from "@/lib/capstone-store";

export const metadata = { title: "Capstone" };
export const dynamic = "force-dynamic";

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const percent = new Intl.NumberFormat("en-US", {
  style: "percent",
  maximumFractionDigits: 2,
});

function channelName(id: string) {
  return id.replace(/^channel-/, "");
}

function OutcomeChart({
  probe,
  results,
}: {
  probe: CapstoneProbe;
  results: Record<string, number[]>;
}) {
  const series = probe.candidates.map(({ id }) => results[id]);
  const values = series.flat();
  const limit = probe.limit.atLeast;
  const min = Math.min(limit, ...values);
  const max = Math.max(limit, ...values);
  const padding = (max - min) * 0.05 || 1;
  const low = min - padding;
  const high = max + padding;
  const binCount = 36;
  const plotWidth = 528;
  const left = 48;
  const binWidth = plotWidth / binCount;
  const x = (value: number) => left + ((value - low) / (high - low)) * plotWidth;
  const counts = series.map((runs) => {
    const bins = Array<number>(binCount).fill(0);
    for (const value of runs) {
      const index = Math.floor(((value - low) / (high - low)) * binCount);
      bins[Math.min(binCount - 1, Math.max(0, index))] += 1;
    }
    return bins;
  });
  const peak = Math.max(1, ...counts.flat());
  const limitX = x(limit);

  return (
    <figure
      className="mt-4 rounded-lg border border-line bg-surface p-4"
      data-capstone="outcome-chart"
    >
      <figcaption className="font-semibold">
        Quarterly net gain by channel · Break-even at {money.format(limit)}
      </figcaption>
      <svg
        viewBox="0 0 620 320"
        width="100%"
        role="img"
        aria-label="Events and Social quarterly net gains on the same dollar scale"
      >
        {probe.candidates.map((candidate, panel) => {
          const top = 22 + panel * 132;
          const baseline = top + 100;
          return (
            <g key={candidate.id}>
              <text x={left} y={top} fill="currentColor" fontSize="16">
                {candidate.label}
              </text>
              <line x1={left} x2={left + plotWidth} y1={baseline} y2={baseline} stroke="currentColor" />
              {counts[panel].map((count, index) => {
                const height = (count / peak) * 76;
                return (
                  <rect
                    key={index}
                    x={left + index * binWidth}
                    y={baseline - height}
                    width={binWidth - 1}
                    height={height}
                    fill="var(--accent, #158570)"
                    opacity={panel === 0 ? 0.9 : 0.65}
                  />
                );
              })}
              <line
                x1={limitX}
                x2={limitX}
                y1={top + 10}
                y2={baseline}
                stroke="currentColor"
                strokeWidth="2"
                strokeDasharray="5 3"
              />
            </g>
          );
        })}
        {Array.from({ length: 5 }, (_, index) => {
          const value = low + ((high - low) * index) / 4;
          return (
            <text key={index} x={x(value)} y="278" textAnchor="middle" fill="currentColor" fontSize="13">
              {money.format(value)}
            </text>
          );
        })}
        <text x="310" y="306" textAnchor="middle" fill="currentColor" fontSize="15">
          Quarterly net gain
        </text>
      </svg>
    </figure>
  );
}

function HistoryChart({ probe }: { probe: CapstoneProbe }) {
  const revenue = probe.history.map((row) => Number(row.revenue));
  const low = Math.min(...revenue);
  const high = Math.max(...revenue);
  const x = (value: number) => 170 + ((value - low) / (high - low || 1)) * 400;

  return (
    <figure
      className="mt-4 rounded-lg border border-line bg-surface p-4"
      data-capstone="all-data-chart"
      data-points={probe.history.length}
    >
      <figcaption className="font-semibold">
        Weekly revenue by channel and spending level
      </figcaption>
      <svg viewBox="0 0 620 230" width="100%" role="img" aria-label="One dot per past week">
        {probe.candidates.flatMap((candidate, column) =>
          ["low", "high"].map((spend, index) => {
            const rows = probe.history.filter(
              (row) => row.channel === channelName(candidate.id) && row.spend === spend,
            );
            const y = 28 + (column * 2 + index) * 45;

            return (
              <g key={`${candidate.id}-${spend}`}>
                <text x="8" y={y + 5} fill="currentColor" fontSize="15">
                  {candidate.label} · {spend} spend
                </text>
                <line x1="170" x2="570" y1={y} y2={y} stroke="currentColor" opacity="0.25" />
                {rows.map((row, rowIndex) => (
                  <circle
                    key={rowIndex}
                    cx={x(Number(row.revenue))}
                    cy={y + (rowIndex - (rows.length - 1) / 2) * 2.5}
                    r="3.5"
                    fill="var(--accent, #158570)"
                  >
                    <title>{money.format(Number(row.revenue))}</title>
                  </circle>
                ))}
              </g>
            );
          }),
        )}
        <text x="170" y="207" fill="currentColor" fontSize="14">{money.format(low)}</text>
        <text x="570" y="207" textAnchor="end" fill="currentColor" fontSize="14">
          {money.format(high)}
        </text>
        <text x="370" y="225" textAnchor="middle" fill="currentColor" fontSize="14">
          Weekly revenue
        </text>
      </svg>
    </figure>
  );
}

function RecipeDiagram({ probe }: { probe: CapstoneProbe }) {
  const stages = [
    { prefix: "avg-extra-", label: "average extra revenue" },
    { prefix: "extra-", label: "weekly extra revenue" },
    { prefix: "net-gain-", label: "quarterly net gain" },
  ];
  const boxes = stages.flatMap((stage, row) =>
    probe.candidates.map((candidate, column) => {
      const id = `${stage.prefix}${channelName(candidate.id)}`;
      return {
        id,
        label: `${candidate.label} ${stage.label}`,
        number: row * 2 + column + 1,
        x: 10 + column * 310,
        y: 10 + row * 70,
        plain: probe.dag.nodes.find((node) => node.id === id)?.plain,
      };
    }),
  );

  return (
    <figure
      className="mt-4 rounded-lg border border-line bg-surface p-4"
      data-capstone="dag"
      data-nodes={probe.dag.nodes.length}
    >
      <figcaption className="font-semibold">
        How weekly revenue becomes quarterly net gain
      </figcaption>
      <svg viewBox="0 0 620 200" width="100%" role="img" aria-label="One three-step path for each channel">
        <defs>
          <marker id="capstone-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0 0 L10 5 L0 10 Z" fill="currentColor" />
          </marker>
        </defs>
        {probe.dag.edges.map(([from, to]) => {
          const start = boxes.find((box) => box.id === from);
          const end = boxes.find((box) => box.id === to);
          if (!start || !end) return null;

          return (
            <line
              key={`${from}-${to}`}
              x1={start.x + 145}
              y1={start.y + 38}
              x2={end.x + 145}
              y2={end.y - 3}
              stroke="currentColor"
              markerEnd="url(#capstone-arrow)"
            />
          );
        })}
        {boxes.map((box) => (
          <g key={box.id}>
            <rect x={box.x} y={box.y} width="290" height="38" rx="6" fill="none" stroke="currentColor" />
            <text x={box.x + 145} y={box.y + 24} textAnchor="middle" fill="currentColor" fontSize="15">
              {box.number}. {box.label}
            </text>
          </g>
        ))}
      </svg>
      <ol className="mt-3 list-decimal space-y-1 pl-6 text-sm">
        {boxes.map((box) => <li key={box.id}>{box.plain}</li>)}
      </ol>
    </figure>
  );
}

export default async function CapstonePage() {
  const latest = await loadLatest();
  if (!latest) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-14">
        <h1 className="text-4xl font-bold">Capstone report</h1>
        <p className="mt-4">No saved problem yet.</p>
      </main>
    );
  }

  const { probe, answer } = latest;
  const results = simulateAll(probe);
  const recommended = answer.outcomes[answer.action];
  const budget = Number(probe.scenario.params.extraBudget);
  const weeks = Number(probe.scenario.params.periodLength);

  return (
    <main className="mx-auto max-w-3xl px-6 py-14">
      <h1 className="text-4xl font-bold">Events or social for the extra budget</h1>
      <p className="mt-4 text-muted">
        {money.format(budget)} a week for {weeks} weeks · Up to{" "}
        {percent.format(probe.limit.maxChance)} chance of a losing quarter
      </p>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">What should I do?</h2>
        <p className="mt-3" data-capstone="recommendation">
          My recommendation is to put the extra $720 per week into social media next quarter. Social media loses money in about 5 out of 100 simulated quarters, which is within the teams limit of 10 out of 100. Its typical net gain is about $4,104.
        </p>
        <dl className="mt-4 grid gap-3 rounded-lg border border-line bg-surface p-4 sm:grid-cols-3">
          <div>
            <dt>Recommended option ID</dt>
            <dd className="font-semibold" data-capstone="action">{answer.action}</dd>
          </div>
          <div>
            <dt>Typical net gain (USD)</dt>
            <dd className="font-semibold" data-capstone="typical-result">
              {recommended.typical.toFixed(2)}
            </dd>
          </div>
          <div>
            <dt>Chance of a losing quarter</dt>
            <dd className="font-semibold" data-capstone="chance-short">
              {percent.format(recommended.chanceShort)}
            </dd>
          </div>
        </dl>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">Why not the other option?</h2>
        <p className="mt-3">Although events has a higher typical net gain of around $5,747, it loses money in about 15 out of the 100 simulated quarters which is above the teams limit.</p>
        {results && <OutcomeChart probe={probe} results={results} />}
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">How sure can I be?</h2>
        <p className="mt-3" data-capstone="uncertainty">
          Social media’s net gain varied widely, from $89 to $8,145 in about 9 out of 10 simulated quarters. However, events had an even wider range, from a $3,366 loss to a $15,162 gain. I’d still choose social media because it was less likely to lose money. We only have four weeks of data at the higher events budget. More weeks at that budget would help us see how often events pays for itself. I’d reconsider events if the new data showed that it could still earn more in a typical quarter while losing money in 10 out of 100 quarters or less.
        </p>
        <dl className="mt-4 grid gap-3 rounded-lg border border-line bg-surface p-4 sm:grid-cols-3">
          {probe.candidates.map((candidate) => {
            const outcome = answer.outcomes[candidate.id];
            return (
              <div key={candidate.id}>
                <dt>{candidate.label} · Likely quarterly range</dt>
                <dd className="font-semibold">
                  {money.format(outcome.low)} to {money.format(outcome.high)}
                </dd>
              </div>
            );
          })}
          <div>
            <dt>Chance the recommendation comes out ahead</dt>
            <dd className="font-semibold">{percent.format(answer.chanceActionBeatsOther)}</dd>
          </div>
        </dl>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">Where do these numbers come from?</h2>
        <HistoryChart probe={probe} />
        <RecipeDiagram probe={probe} />
      </section>
    </main>
  );
}