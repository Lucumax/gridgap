# Build report: gridgap v0.1.0

Built Thu 17 Dec 2026 in one Claude Code session from `mozilla-poc-spec-v2-2026-12-17.md`, section 12. Local and private: `git init` only, no remote, no push, no deploy, nothing published.

## What was built

| Deliverable | State |
|---|---|
| `index.html` | Opens from disk with no network and no build step. Front page answers the PUR-2026-00131 question for the default deal, framing the transmission floor as a benchmark for the proposed credit; every dollar figure links to a PDF page it rests on (page tags T/O/N beside each). Editable inputs recompute live; scenario table with the five outputs; transmission-only line; 168-row monthly table; limits; formulas; full provenance table. |
| Print exhibit | One US-letter page in Chrome (checked by headless print-to-PDF): title block, question, deal, five outputs per scenario, transmission line, other credit preset, UNDETERMINED box, page-cited inputs with type, limits, footnotes, inputs SHA-256, engine version, timestamp. |
| Evidence JSON | `engine_version, generated_at, inputs (with provenance), inputs_sha256, scenarios, results (five outputs + 168 monthly rows each), limits, unknowns, sources`. Its hash equals the exhibit's. |
| `src/engine.js` | The only engine, used by the page and the tests. Exact rational arithmetic (BigInt), rounded to cents only for display. Refuses, with a reason, inputs outside the record: under 25 MW, ESA start before 1 Jan 2027, power factor other than 1, a reduction combined with a ramp, a reduction below 25 MW, a reduction that breaches XXVII.E.3.c. |
| `data/dominion-gs5-2027.json` | 45 fields (36 filed, 5 user input, 3 assumed, 1 interpretation), each `{value, unit, type, source, page, section, quote, note}`; both collateral sources (tariff per MVA, order per MW). `data/dominion-gs5-2027.js` is a generated copy the page loads; a test keeps them identical. |
| Tests | `node --test`: 37 tests. Golden F1-F11 and G1-G6, validation, applicability refusals, ramp bounds, ratchet by component, hashing, data sync, wording (with a self-test of the scanner). |
| Docs | `README.md` (all section 4.5 parts, interim AI disclosure), `docs/sources.md` (quotes and pages, SHA-256 of each PDF read), `docs/review-log.md`, `LICENSE` (MIT), `LICENSE-DATA` (CC BY 4.0). |

## Test results

Run with `node --test` (Node 24.18.0 here; no dependencies). Output after all fixes:

```
✔ F1: 30-day period at full demand = $940,600.00
✔ F2: 30-day, measured 50,000 kW, no prior summer peak = $622,110.00
✔ F3: 30-day, measured 50,000 kW after a 100,000 kW summer peak = $728,550.00; F3 - F2 = $106,440.00
✔ F4: floor per MW over 365 days = $75,690.05; full-load equivalent $114,439.67
✔ F5: calendar proration, Jan 2027, Feb 2027, CY2027 and CY2027 floor
✔ F6: S0 full load over 14 calendar years (5,114 days) = $160,340,946.67
✔ F7: S1 half load from month 13: billed, difference, CY2028, ratchet uplift Jan-Aug 2028
✔ F8 (spec as written): notice at signing with half load from month 13 is refused under XXVII.E.3.c
✔ F8 (re-derived): notice served in month 13, reduction from month 49
✔ F9: S2 termination after month 60: paid, difference, exit obligation
✔ F10: S2 collateral at exit and unsecured exit obligation, both presets
✔ F11: transmission-only floor (front page)
✔ Front page residual is always UNDETERMINED text, never a number
✔ G1: full load, fixture mode
✔ G2: measured 50 MW throughout, no reduction
✔ G3 (corrected): measured 50 MW throughout, 20% reduction from month 37
✔ G4: terminate after month 60, revenue difference and exit obligation (paid-exit $0 is definitional, not computed)
✔ G5: as G4, qualifying credit (70% exemption)
✔ G6: as G4, no exemption
✔ Data: every field has a type; every filed field has a source and page; both collateral sources present
✔ Data: filed pages match spec section 1
✔ validateDeal throws a readable error on a missing type
✔ validateDeal throws a readable error on a filed field with no page
✔ Ramp bounds from tariff p. 6 are enforced
✔ Only unity power factor is implemented (kW/kVA basis at other power factors is not in the record)
✔ Applicability: below 25 MW and ESA starts before 1 Jan 2027 are refused
✔ A 20% reduction combined with a load ramp is refused
✔ S1b is refused when the reduced contract would fall below 25 MW (tariff p. 165, I.D.2)
✔ With a ramp, S1 measured demand is u x C_1, the month-1 contracted demand (spec 4.2)
✔ A refused scenario still carries UNDETERMINED in the evidence file
✔ Scenario months must be whole numbers in range
✔ Ratchet uplift is reported by component
✔ GS-5 consent and continued-eligibility conditions are recorded from tariff p. 165
✔ sha256 matches node:crypto and the evidence hash covers the inputs
✔ data/dominion-gs5-2027.js carries exactly the JSON file
✔ No banned wording anywhere in the repository (spec section 6)
✔ The scanner catches banned prose, including outside CSS, and exempts only one CSS layout declaration
ℹ tests 37
ℹ pass 37
ℹ fail 0
```

