// Generated from dominion-gs5-2027.json by scripts/sync-data.js. Do not edit by hand.
globalThis.GRIDGAP_DATA = {
  "meta": {
    "schema": "gridgap-deal/0.1",
    "title": "Dominion Energy Virginia, Schedule GS-5 and High Load Customer terms, effective 1 Jan 2027",
    "as_of": "2026-12-17",
    "field_contract": "Every field is {value, unit, type, source, page, section, quote, note}. type is one of filed, interpretation, assumed, user_input. A filed field must carry source and page. Page numbers are PDF page numbers of the source file.",
    "licence": "CC BY 4.0 for this file's original annotations. Quoted text belongs to the source documents and is reproduced in short extracts with page cites."
  },
  "sources": {
    "tariff-261030057": {
      "title": "Virginia Electric and Power Company, revised terms and conditions, rate schedules and riders, compliance filing in Case No. PUR-2025-00058, filed 5 Oct 2026, accepted for filing 14 Oct 2026",
      "doc": "Doc. Con. Cen. 261030057",
      "pages_total": 247,
      "url": "https://www.scc.virginia.gov/docketsearch/DOCS/8f5h01%21.PDF",
      "sha256_of_file_read": "36e64f9cd9a2e31cb4182f8a03325237e9a55a59623d037058ec3c578341a1be"
    },
    "order-251140150": {
      "title": "Virginia State Corporation Commission, Final Order, Case No. PUR-2025-00058, 25 Nov 2025",
      "doc": "Doc. Con. Cen. 251140150",
      "pages_total": 30,
      "url": "https://npr.brightspotcdn.com/b6/ac/706130b64d2b8eee6a9832b97e48/20251125-virginiascc-dominionenergyruling.pdf",
      "sha256_of_file_read": "f51492f37508b36cf93e0e3432b7f1067f75bdb24204a27e82cd30b2977fd09e"
    },
    "notice-PUR-2026-00131": {
      "title": "Virginia State Corporation Commission, Order for Notice and Comment, Case No. PUR-2026-00131, 24 Nov 2026",
      "doc": "Doc. Con. Cen. 261180167",
      "pages_total": 11,
      "url": "https://www.scc.virginia.gov/docketsearch/DOCS/8fy601%21.PDF",
      "sha256_of_file_read": "2791d79f268ebda5ec9248964d3f7d98feed9a27636bd8ebcc08f9e45b01a147"
    }
  },
  "fields": {
    "jurisdiction": {
      "value": "Virginia",
      "unit": null,
      "type": "filed",
      "source": "tariff-261030057",
      "page": "1",
      "section": "SCC acceptance letter, letterhead",
      "quote": "Commonwealth of Virginia ... STATE CORPORATION COMMISSION",
      "note": "Commonwealth of Virginia, State Corporation Commission"
    },
    "utility": {
      "value": "Virginia Electric and Power Company (Dominion Energy Virginia)",
      "unit": null,
      "type": "filed",
      "source": "tariff-261030057",
      "page": "1-2",
      "section": "acceptance letter and cover letter",
      "quote": "Virginia Electric and Power Company",
      "note": "The d/b/a \"Dominion Energy Virginia\" is stated on the PUR-2026-00131 notice, p. 1."
    },
    "rate_schedule": {
      "value": "GS-5",
      "unit": null,
      "type": "filed",
      "source": "tariff-261030057",
      "page": "166-172",
      "section": "Schedule GS-5, High Load/Load Factor Service",
      "quote": "Schedule GS-5 HIGH LOAD/LOAD FACTOR SERVICE",
      "note": null
    },
    "case_no": {
      "value": "PUR-2025-00058",
      "unit": null,
      "type": "filed",
      "source": "tariff-261030057",
      "page": "1",
      "section": "SCC acceptance letter",
      "quote": "Case No. PUR-2025-00058",
      "note": null
    },
    "tariff_doc": {
      "value": "261030057",
      "unit": "Doc. Con. Cen.",
      "type": "filed",
      "source": "tariff-261030057",
      "page": "1",
      "section": "document stamp",
      "quote": "261030057",
      "note": null
    },
    "order_doc": {
      "value": "251140150",
      "unit": "Doc. Con. Cen.",
      "type": "filed",
      "source": "order-251140150",
      "page": "25",
      "section": "document stamp",
      "quote": "251140150",
      "note": null
    },
    "acceptance_date": {
      "value": "2026-10-14",
      "unit": "date",
      "type": "filed",
      "source": "tariff-261030057",
      "page": "1",
      "section": "SCC acceptance letter",
      "quote": "October 14, 2026",
      "note": "Dominion cover letter dated 5 Oct 2026 (p. 2)"
    },
    "effective_date": {
      "value": "2027-01-01",
      "unit": "date",
      "type": "filed",
      "source": "tariff-261030057",
      "page": "3",
      "section": "sheet footer, every sheet",
      "quote": "This Filing Effective For Usage On and After 01-01-27.",
      "note": null
    },
    "applicability_threshold_mw": {
      "value": 25,
      "unit": "MW",
      "type": "filed",
      "source": "tariff-261030057",
      "page": "3",
      "section": "XXVII.A.1",
      "quote": "original contracted demand is equal to or exceeds 25 MW",
      "note": "or maximum measured demand of 25 MW or more in at least three of the current and previous eleven billing months"
    },
    "esa_start_date": {
      "value": "2027-01-01",
      "unit": "date (first day of a month)",
      "type": "user_input",
      "source": "user",
      "page": null,
      "section": null,
      "quote": null,
      "note": "Billing periods are calendar months from this date."
    },
    "contracted_demand_kw": {
      "value": 100000,
      "unit": "kW",
      "type": "user_input",
      "source": "user",
      "page": null,
      "section": null,
      "quote": null,
      "note": "100 MW matches the 100 MW threshold in the PUR-2026-00131 proposal."
    },
    "power_factor": {
      "value": 1,
      "unit": "kW per kVA",
      "type": "assumed",
      "source": "user",
      "page": null,
      "section": null,
      "quote": null,
      "note": "Unity power factor: contracted capacity in kVA equals contracted demand in kW divided by this value. The tariff states minimums and collateral on kVA capacity (pp. 4, XXVII.C and D.1)."
    },
    "voltage_class": {
      "value": "transmission",
      "unit": null,
      "type": "user_input",
      "source": "tariff-261030057",
      "page": "172",
      "section": "GS-5 X.A",
      "quote": "A transmission voltage Customer is any Customer whose delivery voltage is 69 kV or above and is the voltage that is generally available in the area.",
      "note": "Only transmission voltage is implemented. Distribution demand is billed only below 69 kV (p. 169, IV.A), so it is excluded."
    },
    "contract_term_months": {
      "value": 168,
      "unit": "months",
      "type": "filed",
      "source": "tariff-261030057",
      "page": "6",
      "section": "XXVII.E.1",
      "quote": "the initial contract term shall be 14 years",
      "note": "Also GS-5 XII, p. 172."
    },
    "ramp_schedule": {
      "value": [],
      "unit": "fraction of contracted demand in each contract year",
      "type": "user_input",
      "source": "tariff-261030057",
      "page": "6",
      "section": "XXVII.E.1",
      "quote": "a load ramp not to exceed four years (with a minimum annual ramp of 20%) or 100% of capacity at time of connection",
      "note": "Empty list means 100% at connection. Filed bounds are enforced; no golden number covers a ramp."
    },
    "min_pct.transmission": {
      "value": 0.85,
      "unit": "fraction of contracted demand",
      "type": "filed",
      "source": "tariff-261030057",
      "page": "169",
      "section": "GS-5 VI.A.3",
      "quote": "Eighty-five percent of the Customer's contracted demand.",
      "note": "Basis is kVA capacity of the normal facilities (p. 4, XXVII.C)."
    },
    "min_pct.generation": {
      "value": 0.6,
      "unit": "fraction of contracted demand",
      "type": "filed",
      "source": "tariff-261030057",
      "page": "170",
      "section": "GS-5 VI.B.1.c",
      "quote": "Sixty percent of the Customer's contracted demand.",
      "note": "Basis is kVA capacity of the normal facilities (p. 4, XXVII.C)."
    },
    "min_pct.distribution": {
      "value": 0.85,
      "unit": "fraction of contracted demand",
      "type": "filed",
      "source": "tariff-261030057",
      "page": "169",
      "section": "GS-5 IV.B.2",
      "quote": "Eighty-five percent of the Customer's contracted demand.",
      "note": "Recorded, not applied: distribution demand is billed only below 69 kV (p. 169, IV.A)."
    },
    "rate.transmission_demand_usd_per_kw_30d": {
      "value": 2.31,
      "unit": "USD per kW per 30-day period",
      "type": "filed",
      "source": "tariff-261030057",
      "page": "168",
      "section": "GS-5 II.B.3.c",
      "quote": "Transmission Service Voltage @ $2.310 per kW",
      "note": "Read from the rendered page image; the text layer displaces the column labels."
    },
    "rate.onpeak_generation_usd_per_kw_30d": {
      "value": 7.096,
      "unit": "USD per kW per 30-day period",
      "type": "filed",
      "source": "tariff-261030057",
      "page": "167",
      "section": "GS-5 II.B.1.a.3",
      "quote": "Transmission Service Voltage @ $7.096 per kW",
      "note": "Read from the rendered page image; the text layer displaces the column labels."
    },
    "rate.pjm_capacity_usd_per_kw_30d": {
      "value": 1.372,
      "unit": "USD per kW per 30-day period",
      "type": "filed",
      "source": "tariff-261030057",
      "page": "167",
      "section": "GS-5 II.B.1.b.3",
      "quote": "Transmission Service Voltage @ $1.372 per kW",
      "note": "Recorded, not billed in this version. Its billing demand has no contractual floor (p. 170, VI.B.2)."
    },
    "ratchet.summer_pct": {
      "value": 0.75,
      "unit": "fraction",
      "type": "filed",
      "source": "tariff-261030057",
      "page": "169",
      "section": "GS-5 VI.A.2 and VI.B.1.b",
      "quote": "Seventy-five percent of the highest kW of demand at this location ... during the billing months of June through September of the preceding 11 billing months",
      "note": null
    },
    "ratchet.months": {
      "value": [
        6,
        7,
        8,
        9
      ],
      "unit": "calendar months",
      "type": "filed",
      "source": "tariff-261030057",
      "page": "169",
      "section": "GS-5 VI.A.2",
      "quote": "during the billing months of June through September",
      "note": null
    },
    "ratchet.lookback_months": {
      "value": 11,
      "unit": "billing months",
      "type": "filed",
      "source": "tariff-261030057",
      "page": "169",
      "section": "GS-5 VI.A.2",
      "quote": "of the preceding 11 billing months",
      "note": "Only billing months after the ESA start count; no pre-ESA summer is assumed."
    },
    "proration_divisor_days": {
      "value": 30,
      "unit": "days",
      "type": "filed",
      "source": "tariff-261030057",
      "page": "171",
      "section": "GS-5 VII",
      "quote": "will each be multiplied by the actual number of days in the billing period and divided by 30",
      "note": "The engine treats each calendar month as a billing period."
    },
    "onpeak_hours": {
      "value": "Jun-Sep 10:00-22:00 weekdays; Oct-May 07:00-22:00 weekdays",
      "unit": null,
      "type": "filed",
      "source": "tariff-261030057",
      "page": "168",
      "section": "GS-5 III.A.1 and III.A.2",
      "quote": "For the period of June 1 through September 30, 10 a.m. to 10 p.m., Mondays through Fridays. ... For the period of October 1 through May 31, 7 a.m. to 10 p.m., Mondays through Fridays.",
      "note": "Recorded for context. Scenarios set measured on-peak demand directly."
    },
    "collateral_usd_per_mva": {
      "value": 1500000,
      "unit": "USD per MVA of contracted capacity",
      "type": "filed",
      "source": "tariff-261030057",
      "page": "4",
      "section": "XXVII.D.1",
      "quote": "collateral in the amount of $1.5 million per MVA of contracted for capacity",
      "note": "The accepted tariff governs. Used in the arithmetic, with MVA = MW / power factor."
    },
    "collateral_usd_per_mw_order": {
      "value": 1500000,
      "unit": "USD per MW",
      "type": "filed",
      "source": "order-251140150",
      "page": "25",
      "section": "Collateral Requirements",
      "quote": "$1.5 million/MW",
      "note": "Kept for provenance; not used in the arithmetic. The accepted tariff states the requirement per MVA."
    },
    "collateral_exemption_pct": {
      "value": 0.7,
      "unit": "fraction of collateral requirement",
      "type": "filed",
      "source": "tariff-261030057",
      "page": "4",
      "section": "XXVII.D.1",
      "quote": "shall be exempt of 70% of the Collateral Requirement",
      "note": "Applies if the High Load Customer (i) maintains a credit rating of at least BBB- from S&P and Baa3 from Moody's (both); (ii) provides a Parental Guaranty from its ultimate parent or a corporate affiliate that meets the rating or liquidity test, in a format acceptable to and approved by the Company (p. 5, XXVII.D.3.a); or (iii) maintains Liquidity, calculated in a commercially reasonable manner at the Company's discretion and evidenced by quarterly financial statements and certification, greater than 10 times the Collateral Requirement."
    },
    "credit_preset": {
      "value": "nonqualifying",
      "unit": "qualifying (70% exemption) or nonqualifying (no exemption)",
      "type": "user_input",
      "source": "tariff-261030057",
      "page": "4",
      "section": "XXVII.D.1",
      "quote": null,
      "note": "The front page shows both presets."
    },
    "collateral_release_per_year": {
      "value": "1/14",
      "unit": "fraction of collateral requirement",
      "type": "filed",
      "source": "tariff-261030057",
      "page": "6",
      "section": "XXVII.D.6",
      "quote": "the Company will release 1/14 of the collateral requirement each year throughout the contract term",
      "note": "Released at the end of each contract year."
    },
    "reduction.free_pct": {
      "value": 0.2,
      "unit": "fraction of original contract capacity",
      "type": "filed",
      "source": "tariff-261030057",
      "page": "7",
      "section": "XXVII.E.3.a",
      "quote": "a one-time reduction of its contract capacity by up to 20% of the original contract capacity without the requirement to pay the exit fee",
      "note": null
    },
    "reduction.notice_months": {
      "value": 36,
      "unit": "months",
      "type": "filed",
      "source": "tariff-261030057",
      "page": "7",
      "section": "XXVII.E.3.a",
      "quote": "Upon a 36 month notice to the Company",
      "note": null
    },
    "reduction.measured_demand_constraint": {
      "value": "reduced contract capacity >= maximum measured demand over the 36-month notice period",
      "unit": null,
      "type": "filed",
      "source": "tariff-261030057",
      "page": "7",
      "section": "XXVII.E.3.c",
      "quote": "cannot result in the Customer's contract capacity after reduction being less than its maximum measured demand over the 36 month notice period",
      "note": "The engine refuses a reduction that violates this."
    },
    "gs5.reduction_consent": {
      "value": "reductions or assignments of contracted demand need the Company's express written consent, governed by XXVII",
      "unit": null,
      "type": "filed",
      "source": "tariff-261030057",
      "page": "165",
      "section": "GS-5 I.C",
      "quote": "The Customer shall not reduce or assign contracted demand without the express written consent of the Company. Such reduction or assignment shall be governed by the provisions of Section XXVII. of the Terms and Conditions.",
      "note": "S1b assumes consent is given."
    },
    "gs5.continued_eligibility": {
      "value": "GS-5 stays applicable to a customer with load factor below 75% until it is below 75% in all of the most recent 24 billing months (I.D.1); a customer with contracted demand greater than 25 MW stays on GS-5 even if measured demand is below 25 MW, but GS-5 stops applying if contracted demand decreases below 25 MW (I.D.2)",
      "unit": null,
      "type": "filed",
      "source": "tariff-261030057",
      "page": "165",
      "section": "GS-5 I.D.1 and I.D.2",
      "quote": "For a Customer served under this schedule, with a contracted demand greater than 25 MW, whose maximum measured demand has decreased to less than or not reached 25 MW, this schedule shall remain applicable. However, if the Customer's contracted demand has decreased to less than 25 MW, this schedule shall not remain applicable.",
      "note": "Load factor is not tested by this tool. The engine refuses a reduction that would take contracted demand below 25 MW."
    },
    "exit_fee_rule": {
      "value": "nominal value of the remaining minimum charges for the terminated or reduced capacity, determined using applicable rates in effect at the time of the termination or reduction",
      "unit": null,
      "type": "filed",
      "source": "tariff-261030057",
      "page": "8",
      "section": "XXVII.E.4, first paragraph",
      "quote": "The exit fee shall be calculated as the nominal value of the remaining minimum charges for the terminated/reduced capacity determined using applicable rates in effect at the time of the termination/reduction.",
      "note": null
    },
    "min_contract_exit_fee_rule": {
      "value": "for a Customer that has exercised its XXVII.E.3.a right to a one-time reduction (of up to 20%): a minimum contract exit fee, applying irrespective of the initial contract term, equal to the difference between (i) nominal demand charge payments and (ii) the sum of (a) nominal minimum charges on the original contract demand at the rates in effect in each billing period, up to the earlier of the initial term end or termination, and either (b) if termination precedes the term end, nominal minimum charges on the original contract demand from termination to the term end at the rates in effect at termination, or (c) if termination follows the term end, nominal minimum charges from the term end to termination on contract demand at the rates in effect in each billing period",
      "unit": null,
      "type": "filed",
      "source": "tariff-261030057",
      "page": "8",
      "section": "XXVII.E.4, second paragraph",
      "quote": "a minimum contract exit fee shall apply irrespective of the initial contract term and shall be calculated as the difference between (i) the nominal demand charge payments by the Customer and (ii) the sum of the following",
      "note": "The clause is filed. The direction of the subtraction, the zero floor, what counts as a payment, and the timing are in the interpretation field."
    },
    "min_contract_exit_fee_arithmetic": {
      "value": "projected as if service ends when the term expires: max(0, original-demand minimum charges over the term minus demand charges billed under the two modelled components, assumed paid)",
      "unit": null,
      "type": "interpretation",
      "source": "tariff-261030057",
      "page": "8",
      "section": "XXVII.E.4, second paragraph",
      "quote": null,
      "note": "This tool reads 'payments' as all demand charges billed under the two modelled components, assumed paid. Alternative readings: crediting only the minimum charges of the reduced capacity gives a larger fee; counting PJM capacity charges as payments gives a smaller one."
    },
    "exit_fee_ratemaking_treatment": {
      "value": "deferred to future biennial reviews",
      "unit": null,
      "type": "filed",
      "source": "order-251140150",
      "page": "24",
      "section": "footnote 97",
      "quote": "the Commission does not herein address how revenues from exit fees shall be treated in future rate proceedings",
      "note": null
    },
    "ciac.threshold_mw": {
      "value": 100,
      "unit": "MW",
      "type": "filed",
      "source": "notice-PUR-2026-00131",
      "page": "2",
      "section": "Order for Notice and Comment",
      "quote": "apply prospectively to Large-Load Customers with a load of 100 megawatts or greater",
      "note": "A proposal in a pending case, not a final rule."
    },
    "ciac.credit_basis": {
      "value": "credit for expected transmission revenues, 14-year period, 85% minimum transmission revenue",
      "unit": null,
      "type": "filed",
      "source": "notice-PUR-2026-00131",
      "page": "2",
      "section": "Order for Notice and Comment",
      "quote": "the revenue credit would be calculated net of transmission revenue using a 14-year period utilizing an 85% minimum transmission revenue to align with GS-5 class conditions",
      "note": "The notice reports Dominion's proposal. This tool does not compute a CIAC."
    },
    "ciac.comments_due": {
      "value": "2027-01-12",
      "unit": "date",
      "type": "filed",
      "source": "notice-PUR-2026-00131",
      "page": "8",
      "section": "Ordering Paragraph 8",
      "quote": "On or before January 12, 2027, any interested person may submit comments on the Application",
      "note": null
    },
    "rate_escalation": {
      "value": 0,
      "unit": "fraction per year",
      "type": "assumed",
      "source": "user",
      "page": null,
      "section": null,
      "quote": null,
      "note": "Rates held constant at 1 Jan 2027 levels."
    },
    "discount_rate": {
      "value": 0,
      "unit": "fraction per year",
      "type": "assumed",
      "source": "user",
      "page": null,
      "section": null,
      "quote": null,
      "note": "Nominal, undiscounted. The filed exit fee is itself nominal (p. 8)."
    }
  }
};
