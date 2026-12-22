# gridgap

What Dominion Energy Virginia's GS-5 large-load contract bills a data center, computed from the accepted tariff. Runs offline in a browser; every figure links to the tariff page it rests on.

![gridgap first screen, light theme: headline, three customer paths, cumulative chart of demand charges over the 14-year contract, and the three key figures](docs/screenshot-1440-light.png)

**Default case, 100 MW:** demand charges of at least **$622,110 per 30 days**, 66% of the $940,600 full-load amount. Full load for 14 years bills $160,340,946.67; the contract floor alone, $106,049,018.00. Leaving after year 5 costs $57,251,186.67 billed plus a **$68,183,256.00 exit fee**, which equals the floor still to accrue.

Record: Schedule GS-5, effective 1 Jan 2027 (tariff Doc. Con. Cen. 261030057) · case PUR-2026-00131, comments due 12 Jan 2027 · default inputs SHA-256 `8d95e8b9b19dfc0c3046bbe76d14ab04e3ed9c075e9032b33c33bbdda33e1818`.

- **Residents and reviewers:** open `index.html`, read the headline and the sentence under the path you pick (full load, half load, or leaving after year 5).
- **Analysts:** change the case under "Change the case", print the one-page exhibit, or download the evidence JSON (inputs, pages, formulas, results, hash).
- **Check the arithmetic:** `node --test` (Node 18 or later, no dependencies): 37 tests, golden numbers included.

Code MIT, data CC BY 4.0. **Residual connection cost, and who pays it: UNDETERMINED in the record as of 17 Dec 2026.**

Version 0.1.0, a working prototype. First case: Dominion Energy Virginia, Schedule GS-5 and Terms and Conditions XXVII, as accepted for filing on 14 Oct 2026 and effective 1 Jan 2027. A dark-theme view is in `docs/screenshot-1440-dark.png`.

## The question, in 60 words

Dominion proposes that qualifying customers of 100 MW or more fund direct-connect transmission, net of a credit for expected transmission revenues over 14 years at an 85% minimum (PUR-2026-00131; comments due 12 Jan 2027). As a benchmark: what is the GS-5 transmission floor worth, how do charges move at half load or exit in year 5, and what is unknown?

## The answer for the default deal

100 MW contracted demand, 100 MVA at unity power factor, transmission voltage, ESA starting 1 Jan 2027, no ramp, two base demand components, nominal and undiscounted, rates held constant.

| | Result | Filed basis (tariff PDF pages) |
|---|---:|---|
| Transmission floor, per 30 days | $196,350.00 | 85,000 kW x $2.310 (pp. 168, 169) |
| Transmission floor, per 365 days | $2,388,925.00 ($23,889.25 per MW) | p. 171 proration |
| Transmission floor, 14-year term (5,114 days) | **$33,471,130.00** | p. 6 term |
| Full-load transmission revenue, same term | $39,377,800.00 | p. 168 |
| Half load from month 13: total billed demand charges | $110,789,691.67 (full load: $160,340,946.67) | pp. 167-171 |
| Half load from month 13: demand-charge revenue difference versus full load | $49,551,255.00. The summer ratchet keeps $865,712.00 of generation charges billed in Jan-Aug 2028, which makes the difference that much smaller | p. 169 ratchet |
| Service ends after month 60: remaining transmission floor | $21,519,960.00 | p. 8 |
| Service ends after month 60: contractual exit obligation (both components) | **$68,183,256.00** | p. 8, XXVII.E.4 |
| Collateral then held | $96,428,571.43 (no exemption) or $28,928,571.43 (70% exemption) | pp. 4, 6 |
| Unsecured exit obligation, assuming collateral is collectible | $0.00 or $39,254,684.57 | pp. 4, 6, 8 |
| Residual infrastructure cost and allocation | **UNDETERMINED in the record as of 17 Dec 2026** | neither document assigns it; order p. 24, fn. 97 |

The page does not calculate a contribution in aid of construction (CIAC), and the CIAC proposal is not final: it applies to qualifying direct-connect facilities, prospectively, with but-for exceptions (notice pp. 1-3). The page shows the GS-5 transmission floor from the filed sheets as a benchmark for the proposed credit, whose actual calculation is not yet set, and a labelled list of what the record does not yet contain: the connection cost itself; whether the credit would be applied to floor revenue or to expected actual revenue; whether exit-fee receipts offset anything (the Final Order defers their ratemaking treatment); the signed ESA terms; and who bears any residual.