Every golden number in spec section 5 passes to within $0.01, except F8, which the tariff does not allow as written (see divergence 1); its replacement passes.

## Divergences from the spec

1. **F8 changed (tariff wins).** The spec's S1b served the 20% reduction notice at signing while measured demand was 100,000 kW in months 1-12. Tariff p. 7, XXVII.E.3.c forbids a reduction below the maximum measured demand over the notice period, so 80,000 kW is not available. The engine refuses that case (a test asserts it), and F8 is re-derived with notice in month 13, effective month 49: billed $97,367,352.00; difference versus full load $62,973,594.67; minimum contract exit fee (interpretation) $8,681,666.00. The spec's paper arithmetic ($10,022,797.67) still reproduces and is recorded in `docs/review-log.md` B1-B2. G3 is unaffected.
2. **S1b collateral and unsecured outputs** are shown as "not modelled" (no termination; fee computed at end of term). The spec leaves them open.
3. **Notice doc number** 261180167 added for PUR-2026-00131; comments-due date cited to notice p. 8.
4. **Wording test** exempts only one CSS layout property (named in `tests/wording.test.js`), and only inside CSS files or HTML style blocks.
5. **The page loads a generated `.js` copy of the data JSON**, because browsers block reading local JSON from `file://`. A test fails if the two ever differ.

## Codex review

Six rounds of `codex exec --sandbox read-only` between 12:21 and 13:08 ET; the local memory hook was respected (one launch waited for free RAM to recover above 1.5 GB). Full findings and resolutions: `docs/review-log.md`, sections 2-7. The six reports are saved outside the repo in `repo organization/audit-2026-12-17/overnight/gridgap-codex-reviews/`.

| Round | Verdict | Blockers / majors / minors | What it found |
|---|---|---|---|
| 1 | FAIL | 6 / 6 / 3 | Its own hand calculations of F3, F7 (ratchet), F9 and F10 matched to the cent, and it agreed with the F8 refusal. Found: edited values kept "filed" provenance; non-unity power factor handled inconsistently; ramp plus reduction inconsistent; ramp labels; "fall" wording and generation-only ratchet; exit-rule wording in the data file; CIAC question overstated; no applicability checks; stale print/download; labels; input validation; G4 coverage. |
| 2 | FAIL | 3 / 4 / 5 | Hard-coded 85% and ramp labels on the exhibit; S1 base with a ramp (spec says u x C_1); reductions below 25 MW; edited-run tooltips and limits; minimum-fee rate timing; default question vs active run; print/download snapshot. |
| 3 | FAIL | 1 / 4 / 3 | Percentages could display as 0%; collateral edits flagged rate tooltips; intro wording; print during hashing; Print and Download invalidating each other. |
| 4 | FAIL | 0 / 2 / 1 | An edit inside the debounce window could still reach print; tooltip warnings missed figures that depend on an edited input. |
| 5 | FAIL | 0 / 1 / 0 | Ratchet component tooltips warned for the other component's inputs. |
| 6 | **PASS** | 0 / 0 / 0 | Round-5 finding closed; 37 tests pass; no new issues. |

