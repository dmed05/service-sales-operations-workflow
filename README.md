# Service Sales Operations Workflow

A fixture-only application demonstrating a human-reviewed workflow for commercial service sales operations.

> Privacy note: every account, contact, schedule, price, and event in this repository is synthetic.

## The Problem

Inspection-led service sales move through several operational handoffs: intake, inspection, proposal, scheduling, field execution, and accounts receivable. When facts and approvals are scattered across messages and documents, teams can accidentally treat an assumption as a commitment or advance work before required details are confirmed.

## What I Built

I built a small Node.js application that models the workflow as an explicit state machine. It includes:

- six operational lanes from intake through payment follow-up;
- stage-specific prerequisite validation;
- a named human-review gate before every transition;
- an append-only audit trail;
- synthetic ready and blocked scenarios;
- a fixture-only browser dashboard and JSON API; and
- automated workflow, API, privacy, and publication checks.

The application is deterministic and requires no credentials or external services.

## Operational Impact

The workflow makes the next action, missing facts, and approval boundary visible in one place. It supports more consistent handoffs and reduces the risk of confirming pricing, schedules, field work, or payment status before the supporting information is available.

This repository demonstrates the operating pattern; it does not claim measured revenue, time, or conversion improvements.

## My Role and Design Decisions

I designed the stage model, prerequisite contracts, review gate, audit events, synthetic fixtures, browser interface, and publication controls.

Key decisions:

- **Deterministic public demo:** the application does not call an AI provider, so reviewers can run it without credentials or usage costs.
- **Facts before transitions:** each lane has explicit requirements instead of relying on prompt wording alone.
- **Human accountability:** every successful transition records the reviewer and timestamp.
- **Clean-room publication:** the public design was recreated from generic process knowledge; no operational repository, customer artifact, or Git history was transferred.

## Workflow or Architecture

```text
synthetic intake
      ↓
inspection review
      ↓
proposal approval
      ↓
scheduling confirmation
      ↓
operations handoff
      ↓
AR follow-up
      ↓
complete

Every arrow requires validated facts + named human approval.
```

The browser calls a local fixture API. Successful transitions update only in-memory state and append an audit event. Restarting or resetting the demo restores the original synthetic fixtures.

## Quick Start

Requires Node.js 20 or newer.

```bash
npm test
npm start
```

Open <http://localhost:5060>.

Run the publication policy separately:

```bash
npm run security
```

## Privacy Boundary

This public repository contains no customer records, employee information, live schedules, contracts, invoices, credentials, private source documents, production exports, photographs, or recordings. The server accepts only interactions with bundled synthetic fixtures and does not provide an upload or free-text intake route.

See [PRIVACY.md](PRIVACY.md) and [SECURITY.md](SECURITY.md).

## Validation

Automated tests verify:

- the required stage order;
- blocked transitions when facts are missing;
- named human approval;
- immutable fixture construction and audit events;
- fixture-only API behavior and reset behavior; and
- rejection of unknown routes and oversized request bodies.

GitHub Actions runs the same tests and portfolio privacy policy on every pull request and push to `main`.

## Status

Portfolio reference implementation. The state machine, fixture API, dashboard, review gate, audit trail, tests, and publication controls are implemented. Production authentication, persistent storage, external integrations, and AI generation are intentionally out of scope.

## License

MIT
