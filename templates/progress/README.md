# MD Softwares — shared progress protocol

## Scope is version-specific, not a fixed template of percentages

- Start every explicitly approved version with the owner's feature list. Create milestones appropriate to that release, not a fixed set of product features.
- Assign each milestone a positive weight totaling exactly 100. Assign each feature a positive absolute percentage-point weight within its milestone, based on importance, effort, dependencies and risk. Keep the remaining stage weight for its own independent acceptance work.
- Keep the Windows build at 3 points when it is part of the standard desktop release process unless the owner approves a different allocation. Other allocations are chosen per release.
- On every approved addition, removal, deferral, split or merge, revise the active version's manifest and recalculate affected weights as one change. Do not carry deferred work into the current denominator or grant credit for it. Keep the previously verified evidence for unchanged requirements and the same product revision. A materially changed feature must be verified again. The percentage can go down when scope grows.
- Never silently normalize missing weights, copy a prior release's status, or award points just because a source file was edited. Every product has its own active branch, version, feature list and test evidence.

## Lifecycle and automation

| Internal status | Public feature label | Credit |
|---|---|---|
| planned | Not Started | 0 |
| development | In Development | 0 |
| testing | Done – Testing | 50% of assigned feature weight |
| complete | Complete | Assigned feature weight |

The developer records implementation state in the same change as the implementation, including when coding is finished but acceptance is pending. This is a reviewed statement of implementation status, not a percentage edit. A functional acceptance check must be named, reproducible, and tied to the correct product version and source/test revision. Each change lists its milestone, weight and acceptance check IDs in `verification`. The reusable reconciler promotes a feature only after all named acceptance checks pass, and removes full credit if relevant evidence is invalidated; reviewed finished implementation retains half until verification. Automated verification and build/release gates remain distinct. Manual acceptance, where genuinely required, remains an explicit review.

The synchronization workflow runs after tracked CI workflows complete, on trusted main progress/config commits, and on a five-minute schedule (GitHub may delay dispatch; the runner must be available). It checks out trusted main scripts into an isolated directory, reads the active release manifest, compares CI evidence with the product revision, and publishes only sanitized public status. It does not publish private source, secrets, or logs. Website polling renders the public snapshot without changing the brand/design.

## New program checklist

Copy the shared `scripts/weighted_progress.py`, progress workflow and manifest validation/reconciliation pattern. Configure the product ID, active branch/version selector, runner label, public site destination, dedicated write credential, official-release metadata validation and actual product test workflow/check mappings. Use the example manifest structure, replace the feature names, criteria and weights for the approved scope, then test zero credit, individual exact credit, scope expansion/removal, stale/failed/skipped evidence and fully verified 100%. Do not assume another product's test names or code paths are valid for a new project.

Every scope update must be reflected in the active manifest during the same work session; no user request to manually refresh the percentage is needed. Scope and weights require product judgment at approval time; progress arithmetic and evidence synchronization are automatic thereafter.

### Owner-approved half-credit rule

For weighted features and independent weighted implementation tasks: planned/development = 0, testing (implementation finished) = 50%, complete = 100% of the assigned weight. Label testing work `Done – Testing` and show status, weight and earned percentage together. Every check receives an explicit allocation; independent release gates remain binary. Preserve the remaining stage acceptance reserve and never count a linked check twice. Update this rule consistently across every product and new template.

### Every task has a visible weight and earned amount

Each subcheck receives a positive budgeted share: `creditWeight` for an independent task, `verificationWeight` for a check linked to a feature's acceptance (its separately budgeted testing work, not a copy of feature weight), or `gateWeight` for an atomic gate breakdown. Feature and check allocations plus the reserved final acceptance share equal the milestone's weight. Each ordinary task earns 0%, 50%, or 100% of its assigned weight by lifecycle status. Gate breakdowns earn full points only when the gate completes. Scope changes require reallocating the relevant budget, not adding points beyond 100. Every active feature, check and milestone displays Weight and Earned, including the duplicated display in release notes; duplicate displays never count twice.
