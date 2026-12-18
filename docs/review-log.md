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
| B6 | The wording test greps the whole repository. One CSS layout property is the only exemption, and only inside CSS files or HTML style blocks; the repository name "gridgap" does not match the word-boundary pattern. | Documented and self-tested in `tests/wording.test.js`. |
| B7 | For S1b, collateral and the unsecured exit obligation are shown as "not modelled": no termination is modelled and the fee is computed at the end of the term. The spec leaves these outputs unspecified for S1b (G3 shows n/a). | Labelled on the page and in the evidence file. |
| B8 | With a ramp, "original contract demand" for the minimum contract exit fee would need a reading of the ramped schedule. | Superseded: since Codex round 1 the engine refuses a reduction combined with a ramp, so no output depends on this reading. |

## 2. Codex review gate, round 1 (17 Dec 2026, `codex exec --sandbox read-only`)

Verdict: **FAIL** (6 blockers, 6 majors, 3 minors). Codex independently re-derived F3, the F7 ratchet uplift, F9 and F10 by hand before reading the engine, and all agreed to the cent; all 29 tests passed; all 34 filed values and pages checked, with the exceptions below. It agreed that the spec's F8 is refused by XXVII.E.3.c and that the re-derived F8 arithmetic is right.

| ID | Sev. | Finding (summary) | Resolution |
|---|---|---|---|
| 01 | Blocker | Edited filed values kept `type: filed` and the filed quote in the evidence file and exhibit; a tiny edit (2.3100000008) could slip under the banner's float tolerance. | Fixed. Edit detection is exact (rational comparison). An edited field becomes `user_input`, `source: user`, and keeps `filed_value`, `filed_source`, `filed_page`. The provenance table and exhibit show "edited; filed T p. N"; the exhibit adds a USER-EDITED footnote naming each replaced value. Inputs over 6 decimal places are refused. |
| 02 | Blocker | Power factor other than 1 changed collateral (kVA) but left the kVA-based floors on kW. | Fixed by narrowing scope: only unity is implemented; the engine refuses any other value with a reason; the input is read-only on the page; limits updated. Test added. |
| 03 | Blocker | Ramp plus 20% reduction used inconsistent capacity bases. | Fixed: the combination is refused with a reason (the tariff does not say which capacity a reduction during a ramp applies to). Test added. |
| 04 | Blocker | With a ramp, the 30-day and 365-day floor figures used full capacity without saying so; the binding-floor sentence quoted full-capacity kW. | Fixed: those figures are labelled "at full contracted demand, after the ramp"; the term floor is described as following the ramp; the binding sentence names "85% of contracted demand" when ramped. |
| 05 | Blocker | Card 2 always said charges "fall"; the ratchet helper counted generation only. | Fixed: direction comes from the signed comparison (fall, rise or stay); `ratchetUplift` reports transmission and generation separately; the card states both and says the uplift reduces the revenue difference. Test added (70% transmission floor case). |
| 06 | Blocker | `exit_fee_rule` dropped the reduction-time rate case; `min_contract_exit_fee_rule` (filed) carried the model's subtraction. | Fixed: both filed values restated from p. 8 (termination or reduction; both termination branches); direction, zero floor, payment scope and timing moved to the interpretation field. README updated. |
| 07 | Major | The question overstated what the CIAC notice establishes. | Fixed: the question now says "qualifying" customers, "a pending proposal", and frames the floor "as a benchmark for that credit"; the not-calculated note says the proposal is not final and the credit calculation is not set. README question rewritten (60 words). |
| 08 | Major | No applicability checks (pre-2027 ESA dates, under 25 MW); reduction check uses on-peak demand as "maximum measured demand"; voltage qualifier abridged; consent not noted. | Fixed: ESA start before 1 Jan 2027 and contracted demand under 25 MW are refused; the on-peak assumption is stated in the refusal message and limits; GS-5 I.C (consent) and I.D (continued eligibility) added as filed fields from tariff p. 165 and as limits; voltage qualifier restored. Load-factor eligibility is stated, not tested. |
| 09 | Major | Debounce allowed stale print and download; the exhibit could reuse the prior hash. | Fixed: Print and Download apply any pending edit, re-render and wait for the new hash first; the download checks that the evidence hash equals the exhibit hash; a new snapshot clears the old hash; hash failure updates both the footer and the exhibit. Ctrl+P straight after an edit can still show "computing" for the hash (the browser print event cannot wait). |
| 10 | Major | S1b label implied an assessed termination; S2 label read as the full ESA obligation. | Fixed: S1b reads "projected as if service ends when the 14-year term expires", states the paid and two-component assumptions and both alternative readings; S2 reads "two modelled components only; ESA terms and capacity reassignment not modelled". |
| 11 | Major | Separator-only ramp text became "no ramp"; HTML bounds and validation disagreed; fractional months; malformed months; precision. | Fixed: separator-only ramp is an error; months must be whole numbers in range in both the form and the engine; ESA month validated 01-12; HTML min/max aligned; contracted demand bounded at 25-10,000 MW; inputs over 6 decimals refused. Tests added. |
| 12 | Major | G4 did not exercise the spec's paid-exit $0 unsecured result. | Recorded: the paid-exit $0 is definitional (a paid fee leaves nothing unsecured) and the engine has no paid-exit switch; G4's test name and README say so. |
| 13 | Minor | Some quotes support only part of their value (d/b/a, Oct-May hours, rating conditions, letterhead). | Fixed in the data file and `docs/sources.md`. |
| 14 | Minor | README ratchet sentence blurred direction; citation claims too broad; refused rows dropped the residual label. | Fixed: README says the ratchet makes the difference smaller; citation claims scoped to what the page and exhibit show; refused rows keep UNDETERMINED; the exhibit adds `ratchet.months` and marks abridged values. |
| 15 | Minor | The colon-based exemption let banned prose headings through. | Fixed: the exemption now applies only to CSS declarations inside `.css` files or HTML style blocks; a self-test proves a prose heading is caught. |

