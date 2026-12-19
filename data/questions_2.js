window.QUESTIONS = window.QUESTIONS || [];

window.QUESTIONS.push(
  // ==================== 51-75: MUTUAL FUNDS / AMC (BASIC -> ADVANCED) ====================
  {
    id: 51,
    title: "Low-Cost Index & ELSS Funds",
    domain: "mutual_funds",
    difficulty: "Basic",
    concept: "WHERE & ORDER BY",
    prompt: "List all mutual funds in `mf_funds` with `expense_ratio <= 0.15`, ordered by `expense_ratio` ascending, `fund_id` ascending.",
    hint: "Filter `expense_ratio <= 0.15`.",
    solution: `SELECT fund_id, fund_name, category, expense_ratio
FROM mf_funds
WHERE expense_ratio <= 0.15
ORDER BY expense_ratio ASC, fund_id ASC;`,
    explanation: "**How it works:** Filters funds with low expense ratios and sorts cheapest first.\n**Why:** Direct index funds differentiate with ultra-low expense ratios.\n**Concept:** Basic numeric filtering."
  },
  {
    id: 52,
    title: "Failed Mutual Fund Orders",
    domain: "mutual_funds",
    difficulty: "Basic",
    concept: "WHERE Equality",
    prompt: "Find all transactions in `mf_transactions` where `status = 'Failed'`. Return `mf_txn_id`, `folio_id`, `txn_type`, `amount`, `txn_date`.",
    hint: "Filter `WHERE status = 'Failed'`.",
    solution: `SELECT mf_txn_id, folio_id, txn_type, amount, txn_date
FROM mf_transactions
WHERE status = 'Failed'
ORDER BY mf_txn_id;`,
    explanation: "**How it works:** Isolates failed investment/redemption orders.\n**Why:** Failed SIPs (often due to NACH/mandate balance issues) are retried or followed up by ops.\n**Concept:** Simple `WHERE` filter."
  },
  {
    id: 53,
    title: "Total Investment Volume by Transaction Type",
    domain: "mutual_funds",
    difficulty: "Basic",
    concept: "GROUP BY + SUM",
    prompt: "For `status = 'Success'` transactions in `mf_transactions`, calculate `txn_count` and `total_amount` for each `txn_type` (`SIP`, `Lumpsum`, `Redemption`), ordered by `total_amount` descending.",
    hint: "Filter `status = 'Success'` and group by `txn_type`.",
    solution: `SELECT txn_type,
       COUNT(*) AS txn_count,
       SUM(amount) AS total_amount
FROM mf_transactions
WHERE status = 'Success'
GROUP BY txn_type
ORDER BY total_amount DESC;`,
    explanation: "**How it works:** Aggregates successful MF flows by transaction type.\n**Why:** Separates recurring SIP inflows, one-time Lumpsum inflows, and Redemptions.\n**Concept:** `GROUP BY` with `COUNT` and `SUM`."
  },
  {
    id: 54,
    title: "Active SIP Book (Monthly Commitment)",
    domain: "mutual_funds",
    difficulty: "Basic",
    concept: "WHERE + Aggregate",
    prompt: "Calculate the total number of `Active` SIP mandates (`active_sips`) and the total monthly SIP commitment (`monthly_sip_book`) from `sip_mandates`.",
    hint: "Filter `status = 'Active'` and use `COUNT(*)` and `SUM(monthly_amount)`.",
    solution: `SELECT COUNT(*) AS active_sips,
       SUM(monthly_amount) AS monthly_sip_book
FROM sip_mandates
WHERE status = 'Active';`,
    explanation: "**How it works:** Sums `monthly_amount` across all currently active SIP mandates.\n**Why:** Monthly SIP Book is the predictable recurring revenue/AUM engine of an AMC.\n**Concept:** Filtered aggregation without `GROUP BY`."
  },
  {
    id: 55,
    title: "Fund-Wise Gross Inflows",
    domain: "mutual_funds",
    difficulty: "Intermediate",
    concept: "3-Table JOIN",
    prompt: "Calculate total successful gross inflows (`SIP` + `Lumpsum`) for each mutual fund. Return `fund_id`, `fund_name`, `category`, and `gross_inflow` (0 if none), ordered by `gross_inflow` descending.",
    hint: "Start from `mf_funds`, `LEFT JOIN mf_folios`, and `LEFT JOIN mf_transactions` with `txn_type IN ('SIP', 'Lumpsum') AND status = 'Success'` in the `ON` clause.",
    solution: `SELECT f.fund_id,
       f.fund_name,
       f.category,
       COALESCE(SUM(t.amount), 0) AS gross_inflow
FROM mf_funds f
LEFT JOIN mf_folios fo ON f.fund_id = fo.fund_id
LEFT JOIN mf_transactions t
  ON fo.folio_id = t.folio_id
 AND t.txn_type IN ('SIP', 'Lumpsum')
 AND t.status = 'Success'
GROUP BY f.fund_id, f.fund_name, f.category
ORDER BY gross_inflow DESC;`,
    explanation: "**How it works:** Joins funds -> folios -> transactions using `LEFT JOIN` so funds with 0 inflows still appear with `0` via `COALESCE`.\n**Why:** Gross inflow measures sales velocity before redemptions.\n**Concept:** Multi-table `LEFT JOIN` + `COALESCE`."
  },
  {
    id: 56,
    title: "Net Inflows (Inflows Minus Redemptions) per Fund",
    domain: "mutual_funds",
    difficulty: "Intermediate",
    concept: "Signed Conditional Aggregation",
    prompt: "For each fund with at least 1 successful transaction, compute `gross_inflow` (`SIP` + `Lumpsum`), `redemptions` (`Redemption`), and `net_inflow` (`gross_inflow - redemptions`). Order by `net_inflow` descending.",
    hint: "Use `SUM(CASE WHEN t.txn_type IN ('SIP','Lumpsum') THEN t.amount WHEN t.txn_type = 'Redemption' THEN -t.amount ELSE 0 END)`.",
    solution: `SELECT f.fund_name,
       SUM(CASE WHEN t.txn_type IN ('SIP', 'Lumpsum') THEN t.amount ELSE 0 END) AS gross_inflow,
       SUM(CASE WHEN t.txn_type = 'Redemption' THEN t.amount ELSE 0 END) AS redemptions,
       SUM(CASE WHEN t.txn_type IN ('SIP', 'Lumpsum') THEN t.amount ELSE -t.amount END) AS net_inflow
FROM mf_funds f
JOIN mf_folios fo ON f.fund_id = fo.fund_id
JOIN mf_transactions t ON fo.folio_id = t.folio_id
WHERE t.status = 'Success'
GROUP BY f.fund_id, f.fund_name
ORDER BY net_inflow DESC;`,
    explanation: "**How it works:** Assigns positive sign to purchases and negative sign to redemptions inside `SUM(CASE WHEN ...)`.\n**Why:** Net Inflow is the true measure of AUM growth from investor flows (excluding market MTM).\n**Concept:** Signed conditional aggregation."
  },
  {
    id: 57,
    title: "Net Units Held per Folio",
    domain: "mutual_funds",
    difficulty: "Intermediate",
    concept: "Unit Accounting",
    prompt: "Calculate the current net units held (`net_units`, rounded to 2 decimals) for each `folio_id` across all `Success` transactions (purchases add units, redemptions subtract units). Return `folio_id`, `customer_name`, `net_units`, ordered by `net_units` descending.",
    hint: "Join `mf_folios` and `mf_transactions`, adding `units` for SIP/Lumpsum and subtracting `units` for Redemption.",
    solution: `SELECT fo.folio_id,
       fo.customer_name,
       ROUND(SUM(CASE WHEN t.txn_type = 'Redemption' THEN -t.units ELSE t.units END), 2) AS net_units
FROM mf_folios fo
JOIN mf_transactions t ON fo.folio_id = t.folio_id
WHERE t.status = 'Success'
GROUP BY fo.folio_id, fo.customer_name
ORDER BY net_units DESC;`,
    explanation: "**How it works:** Mutual fund holdings are tracked in `units`, not rupees (since NAV fluctuates daily). Purchases credit units; redemptions debit units.\n**Why:** Valuation = `net_units * latest_NAV`.\n**Concept:** Ledger-style debit/credit aggregation."
  },
  {
    id: 58,
    title: "Investors With Multiple Fund Categories",
    domain: "mutual_funds",
    difficulty: "Intermediate",
    concept: "COUNT(DISTINCT) + HAVING",
    prompt: "Find customers who hold folios in more than 1 distinct fund `category`. Return `customer_id`, `customer_name`, and `category_count`.",
    hint: "Join `mf_folios` and `mf_funds`, group by customer, and use `HAVING COUNT(DISTINCT f.category) > 1`.",
    solution: `SELECT fo.customer_id,
       fo.customer_name,
       COUNT(DISTINCT f.category) AS category_count
FROM mf_folios fo
JOIN mf_funds f ON fo.fund_id = f.fund_id
GROUP BY fo.customer_id, fo.customer_name
HAVING COUNT(DISTINCT f.category) > 1
ORDER BY fo.customer_id;`,
    explanation: "**How it works:** `COUNT(DISTINCT f.category)` counts unique asset categories per investor.\n**Why:** Multi-category investors are more diversified and have much lower churn.\n**Concept:** `COUNT(DISTINCT ...)` inside `HAVING`."
  },
  {
    id: 59,
    title: "SIP Mandate Status Summary",
    domain: "mutual_funds",
    difficulty: "Basic",
    concept: "GROUP BY + Percentage",
    prompt: "Count `sip_mandates` by `status` (`Active`, `Paused`, `Cancelled`), along with `total_monthly_amount` and `pct_of_mandates` (rounded to 2 decimals).",
    hint: "Use `COUNT(*) * 100.0 / SUM(COUNT(*)) OVER ()`.",
    solution: `SELECT status,
       COUNT(*) AS mandate_count,
       SUM(monthly_amount) AS total_monthly_amount,
       ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) AS pct_of_mandates
FROM sip_mandates
GROUP BY status
ORDER BY mandate_count DESC;`,
    explanation: "**How it works:** Combines `GROUP BY status` with a window grand total `SUM(COUNT(*)) OVER ()`.\n**Why:** Tracks SIP mandate health (Active vs Paused vs Cancelled churn).\n**Concept:** Grouped counts + window percentage."
  },
  {
    id: 60,
    title: "Average Purchase NAV vs Redemption NAV per Folio",
    domain: "mutual_funds",
    difficulty: "Intermediate",
    concept: "Conditional AVG",
    prompt: "For folios that have had at least one `'Redemption'`, show `folio_id`, `avg_buy_nav` (rounded to 2 decimals), and `avg_sell_nav` (rounded to 2 decimals).",
    hint: "Use `AVG(CASE WHEN txn_type IN ('SIP','Lumpsum') THEN nav END)` and `HAVING COUNT(CASE WHEN txn_type = 'Redemption' THEN 1 END) >= 1`.",
    solution: `SELECT folio_id,
       ROUND(AVG(CASE WHEN txn_type IN ('SIP', 'Lumpsum') THEN nav END), 2) AS avg_buy_nav,
       ROUND(AVG(CASE WHEN txn_type = 'Redemption' THEN nav END), 2) AS avg_sell_nav
FROM mf_transactions
WHERE status = 'Success'
GROUP BY folio_id
HAVING SUM(CASE WHEN txn_type = 'Redemption' THEN 1 ELSE 0 END) >= 1
ORDER BY folio_id;`,
    explanation: "**How it works:** `AVG(CASE WHEN ... END)` ignores `NULL`s, so it averages only the matching rows.\n**Why:** Compares exit NAV vs entry NAV to see if investors are booking profits or panic-selling.\n**Concept:** Conditional `AVG()` (pivoting metrics)."
  },
  {
    id: 61,
    title: "Monthly Net Flows Across All Funds",
    domain: "mutual_funds",
    difficulty: "Intermediate",
    concept: "STRFTIME + Signed Sum",
    prompt: "Calculate monthly `gross_inflow`, `redemptions`, and `net_inflow` across all successful `mf_transactions`, ordered by `month` ascending.",
    hint: "Group by `STRFTIME('%Y-%m', txn_date)`.",
    solution: `SELECT STRFTIME('%Y-%m', txn_date) AS month,
       SUM(CASE WHEN txn_type IN ('SIP', 'Lumpsum') THEN amount ELSE 0 END) AS gross_inflow,
       SUM(CASE WHEN txn_type = 'Redemption' THEN amount ELSE 0 END) AS redemptions,
       SUM(CASE WHEN txn_type IN ('SIP', 'Lumpsum') THEN amount ELSE -amount END) AS net_inflow
FROM mf_transactions
WHERE status = 'Success'
GROUP BY month
ORDER BY month;`,
    explanation: "**How it works:** Aggregates monthly cash flows across the entire AMC.\n**Why:** Tracks seasonal inflows (e.g., March ELSS tax-saving spike) vs redemptions.\n**Concept:** Time-series conditional aggregation."
  },
  {
    id: 62,
    title: "Cumulative Units Accumulated per Folio (SIP/Lumpsum)",
    domain: "mutual_funds",
    difficulty: "Advanced",
    concept: "Partitioned Running Sum",
    prompt: "For `folio_id = 101` successful purchases (`SIP` or `Lumpsum`), show `mf_txn_id`, `txn_date`, `amount`, `nav`, `units`, and `cumulative_units` (rounded to 2 decimals).",
    hint: "Use `ROUND(SUM(units) OVER (ORDER BY txn_date, mf_txn_id), 2)`.",
    solution: `SELECT mf_txn_id,
       txn_date,
       amount,
       nav,
       units,
       ROUND(SUM(units) OVER (ORDER BY txn_date, mf_txn_id), 2) AS cumulative_units
FROM mf_transactions
WHERE folio_id = 101
  AND status = 'Success'
  AND txn_type IN ('SIP', 'Lumpsum')
ORDER BY txn_date, mf_txn_id;`,
    explanation: "**How it works:** Computes a running sum of mutual fund units over time for a single folio.\n**Why:** Powers the portfolio unit-balance timeline in wealth apps.\n**Concept:** Running sum window function."
  },
  {
    id: 63,
    title: "Folios With Active SIPs vs Lumpsum-Only Folios",
    domain: "mutual_funds",
    difficulty: "Intermediate",
    concept: "LEFT JOIN + CASE",
    prompt: "Classify every folio in `mf_folios` as `'Has_SIP_Mandate'` if it appears in `sip_mandates` with `status = 'Active'`, else `'No_Active_SIP'`. Count folios in each group.",
    hint: "Left join `mf_folios` to `sip_mandates` with `s.status = 'Active'` in `ON`, then group by the `CASE` label.",
    solution: `SELECT CASE WHEN s.mandate_id IS NOT NULL THEN 'Has_SIP_Mandate' ELSE 'No_Active_SIP' END AS sip_segment,
       COUNT(DISTINCT fo.folio_id) AS folio_count
FROM mf_folios fo
LEFT JOIN sip_mandates s
  ON fo.folio_id = s.folio_id
 AND s.status = 'Active'
GROUP BY sip_segment;`,
    explanation: "**How it works:** Uses `LEFT JOIN` with the status filter in `ON` to tag folios without losing non-SIP folios.\n**Why:** Measures SIP penetration across the folio base.\n**Concept:** `LEFT JOIN` existence tagging."
  },
  {
    id: 64,
    title: "Rank Investors by Total Net Investment",
    domain: "mutual_funds",
    difficulty: "Advanced",
    concept: "CTE + RANK()",
    prompt: "Rank all customers by their total successful `net_investment` (purchases minus redemptions) descending. Return `customer_id`, `customer_name`, `net_investment`, and `investor_rank`.",
    hint: "Aggregate by customer in a CTE, then apply `RANK() OVER (ORDER BY net_investment DESC)`.",
    solution: `WITH cust_net AS (
  SELECT fo.customer_id,
         fo.customer_name,
         SUM(CASE WHEN t.txn_type IN ('SIP', 'Lumpsum') THEN t.amount ELSE -t.amount END) AS net_investment
  FROM mf_folios fo
  JOIN mf_transactions t ON fo.folio_id = t.folio_id
  WHERE t.status = 'Success'
  GROUP BY fo.customer_id, fo.customer_name
)
SELECT customer_id,
       customer_name,
       net_investment,
       RANK() OVER (ORDER BY net_investment DESC) AS investor_rank
FROM cust_net
ORDER BY investor_rank, customer_id;`,
    explanation: "**How it works:** Aggregates net flows per customer across all their folios, then ranks them.\n**Why:** Identifies HNI (High Net-Worth Individual) investors for wealth advisory.\n**Concept:** CTE + `RANK()`."
  },
  {
    id: 65,
    title: "SIP Execution Consistency (Success vs Failed)",
    domain: "mutual_funds",
    difficulty: "Intermediate",
    concept: "Conditional Aggregation",
    prompt: "For `txn_type = 'SIP'` only, compute per `folio_id`: `total_sip_attempts`, `failed_sips`, and `sip_success_pct` (rounded to 2 decimals), ordered by `sip_success_pct` ascending.",
    hint: "Filter `txn_type = 'SIP'` and group by `folio_id`.",
    solution: `SELECT folio_id,
       COUNT(*) AS total_sip_attempts,
       SUM(CASE WHEN status = 'Failed' THEN 1 ELSE 0 END) AS failed_sips,
       ROUND(SUM(CASE WHEN status = 'Success' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) AS sip_success_pct
FROM mf_transactions
WHERE txn_type = 'SIP'
GROUP BY folio_id
ORDER BY sip_success_pct ASC, folio_id ASC;`,
    explanation: "**How it works:** Computes SIP debit success rate per folio.\n**Why:** SIP bounce rates signal mandate/liquidity issues before a customer cancels.\n**Concept:** Conditional success rate."
  },
  {
    id: 66,
    title: "Days Between Folio Opening and First Transaction",
    domain: "mutual_funds",
    difficulty: "Advanced",
    concept: "CTE + MIN() + JULIANDAY()",
    prompt: "For each folio, find the number of days (`days_to_first_txn`) between `opened_date` and its earliest `Success` transaction date. Return `folio_id`, `opened_date`, `first_txn_date`, `days_to_first_txn`.",
    hint: "Join `mf_folios` with a CTE of `MIN(txn_date)` per `folio_id`.",
    solution: `WITH first_txns AS (
  SELECT folio_id, MIN(txn_date) AS first_txn_date
  FROM mf_transactions
  WHERE status = 'Success'
  GROUP BY folio_id
)
SELECT fo.folio_id,
       fo.opened_date,
       ft.first_txn_date,
       CAST(JULIANDAY(ft.first_txn_date) - JULIANDAY(fo.opened_date) AS INTEGER) AS days_to_first_txn
FROM mf_folios fo
JOIN first_txns ft ON fo.folio_id = ft.folio_id
ORDER BY days_to_first_txn DESC, fo.folio_id;`,
    explanation: "**How it works:** Finds earliest successful investment per folio and subtracts `opened_date`.\n**Why:** Activation lag (days from folio creation to first funded order) is a key onboarding funnel metric.\n**Concept:** `MIN()` aggregation + `JULIANDAY`."
  },
  {
    id: 67,
    title: "City-Wise Mutual Fund Adoption",
    domain: "mutual_funds",
    difficulty: "Intermediate",
    concept: "COUNT(DISTINCT) + SUM",
    prompt: "For each `city` in `mf_folios`, find `unique_investors`, `total_folios`, and `total_gross_inflow` (successful SIP + Lumpsum). Order by `total_gross_inflow` descending.",
    hint: "Join `mf_folios` and `mf_transactions` and group by `fo.city`.",
    solution: `SELECT fo.city,
       COUNT(DISTINCT fo.customer_id) AS unique_investors,
       COUNT(DISTINCT fo.folio_id) AS total_folios,
       SUM(CASE WHEN t.status = 'Success' AND t.txn_type IN ('SIP', 'Lumpsum') THEN t.amount ELSE 0 END) AS total_gross_inflow
FROM mf_folios fo
LEFT JOIN mf_transactions t ON fo.folio_id = t.folio_id
GROUP BY fo.city
ORDER BY total_gross_inflow DESC;`,
    explanation: "**How it works:** Uses `COUNT(DISTINCT ...)` carefully because joining to `mf_transactions` fans out folio rows.\n**Why:** Always use `COUNT(DISTINCT pk)` when counting parent entities after joining a child table!\n**Concept:** Fan-out safe `COUNT(DISTINCT)`."
  },
  {
    id: 68,
    title: "Lumpsum Orders Larger Than Fund's Average",
    domain: "mutual_funds",
    difficulty: "Advanced",
    concept: "Partitioned Window AVG",
    prompt: "Find all successful `'Lumpsum'` transactions whose `amount` exceeds the average successful `'Lumpsum'` amount for that same `fund_id`. Return `mf_txn_id`, `fund_name`, `amount`, and `fund_avg_lumpsum` (rounded to 0 decimals).",
    hint: "Join all 3 MF tables, compute `AVG(t.amount) OVER (PARTITION BY f.fund_id)` in a CTE, and filter `t.amount > fund_avg_lumpsum`.",
    solution: `WITH lumpsum_avg AS (
  SELECT t.mf_txn_id,
         f.fund_name,
         t.amount,
         AVG(t.amount) OVER (PARTITION BY f.fund_id) AS fund_avg_lumpsum
  FROM mf_transactions t
  JOIN mf_folios fo ON t.folio_id = fo.folio_id
  JOIN mf_funds f ON fo.fund_id = f.fund_id
  WHERE t.status = 'Success'
    AND t.txn_type = 'Lumpsum'
)
SELECT mf_txn_id,
       fund_name,
       amount,
       ROUND(fund_avg_lumpsum, 0) AS fund_avg_lumpsum
FROM lumpsum_avg
WHERE amount > fund_avg_lumpsum
ORDER BY mf_txn_id;`,
    explanation: "**How it works:** Window `AVG()` partitions by `fund_id` so each fund has its own benchmark.\n**Why:** Flags whale/high-ticket lumpsum investments per fund.\n**Concept:** Multi-table join + partitioned window average."
  },
  {
    id: 69,
    title: "NAV Change Between Consecutive SIPs",
    domain: "mutual_funds",
    difficulty: "Advanced",
    concept: "LAG() Window Function",
    prompt: "For `folio_id = 101` successful `'SIP'` transactions ordered by `txn_date`, show `txn_date`, `nav`, `prev_nav`, and `nav_change_pct` (rounded to 2 decimals).",
    hint: "Use `LAG(nav) OVER (ORDER BY txn_date)`.",
    solution: `SELECT txn_date,
       nav,
       LAG(nav) OVER (ORDER BY txn_date) AS prev_nav,
       ROUND((nav - LAG(nav) OVER (ORDER BY txn_date)) * 100.0 / LAG(nav) OVER (ORDER BY txn_date), 2) AS nav_change_pct
FROM mf_transactions
WHERE folio_id = 101
  AND txn_type = 'SIP'
  AND status = 'Success'
ORDER BY txn_date;`,
    explanation: "**How it works:** Compares each SIP's execution NAV to the previous month's SIP NAV using `LAG()`.\n**Why:** Illustrates rupee-cost averaging across monthly NAV movements.\n**Concept:** `LAG()` percentage change."
  },
  {
    id: 70,
    title: "Cancelled SIP Duration in Days",
    domain: "mutual_funds",
    difficulty: "Intermediate",
    concept: "WHERE + JULIANDAY",
    prompt: "For all `'Cancelled'` mandates in `sip_mandates`, calculate how many days the mandate stayed active (`active_days` = `cancelled_date - start_date`). Return `mandate_id`, `folio_id`, `monthly_amount`, `active_days`.",
    hint: "Filter `status = 'Cancelled'` and subtract `JULIANDAY(start_date)` from `JULIANDAY(cancelled_date)`.",
    solution: `SELECT mandate_id,
       folio_id,
       monthly_amount,
       CAST(JULIANDAY(cancelled_date) - JULIANDAY(start_date) AS INTEGER) AS active_days
FROM sip_mandates
WHERE status = 'Cancelled';`,
    explanation: "**How it works:** Computes tenure before SIP cancellation.\n**Why:** Short SIP tenure (e.g., < 90 days) often indicates mismatched expectations or cash crunch.\n**Concept:** Date difference on churned subscriptions."
  },
  {
    id: 71,
    title: "Expense Ratio Weighted by Gross Inflow",
    domain: "mutual_funds",
    difficulty: "Advanced",
    concept: "Weighted Average",
    prompt: "Compute the inflow-weighted average `expense_ratio` across all successful purchase transactions (`SIP` + `Lumpsum`), rounded to 4 decimals (`weighted_expense_ratio`).",
    hint: "Compute `SUM(t.amount * f.expense_ratio) / SUM(t.amount)`.",
    solution: `SELECT ROUND(SUM(t.amount * f.expense_ratio) / SUM(t.amount), 4) AS weighted_expense_ratio
FROM mf_transactions t
JOIN mf_folios fo ON t.folio_id = fo.folio_id
JOIN mf_funds f ON fo.fund_id = f.fund_id
WHERE t.status = 'Success'
  AND t.txn_type IN ('SIP', 'Lumpsum');`,
    explanation: "**How it works:** Weights each fund's expense ratio by the rupee amount invested in it.\n**Why:** Finance teams use AUM/inflow-weighted expense ratio to project AMC fee revenue (TER revenue = AUM * weighted ER).\n**Concept:** Weighted average formula in SQL."
  },
  {
    id: 72,
    title: "Top Transaction per Fund Category",
    domain: "mutual_funds",
    difficulty: "Advanced",
    concept: "ROW_NUMBER() Top-1 per Group",
    prompt: "Find the single largest successful purchase (`SIP` or `Lumpsum`) in each fund `category`. Return `category`, `fund_name`, `mf_txn_id`, `amount`.",
    hint: "Use `ROW_NUMBER() OVER (PARTITION BY f.category ORDER BY t.amount DESC, t.mf_txn_id ASC)`.",
    solution: `WITH ranked AS (
  SELECT f.category,
         f.fund_name,
         t.mf_txn_id,
         t.amount,
         ROW_NUMBER() OVER (PARTITION BY f.category ORDER BY t.amount DESC, t.mf_txn_id ASC) AS rn
  FROM mf_transactions t
  JOIN mf_folios fo ON t.folio_id = fo.folio_id
  JOIN mf_funds f ON fo.fund_id = f.fund_id
  WHERE t.status = 'Success'
    AND t.txn_type IN ('SIP', 'Lumpsum')
)
SELECT category, fund_name, mf_txn_id, amount
FROM ranked
WHERE rn = 1
ORDER BY amount DESC;`,
    explanation: "**How it works:** Partitions by `category` and picks `rn = 1`.\n**Why:** Classic Top-1 per category pattern.\n**Concept:** `ROW_NUMBER()` Top-1 per partition."
  },
  {
    id: 73,
    title: "Investors With Both Purchases and Redemptions",
    domain: "mutual_funds",
    difficulty: "Intermediate",
    concept: "HAVING Multiple Conditions",
    prompt: "Find `customer_id` and `customer_name` of investors who have at least 1 successful purchase (`SIP` or `Lumpsum`) AND at least 1 successful `'Redemption'`.",
    hint: "Use two `SUM(CASE WHEN ...)` conditions in `HAVING`.",
    solution: `SELECT fo.customer_id, fo.customer_name
FROM mf_folios fo
JOIN mf_transactions t ON fo.folio_id = t.folio_id
WHERE t.status = 'Success'
GROUP BY fo.customer_id, fo.customer_name
HAVING SUM(CASE WHEN t.txn_type IN ('SIP', 'Lumpsum') THEN 1 ELSE 0 END) >= 1
   AND SUM(CASE WHEN t.txn_type = 'Redemption' THEN 1 ELSE 0 END) >= 1
ORDER BY fo.customer_id;`,
    explanation: "**How it works:** Checks both behavioral flags at the customer group level.\n**Why:** Identifies investors who have experienced a full invest-and-redeem lifecycle.\n**Concept:** Multi-condition `HAVING`."
  },
  {
    id: 74,
    title: "Folios With Zero Redemptions",
    domain: "mutual_funds",
    difficulty: "Intermediate",
    concept: "NOT EXISTS Subquery",
    prompt: "List `folio_id` and `customer_name` from `mf_folios` that have never had a `'Redemption'` transaction.",
    hint: "Use `WHERE NOT EXISTS (SELECT 1 FROM mf_transactions t WHERE t.folio_id = fo.folio_id AND t.txn_type = 'Redemption')`.",
    solution: `SELECT fo.folio_id, fo.customer_name
FROM mf_folios fo
WHERE NOT EXISTS (
  SELECT 1
  FROM mf_transactions t
  WHERE t.folio_id = fo.folio_id
    AND t.txn_type = 'Redemption'
)
ORDER BY fo.folio_id;`,
    explanation: "**How it works:** `NOT EXISTS` short-circuits on the first matching redemption row, making it clean and safe even with NULLs.\n**Why:** Highlights sticky, unredeemed folios.\n**Concept:** `NOT EXISTS` correlated subquery."
  },
  {
    id: 75,
    title: "Fund Launch Age vs Gross Inflow",
    domain: "mutual_funds",
    difficulty: "Intermediate",
    concept: "STRFTIME Year + Aggregation",
    prompt: "Group mutual funds by `launch_year` (`STRFTIME('%Y', launch_date)`) and show `fund_count` and `total_gross_inflow` (successful SIP + Lumpsum), ordered by `launch_year`.",
    hint: "Extract `STRFTIME('%Y', f.launch_date)` and count `DISTINCT f.fund_id`.",
    solution: `SELECT STRFTIME('%Y', f.launch_date) AS launch_year,
       COUNT(DISTINCT f.fund_id) AS fund_count,
       COALESCE(SUM(t.amount), 0) AS total_gross_inflow
FROM mf_funds f
LEFT JOIN mf_folios fo ON f.fund_id = fo.fund_id
LEFT JOIN mf_transactions t
  ON fo.folio_id = t.folio_id
 AND t.status = 'Success'
 AND t.txn_type IN ('SIP', 'Lumpsum')
GROUP BY launch_year
ORDER BY launch_year;`,
    explanation: "**How it works:** Groups by launch vintage year and sums inflows while using `COUNT(DISTINCT f.fund_id)` to avoid double-counting funds.\n**Why:** Vintage analysis shows whether older flagship funds or newer launches drive inflows.\n**Concept:** Vintage grouping + `COUNT(DISTINCT)`."
  },

  // ==================== 76-100: HEALTH INSURANCE (BASIC -> ADVANCED) ====================
  {
    id: 76,
    title: "High Sum-Insured Policies",
    domain: "insurance",
    difficulty: "Basic",
    concept: "WHERE & ORDER BY",
    prompt: "List all policies with `sum_insured >= 1000000` (₹10 Lakh+). Return `policy_id`, `customer_name`, `plan_name`, `sum_insured`, `annual_premium`, ordered by `sum_insured` descending, `policy_id` ascending.",
    hint: "Filter `sum_insured >= 1000000`.",
    solution: `SELECT policy_id, customer_name, plan_name, sum_insured, annual_premium
FROM policies
WHERE sum_insured >= 1000000
ORDER BY sum_insured DESC, policy_id ASC;`,
    explanation: "**How it works:** Filters high-cover policies.\n**Why:** ₹10L+ policies are high-LTV cohorts in health insurance.\n**Concept:** Basic `WHERE` + multi-column `ORDER BY`."
  },
  {
    id: 77,
    title: "Gross Written Premium (GWP) by Plan",
    domain: "insurance",
    difficulty: "Basic",
    concept: "GROUP BY + SUM/AVG",
    prompt: "For each `plan_name` in `policies`, compute `policy_count`, `total_gwp` (sum of `annual_premium`), and `avg_premium` (rounded to 0 decimals), ordered by `total_gwp` descending.",
    hint: "Group by `plan_name`.",
    solution: `SELECT plan_name,
       COUNT(*) AS policy_count,
       SUM(annual_premium) AS total_gwp,
       ROUND(AVG(annual_premium), 0) AS avg_premium
FROM policies
GROUP BY plan_name
ORDER BY total_gwp DESC;`,
    explanation: "**How it works:** Aggregates policy count and Gross Written Premium (GWP) by product tier.\n**Why:** GWP is the primary top-line revenue metric in insurance.\n**Concept:** `GROUP BY` product mix."
  },
  {
    id: 78,
    title: "Policy Renewal Rate by Plan",
    domain: "insurance",
    difficulty: "Intermediate",
    concept: "AVG of Binary Flag",
    prompt: "Since `is_renewed` is `1` (renewed) or `0` (lapsed), calculate `total_policies`, `renewed_count`, and `renewal_rate_pct` (rounded to 2 decimals) per `plan_name`, ordered by `renewal_rate_pct` descending.",
    hint: "Use `ROUND(AVG(is_renewed) * 100.0, 2)` or `SUM(is_renewed) * 100.0 / COUNT(*)`.",
    solution: `SELECT plan_name,
       COUNT(*) AS total_policies,
       SUM(is_renewed) AS renewed_count,
       ROUND(AVG(is_renewed) * 100.0, 2) AS renewal_rate_pct
FROM policies
GROUP BY plan_name
ORDER BY renewal_rate_pct DESC;`,
    explanation: "**How it works:** Taking `AVG()` of a `0/1` column directly yields the proportion of `1`s!\n**Why:** Insurance profitability depends heavily on Year-2+ renewals because Year-1 acquisition costs are high.\n**Concept:** Binary flag `AVG()` shortcut."
  },
  {
    id: 79,
    title: "Claims Settlement Breakdown by Status",
    domain: "insurance",
    difficulty: "Basic",
    concept: "GROUP BY",
    prompt: "Group `claims` by `claim_status` and return `claim_count`, `total_claimed`, and `total_approved`, ordered by `claim_count` descending.",
    hint: "Group by `claim_status`.",
    solution: `SELECT claim_status,
       COUNT(*) AS claim_count,
       SUM(claimed_amount) AS total_claimed,
       SUM(approved_amount) AS total_approved
FROM claims
GROUP BY claim_status
ORDER BY claim_count DESC;`,
    explanation: "**How it works:** Summarizes claim volume and amounts by operational status.\n**Why:** Ops teams track `Under_Review` backlog and `Rejected` volume daily.\n**Concept:** `GROUP BY` status summary."
  },
  {
    id: 80,
    title: "Claim Approval Ratio (Approved vs Claimed)",
    domain: "insurance",
    difficulty: "Intermediate",
    concept: "WHERE + Ratio",
    prompt: "For `'Settled'` claims only, compute `total_claimed`, `total_approved`, and `approval_pct` (`total_approved * 100.0 / total_claimed`, rounded to 2 decimals) by `claim_type` (`Cashless` vs `Reimbursement`).",
    hint: "Filter `claim_status = 'Settled'` and group by `claim_type`.",
    solution: `SELECT claim_type,
       COUNT(*) AS settled_claims,
       SUM(claimed_amount) AS total_claimed,
       SUM(approved_amount) AS total_approved,
       ROUND(SUM(approved_amount) * 100.0 / SUM(claimed_amount), 2) AS approval_pct
FROM claims
WHERE claim_status = 'Settled'
GROUP BY claim_type;`,
    explanation: "**How it works:** Compares hospital bill vs insurer-approved payout for settled claims.\n**Why:** Cashless claims typically have standardized network tariffs, while Reimbursement claims may have non-payable deductions.\n**Concept:** Filtered ratio aggregation."
  },
  {
    id: 81,
    title: "Claim Settlement Turnaround Time (TAT)",
    domain: "insurance",
    difficulty: "Intermediate",
    concept: "JULIANDAY + AVG",
    prompt: "For `'Settled'` claims, calculate the settlement TAT in days (`JULIANDAY(settled_date) - JULIANDAY(filed_date)`). Return `avg_tat_days` (rounded to 2 decimals), `min_tat_days`, and `max_tat_days` per `claim_type`.",
    hint: "Filter `claim_status = 'Settled'` and group by `claim_type`.",
    solution: `SELECT claim_type,
       ROUND(AVG(JULIANDAY(settled_date) - JULIANDAY(filed_date)), 2) AS avg_tat_days,
       CAST(MIN(JULIANDAY(settled_date) - JULIANDAY(filed_date)) AS INTEGER) AS min_tat_days,
       CAST(MAX(JULIANDAY(settled_date) - JULIANDAY(filed_date)) AS INTEGER) AS max_tat_days
FROM claims
WHERE claim_status = 'Settled'
GROUP BY claim_type;`,
    explanation: "**How it works:** Computes settlement speed per claim type.\n**Why:** Fast claim TAT (especially < 4 hours / < 5 days) is a major customer trust driver in health insurance.\n**Concept:** Date diff statistics."
  },
  {
    id: 82,
    title: "Incurred Claim Ratio (ICR) by Plan",
    domain: "insurance",
    difficulty: "Advanced",
    concept: "CTE + Loss Ratio (ICR)",
    prompt: "Calculate the Incurred Claim Ratio (`icr_pct` = `total_approved_claims * 100.0 / total_premium`, rounded to 2 decimals) for each `plan_name`. Include all plans even if they have 0 claims. Order by `icr_pct` descending.",
    hint: "Aggregate `annual_premium` per `plan_name` in one CTE (or join carefully without double-counting premiums when a policy has multiple claims!).",
    solution: `WITH plan_premiums AS (
  SELECT plan_name, SUM(annual_premium) AS total_premium
  FROM policies
  GROUP BY plan_name
),
plan_claims AS (
  SELECT p.plan_name, COALESCE(SUM(c.approved_amount), 0) AS total_approved
  FROM policies p
  LEFT JOIN claims c ON p.policy_id = c.policy_id AND c.claim_status = 'Settled'
  GROUP BY p.plan_name
)
SELECT pp.plan_name,
       pp.total_premium,
       pc.total_approved,
       ROUND(pc.total_approved * 100.0 / pp.total_premium, 2) AS icr_pct
FROM plan_premiums pp
JOIN plan_claims pc ON pp.plan_name = pc.plan_name
ORDER BY icr_pct DESC;`,
    explanation: "**How it works:** Policy `506` has TWO claims (`9005` and `9006`). If you joined `policies` to `claims` and summed `annual_premium` directly, `506`'s premium would be **double-counted**! Separating `plan_premiums` and `plan_claims` into two CTEs avoids this classic fan-out bug.\n**Why:** ICR (Claims / Premium) > 100% means the plan is losing money.\n**Concept:** Fan-out prevention using separate CTEs."
  },
  {
    id: 83,
    title: "Policies With Multiple Claims",
    domain: "insurance",
    difficulty: "Intermediate",
    concept: "JOIN + HAVING",
    prompt: "Find policies that have filed more than 1 claim. Return `policy_id`, `customer_name`, `plan_name`, `claim_count`, and `total_claimed`.",
    hint: "Join `policies` and `claims`, group by policy, and filter `HAVING COUNT(*) > 1`.",
    solution: `SELECT p.policy_id,
       p.customer_name,
       p.plan_name,
       COUNT(c.claim_id) AS claim_count,
       SUM(c.claimed_amount) AS total_claimed
FROM policies p
JOIN claims c ON p.policy_id = c.policy_id
GROUP BY p.policy_id, p.customer_name, p.plan_name
HAVING COUNT(c.claim_id) > 1;`,
    explanation: "**How it works:** Groups claims by policy and filters for repeat claimants.\n**Why:** Repeat claims in a single policy year affect renewal underwriting and NCB (No-Claim Bonus).\n**Concept:** `JOIN` + `HAVING`."
  },
  {
    id: 84,
    title: "Policies With Zero Claims (No-Claim Bonus Eligible)",
    domain: "insurance",
    difficulty: "Intermediate",
    concept: "LEFT JOIN Anti-Join",
    prompt: "Find all policies that have zero claims in `claims`. Return `policy_id`, `customer_name`, `plan_name`, `annual_premium`.",
    hint: "Use `LEFT JOIN claims` and `WHERE c.claim_id IS NULL`.",
    solution: `SELECT p.policy_id, p.customer_name, p.plan_name, p.annual_premium
FROM policies p
LEFT JOIN claims c ON p.policy_id = c.policy_id
WHERE c.claim_id IS NULL
ORDER BY p.policy_id;`,
    explanation: "**How it works:** Identifies claim-free policies.\n**Why:** Claim-free customers earn No-Claim Bonus (NCB) increases in sum insured upon renewal.\n**Concept:** `LEFT JOIN` anti-join."
  },
  {
    id: 85,
    title: "Hospital Leaderboard by Settled Payout",
    domain: "insurance",
    difficulty: "Basic",
    concept: "GROUP BY + ORDER BY",
    prompt: "Rank hospitals by total `approved_amount` for `'Settled'` claims. Return `hospital_name`, `claim_count`, `total_approved`, ordered by `total_approved` descending.",
    hint: "Filter `claim_status = 'Settled'` and group by `hospital_name`.",
    solution: `SELECT hospital_name,
       COUNT(*) AS claim_count,
       SUM(approved_amount) AS total_approved
FROM claims
WHERE claim_status = 'Settled'
GROUP BY hospital_name
ORDER BY total_approved DESC;`,
    explanation: "**How it works:** Aggregates settled payouts per hospital.\n**Why:** Used by provider-network teams to negotiate volume discounts with top hospitals.\n**Concept:** Filtered `GROUP BY`."
  },
  {
    id: 86,
    title: "Sum Insured Utilization Percentage",
    domain: "insurance",
    difficulty: "Advanced",
    concept: "CTE + Utilization Ratio",
    prompt: "For each policy that has `'Settled'` claims, compute `total_approved` and `utilization_pct` (`total_approved * 100.0 / sum_insured`, rounded to 2 decimals). Return `policy_id`, `customer_name`, `sum_insured`, `total_approved`, `utilization_pct`, ordered by `utilization_pct` descending.",
    hint: "Sum `approved_amount` per `policy_id` first (or join and group by `p.policy_id, p.customer_name, p.sum_insured`).",
    solution: `SELECT p.policy_id,
       p.customer_name,
       p.sum_insured,
       SUM(c.approved_amount) AS total_approved,
       ROUND(SUM(c.approved_amount) * 100.0 / p.sum_insured, 2) AS utilization_pct
FROM policies p
JOIN claims c ON p.policy_id = c.policy_id
WHERE c.claim_status = 'Settled'
GROUP BY p.policy_id, p.customer_name, p.sum_insured
ORDER BY utilization_pct DESC;`,
    explanation: "**How it works:** Sums all settled claims for a policy before dividing by `p.sum_insured`.\n**Why:** Shows how close a policyholder is to exhausting their annual cover.\n**Concept:** Multi-row child sum divided by parent attribute."
  },
  {
    id: 87,
    title: "City-Level Renewal & Premium Summary",
    domain: "insurance",
    difficulty: "Intermediate",
    concept: "GROUP BY + Multiple Metrics",
    prompt: "For each `city` in `policies`, compute `policies_sold`, `total_gwp`, and `renewal_rate_pct` (rounded to 2 decimals), ordered by `total_gwp` descending.",
    hint: "Group `policies` by `city`.",
    solution: `SELECT city,
       COUNT(*) AS policies_sold,
       SUM(annual_premium) AS total_gwp,
       ROUND(AVG(is_renewed) * 100.0, 2) AS renewal_rate_pct
FROM policies
GROUP BY city
ORDER BY total_gwp DESC;`,
    explanation: "**How it works:** Profiles geographic performance on both acquisition (GWP) and retention (renewal rate).\n**Why:** Regional pricing & marketing allocation.\n**Concept:** Multi-metric `GROUP BY`."
  },
  {
    id: 88,
    title: "Claims Exceeding 15x Annual Premium",
    domain: "insurance",
    difficulty: "Intermediate",
    concept: "JOIN + Computed Filter",
    prompt: "Find individual claims where `claimed_amount > 15 * annual_premium`. Return `claim_id`, `policy_id`, `customer_name`, `annual_premium`, `claimed_amount`, `claim_status`.",
    hint: "Join `claims` and `policies` and filter `c.claimed_amount > 15 * p.annual_premium`.",
    solution: `SELECT c.claim_id,
       c.policy_id,
       p.customer_name,
       p.annual_premium,
       c.claimed_amount,
       c.claim_status
FROM claims c
JOIN policies p ON c.policy_id = p.policy_id
WHERE c.claimed_amount > 15 * p.annual_premium
ORDER BY c.claimed_amount DESC;`,
    explanation: "**How it works:** Flags high-severity claims relative to premium paid.\n**Why:** Actuarial & fraud teams review high severity-to-premium outliers.\n**Concept:** `JOIN` with cross-table arithmetic filter."
  },
  {
    id: 89,
    title: "Running Total of Settled Claims Over Time",
    domain: "insurance",
    difficulty: "Advanced",
    concept: "Window SUM() OVER",
    prompt: "For `'Settled'` claims ordered by `settled_date`, `claim_id`, compute the running cumulative payout (`cumulative_payout`). Return `claim_id`, `settled_date`, `approved_amount`, `cumulative_payout`.",
    hint: "Filter `claim_status = 'Settled'` and use `SUM(approved_amount) OVER (ORDER BY settled_date, claim_id)`.",
    solution: `SELECT claim_id,
       settled_date,
       approved_amount,
       SUM(approved_amount) OVER (ORDER BY settled_date, claim_id) AS cumulative_payout
FROM claims
WHERE claim_status = 'Settled'
ORDER BY settled_date, claim_id;`,
    explanation: "**How it works:** Tracks cumulative cash outflow for settled claims chronologically.\n**Why:** Treasury teams monitor cumulative claim payouts against reserves.\n**Concept:** Running total window function."
  },
  {
    id: 90,
    title: "Top Claim per Plan Type",
    domain: "insurance",
    difficulty: "Advanced",
    concept: "CTE + DENSE_RANK()",
    prompt: "Find the largest claim (by `claimed_amount`) within each `plan_name`. Return `plan_name`, `claim_id`, `hospital_name`, `claimed_amount`.",
    hint: "Join `claims` and `policies`, rank with `DENSE_RANK() OVER (PARTITION BY p.plan_name ORDER BY c.claimed_amount DESC)`.",
    solution: `WITH ranked_claims AS (
  SELECT p.plan_name,
         c.claim_id,
         c.hospital_name,
         c.claimed_amount,
         DENSE_RANK() OVER (PARTITION BY p.plan_name ORDER BY c.claimed_amount DESC) AS rnk
  FROM claims c
  JOIN policies p ON c.policy_id = p.policy_id
)
SELECT plan_name, claim_id, hospital_name, claimed_amount
FROM ranked_claims
WHERE rnk = 1
ORDER BY claimed_amount DESC;`,
    explanation: "**How it works:** Partitions by `plan_name` and selects rank 1.\n**Why:** Identifies peak claim severity per product tier.\n**Concept:** Top-1 per group with `DENSE_RANK()`."
  },
  {
    id: 91,
    title: "Premium Per Lakh of Sum Insured",
    domain: "insurance",
    difficulty: "Intermediate",
    concept: "Pricing Metric",
    prompt: "Calculate the effective rate per ₹1,00,000 of cover (`rate_per_lakh` = `annual_premium / (sum_insured / 100000.0)`, rounded to 2 decimals) for each policy, ordered by `rate_per_lakh` descending.",
    hint: "Compute `ROUND(annual_premium * 100000.0 / sum_insured, 2)`.",
    solution: `SELECT policy_id,
       customer_name,
       plan_name,
       sum_insured,
       annual_premium,
       ROUND(annual_premium * 100000.0 / sum_insured, 2) AS rate_per_lakh
FROM policies
ORDER BY rate_per_lakh DESC, policy_id ASC;`,
    explanation: "**How it works:** Normalizes premium across different sum-insured tiers.\n**Why:** Standardizes pricing comparison across ₹5L, ₹10L, and ₹20L policies.\n**Concept:** Normalized unit-pricing metric."
  },
  {
    id: 92,
    title: "Average TAT vs Overall Average TAT",
    domain: "insurance",
    difficulty: "Advanced",
    concept: "Window AVG() OVER ()",
    prompt: "For each `'Settled'` claim, show `claim_id`, `claim_type`, `tat_days` (`settled_date - filed_date`), and `overall_avg_tat` (rounded to 2 decimals) across all settled claims. Return only claims where `tat_days > overall_avg_tat`.",
    hint: "Compute `tat_days` and `AVG(tat_days) OVER ()` in a CTE, then filter `tat_days > overall_avg_tat`.",
    solution: `WITH tat_cte AS (
  SELECT claim_id,
         claim_type,
         CAST(JULIANDAY(settled_date) - JULIANDAY(filed_date) AS INTEGER) AS tat_days
  FROM claims
  WHERE claim_status = 'Settled'
),
with_avg AS (
  SELECT claim_id,
         claim_type,
         tat_days,
         ROUND(AVG(tat_days) OVER (), 2) AS overall_avg_tat
  FROM tat_cte
)
SELECT claim_id, claim_type, tat_days, overall_avg_tat
FROM with_avg
WHERE tat_days > overall_avg_tat
ORDER BY tat_days DESC;`,
    explanation: "**How it works:** `AVG(tat_days) OVER ()` computes the global average without collapsing rows, allowing row-level SLA breach filtering.\n**Why:** Flags slow-settled claims for root-cause audit.\n**Concept:** Global window average."
  },
  {
    id: 93,
    title: "Claims Filed Within 180 Days of Policy Start",
    domain: "insurance",
    difficulty: "Intermediate",
    concept: "Early Claim Detection",
    prompt: "Identify claims filed within 180 days of `policies.start_date` (early claims). Return `claim_id`, `policy_id`, `start_date`, `filed_date`, and `days_since_start`.",
    hint: "Join `claims` and `policies` and filter `JULIANDAY(c.filed_date) - JULIANDAY(p.start_date) <= 180`.",
    solution: `SELECT c.claim_id,
       c.policy_id,
       p.start_date,
       c.filed_date,
       CAST(JULIANDAY(c.filed_date) - JULIANDAY(p.start_date) AS INTEGER) AS days_since_start
FROM claims c
JOIN policies p ON c.policy_id = p.policy_id
WHERE JULIANDAY(c.filed_date) - JULIANDAY(p.start_date) <= 180
ORDER BY days_since_start ASC;`,
    explanation: "**How it works:** Measures days elapsed between policy inception and claim filing.\n**Why:** Early claims (within 30–180 days) are a key fraud/pre-existing-disease check in health insurance.\n**Concept:** Cross-table date difference filter."
  },
  {
    id: 94,
    title: "Renewal Rate: Claimants vs Non-Claimants",
    domain: "insurance",
    difficulty: "Advanced",
    concept: "CTE + Behavioral Segmentation",
    prompt: "Compare renewal rates between policies that filed at least 1 claim (`Had_Claim`) vs policies with 0 claims (`No_Claim`). Return `claim_segment`, `policy_count`, and `renewal_rate_pct` (rounded to 2 decimals).",
    hint: "Use `EXISTS` (or `LEFT JOIN` + `DISTINCT`) to tag each policy as `Had_Claim` or `No_Claim`, then group.",
    solution: `WITH policy_seg AS (
  SELECT p.policy_id,
         p.is_renewed,
         CASE
           WHEN EXISTS (SELECT 1 FROM claims c WHERE c.policy_id = p.policy_id) THEN 'Had_Claim'
           ELSE 'No_Claim'
         END AS claim_segment
  FROM policies p
)
SELECT claim_segment,
       COUNT(*) AS policy_count,
       ROUND(AVG(is_renewed) * 100.0, 2) AS renewal_rate_pct
FROM policy_seg
GROUP BY claim_segment
ORDER BY renewal_rate_pct DESC;`,
    explanation: "**How it works:** `EXISTS` tags each policy cleanly at the policy grain without duplicating rows.\n**Why:** Shows whether a positive claim experience increases renewal propensity.\n**Concept:** `EXISTS` segmentation + `GROUP BY`."
  },
  {
    id: 95,
    title: "Deduction Amount per Settled Claim",
    domain: "insurance",
    difficulty: "Basic",
    concept: "Computed Columns + Sorting",
    prompt: "For `'Settled'` claims, calculate `deduction_amount` (`claimed_amount - approved_amount`) and `deduction_pct` (rounded to 2 decimals). Order by `deduction_amount` descending.",
    hint: "Filter `claim_status = 'Settled'` and compute `claimed_amount - approved_amount`.",
    solution: `SELECT claim_id,
       hospital_name,
       claimed_amount,
       approved_amount,
       (claimed_amount - approved_amount) AS deduction_amount,
       ROUND((claimed_amount - approved_amount) * 100.0 / claimed_amount, 2) AS deduction_pct
FROM claims
WHERE claim_status = 'Settled'
ORDER BY deduction_amount DESC;`,
    explanation: "**How it works:** Computes absolute and percentage deductions on hospital bills.\n**Why:** High deductions often drive customer support escalations and low CSAT.\n**Concept:** Arithmetic expressions in `SELECT`."
  },
  {
    id: 96,
    title: "Policies Expiring in Q1 2025",
    domain: "insurance",
    difficulty: "Basic",
    concept: "BETWEEN Date Range",
    prompt: "Find all policies whose `end_date` falls in Q1 2025 (`'2025-01-01'` to `'2025-03-31'`). Return `policy_id`, `customer_name`, `plan_name`, `end_date`, `is_renewed`.",
    hint: "Use `end_date BETWEEN '2025-01-01' AND '2025-03-31'`.",
    solution: `SELECT policy_id, customer_name, plan_name, end_date, is_renewed
FROM policies
WHERE end_date BETWEEN '2025-01-01' AND '2025-03-31'
ORDER BY end_date;`,
    explanation: "**How it works:** `BETWEEN` is inclusive on both endpoints for ISO `YYYY-MM-DD` strings.\n**Why:** Renewal reminder campaigns target policies expiring in the upcoming quarter.\n**Concept:** `BETWEEN` date filtering."
  },
  {
    id: 97,
    title: "Rank Policies by Annual Premium Within City",
    domain: "insurance",
    difficulty: "Advanced",
    concept: "ROW_NUMBER() Partitioned",
    prompt: "Rank policies within each `city` by `annual_premium` descending. Return `city`, `policy_id`, `customer_name`, `annual_premium`, and `city_rank`.",
    hint: "Use `ROW_NUMBER() OVER (PARTITION BY city ORDER BY annual_premium DESC, policy_id ASC)`.",
    solution: `SELECT city,
       policy_id,
       customer_name,
       annual_premium,
       ROW_NUMBER() OVER (PARTITION BY city ORDER BY annual_premium DESC, policy_id ASC) AS city_rank
FROM policies
ORDER BY city, city_rank;`,
    explanation: "**How it works:** Ranks policyholders within each city.\n**Why:** Useful for regional VIP customer lists.\n**Concept:** Partitioned `ROW_NUMBER()`."
  },
  {
    id: 98,
    title: "2-Claim Moving Average of Claimed Amount",
    domain: "insurance",
    difficulty: "Advanced",
    concept: "Window Frame (ROWS BETWEEN)",
    prompt: "Order all claims by `filed_date`, `claim_id` and compute a 2-claim moving average of `claimed_amount` (current + 1 preceding row), rounded to 0 decimals (`moving_avg_claim`).",
    hint: "Use `ROUND(AVG(claimed_amount) OVER (ORDER BY filed_date, claim_id ROWS BETWEEN 1 PRECEDING AND CURRENT ROW), 0)`.",
    solution: `SELECT claim_id,
       filed_date,
       claimed_amount,
       ROUND(
         AVG(claimed_amount) OVER (
           ORDER BY filed_date, claim_id
           ROWS BETWEEN 1 PRECEDING AND CURRENT ROW
         ),
         0
       ) AS moving_avg_claim
FROM claims
ORDER BY filed_date, claim_id;`,
    explanation: "**How it works:** Averages the current claim with the immediately preceding claim.\n**Why:** Smooths claim severity trends.\n**Concept:** `ROWS BETWEEN 1 PRECEDING AND CURRENT ROW`."
  },
  {
    id: 99,
    title: "Premium Contribution % by Plan",
    domain: "insurance",
    difficulty: "Advanced",
    concept: "Window Grand Total Share",
    prompt: "Compute each `plan_name`'s `total_gwp` and its percentage share of total company GWP (`gwp_share_pct`, rounded to 2 decimals), ordered by `gwp_share_pct` descending.",
    hint: "Use `SUM(annual_premium) * 100.0 / SUM(SUM(annual_premium)) OVER ()`.",
    solution: `SELECT plan_name,
       SUM(annual_premium) AS total_gwp,
       ROUND(SUM(annual_premium) * 100.0 / SUM(SUM(annual_premium)) OVER (), 2) AS gwp_share_pct
FROM policies
GROUP BY plan_name
ORDER BY gwp_share_pct DESC;`,
    explanation: "**How it works:** Computes product-mix revenue share in a single query.\n**Why:** Shows which plan tier drives the bulk of insurance revenue.\n**Concept:** Grouped sum divided by window grand total."
  },
  {
    id: 100,
    title: "Customer-Level Net Insurance Margin",
    domain: "insurance",
    difficulty: "Advanced",
    concept: "LEFT JOIN + Net Margin",
    prompt: "For every policy, calculate `net_margin` (`annual_premium - COALESCE(SUM(settled_approved_amount), 0)`). Return `policy_id`, `customer_name`, `annual_premium`, `total_approved_claims`, `net_margin`, ordered by `net_margin` ascending (worst loss-makers first).",
    hint: "Left join `policies` to `claims` with `c.claim_status = 'Settled'` in the `ON` clause, group by policy.",
    solution: `SELECT p.policy_id,
       p.customer_name,
       p.annual_premium,
       COALESCE(SUM(c.approved_amount), 0) AS total_approved_claims,
       p.annual_premium - COALESCE(SUM(c.approved_amount), 0) AS net_margin
FROM policies p
LEFT JOIN claims c
  ON p.policy_id = c.policy_id
 AND c.claim_status = 'Settled'
GROUP BY p.policy_id, p.customer_name, p.annual_premium
ORDER BY net_margin ASC;`,
    explanation: "**How it works:** Computes unit profitability per policy.\n**Why:** Insurance works on risk pooling: most policies have positive margin to subsidize the few high-claim policies.\n**Concept:** `LEFT JOIN` + `COALESCE` + unit economics."
  }
);
