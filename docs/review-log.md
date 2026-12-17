# Review log

Findings from reviews of this build and how each was resolved. Newest last.

## 1. Build session, 17 Dec 2026: divergences from the build spec (v2)

| # | Finding | Resolution |
|---|---|---|
| B1 | **F8 as written is not available under the tariff.** The spec's S1b served the 20% reduction notice at signing (notice period months 1-36), with measured demand of 100,000 kW in months 1-12 and 50,000 kW from month 13. Tariff p. 7, XXVII.E.3.c: a reduction "cannot result in the Customer's contract capacity after reduction being less than its maximum measured demand over the 36 month notice period". 80,000 kW < 100,000 kW, so the reduction is refused. The spec's own acceptance criterion 4 requires the engine to refuse this. | The tariff governs. The engine refuses that case with a message citing XXVII.E.3.c; a test asserts the refusal. S1b now takes a notice month (default 13, the month demand falls), effective 36 months later (month 49, Jan 2031). F8 re-derived by hand: months 1-12 (365 d) at $940,600 per 30 d = $11,443,966.67; months 13-48 (1,096 d) at $622,110 = $22,727,752.00 plus the ratchet $865,712.00; months 49-168 (3,653 d) at 68,000 x 2.310 + 50,000 x 7.096 = $511,880 per 30 d = $62,329,921.33. Billed $97,367,352.00; difference versus S0 $62,973,594.67; original-demand minimums $106,049,018.00; minimum contract exit fee (interpretation) $8,681,666.00. All reproduced by the engine. |
| B2 | The spec's F8 arithmetic for the refused case still reproduces on paper: months 1-12 $11,443,966.67; months 13-36 (731 d) $15,158,747.00 plus ratchet $865,712.00; months 37-168 (4,018 d) at $511,880 = $68,557,794.67; total $96,026,220.33; fee $106,049,018.00 - $96,026,220.33 = $10,022,797.67. | Recorded here only; not shown in the tool because the tariff does not allow that reduction. |
| B3 | G3 (fixture) is unaffected: measured demand is 50,000 kW from month 1, so the notice at month 1 passes XXVII.E.3.c (50,000 <= 80,000). | G3 passes with the reduction from month 37 as the spec states. |
| B4 | The PUR-2026-00131 notice carries Doc. Con. Cen. 261180167 (not given in the spec). Comments-due date is on notice p. 8 (Ordering Paragraph 8); the 100 MW threshold and credit basis are on p. 2. | Recorded in the data file and `docs/sources.md`. |
| B5 | Pages: every filed page in the spec's section 1 was re-checked against the downloaded PDFs (text extraction, plus page images for pp. 167-168). No contradiction found. | None needed. |
| B6 | The wording test greps the whole repository. The CSS layout property `gap:` is the only exemption; the repository name "gridgap" does not match the word-boundary pattern. | Documented in `tests/wording.test.js`. |
| B7 | For S1b, collateral and the unsecured exit obligation are shown as "not modelled": no termination is modelled and the fee is computed at the end of the term. The spec leaves these outputs unspecified for S1b (G3 shows n/a). | Labelled on the page and in the evidence file. |
| B8 | With a ramp, "original contract demand" for the minimum contract exit fee is read as the ramped schedule before any reduction. No golden covers a ramp. | Recorded as part of the interpretation label. |
