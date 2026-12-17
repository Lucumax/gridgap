# Build report: gridgap v0.1.0

Built Thu 17 Dec 2026 in one Claude Code session from `mozilla-poc-spec-v2-2026-12-17.md`, section 12. Local and private: `git init` only, no remote, no push, no deploy, nothing published.

## What was built

| Deliverable | State |
|---|---|
| `index.html` | Opens from disk with no network and no build step. Front page answers the PUR-2026-00131 question for the default deal; every number links to the PDF page it rests on (page tags T/O/N beside each). Editable inputs recompute live; scenario table with the five outputs; transmission-only line; 168-row monthly table; limits; formulas; full provenance table. |
| Print exhibit | One US-letter page in Chrome (checked by headless print-to-PDF): title block, question, deal, five outputs per scenario, transmission line, other credit preset, UNDETERMINED box, page-cited inputs with type, limits, footnotes, inputs SHA-256, engine version, timestamp. |
| Evidence JSON | `engine_version, generated_at, inputs (with provenance), inputs_sha256, scenarios, results (five outputs + 168 monthly rows each), limits, unknowns, sources`. Its hash equals the exhibit's. |
| `src/engine.js` | The only engine, used by the page and the tests. Exact rational arithmetic (BigInt), rounded to cents only for display. |
| `data/dominion-gs5-2027.json` | 43 fields (34 filed, 5 user input, 3 assumed, 1 interpretation), each `{value, unit, type, source, page, section, quote, note}`; both collateral sources (tariff per MVA, order per MW). `data/dominion-gs5-2027.js` is a generated copy the page loads; a test keeps them identical. |
| Tests | `node --test`: golden F1-F11 and G1-G6, validation, ramp bounds, MW/MVA, hashing, data sync, wording. |
| Docs | `README.md` (all section 4.5 parts, interim AI disclosure), `docs/sources.md` (quotes and pages, SHA-256 of each PDF read), `docs/review-log.md`, `LICENSE` (MIT), `LICENSE-DATA` (CC BY 4.0). |

## Test results

CODEX_PENDING_TESTS

## Divergences from the spec

1. **F8 changed (tariff wins).** The spec's S1b served the 20% reduction notice at signing while measured demand was 100,000 kW in months 1-12. Tariff p. 7, XXVII.E.3.c forbids a reduction below the maximum measured demand over the notice period, so 80,000 kW is not available. The engine refuses that case (a test asserts it), and F8 is re-derived with notice in month 13, effective month 49: billed $97,367,352.00; difference versus full load $62,973,594.67; minimum contract exit fee (interpretation) $8,681,666.00. The spec's paper arithmetic ($10,022,797.67) still reproduces and is recorded in `docs/review-log.md` B1-B2. G3 is unaffected.
2. **S1b collateral and unsecured outputs** are shown as "not modelled" (no termination; fee computed at end of term). The spec leaves them open.
3. **Notice doc number** 261180167 added for PUR-2026-00131; comments-due date cited to notice p. 8.
4. **Wording test** exempts only one CSS layout property (named in `tests/wording.test.js`), and only inside CSS files or HTML style blocks.
5. **The page loads a generated `.js` copy of the data JSON**, because browsers block reading local JSON from `file://`. A test fails if the two ever differ.

## Codex review

CODEX_PENDING

## Known limits

- Two base demand components only; rates constant; unity power factor by default; nominal dollars; transmission voltage only.
- No CIAC arithmetic, by design. Residual cost is always UNDETERMINED text.
- Ramp is editable and bounded by the filed rules, but no golden number covers it.
- Headless Chrome cannot go below a 512 px viewport, so phone width was checked at 512 px (no horizontal overflow), not at 390 px.
- The "Download evidence JSON" and "Print exhibit" buttons were checked through the same code paths (unit test for the evidence builder, headless print-to-PDF), not by clicking in a visible browser.

## Three things only Walter can do before anything is public

1. Read tariff pp. 3-8 and 166-172 (and order p. 24 fn. 97, p. 25).
2. Check F1-F11 by hand (a calculator is enough; section 5 of the spec has each formula). Only then switch the README to the full AI-disclosure wording in spec section 10.
3. Decide on public release, and on citing Refund Desk (not cleared; the README cites only the Juncture brief and the Stack & State article).

## 3-minute walkthrough script

WALKTHROUGH_PENDING
