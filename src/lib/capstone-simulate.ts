import { RUNS, draw, seededRandom, type CapstoneProbe } from "@/lib/capstone-helpers";

/**
 * Challenge 5: the simulation behind your decision service and your report.
 * Step 4 of the build guide ("Build Your Capstone", end of Lane 5 in the
 * course book) explains every line. Everything here is complete EXCEPT
 * simulateRun(), which is yours to write for the domain you chose.
 */

// TODO(yours): Step 4b of the build guide. Run the problem's recipe
// (probe.dag) once and return both options' results for that run, keyed by
// option id, for example { "shop-1": 4210, "shop-2": 4388 }.
//   - Draw every "once" node one time.
//   - Draw every "daily" or "weekly" node once per day or week of the period
//     (probe.scenario.params.periodLength), using the "once" value it is
//     centered on.
//   - Work out each "result" node as its `compute` text says.
// draw(probe, rand, id, center) does one draw for you.
export function simulateRun(probe: CapstoneProbe, rand: () => number): Record<string, number> | null {
    const weeks = Number(probe.scenario.params.periodLength);
    const extraBudget = Number(probe.scenario.params.extraBudget);
    const quarterlyCost = weeks * extraBudget;
    const results: Record<string, number> = {};
  
    const channels = probe.candidates.map(({ id }) => {
      const name = id.replace("channel-", "");
      return {
        id,
        weeklyNodeId: `extra-${name}`,
        average: draw(probe, rand, `avg-extra-${name}`),
      };
    });
  
    for (const channel of channels) {
      let extraRevenue = 0;
      for (let week = 0; week < weeks; week++) {
        extraRevenue += draw(probe, rand, channel.weeklyNodeId, channel.average);
      }
      results[channel.id] = extraRevenue - quarterlyCost;
    }
  
    return results;
}

/**
 * Runs the recipe RUNS times and returns every option's list of results.
 * Seeded with the probe id, so the same problem always gives the same lists
 * (your report and your decide route see identical numbers).
 * Returns null until simulateRun() is written.
 */
export function simulateAll(probe: CapstoneProbe): Record<string, number[]> | null {
  const rand = seededRandom(probe.probeId);
  const results: Record<string, number[]> = {};
  for (const c of probe.candidates) results[c.id] = [];
  for (let i = 0; i < RUNS; i++) {
    const run = simulateRun(probe, rand);
    if (run === null) return null;
    for (const c of probe.candidates) {
      const v = run[c.id];
      if (typeof v !== "number" || !Number.isFinite(v)) {
        throw new Error(`simulateRun() gave no number for ${c.id} (Step 4b of the build guide)`);
      }
      results[c.id].push(v);
    }
  }
  return results;
}