Codex also noted that its own check exercised print HTML in memory and did not verify Chrome pagination; the build session verified one US-letter page by headless print-to-PDF.

## 3. Codex review gate, round 2 (17 Dec 2026)

Verdict: **FAIL** (3 blockers, 4 majors, 5 minors). Codex confirmed round-1 findings 02, 03 and 12 closed and the rest partly closed; 34 tests passed; the edited-rate evidence export recorded `user_input` with the filed value kept, and the exhibit hash, `inputs_sha256` and an independent digest all matched.

| ID | Sev. | Finding (summary) | Resolution |
|---|---|---|---|
| 04 | Blocker | With a ramp and an edited minimum, text still said 85%; the exhibit did not mark the 30-day and 365-day figures as full-capacity references; "above" was used when measured demand equals the floor. | Fixed: percentages come from the inputs; the exhibit marks both figures "at full contracted demand, after the ramp"; the binding sentence says "above" or "equal to" from the actual comparison. |
| 05 | Blocker | With a ramp, S1 measured demand used final contracted demand, not the spec's u x C_1. | Fixed to the spec: A = u x C_1, the month-1 contracted demand. The card, scenario rows and the new "Active run" line name the base. Test added. |
| 08 | Blocker | S1b could reduce a contract below 25 MW and keep billing it on GS-5; the initial 25 MW refusal message misdescribed XXVII.A. | Fixed: a reduction below 25 MW is refused (tariff p. 165, I.D.2); the initial refusal is described as a prototype limit, noting that XXVII.A also admits customers by measured demand. Test added. `gs5.continued_eligibility` now states both limbs of I.D.2. |
| 01 | Major | Edited runs kept filed-value tooltips and an unqualified "rates held constant at 1 Jan 2027 levels". | Fixed: every tooltip on an edited run says the result uses edited inputs and the linked page holds the filed value; the limits line names the edited fields on page and exhibit. |
| 06 | Major | The filed minimum-fee summary omitted each branch's rate timing and read as if only a full 20% reduction triggers it. | Fixed: the summary now gives branches (a)-(c) with their rate timing and refers to exercising the XXVII.E.3.a right (a reduction of up to 20%). README row updated. |
| 07 | Major | Edited or customised runs sat under copy describing the default question. | Fixed: the question is labelled "Default benchmark question" on page and exhibit, and an "Active run" line beside the deal names the S1, S1b and S2 settings, the credit preset and any edited filed values. |
| 09 | Major | Ctrl+P could print the previous snapshot; Print could emit a newer exhibit before its hash; Download read mutable state. | Fixed: Print and Download bind to one snapshot (render id); if a newer render lands while the hash computes, they restart on it; Download builds evidence from the captured snapshot. Ctrl+P applies any pending edit synchronously and, if the hash is still computing, says so on the exhibit and points to the Print exhibit button. |
| 10 | Minor | B8 still described a ramp label. | Fixed: B8 marked superseded by the ramp-plus-reduction refusal. |
| 11 | Minor | HTML steps disagreed with accepted decimals; ramp entries skipped the precision rule; direct calls coerced booleans to months. | Fixed: decimal inputs use step="any"; ramp entries are limited to 0-100 with at most 6 decimals; the engine no longer coerces scenario months and rejects non-numbers. Test added. |
| 13 | Minor | Collateral and further-reduction summaries omitted conditions. | Fixed in the data note, README and `docs/sources.md`. |
| 14 | Minor | Uplift components uncited; README coverage claims too broad; refused JSON results omitted the residual label. | Fixed: both components link to their pages; README states exactly what links where and that exact reproduction needs the evidence JSON; refused results carry `UNDETERMINED`. Test added. |
| 15 | Minor | The exemption worked on whole lines; encoded em dashes were missed. | Fixed: only real declarations inside CSS rule bodies are blanked, character for character; prose after a style element, CSS strings and HTML em-dash entities are caught. Six self-tests added. |

