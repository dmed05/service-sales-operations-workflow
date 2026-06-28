export const fixtureCases = [
  {
    id: "harbor-cafe",
    account: "Harbor Cafe Group",
    location: "Synthetic Bay District",
    contactRole: "Facilities manager",
    stage: "proposal",
    summary: "Inspection findings are documented and the proposed scope is ready for review.",
    inspection: {
      observedConditions: ["Accessible exhaust components show service buildup."],
      recommendation: "Review the documented cleaning scope."
    },
    proposal: {
      scopeApproved: true,
      pricingApproved: true
    },
    schedule: {
      proposedWindows: ["Tuesday, 9:00 PM", "Thursday, 10:00 PM"]
    },
    events: [
      { action: "case-created", stage: "intake", actor: "Fixture loader", at: "2026-01-15T09:00:00.000Z" },
      { action: "stage-approved", stage: "inspection", actor: "Synthetic reviewer", at: "2026-01-15T10:00:00.000Z" }
    ]
  },
  {
    id: "summit-market",
    account: "Summit Market Hall",
    location: "Synthetic North District",
    contactRole: "Operations director",
    stage: "inspection",
    summary: "The observation is recorded, but a supported recommendation is still missing.",
    inspection: {
      observedConditions: ["A service-access constraint was observed."],
      recommendation: ""
    },
    proposal: {
      scopeApproved: false,
      pricingApproved: false
    },
    schedule: {
      proposedWindows: []
    },
    events: [
      { action: "case-created", stage: "intake", actor: "Fixture loader", at: "2026-01-16T09:00:00.000Z" }
    ]
  }
];