Every blocker and major is fixed and confirmed closed by Codex. One minor is recorded, not changed: the form's bounds are stricter than the engine's for some direct engine calls. Codex's F8 check also gave the main alternative reading of the minimum contract exit fee: crediting only the reduced capacity's minimum charges gives **$15,150,452.20** instead of $8,681,666.00; counting PJM capacity charges as payments gives $0.00. Both readings are named on the page and in the README.

## Known limits

- Two base demand components only; rates constant; unity power factor only; nominal dollars; transmission voltage only.
- Stays-on-GS-5 conditions (load factor, p. 165 I.D) are stated, not tested. The reduction check uses measured on-peak demand as the all-hours maximum, and assumes the Company consents (p. 165 I.C).
- Pressing Ctrl+P (instead of the Print exhibit button) straight after an edit applies the edit but can print "still computing" in place of the hash; the Print exhibit button always waits for it.
- Most UI behaviour (edits, banners, print/download timing, tooltips) was checked in an in-memory DOM harness and by headless Chrome rendering and print-to-PDF, not by clicking in a visible browser.
- No CIAC arithmetic, by design. Residual cost is always UNDETERMINED text.
- Ramp is editable and bounded by the filed rules, but no golden number covers it.
- Headless Chrome cannot go below a 512 px viewport, so phone width was checked at 512 px (no horizontal overflow), not at 390 px.
- Scope refusals by design: contracted demand under 25 MW, ESA start before 1 Jan 2027, power factor other than 1, a 20% reduction combined with a ramp, and a reduction below 25 MW.

## Three things only Walter can do before anything is public

1. Read tariff pp. 3-8 and 166-172 (and order p. 24 fn. 97, p. 25).
2. Check F1-F11 by hand (a calculator is enough; section 5 of the spec has each formula). Only then switch the README to the full AI-disclosure wording in spec section 10.
3. Decide on public release, and on citing Refund Desk (not cleared; the README cites only the Juncture brief and the Stack & State article; Nudge is cleared but I had no link or description for it, so it is not in the README yet).

Also worth a look before the LOI: the front-page question was reworded after Codex round 1 ("qualifying" customers, "a pending proposal", the floor "as a benchmark for that credit"), so it no longer matches spec section 2 word for word. If you quote it in the LOI, use the page's wording.

## 3-minute walkthrough script

About three minutes. Open `index.html` by double-clicking it (Chrome).

1. **The question (0:00-0:30).** Read the quote block aloud: the live PUR-2026-00131 proposal, comments due 12 Jan 2027. Say: "The tool does not calculate the CIAC. It prices the GS-5 transmission floor the proposal points to, from the accepted tariff, and lists what the record leaves open."
2. **The four answers (0:30-1:15).** Card 1: $33,471,130.00 over 14 years. Hover a number to see its pages; click one to open the tariff PDF at that page (for example the $196,350.00 opens p. 168, the $2.310 rate). Card 2: half load from month 13; the transmission floor binds, and the summer ratchet keeps $865,712.00 of generation charges in 2028. Card 3: exit after month 60, exit obligation $68,183,256.00, collateral $96.4M or $28.9M, unsecured $0.00 or $39.25M. Card 4: residual cost UNDETERMINED, always text.
3. **Edit three inputs (1:15-2:00).** (a) Change "Service ends after month" from 60 to 36: every output recomputes; collateral drops after three releases. (b) Tick "Add S1b" and set the notice month to 1: the row is refused, citing tariff p. 7, XXVII.E.3.c, because measured demand in months 1-12 is 100 MW. Set it back to 13: the reduction is allowed and the minimum contract exit fee appears, labelled interpretation. (c) Change the transmission rate from 2.310 to 2.5: the amber USER-EDITED INPUTS banner appears, and the provenance table marks the field "edited; filed T p. 168". Click "Reset to the filed record".
4. **Print and download (2:00-2:30).** Click "Print exhibit": one US-letter page with the five outputs, page-cited inputs, limits and the inputs SHA-256. Cancel. Click "Download evidence JSON": the file name starts with the same hash.
5. **Tests (2:30-3:00).** In a terminal in the `gridgap` folder: `node --test`. 37 pass, including F1-F11 and G1-G6 to the cent and the wording scan.
