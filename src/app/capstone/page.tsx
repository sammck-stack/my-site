import { ComingSoon } from "@/components/ComingSoon";
import { HistoryChart } from "@/components/capstone/HistoryChart";
import { OutcomeChart } from "@/components/capstone/OutcomeChart";
import { RecipeDag } from "@/components/capstone/RecipeDag";
import { loadLatest } from "@/lib/capstone-store";
import { simulateAll } from "@/lib/capstone-simulate";

export const metadata = { title: "Bake 70 Loaves a Day" };

// Freshness contract: re-render on every request, so the grader never sees
// a cached copy from before your API answered.
export const dynamic = "force-dynamic";

const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const in100 = (p: number) => `${Math.round(p * 100)} in 100`;

export default async function CapstonePage() {
  const latest = await loadLatest();
  if (!latest) {
    return (
      <ComingSoon
        lane={5}
        title="Capstone: Live Decision Service"
        description="A one-page report for the bakery owner: how many artisan loaves to bake next week. Built after Lane 5."
      />
    );
  }

  const { probe, answer } = latest;
  const results = simulateAll(probe);
  if (!results) {
    return (
      <ComingSoon
        lane={5}
        title="Capstone: Live Decision Service"
        description="The simulation is not written yet, so this report has nothing to show."
      />
    );
  }

  const chosen = probe.candidates.find((c) => c.id === answer.action) ?? probe.candidates[0];
  const other = probe.candidates.find((c) => c.id !== chosen.id) ?? probe.candidates[1];
  const chosenOut = answer.outcomes[chosen.id];
  const otherOut = answer.outcomes[other.id];
  const avgNode = probe.dag.nodes.find((n) => n.repeat === "once");
  const basedOn = avgNode?.basedOn ?? probe.history.length;
  const beats = in100(answer.chanceActionBeatsOther);

  return (
    <main className="mx-auto max-w-3xl px-6 py-14">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">
        For the bakery owner
      </p>
      <h1 className="mt-3 text-4xl font-bold">Bake {chosen.label}</h1>
      <p data-capstone="recommendation" className="mt-4 max-w-prose text-lg text-ink">
        Bake {chosen.label}. Typical profit each week is {money(chosenOut.typical)}, and you would
        miss {money(probe.limit.atLeast)} about {in100(chosenOut.chanceShort)} weeks.
      </p>
      <p className="mt-3 max-w-prose text-sm text-muted">{probe.limit.plain}</p>
      <ul className="mt-4 space-y-1 rounded-lg border border-line border-l-4 border-l-accent bg-surface px-4 py-3 text-sm text-muted">
        <li>
          Option id:{" "}
          <strong data-capstone="action" className="text-ink">
            {answer.action}
          </strong>
        </li>
        <li>
          Typical profit:{" "}
          <strong data-capstone="typical-result" className="text-ink">
            {money(chosenOut.typical)}
          </strong>
        </li>
        <li>
          Weeks short of the limit:{" "}
          <strong data-capstone="chance-short" className="text-ink">
            {in100(chosenOut.chanceShort)}
          </strong>
        </li>
      </ul>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">Why not {other.label}?</h2>
        <p className="mt-3 max-w-prose text-muted">
          Baking {other.label} makes more on average — {money(otherOut.typical)} versus{" "}
          {money(chosenOut.typical)} — but it misses the goal of {money(probe.limit.atLeast)} about{" "}
          {in100(otherOut.chanceShort)} weeks, which is more often than 1 week in 10. Baking{" "}
          {chosen.label} makes less money on average, but more importantly, it passes our goals.
        </p>
        <OutcomeChart
          atLeast={probe.limit.atLeast}
          options={probe.candidates.map((c) => ({
            id: c.id,
            label: c.label,
            values: results[c.id],
            typical: answer.outcomes[c.id].typical,
          }))}
        />
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">How sure can you be?</h2>
        <p data-capstone="uncertainty" className="mt-3 max-w-prose text-muted">
          If you bake {chosen.label}, most weeks land between {money(chosenOut.low)} and{" "}
          {money(chosenOut.high)}. If you bake {other.label}, most weeks fall within{" "}
          {money(otherOut.low)} to {money(otherOut.high)}. Baking {chosen.label} comes out ahead of{" "}
          {other.label} in {beats} weeks. Average demand rests on only {basedOn} past days. Another
          month of daily counts would tighten that average and could change how often {other.label}{" "}
          falls short.
        </p>
        <p className="mt-3 max-w-prose text-muted">
          If you could accept missing {money(probe.limit.atLeast)} more often than 1 week in 10,{" "}
          {other.label} would be desirable because its typical week is higher. More days of demand
          would also tell us whether the extra shortfall from {other.label} is real or just those{" "}
          {basedOn} days wobbling.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">Where these numbers come from</h2>
        <p className="mt-3 max-w-prose text-muted">{probe.scenario.narrative}</p>
        <h3 className="mt-8 text-lg font-bold">The four days we have</h3>
        <HistoryChart probe={probe} />
        <h3 className="mt-8 text-lg font-bold">The recipe for one week</h3>
        <p className="mt-2 max-w-prose text-sm text-muted">
          Start at the profit box for {chosen.label}{" "}
          and read up: that week depends on each day&apos;s
          demand, and each day&apos;s demand depends on the average. The average is the thin part —{" "}
          {basedOn} days.
        </p>
        <RecipeDag probe={probe} />
      </section>
    </main>
  );
}