## Open and test

- **Open:** double-click `index.html`. It runs from disk with no network, no server, no build step, no external scripts, fonts or analytics.
- **Read:** pick a path with the three tabs above the chart: full load, half load from month 13, or full load for 5 years then leaving. The chart, the sentence above it and the URL (`#full`, `#half`, `#leave`) follow the tab. "Theme" switches between the system setting, light and dark; the choice is remembered in the browser if storage is available.
- **Edit:** under "Change the case", change contracted demand (25 MW or more), the underutilization start month and level, the termination month, the credit preset, the ramp, or the 20% reduction notice. Everything recomputes immediately. Editing a filed rate, percentage or the collateral rate turns on an "Edited inputs" banner, marks each affected key figure "computed with edited inputs", and the edited field is recorded as `user_input` with the filed value and page kept beside it, in the evidence file and on the exhibit.
- **Print:** "Print exhibit" produces one US-letter page, always light: the headline, the question, the chart for the leaving path, the five outputs per scenario, page-cited inputs, limits, footnotes, inputs SHA-256, engine version and timestamp.
- **Download:** "Download evidence" saves the inputs with provenance, their SHA-256 (the same hash as the exhibit), the scenario parameters, per-scenario results with all monthly rows, limits and sources.
- **Test:** `node --test` (Node 18 or later; no dependencies). It runs `tests/golden.test.js` against the same `src/engine.js` the page loads, and `tests/wording.test.js` over the whole repository.
- **After editing the data file:** `node scripts/sync-data.js` regenerates `data/dominion-gs5-2027.js`, the copy the page loads (browsers block `fetch()` of local files). A test fails if the two differ.

## Files

| Path | What it is |
|---|---|
| `index.html` | the page: headline, path tabs, chart, key figures, then the case inputs, tables, open questions, monthly rows, limits, formulas, provenance; light and dark themes |
| `src/chart.js` | the chart: a pure function from engine figures to SVG, also used by the exhibit |
| `src/engine.js` | the only engine: `buildPeriods`, `ratchet`, `billMonth`, `runScenario`, `summarise`, `validateDeal`, `sha256`, plus exact rational arithmetic |
| `src/ui.js`, `src/print.css` | page controller and the one-page print exhibit |
| `docs/screenshot-1440-*.png` | first screen at 1440 px, light and dark |
| `data/dominion-gs5-2027.json` | every input as `{value, unit, type, source, page, section, quote, note}` |
| `tests/` | golden numbers, validation, hashing, wording |
| `docs/sources.md` | the primary-source table with quotes and pages |
| `docs/review-log.md` | review findings and how each was resolved |

## Data model and provenance legend

Every field in `data/dominion-gs5-2027.json` carries a `type`:

- **filed**: read in the accepted tariff, the Final Order or the PUR-2026-00131 notice. Must carry `source` and `page`.
- **interpretation**: a reading of a filed clause that could be read otherwise.
- **assumed**: set by this tool (unity power factor, constant rates, nominal dollars).
- **user_input**: a deal term the reader edits.

The engine refuses to run if any field lacks a `type`, or if a `filed` field lacks a `source` or `page`. Page numbers are PDF page numbers of the source file. The page prints the type and page beside every input. The exhibit lists 25 key inputs with type and page and names the scenario settings in its "Active run" line; reproducing it exactly needs the evidence JSON, which carries every input, every setting and the hash. Dollar figures on the front page link to a PDF page they rest on, with the other pages listed beside them; in the scenario and monthly tables the cells link to one page and the column headers list the rest. When a filed value is edited, the links still point to the filed value, and a tooltip and the banner say so.

## Formulas

For billing month m (1 to 168, calendar months from the ESA start, which must be 1 Jan 2027 or later) with d<sub>m</sub> days, contracted demand C<sub>m</sub> in kW (equal to kVA: only unity power factor is implemented) and measured on-peak demand A<sub>m</sub>:

```
Rch_m = 0.75 x max(A_j : j in m-11 .. m-1, calendar month of j in Jun-Sep; 0 if none)
BT_m  = max(A_m, Rch_m, 0.85 x C_m)                  transmission billing demand
BG_m  = max(A_m, Rch_m, 0.60 x C_m)                  on-peak generation billing demand
D_m   = (2.310 x BT_m + 7.096 x BG_m) x d_m / 30     demand charges
Min_m(C) = (0.85 x 2.310 + 0.60 x 7.096) x C x d_m / 30
```

