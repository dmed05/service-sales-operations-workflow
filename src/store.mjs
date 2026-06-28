import { fixtureCases } from "./fixtures.mjs";
import { advance, summarize } from "./workflow.mjs";

export class FixtureStore {
  constructor(fixtures = fixtureCases) {
    this.fixtures = structuredClone(fixtures);
    this.reset();
  }

  reset() {
    this.records = new Map(this.fixtures.map((record) => [record.id, structuredClone(record)]));
    return this.list();
  }

  list() {
    return [...this.records.values()].map(summarize);
  }

  get(id) {
    const record = this.records.get(id);
    return record ? summarize(record) : null;
  }

  advance(id, reviewer, now) {
    const record = this.records.get(id);
    if (!record) return { ok: false, status: 404, error: "Synthetic case not found." };

    const result = advance(record, reviewer, now);
    if (result.ok) this.records.set(id, result.record);
    return result.ok ? { ...result, record: summarize(result.record) } : result;
  }
}