## 4. Codex review gate, round 3 (17 Dec 2026, confirmation)

Verdict: **FAIL** (1 new blocker, 4 majors, 3 minors). Codex confirmed 05, 06, 08, 10 and 13 closed, both changed filed values (minimum contract exit fee, p. 8; continued eligibility, p. 165) correct, and 37 tests passing.

| ID | Sev. | Finding (summary) | Resolution |
|---|---|---|---|
| 16 | Blocker | The new percentage formatter could show a nonzero value (0.0004%, or an S1 setting of 0.04%) as 0%. | Fixed: percentages are shown with up to 6 decimals and a nonzero value never displays as 0%. Used for every percentage label (minimums, utilization). Checked in a DOM harness (0.04% shows as 0.04%). |
| 01 | Major | A collateral-only edit made the demand-rate tooltips and the rates limit line claim a rate edit. | Fixed: each tooltip warns only when an input it cites was edited (a cite-to-field map); the limits line separates edited rates from other edited filed values. Checked: a collateral edit warns on collateral figures only. |
| 07 | Major | The page introduction still said the displayed floor came from the filed sheets during an edited run. | Fixed: it now says that with the filed values (the default) the floor is from the accepted sheets, and that the cards show the active run named above. |
| 09 | Major | Editing while Print waited for a hash could open a preview with a pending hash, or a blank exhibit after an invalid edit. | Fixed: Print re-validates and prints only if the snapshot it waited for is still current and hashed; otherwise it shows a message asking to press Print again; an invalid edit blocks printing with the input error. Checked in a DOM harness. |
| 17 | Major | Overlapping Print and Download invalidated each other's render. | Fixed: renders are keyed to a form revision; Print and Download re-render only if the form changed, so overlapping actions share one render and one hash. Checked: two prints and one download, overlapping, all completed with no error. |
| 11 | Minor | Bounds differ across the form and direct engine calls. | Recorded: the form is stricter than the engine on some bounds (rates, collateral); every value the engine accepts is computed exactly. Not changed. |
| 14 | Minor | The page metadata said every number links to its tariff page. | Fixed: it now says dollar figures link to the pages they rest on. |
| 15 | Minor | A CSS string containing a semicolon could still evade the scan. | Fixed: CSS strings are matched first and left unchanged, so a declaration can never start inside one. Self-test added. |

## 5. Codex review gate, round 4 (17 Dec 2026, confirmation)

Verdict: **FAIL** (2 majors, 1 minor). Codex confirmed 16 (blocker), 01, 07, 14 and 17 closed, and 37 tests passing.

| ID | Sev. | Finding (summary) | Resolution |
|---|---|---|---|
| 09 | Major | An edit still inside the 120 ms debounce could pass Print's check after the hash resolved, so the browser print event rendered a pending or invalid exhibit. | Fixed: after the hash resolves, Print and Download also require that no edit is pending and the rendered form revision is the latest; otherwise they re-render and wait again, and an invalid edit stops them with the input error. Checked in a DOM harness: Print then an edit prints the new run, hashed; Print then an invalid edit prints nothing and shows the error. |
| 18 | Major | The round-3 tooltip filter keyed warnings to cited pages, so figures that depend on an edited input not in their cite list (ratchet uplift after a generation-minimum edit; unsecured obligation after a rate edit) lost the warning. | Fixed: each figure declares the editable inputs it depends on; a figure without a declared list is treated as depending on all of them. The tooltip names the edited inputs used. Checked: a generation-minimum edit warns on the ratchet figure and not on the transmission floor; a rate edit warns on the unsecured obligation; a collateral-only edit warns only on the collateral figures. |
| 15 | Minor | CSS strings with braces or escaped newlines could still evade the scan. | Fixed: the scanner tokenises CSS (strings, braces, declarations) and blanks a declaration only at brace depth above zero, never inside a string. Three self-tests added. |

## 6. Codex review gate, round 5 (17 Dec 2026, confirmation)

