const stageLabels = {
  intake: "Intake",
  inspection: "Inspection",
  proposal: "Proposal",
  scheduling: "Scheduling",
  handoff: "Handoff",
  "accounts-receivable": "AR follow-up",
  complete: "Complete"
};

const stageOrder = Object.keys(stageLabels);
const casesElement = document.querySelector("#cases");
const pipelineElement = document.querySelector("#pipeline");
const statusElement = document.querySelector("#status");

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderPipeline() {
  pipelineElement.innerHTML = stageOrder
    .map((stage, index) => `<li><span>${index + 1}</span>${stageLabels[stage]}</li>`)
    .join("");
}

function eventMarkup(events) {
  return [...events].reverse().slice(0, 3).map((event) => `
    <li>
      <strong>${escapeHtml(stageLabels[event.stage] ?? event.stage)}</strong>
      <span>${escapeHtml(event.actor)}</span>
    </li>`).join("");
}

function caseMarkup(record) {
  const blocked = record.missing.length > 0;
  const complete = record.stage === "complete";
  const requirements = blocked
    ? `<ul class="missing">${record.missing.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`
    : `<p class="ready">All prerequisites for this stage are present.</p>`;

  return `
    <article class="case-card" data-case-id="${escapeHtml(record.id)}">
      <div class="card-topline">
        <span class="stage">${escapeHtml(stageLabels[record.stage])}</span>
        <span class="state ${blocked ? "blocked" : "ready-state"}">${blocked ? "Blocked" : complete ? "Complete" : "Ready for review"}</span>
      </div>
      <h3>${escapeHtml(record.account)}</h3>
      <p class="meta">${escapeHtml(record.location)} · ${escapeHtml(record.contactRole)}</p>
      <p>${escapeHtml(record.summary)}</p>
      <div class="requirements">
        <h4>${blocked ? "Missing requirements" : "Stage validation"}</h4>
        ${requirements}
      </div>
      <div class="review-row">
        <label>Reviewer name<input name="reviewer" autocomplete="off" placeholder="Portfolio Reviewer" ${complete ? "disabled" : ""}></label>
        <button class="advance" type="button" ${blocked || complete ? "disabled" : ""}>
          ${complete ? "Workflow complete" : `Approve ${escapeHtml(stageLabels[record.nextStage])}`}
        </button>
      </div>
      <details>
        <summary>Recent audit events</summary>
        <ul class="events">${eventMarkup(record.events)}</ul>
      </details>
    </article>`;
}

function renderCases(records) {
  casesElement.innerHTML = records.map(caseMarkup).join("");
}

async function loadCases() {
  const response = await fetch("/api/demo/cases");
  if (!response.ok) throw new Error("Could not load synthetic cases.");
  const data = await response.json();
  renderCases(data.cases);
}

casesElement.addEventListener("click", async (event) => {
  const button = event.target.closest(".advance");
  if (!button) return;
  const card = button.closest(".case-card");
  const reviewer = card.querySelector("input[name='reviewer']").value;
  statusElement.textContent = "Checking stage requirements…";

  const response = await fetch(`/api/demo/cases/${card.dataset.caseId}/advance`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ reviewer })
  });
  const result = await response.json();
  statusElement.textContent = response.ok ? "Stage approved and audit event recorded." : result.error;
  await loadCases();
});

document.querySelector("#reset").addEventListener("click", async () => {
  await fetch("/api/demo/reset", { method: "POST" });
  statusElement.textContent = "Synthetic fixtures restored.";
  await loadCases();
});

renderPipeline();
loadCases().catch((error) => { statusElement.textContent = error.message; });