Scenarios:

- **S0 full load:** A<sub>m</sub> = C<sub>m</sub>.
- **S1 underutilization:** A<sub>m</sub> = C<sub>m</sub> before month m<sub>u</sub>, then u x C<sub>1</sub>, the contracted demand in month 1 (defaults 13 and 50%; with no ramp, C<sub>1</sub> is the full contracted demand). Measured demand is set by the scenario, independently of any contractual reduction.
- **S1b:** S1 plus the one-time 20% reduction, notice served in a chosen month (default 13) and effective 36 months later. The engine refuses the reduction if the reduced capacity is below the maximum measured demand over the notice period (tariff p. 7, XXVII.E.3.c), taking measured on-peak demand as that maximum. It assumes the Company's written consent (tariff p. 165, I.C). A reduction combined with a load ramp is refused, and so is one that would take contracted demand below 25 MW (GS-5 then stops applying, tariff p. 165, I.D.2).
- **S2 termination:** full load through month m<sub>x</sub> (default 60), then service ends. Exit obligation E = sum of Min<sub>m</sub>(C<sub>m</sub>) for m > m<sub>x</sub> at the rates in effect at termination (constant here). Collateral held K = $1.5 million per MVA x MVA x (1 - exemption) x (14 - floor(m<sub>x</sub>/12)) / 14.

Outputs per scenario, in nominal dollars:

1. **Demand-charge revenue difference versus full load:** S0 total minus the scenario's billed total. A difference in billed revenue. Not a cost.
2. **Contractual exit obligation:** S2: E, for the two modelled components under the tariff only (ESA terms and capacity reassignment not modelled). S1b: the minimum contract exit fee of XXVII.E.4, second paragraph, projected as if service ends when the term expires and read as max(0, original-demand minimum charges over the term minus demand charges billed under the two modelled components, assumed paid), labelled **interpretation**. Crediting only the reduced capacity's minimum charges would give a larger fee (Codex review: $15,150,452.20 for re-derived F8 instead of $8,681,666.00); counting PJM capacity charges as payments would give a smaller one ($0.00). Otherwise "not triggered".
3. **Available collateral:** K, with the credit preset shown.
4. **Unsecured exit obligation:** max(0, E - K), assuming collateral is collectible.
5. **Residual infrastructure cost and allocation:** always the text UNDETERMINED, never a number.

Arithmetic is exact: every amount is a rational number held as two BigInts and rounded to cents only for display. Tests assert to within $0.01.

## The Dominion record