Verdict: **FAIL** (1 new major). Codex confirmed 09, 18 and 15 closed in a DOM harness (an edit during hashing prints the new run with its matching hash; a blank month prints nothing; the generation-minimum, rate and collateral-only warning cases all behave), and 37 tests passing.

| ID | Sev. | Finding (summary) | Resolution |
|---|---|---|---|
| 19 | Major | The two ratchet component tooltips each declared all four demand inputs, so a generation-minimum edit warned on the transmission component and a transmission-rate edit warned on the generation component. | Fixed: the generation component depends on the generation rate and minimum; the transmission component on the transmission rate and minimum; the combined uplift keeps all four. Checked in a DOM harness for each case. |

## 7. Codex review gate, round 6 (17 Dec 2026, final confirmation)

Verdict: **PASS**. Finding 19 closed (reproduced in a DOM harness); 37 tests passed; no new blockers or majors.

Gate status: every blocker and major from rounds 1-5 is fixed and confirmed closed by Codex. One minor is recorded and not changed (round 3, item 11: the form's bounds are stricter than the engine's for some direct calls). The six Codex reports are kept outside this repository, next to the build prompt, in `repo organization/audit-2026-12-17/overnight/gridgap-codex-reviews/`.

## 8. Front-end rebuild and Codex review gate, round 7 (17 Dec 2026, evening)

Walter failed the first page on design, density and usefulness. The page was rebuilt to a concept that scored 9/9/9/9 with a Sonnet critic (concept loop rounds 1-8), then the built page went through three more critic rounds: 8/7/9/8/8/7, then 9/9/9/9/9/8, then 9 on all six (makes sense, intuitive, valuable, light, dark, phone). The engine, data and tests did not change.

Codex round 7 reviewed the rebuilt front end. Verdict: **FAIL**. Its node recomputation matched every golden value, the bracket equality is an exact comparison, the 5,000 MW case scales to billions, dark chart text passes contrast, and print is light.

| ID | Sev. | Finding (summary) | Resolution |
|---|---|---|---|
| 20 | Blocker | Both demand rates set to 0 divided by zero outside the error handler, leaving the previous headline on screen. | Fixed: the floor share is undefined when full load is $0 and the headline says so; the chart axis never has zero height; any display failure now clears every output and invalidates the hash. Browser check: zero rates render with no error and no stale figure. |
| 21 | Blocker | The exhibit headline copied both the desktop and phone sentences, pushing the hash onto page 2. | Fixed: the exhibit uses one canonical headline string. Print-to-PDF: one page in light and dark, with the hash. |
| 22 | Major | Edited inputs: headline, chart subtitle and chart labels did not say so; an 84.5% minimum showed as 85%. | Fixed: headline chip and chart subtitle change with edited inputs; the minimum uses the same precision everywhere. |
| 23 | Major | An invalid input left the deal line, provenance table and other run text on screen. | Fixed: every run-derived output is cleared and the pending hash callback is invalidated. |
| 24 | Major | Collateral details overstated who qualifies for the 70% exemption. | Fixed: all three routes stated as in the data note (both ratings; guaranty from the ultimate parent or a qualifying affiliate, in a form the Company approves; liquidity as the Company determines, with quarterly statements, above 10 times); "if collectible" kept in the qualifying sentence. |
| 25 | Major | Floor and exit definitions read more broadly than the tariff and the model. | Fixed: the floor is scoped to the two modelled charges, the month's contracted demand, day proration and staying on GS-5; the exit fee to the terminated capacity at rates in effect at termination; "per 30 days at full contracted demand". |
| 26 | Major | Floor-at-exit label collided with axis ticks and right-hand labels for exits at months 1, 150 and 167. | Fixed: the label flips left or above when there is no room. Browser checks at 1440 and 390 px. |
| 27 | Major | Keyboard: tab panel unnamed and not focusable; focus rings clipped; "Show it" dropped focus; glossary hover-only; chart text alternative thin. | Fixed: panel named by its tab and focusable; inset focus ring on tabs; "Show it" focuses the leaving tab; glossary terms are focusable with the definition shown on focus, tap and hover and in the accessible name; the chart alternative adds the ratchet, the floor at exit and the bracket comparison. |
| 28 | Major | Ctrl+P could print an exhibit without its hash. | Fixed: without a validated hash, native print shows only a note to use the Print exhibit button. |
| 29 | Minor | The proposal paragraph could imply any customer qualifies. | Fixed: it states the notice describes a prospective proposal for qualifying direct-connect facilities of 100 MW or more, with exceptions, and gives no project-specific credit amount. |
| 30 | Minor | Phone chart said "Half load" at other percentages; ratchet dates dropped the start year across a year boundary. | Fixed both. |

