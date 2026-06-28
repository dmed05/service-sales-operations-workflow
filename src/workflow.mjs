export const stages = [
  "intake",
  "inspection",
  "proposal",
  "scheduling",
  "handoff",
  "accounts-receivable",
  "complete"
];

const requirements = {
  intake: [
    ["account", "Account name"],
    ["location", "Service location"],
    ["contactRole", "Customer contact role"]
  ],
  inspection: [
    ["inspection.observedConditions", "Observed conditions"],
    ["inspection.recommendation", "Supported recommendation"]
  ],
  proposal: [
    ["proposal.scopeApproved", "Approved scope"],
    ["proposal.pricingApproved", "Approved pricing source"],
    ["schedule.proposedWindows", "Proposed service windows"]
  ],
  scheduling: [
    ["schedule.confirmedWindow", "Confirmed service window"],
    ["schedule.accessPlan", "Site access plan"]
  ],
  handoff: [
    ["service.completedAt", "Service completion time"],
    ["service.completionEvidence", "Completion evidence"]
  ],
  "accounts-receivable": [
    ["invoice.number", "Invoice number"],
    ["invoice.status", "Verified payment status"]
  ]
};

function valueAt(record, path) {
  return path.split(".").reduce((value, key) => value?.[key], record);
}

function isPresent(value) {
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "string") return value.trim().length > 0;
  return value === true || (value !== null && value !== undefined && value !== false);
}

export function missingRequirements(record) {
  return (requirements[record.stage] ?? [])
    .filter(([path]) => !isPresent(valueAt(record, path)))
    .map(([, label]) => label);
}

export function nextStage(stage) {
  const index = stages.indexOf(stage);
  if (index < 0) throw new Error(`Unknown workflow stage: ${stage}`);
  return stages[Math.min(index + 1, stages.length - 1)];
}

export function advance(record, reviewer, now = () => new Date()) {
  if (typeof reviewer !== "string" || reviewer.trim().length < 2) {
    return { ok: false, status: 400, error: "A named human reviewer is required." };
  }

  if (record.stage === "complete") {
    return { ok: false, status: 409, error: "This case is already complete." };
  }

  const missing = missingRequirements(record);
  if (missing.length > 0) {
    return { ok: false, status: 409, error: "Stage prerequisites are incomplete.", missing };
  }

  const from = record.stage;
  const to = nextStage(from);
  const updated = structuredClone(record);
  updated.stage = to;
  updated.events.push({
    action: "stage-approved",
    stage: to,
    from,
    actor: reviewer.trim(),
    at: now().toISOString()
  });

  return { ok: true, record: updated };
}

export function summarize(record) {
  return {
    ...structuredClone(record),
    missing: missingRequirements(record),
    nextStage: record.stage === "complete" ? null : nextStage(record.stage)
  };
}