| Term | Finding | Source |
|---|---|---|
| Acceptance | revised terms, schedules and riders "accepted for filing" 14 Oct 2026; effective for usage on and after 1 Jan 2027 | tariff p. 1; sheet footers |
| Applicability | contracted demand of 25 MW or more, or measured 25 MW or more in 3 of 12 billing months | tariff p. 3, XXVII.A |
| Minimum demand basis | 85% (distribution and transmission) and 60% (generation) of the kVA capacity of the normal facilities in the ESA | tariff p. 4, XXVII.C |
| Collateral | $1.5 million per MVA of contracted capacity; 70% exemption for a rating of at least BBB- (S&P) and Baa3 (Moody's), a Parental Guaranty meeting the conditions of XXVII.D.3.a, or Liquidity above 10 times the requirement as the Company calculates it, shown by quarterly statements and certification | tariff p. 4, XXVII.D.1 |
| Collateral (order) | $1.5 million/MW | order p. 25 |
| Release | 1/14 of the requirement at the end of each contract year | tariff p. 6, XXVII.D.6 |
| Term and ramp | 14 years; ramp up to 4 years at 20% a year minimum, or 100% at connection | tariff p. 6, XXVII.E.1 |
| Reductions | one-time reduction of up to 20% on 36 months' notice with no exit fee on it; a further 30% only on a separate, non-concurrent 36-month notice, with at least 25 MW remaining and another High Load Customer on the same infrastructure assuming the capacity; never below maximum measured demand over the notice period; reductions need the Company's written consent | tariff p. 7, XXVII.E.3; p. 165, I.C |
| Exit fee | nominal value of the remaining minimum charges for the terminated or reduced capacity, at rates in effect at the time of termination or reduction | tariff p. 8, XXVII.E.4 |
| Minimum contract exit fee | for a customer that has exercised the XXVII.E.3.a one-time reduction (of up to 20%), a fee applying irrespective of the initial term: nominal demand charge payments set against original-demand minimum charges at the rates in each billing period, plus either remaining original-demand minimums to the term end at rates at termination, or post-term minimums at rates in each billing period | tariff p. 8, XXVII.E.4, second paragraph |
| Consent and continued eligibility | reductions need the Company's express written consent; GS-5 stays applicable unless load factor is below 75% in all of the last 24 billing months or contracted demand falls below 25 MW | tariff p. 165, GS-5 I.C and I.D |
| Transmission demand rate | $2.310 per kW per 30 days, transmission voltage | tariff p. 168, GS-5 II.B.3.c |
| On-peak generation demand rate | $7.096 per kW per 30 days, transmission voltage (PJM capacity $1.372 stated separately) | tariff p. 167, GS-5 II.B.1 |
| Billing determinants | highest of measured on-peak kW, 75% of the highest Jun-Sep kW in the preceding 11 months, and 85% (transmission) or 60% (generation) of contracted demand | tariff pp. 169-170, GS-5 VI |
| Proration | demand charges multiplied by actual days and divided by 30 | tariff p. 171, GS-5 VII |
| Distribution demand | billed only below 69 kV; a transmission voltage customer has delivery at 69 kV or above that is the voltage generally available in the area | tariff p. 169, GS-5 IV.A; p. 172, X.A |
| Exit-fee ratemaking | deferred to future biennial reviews | order p. 24, fn. 97 |
| CIAC proposal | 100 MW threshold; credit for expected transmission revenues over 14 years at an 85% minimum; comments due 12 Jan 2027 | PUR-2026-00131 notice pp. 2, 8 |

Full quotes are in `docs/sources.md`. Source documents:

- Tariff, Doc. Con. Cen. 261030057, 247 pp.: <https://www.scc.virginia.gov/docketsearch/DOCS/8f5h01%21.PDF>
- Final Order, Case No. PUR-2025-00058, Doc. Con. Cen. 251140150: <https://npr.brightspotcdn.com/b6/ac/706130b64d2b8eee6a9832b97e48/20251125-virginiascc-dominionenergyruling.pdf>
- Order for Notice and Comment, PUR-2026-00131, Doc. Con. Cen. 261180167: <https://www.scc.virginia.gov/docketsearch/DOCS/8fy601%21.PDF>

## Golden numbers

All pass in `tests/golden.test.js`.

| # | Case | Expected |
|---|---|---:|
| F1 | 30-day period, full demand, 100,000 kW | $940,600.00 |
| F2 | 30-day, measured 50,000 kW, no prior summer peak | $622,110.00 |
| F3 | 30-day, measured 50,000 kW after a 100,000 kW summer peak | $728,550.00 (F3 - F2 = $106,440.00) |
| F4 | floor per MW over 365 days; full-load equivalent | $75,690.05; $114,439.67 |
| F5 | Jan 2027; Feb 2027; CY2027; CY2027 floor | $971,953.33; $877,893.33; $11,443,966.67; $7,569,005.00 |
| F6 | S0 full load, 5,114 days | $160,340,946.67 |
| F7 | S1 half load from month 13: billed; difference; CY2028; ratchet Jan-Aug 2028 | $110,789,691.67; $49,551,255.00; $8,455,454.00; $865,712.00 |
| F8 | S1b, notice served at signing | **refused** under XXVII.E.3.c (see below) |
| F8 (re-derived) | S1b, notice served in month 13, reduction from month 49: billed; difference; minimum contract exit fee (interpretation) | $97,367,352.00; $62,973,594.67; $8,681,666.00 |
| F9 | S2 after month 60: billed; difference; exit obligation | $57,251,186.67; $103,089,760.00; $68,183,256.00 |
| F10 | S2 collateral held and unsecured, no exemption / 70% exemption | $96,428,571.43 and $0.00 / $28,928,571.43 and $39,254,684.57 |
| F11 | transmission floor: 30 d; 365 d; term; full-load term; remaining after month 60 | $196,350.00; $2,388,925.00; $33,471,130.00; $39,377,800.00; $21,519,960.00 |
| G1-G6 | regression fixtures at illustrative rates $4.00 and $5.00, 168 periods of 30 days | as in the spec, G3 corrected. G4's "unsecured $0 (exit fee paid)" is definitional and not computed; the test covers G4's difference and fee. |

**F8 divergence from the build spec.** The spec's F8 served the 20% reduction notice at signing (months 1-36 notice period) while measured demand was 100,000 kW in months 1-12. Tariff p. 7, XXVII.E.3.c forbids a reduction below the maximum measured demand over the notice period, so 80,000 kW is not available. The tariff governs: the engine refuses that case, a test asserts the refusal, and F8 is re-derived with the notice served in month 13, when demand falls to 50,000 kW. The spec's arithmetic for the refused case still reproduces ($96,026,220.33 billed, $10,022,797.67 fee) and is recorded in `docs/review-log.md`.

## Limits

- Two base demand components only: transmission demand and on-peak generation demand. Not included: PJM capacity, off-peak generation demand, kWh charges, rkVA, the basic customer charge, riders.
- Rates held constant at 1 Jan 2027 levels.
- Unity power factor only: 1 MW = 1 MVA. The tariff states minimums and collateral on kVA capacity; other power factors depend on ESA terms not in the record.
- Assumes the customer stays on GS-5 throughout: contracted demand of 25 MW or more and the load-factor condition of tariff p. 165, I.D, which this tool does not test.
- A contract reduction needs the Company's express written consent (tariff p. 165, I.C); S1b assumes it is given. The reduction check takes the scenario's measured on-peak demand as the maximum measured demand in all hours.
- The exit obligation and collateral cover the two modelled components under the tariff only; ESA terms and capacity reassignment are not modelled.
- Nominal, undiscounted dollars.
- Contractual floors and billed revenue only. These are not costs.
- No ESA or construction-letter terms are modelled; none were available.
- The minimum contract exit fee arithmetic (tariff p. 8, XXVII.E.4, second paragraph) is an interpretation.
- The summer ratchet uses only the scenario's own measured history after the ESA start.
- Transmission voltage only; distribution demand is not billed at 69 kV and above.
- Collateral is assumed collectible in full when computing the unsecured exit obligation.
- Not legal or financial advice.
- Symmetric by construction: a scenario in which the customer pays every dollar of its obligations reads exactly like one in which it does not.

Unverified: any signed ESA or construction letter; collateral collectibility in practice; whether later filings supersede these sheets before 1 Jan 2027; appeal outcomes; any project's actual connection cost.

## Deferred

- Python command-line version (one engine only for now).
- A general deal template and an "add a jurisdiction" guide (month 3 or later).
- A distribution-voltage worked case.
- Construction delay (agreement triggers sit outside the tariff).
- Mechanics of the further 30% reduction and reassignment (needs a counterparty model).
- CIAC arithmetic (proposed rules, not final; comments due 12 Jan 2027).
- PJM capacity, off-peak and energy charges.
- A JSON Schema for the evidence file (the field list in this README is the contract for now).
- Spanish output.
- Any public deployment.

## Pathway

- **Month 1, community co-design:** a consumer-advocate office and one community group in a live proceeding choose the question the tool answers, review the corrections the build makes to its reading of the tariff, and decide what gets published and in what form. Partners are to be selected. Selection criteria: active participation in a live Virginia large-load proceeding (PUR-2026-00131 or a later ESA or biennial review); a constituency that hosts or faces large-load development; capacity to review a tariff reading within a month.
- **Month 3:** one real case reproduced end to end with the participants: Dominion GS-5 with the accepted rates, a public ESA or construction letter if one exists, and the PUR-2026-00131 outcome once ordered; exhibit and evidence file published with the participants' sign-off.
- **Month 6:** user test in the live proceeding; publish what the participants changed and what the tool got wrong.
- **Month 12:** engine v1 encoding a second jurisdiction whose large-load tariff allocates risk differently (collateral, minimums, exit terms), chosen from LBNL's 2026 sample, to show transferability; three exhibits.

## AI disclosure

AI coding agents implemented this prototype under my direction; a second AI model from a different company recalculated several of the published figures (see `docs/review-log.md`). A full check by hand is still pending.

## Licences

- Code: MIT (`LICENSE`).
- Original data and annotations in `data/` and `docs/`: CC BY 4.0 (`LICENSE-DATA`).
- Third-party source documents (Virginia State Corporation Commission filings) keep their own status. They are linked, not copied into this repository, apart from short quotes with page cites.

## Contact

Walter Guevara. Related published work: a [Juncture brief on FERC large-load tariff reform](https://juncturepolicy.org/ferc-large-load-tariff-reform/) and a [Stack & State article on bankability tests for flexible data centers](https://www.stackandstate.com/articles/flexible-data-center-bankable-five-tests/).