Checks after the fixes: 37 tests pass; browser stress run of 21 input cases x 2 paths x 2 widths, 84 of 84 with no errors, NaN or overflow; exhibit one page.

## 9. Codex review gate, round 8 (17 Dec 2026, evening)

Verdict: **FAIL**. Closed: 20 (zero rates), 24 (exemption conditions), 25 (glossary scope), 28 (native print). Partly closed or open, and one new major:

| ID | Sev. | Finding (summary) | Resolution |
|---|---|---|---|
| 21b | Blocker | With edited inputs or the reduction path, the exhibit's extra rows and notes pushed the hash to page 2. | Fixed: a compact exhibit layout for those cases (wider, shorter chart; smaller table and note type). Playwright print-to-PDF of five cases (default; edited rate and minimum; reduction; both; ramp with qualifying preset and July start): one page each. |
| 22b | Major | Path totals and the proposal benchmark had no edited mark; a collateral-only edit marked the headline. | Fixed: marks follow each figure's inputs (headline and totals: demand inputs; benchmark: transmission rate and minimum); the floor glossary names 85% and 60% as filed values. |
| 23b | Major | After an invalid input, tab labels and chart copy kept the previous case. | Fixed: tabs, chart subtitle and limits reset; the footer says no hash while inputs are invalid. Browser check at 390 and 1440 px. |
| 26b | Major | Exit annotations still overlapped for months 1 and 167 and a ramp with exit at month 12. | Fixed: annotations are placed in priority order with a box check against each other, the axis and the right-hand label column; a label that cannot be placed is left out, never drawn on top. Browser screenshots of all three cases. |
| 27b | Major | The chart heading's glossary term was still hover-only. | Fixed: same focus, tap and accessible-name treatment as the other terms. |
| 31 | Major (new) | Glossary tooltips widened the page on focus. | Fixed: the definition is pinned to the bottom of the viewport. Focusing every term at 390 and 1440 px leaves the page width unchanged. |
| 29b | Minor | Proposal timing. | Fixed: construction letters executed after Dominion's compliance filing. |
| 30b | Minor | Ramped lower-use total omitted its basis. | Fixed: "of month-1 contracted demand" when a ramp is set. |

Checks after the fixes: 37 tests pass; browser stress 84 of 84 clean.

## 10. Codex review gate, round 9 (17 Dec 2026, evening)

Verdict: **FAIL**. Closed: 23b (invalid runs), 27b (chart-heading glossary), 31 (tooltip overflow), 30b (ramped basis). Open:

| ID | Sev. | Finding (summary) | Resolution |
|---|---|---|---|
| 21c | Blocker | At 10,000 MW with both rates at 1,000 and the reduction, the digest went to page 2. | Fixed: very large figures count as extra content in the compact layout, and the digest is also printed in the title stamp, so it is always on page 1. Playwright print-to-PDF of seven cases, including that one and a qualifying-preset variant with six-decimal inputs: one page each, digest on page 1. |
| 22c | Major | The chart subtitle flagged a collateral-only edit. | Fixed: it follows the demand inputs only. |
| 26c | Major | A dropped annotation had no visible trace; "End of year 1" overlapped "$150M" at 768 px. | Fixed: anything the chart cannot label is listed in a caption under it; the end-of-service label shifts clear of the axis labels and the right edge. |
| 29c | Minor | Proposal timing ambiguous. | Fixed: "after Dominion's compliance filing under the Commission's final order in this case". |

Checks after the fixes: 37 tests pass; browser stress 84 of 84 clean; edge-case chart and tooltip checks clean.

## 11. Codex review gate, round 10 (17 Dec 2026, evening)

Verdict: **FAIL**. Closed: 22c (subtitle), the 768 px overlap in 26c, 29c (timing). Open:

| ID | Sev. | Finding (summary) | Resolution |
|---|---|---|---|
| 21d | Blocker | With five edited inputs at extreme values and the reduction, the exhibit ran to two pages; page 1 carried only a hash prefix. | Fixed: the edit note now names the edited fields only (values and filed pages are in the input tables and the evidence file); the compact print type applies to every exhibit, with a tighter level for very long ones; the full digest is printed in the title stamp. Playwright print-to-PDF of nine cases, including that one: one page each, full digest on page 1. |
| 26d | Major | The printed chart did not list a label it had left out. | Fixed: the exhibit prints the same "Not labelled on the chart" caption as the screen. |
| 32 | Major (new) | The chart caption survived an invalid input. | Fixed: cleared with the other outputs. |
