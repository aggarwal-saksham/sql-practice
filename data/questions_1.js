window.QUESTIONS = window.QUESTIONS || [];

window.QUESTIONS.push(
  // ==================== 1-25: LENDING (BASIC -> ADVANCED) ====================
  {
    id: 1,
    title: "Verified Salaried Customers",
    domain: "lending",
    difficulty: "Basic",
    concept: "SELECT & WHERE Filtering",
    prompt: "List `customer_id`, `full_name`, `city`, and `monthly_income` for all customers who are `'Salaried'` and have `kyc_status = 'Verified'`, ordered by `monthly_income` descending.",
    hint: "Combine two conditions with AND in the WHERE clause and sort with ORDER BY ... DESC.",
    solution: `SELECT customer_id, full_name, city, monthly_income
FROM customers
WHERE employment_type = 'Salaried'
  AND kyc_status = 'Verified'
ORDER BY monthly_income DESC;`,
    explanation: "**How it works:** `WHERE` filters rows matching both `employment_type = 'Salaried'` and `kyc_status = 'Verified'`. `ORDER BY monthly_income DESC` ranks highest earners first.\n**Why:** In lending underwriting, salaried + KYC-verified users are the primary low-friction segment for instant Cash Loans.\n**Concept:** Basic row filtering (`WHERE` + `AND`) and sorting (`ORDER BY`)."
  },
  {
    id: 2,
    title: "High Credit Score Customers in Metro Cities",
    domain: "lending",
    difficulty: "Basic",
    concept: "IN & Comparison Operators",
    prompt: "Find all customers living in `'Bengaluru'`, `'Mumbai'`, or `'Hyderabad'` with a `credit_score` of 750 or higher. Return `customer_id`, `full_name`, `city`, `credit_score` sorted by `credit_score` descending.",
    hint: "Use `city IN (...)` and `credit_score >= 750`.",
    solution: `SELECT customer_id, full_name, city, credit_score
FROM customers
WHERE city IN ('Bengaluru', 'Mumbai', 'Hyderabad')
  AND credit_score >= 750
ORDER BY credit_score DESC;`,
    explanation: "**How it works:** `IN` checks membership against a list of metro cities cleanly instead of chaining multiple `OR`s.\n**Why:** Credit bureaus treat 750+ as prime creditworthiness; fintechs often target prime metro cohorts for lower-APR offers.\n**Concept:** `IN` operator and inclusive inequality `>=`."
  },
  {
    id: 3,
    title: "Distinct Loan Rejection Reasons",
    domain: "lending",
    difficulty: "Basic",
    concept: "DISTINCT & IS NOT NULL",
    prompt: "Retrieve all unique non-null `rejection_reason` values from `loan_applications`, sorted alphabetically.",
    hint: "Use `SELECT DISTINCT` and filter out NULLs with `IS NOT NULL`.",
    solution: `SELECT DISTINCT rejection_reason
FROM loan_applications
WHERE rejection_reason IS NOT NULL
ORDER BY rejection_reason ASC;`,
    explanation: "**How it works:** `IS NOT NULL` removes approved/disbursed rows where `rejection_reason` is `NULL`, and `DISTINCT` deduplicates the remaining reasons.\n**Why:** Never use `!= NULL` in SQL — `NULL` comparisons evaluate to `UNKNOWN`. Always use `IS NOT NULL`.\n**Concept:** `DISTINCT` and `NULL` handling."
  },
  {
    id: 4,
    title: "Credit Score Bucketing",
    domain: "lending",
    difficulty: "Basic",
    concept: "CASE WHEN Categorization",
    prompt: "Classify each customer into a `credit_band`: `'Prime'` (credit_score >= 750), `'Near-Prime'` (680 to 749), or `'Sub-Prime'` (< 680). Return `customer_id`, `full_name`, `credit_score`, and `credit_band`, ordered by `customer_id`.",
    hint: "Use a `CASE WHEN ... THEN ... ELSE ... END` expression.",
    solution: `SELECT customer_id,
       full_name,
       credit_score,
       CASE
         WHEN credit_score >= 750 THEN 'Prime'
         WHEN credit_score >= 680 THEN 'Near-Prime'
         ELSE 'Sub-Prime'
       END AS credit_band
FROM customers
ORDER BY customer_id;`,
    explanation: "**How it works:** `CASE` evaluates conditions top-to-bottom and returns the first match.\n**Why:** Risk teams segment borrowers into credit bands to set risk-based interest rates and credit limits.\n**Concept:** Conditional logic with `CASE WHEN`."
  },
  {
    id: 5,
    title: "Top 5 Largest Disbursed Loans",
    domain: "lending",
    difficulty: "Basic",
    concept: "ORDER BY & LIMIT",
    prompt: "Find the top 5 largest loans by `principal_amount`. Return `loan_id`, `customer_id`, `product_type`, `principal_amount`, and `interest_rate`.",
    hint: "Sort by `principal_amount DESC` and use `LIMIT 5`.",
    solution: `SELECT loan_id, customer_id, product_type, principal_amount, interest_rate
FROM loans
ORDER BY principal_amount DESC
LIMIT 5;`,
    explanation: "**How it works:** `ORDER BY principal_amount DESC` puts the largest loans first; `LIMIT 5` returns only the first 5 rows.\n**Why:** Concentration risk checks often inspect the largest individual exposures in the loan book.\n**Concept:** `ORDER BY` + `LIMIT`."
  },
  {
    id: 6,
    title: "Total Disbursed Principal by Product Type",
    domain: "lending",
    difficulty: "Basic",
    concept: "GROUP BY & Aggregates",
    prompt: "Calculate the total number of loans (`loan_count`), total disbursed `principal_amount` (`total_principal`), and average `interest_rate` (rounded to 2 decimals, `avg_rate`) for each `product_type`.",
    hint: "Group by `product_type` and use `COUNT(*)`, `SUM()`, `ROUND(AVG(), 2)`.",
    solution: `SELECT product_type,
       COUNT(*) AS loan_count,
       SUM(principal_amount) AS total_principal,
       ROUND(AVG(interest_rate), 2) AS avg_rate
FROM loans
GROUP BY product_type;`,
    explanation: "**How it works:** `GROUP BY product_type` collapses rows into one row per product (`Cash Loan`, `Home Loan`) and computes aggregate metrics.\n**Why:** Cash Loans have smaller ticket sizes and higher rates, while Home Loans have large principal and lower rates.\n**Concept:** `GROUP BY` with `COUNT`, `SUM`, `AVG`, `ROUND`."
  },
  {
    id: 7,
    title: "Application Stage Funnel Counts",
    domain: "lending",
    difficulty: "Basic",
    concept: "GROUP BY & Sorting",
    prompt: "Count how many `loan_applications` are currently in each `stage`, ordered by `app_count` descending.",
    hint: "Group by `stage` and order by the count alias descending.",
    solution: `SELECT stage, COUNT(*) AS app_count
FROM loan_applications
GROUP BY stage
ORDER BY app_count DESC;`,
    explanation: "**How it works:** Groups all applications by their current `stage` and counts rows per stage.\n**Why:** Funnel stage distribution is the first health check for underwriting bottlenecks.\n**Concept:** Frequency distribution via `GROUP BY`."
  },
  {
    id: 8,
    title: "Cities with Multiple Customers",
    domain: "lending",
    difficulty: "Basic",
    concept: "HAVING Clause",
    prompt: "Find cities that have at least 2 customers in the `customers` table. Return `city` and `customer_count`, ordered by `customer_count` descending, then `city` ascending.",
    hint: "Filter aggregated groups using `HAVING COUNT(*) >= 2`.",
    solution: `SELECT city, COUNT(*) AS customer_count
FROM customers
GROUP BY city
HAVING COUNT(*) >= 2
ORDER BY customer_count DESC, city ASC;`,
    explanation: "**How it works:** `WHERE` filters rows *before* grouping; `HAVING` filters groups *after* `GROUP BY`.\n**Why:** Multi-level sorting (`ORDER BY customer_count DESC, city ASC`) ensures deterministic tie-breaking.\n**Concept:** `HAVING` vs `WHERE`."
  },
  {
    id: 9,
    title: "Customer Loan Details (INNER JOIN)",
    domain: "lending",
    difficulty: "Intermediate",
    concept: "INNER JOIN",
    prompt: "Join `loans` with `customers` to display `loan_id`, `full_name`, `city`, `product_type`, `principal_amount`, and `loan_status` for all `'NPA'` or `'Written_Off'` loans, ordered by `loan_id`.",
    hint: "Join on `loans.customer_id = customers.customer_id` and filter `loan_status IN ('NPA', 'Written_Off')`.",
    solution: `SELECT l.loan_id, c.full_name, c.city, l.product_type, l.principal_amount, l.loan_status
FROM loans l
INNER JOIN customers c ON l.customer_id = c.customer_id
WHERE l.loan_status IN ('NPA', 'Written_Off')
ORDER BY l.loan_id;`,
    explanation: "**How it works:** `INNER JOIN` matches each loan to its borrower's profile.\n**Why:** NPA (Non-Performing Asset, 90+ days overdue) and Written-Off accounts are tracked closely by Risk & Collections.\n**Concept:** `INNER JOIN` with table aliases."
  },
  {
    id: 10,
    title: "Customers Without Any Loan Applications",
    domain: "lending",
    difficulty: "Intermediate",
    concept: "LEFT JOIN & Anti-Join",
    prompt: "Find customers who have never submitted a loan application. Return `customer_id`, `full_name`, `signup_date`, and `kyc_status`.",
    hint: "Use `LEFT JOIN loan_applications` and filter `WHERE la.app_id IS NULL`.",
    solution: `SELECT c.customer_id, c.full_name, c.signup_date, c.kyc_status
FROM customers c
LEFT JOIN loan_applications la ON c.customer_id = la.customer_id
WHERE la.app_id IS NULL
ORDER BY c.customer_id;`,
    explanation: "**How it works:** `LEFT JOIN` keeps all customers; those without applications have `NULL` in `la.app_id`. Filtering `IS NULL` yields non-applicants.\n**Why:** Identifying signed-up users who haven't applied helps Growth teams trigger activation nudges.\n**Concept:** Anti-join pattern using `LEFT JOIN ... WHERE ... IS NULL`."
  },
  {
    id: 11,
    title: "Cash Loan Approval Rate by Employment Type",
    domain: "lending",
    difficulty: "Intermediate",
    concept: "Conditional Aggregation & JOIN",
    prompt: "For `'Cash Loan'` applications only, calculate per `employment_type`: `total_apps`, `disbursed_apps` (stage = 'Disbursed'), and `disbursal_rate_pct` (percentage rounded to 2 decimals). Order by `disbursal_rate_pct` descending.",
    hint: "Use `SUM(CASE WHEN la.stage = 'Disbursed' THEN 1 ELSE 0 END) * 100.0 / COUNT(*)`.",
    solution: `SELECT c.employment_type,
       COUNT(*) AS total_apps,
       SUM(CASE WHEN la.stage = 'Disbursed' THEN 1 ELSE 0 END) AS disbursed_apps,
       ROUND(SUM(CASE WHEN la.stage = 'Disbursed' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) AS disbursal_rate_pct
FROM loan_applications la
JOIN customers c ON la.customer_id = c.customer_id
WHERE la.product_type = 'Cash Loan'
GROUP BY c.employment_type
ORDER BY disbursal_rate_pct DESC;`,
    explanation: "**How it works:** Multiplying by `100.0` avoids integer division in SQLite. Conditional `SUM(CASE WHEN ...)` counts only disbursed rows inside the group.\n**Why:** Comparing disbursal rates across Salaried vs Self-Employed vs Gig_Worker reveals underwriting friction.\n**Concept:** Conditional aggregation and avoiding integer division."
  },
  {
    id: 12,
    title: "Loan Repayment Collection Efficiency",
    domain: "lending",
    difficulty: "Intermediate",
    concept: "Aggregation & Ratio",
    prompt: "For each `loan_id` in `repayments`, compute `total_due` (sum of `emi_amount`), `total_collected` (sum of `paid_amount`), and `collection_pct` (rounded to 2 decimals). Return only loans where `collection_pct < 100`, ordered by `collection_pct` ascending.",
    hint: "Use `HAVING ROUND(SUM(paid_amount) * 100.0 / SUM(emi_amount), 2) < 100`.",
    solution: `SELECT loan_id,
       SUM(emi_amount) AS total_due,
       SUM(paid_amount) AS total_collected,
       ROUND(SUM(paid_amount) * 100.0 / SUM(emi_amount), 2) AS collection_pct
FROM repayments
GROUP BY loan_id
HAVING ROUND(SUM(paid_amount) * 100.0 / SUM(emi_amount), 2) < 100
ORDER BY collection_pct ASC;`,
    explanation: "**How it works:** Aggregates billed vs collected amounts per loan and filters under-collected loans via `HAVING`.\n**Why:** Collection Efficiency (`Collected / Billed`) is a core NBFC/fintech KPI.\n**Concept:** `GROUP BY` + `HAVING` on computed ratios."
  },
  {
    id: 13,
    title: "DPD Bucket Distribution",
    domain: "lending",
    difficulty: "Intermediate",
    concept: "CASE WHEN + GROUP BY",
    prompt: "Bucket all `repayments` rows by `dpd_days` into: `'0 (On-Time)'`, `'1-30 DPD'`, `'31-60 DPD'`, `'61-90 DPD'`, and `'90+ DPD'`. Return `dpd_bucket`, `emi_count`, and `total_emi_amount`, ordered by `emi_count` descending.",
    hint: "Write a `CASE` expression on `dpd_days` and group by that expression.",
    solution: `SELECT CASE
         WHEN dpd_days = 0 THEN '0 (On-Time)'
         WHEN dpd_days BETWEEN 1 AND 30 THEN '1-30 DPD'
         WHEN dpd_days BETWEEN 31 AND 60 THEN '31-60 DPD'
         WHEN dpd_days BETWEEN 61 AND 90 THEN '61-90 DPD'
         ELSE '90+ DPD'
       END AS dpd_bucket,
       COUNT(*) AS emi_count,
       SUM(emi_amount) AS total_emi_amount
FROM repayments
GROUP BY dpd_bucket
ORDER BY emi_count DESC;`,
    explanation: "**How it works:** SQLite allows grouping by a SELECT column alias (`dpd_bucket`).\n**Why:** Days Past Due (DPD) buckets are the universal standard for credit risk reporting (SMA-0, SMA-1, SMA-2, NPA at 90+).\n**Concept:** Derived categorical bucketing with `GROUP BY`."
  },
  {
    id: 14,
    title: "Repeat Borrowers",
    domain: "lending",
    difficulty: "Intermediate",
    concept: "Multi-Table JOIN & HAVING",
    prompt: "Identify customers who have more than 1 disbursed loan in `loans`. Return `customer_id`, `full_name`, `loan_count`, and `total_borrowed`.",
    hint: "Join `customers` and `loans`, group by customer, and filter `HAVING COUNT(*) > 1`.",
    solution: `SELECT c.customer_id,
       c.full_name,
       COUNT(l.loan_id) AS loan_count,
       SUM(l.principal_amount) AS total_borrowed
FROM customers c
JOIN loans l ON c.customer_id = l.customer_id
GROUP BY c.customer_id, c.full_name
HAVING COUNT(l.loan_id) > 1
ORDER BY loan_count DESC, c.customer_id;`,
    explanation: "**How it works:** Groups loans by customer and keeps only those with >1 loan.\n**Why:** Repeat borrowers have proven repayment behavior and much lower acquisition cost (CAC = 0).\n**Concept:** Grouping by primary key + non-aggregated attributes."
  },
  {
    id: 15,
    title: "Monthly Disbursement Trend",
    domain: "lending",
    difficulty: "Intermediate",
    concept: "STRFTIME Date Aggregation",
    prompt: "Calculate monthly loan disbursements (`disbursement_month` as `'YYYY-MM'`), `loans_disbursed`, and `total_principal` from `loans`, ordered chronologically.",
    hint: "Use `STRFTIME('%Y-%m', disbursed_date)`.",
    solution: `SELECT STRFTIME('%Y-%m', disbursed_date) AS disbursement_month,
       COUNT(*) AS loans_disbursed,
       SUM(principal_amount) AS total_principal
FROM loans
GROUP BY disbursement_month
ORDER BY disbursement_month ASC;`,
    explanation: "**How it works:** `STRFTIME('%Y-%m', disbursed_date)` extracts the `YYYY-MM` month key so all loans in the same month group together.\n**Why:** Monthly disbursement volume (AUM originations) is tracked weekly/monthly by leadership.\n**Concept:** Date truncation with `STRFTIME`."
  },
  {
    id: 16,
    title: "Time from Application to Disbursal",
    domain: "lending",
    difficulty: "Intermediate",
    concept: "JULIANDAY Date Difference",
    prompt: "For all disbursed loans, calculate the turnaround time in days (`tat_days`) between `applied_date` and `disbursed_date`. Return `loan_id`, `product_type`, `applied_date`, `disbursed_date`, and `tat_days`, ordered by `tat_days` descending.",
    hint: "Join `loans` and `loan_applications` on `app_id`, and use `CAST(JULIANDAY(l.disbursed_date) - JULIANDAY(la.applied_date) AS INTEGER)`.",
    solution: `SELECT l.loan_id,
       l.product_type,
       la.applied_date,
       l.disbursed_date,
       CAST(JULIANDAY(l.disbursed_date) - JULIANDAY(la.applied_date) AS INTEGER) AS tat_days
FROM loans l
JOIN loan_applications la ON l.app_id = la.app_id
ORDER BY tat_days DESC, l.loan_id ASC;`,
    explanation: "**How it works:** `JULIANDAY(date)` converts a date string to a continuous day number; subtracting gives exact days elapsed.\n**Why:** Instant Cash Loans aim for 1-2 days TAT, whereas Home Loans take longer due to property/legal checks.\n**Concept:** Date arithmetic in SQLite using `JULIANDAY`."
  },
  {
    id: 17,
    title: "EMI-to-Income Ratio (FOIR) per Active Loan",
    domain: "lending",
    difficulty: "Intermediate",
    concept: "Business Metric Calculation",
    prompt: "Compute the Fixed Obligation to Income Ratio (`foir_pct` = `emi_amount * 100.0 / monthly_income`, rounded to 2 decimals) for each loan in `loans`. Return `loan_id`, `full_name`, `monthly_income`, `emi_amount`, `foir_pct`, ordered by `foir_pct` descending.",
    hint: "Join `loans` with `customers` and divide `emi_amount` by `monthly_income`.",
    solution: `SELECT l.loan_id,
       c.full_name,
       c.monthly_income,
       l.emi_amount,
       ROUND(l.emi_amount * 100.0 / c.monthly_income, 2) AS foir_pct
FROM loans l
JOIN customers c ON l.customer_id = c.customer_id
ORDER BY foir_pct DESC;`,
    explanation: "**How it works:** Joins loan EMI with customer monthly income to compute FOIR percentage.\n**Why:** FOIR is a key underwriting metric; lenders typically cap FOIR at 40-55% to prevent over-leveraging.\n**Concept:** Multi-table arithmetic projection."
  },
  {
    id: 18,
    title: "Customers Earning Above Product Average",
    domain: "lending",
    difficulty: "Intermediate",
    concept: "Correlated Subquery",
    prompt: "Find loans where `principal_amount` is strictly greater than the average `principal_amount` of that same `product_type`. Return `loan_id`, `product_type`, `principal_amount` ordered by `loan_id`.",
    hint: "Use a correlated subquery in `WHERE` matching `l2.product_type = l1.product_type`.",
    solution: `SELECT l1.loan_id, l1.product_type, l1.principal_amount
FROM loans l1
WHERE l1.principal_amount > (
  SELECT AVG(l2.principal_amount)
  FROM loans l2
  WHERE l2.product_type = l1.product_type
)
ORDER BY l1.loan_id;`,
    explanation: "**How it works:** For each row `l1`, the inner subquery computes the average principal for `l1.product_type` and compares.\n**Why:** Comparing a Cash Loan against the overall portfolio average (skewed by Home Loans) would be meaningless; comparing within product type is essential.\n**Concept:** Correlated subquery."
  },
  {
    id: 19,
    title: "Running Total of Disbursed Principal",
    domain: "lending",
    difficulty: "Advanced",
    concept: "Window Function (SUM OVER)",
    prompt: "Compute the cumulative (running) total of `principal_amount` across all loans ordered by `disbursed_date` ascending, `loan_id` ascending. Return `loan_id`, `disbursed_date`, `principal_amount`, and `cumulative_principal`.",
    hint: "Use `SUM(principal_amount) OVER (ORDER BY disbursed_date, loan_id)`.",
    solution: `SELECT loan_id,
       disbursed_date,
       principal_amount,
       SUM(principal_amount) OVER (ORDER BY disbursed_date, loan_id) AS cumulative_principal
FROM loans
ORDER BY disbursed_date, loan_id;`,
    explanation: "**How it works:** `SUM(...) OVER (ORDER BY ...)` creates a running sum from the first row up to the current row. Including `loan_id` ensures deterministic tie-breaking if two loans disburse on the same date.\n**Why:** Cumulative disbursal curves track progress toward quarterly origination targets.\n**Concept:** Window aggregate with `ORDER BY`."
  },
  {
    id: 20,
    title: "Rank Loans Within Each Product Type",
    domain: "lending",
    difficulty: "Advanced",
    concept: "Window Function (DENSE_RANK)",
    prompt: "Rank loans by `principal_amount` descending within each `product_type` using `DENSE_RANK()`. Return `product_type`, `loan_id`, `principal_amount`, and `amt_rank`. Show only the top 3 ranks per product.",
    hint: "Compute `DENSE_RANK() OVER (PARTITION BY product_type ORDER BY principal_amount DESC)` inside a CTE, then filter `amt_rank <= 3`.",
    solution: `WITH ranked_loans AS (
  SELECT product_type,
         loan_id,
         principal_amount,
         DENSE_RANK() OVER (PARTITION BY product_type ORDER BY principal_amount DESC) AS amt_rank
  FROM loans
)
SELECT product_type, loan_id, principal_amount, amt_rank
FROM ranked_loans
WHERE amt_rank <= 3
ORDER BY product_type, amt_rank, loan_id;`,
    explanation: "**How it works:** `PARTITION BY product_type` resets the ranking for Cash Loan vs Home Loan. Wrapping in a CTE is required because window functions cannot appear in `WHERE`.\n**Why:** Top-N per group is one of the most frequent Data Analyst SQL interview patterns.\n**Concept:** CTE + `DENSE_RANK() OVER (PARTITION BY ...)`."
  },
  {
    id: 21,
    title: "Month-over-Month Disbursement Growth",
    domain: "lending",
    difficulty: "Advanced",
    concept: "CTE + LAG Window Function",
    prompt: "Calculate monthly `total_principal` and its Month-over-Month percentage change (`mom_growth_pct`, rounded to 2 decimals) compared to the previous month. Return `month`, `total_principal`, `prev_month_principal`, `mom_growth_pct`.",
    hint: "First aggregate by month in a CTE, then use `LAG(total_principal) OVER (ORDER BY month)`.",
    solution: `WITH monthly AS (
  SELECT STRFTIME('%Y-%m', disbursed_date) AS month,
         SUM(principal_amount) AS total_principal
  FROM loans
  GROUP BY month
)
SELECT month,
       total_principal,
       LAG(total_principal) OVER (ORDER BY month) AS prev_month_principal,
       ROUND(
         (total_principal - LAG(total_principal) OVER (ORDER BY month)) * 100.0
         / LAG(total_principal) OVER (ORDER BY month),
         2
       ) AS mom_growth_pct
FROM monthly
ORDER BY month;`,
    explanation: "**How it works:** Step 1 aggregates loans to monthly grain. Step 2 uses `LAG()` to fetch the prior month's value on the same row so growth can be computed cleanly.\n**Why:** MoM growth is the standard executive metric for tracking business velocity.\n**Concept:** Two-stage aggregation + `LAG()`."
  },
  {
    id: 22,
    title: "NPA Rate (PAR 90+) by Employment Type",
    domain: "lending",
    difficulty: "Advanced",
    concept: "CTE + Risk Metric (PAR)",
    prompt: "Compute the Portfolio at Risk (`NPA` or `Written_Off`) percentage by `principal_amount` for each `employment_type`. Return `employment_type`, `total_principal`, `bad_principal`, and `bad_rate_pct` (rounded to 2 decimals), ordered by `bad_rate_pct` descending.",
    hint: "Join `loans` and `customers`, sum total principal and conditional bad principal where `loan_status IN ('NPA', 'Written_Off')`.",
    solution: `SELECT c.employment_type,
       SUM(l.principal_amount) AS total_principal,
       SUM(CASE WHEN l.loan_status IN ('NPA', 'Written_Off') THEN l.principal_amount ELSE 0 END) AS bad_principal,
       ROUND(
         SUM(CASE WHEN l.loan_status IN ('NPA', 'Written_Off') THEN l.principal_amount ELSE 0 END) * 100.0
         / SUM(l.principal_amount),
         2
       ) AS bad_rate_pct
FROM loans l
JOIN customers c ON l.customer_id = c.customer_id
GROUP BY c.employment_type
ORDER BY bad_rate_pct DESC;`,
    explanation: "**How it works:** Weights defaults by `principal_amount` rather than loan count.\n**Why:** In lending risk, dollar/rupee-weighted NPA rate matters far more than count-weighted NPA rate because a single large default hurts more than a small one.\n**Concept:** Weighted ratio aggregation."
  },
  {
    id: 23,
    title: "First vs Latest EMI DPD per Loan",
    domain: "lending",
    difficulty: "Advanced",
    concept: "FIRST_VALUE / Conditional Aggregation",
    prompt: "For loans with at least 2 repayment records, find each loan's first EMI `dpd_days` (`first_dpd`) and latest EMI `dpd_days` (`latest_dpd`) to see if delinquency is worsening. Return `loan_id`, `emi_count`, `first_dpd`, `latest_dpd`.",
    hint: "Use `MIN(emi_number)` / `MAX(emi_number)` or `ROW_NUMBER()` in a CTE to extract first and last EMI DPD.",
    solution: `WITH ordered_emis AS (
  SELECT loan_id,
         emi_number,
         dpd_days,
         ROW_NUMBER() OVER (PARTITION BY loan_id ORDER BY emi_number ASC) AS rn_first,
         ROW_NUMBER() OVER (PARTITION BY loan_id ORDER BY emi_number DESC) AS rn_last,
         COUNT(*) OVER (PARTITION BY loan_id) AS emi_count
  FROM repayments
)
SELECT loan_id,
       MAX(emi_count) AS emi_count,
       MAX(CASE WHEN rn_first = 1 THEN dpd_days END) AS first_dpd,
       MAX(CASE WHEN rn_last = 1 THEN dpd_days END) AS latest_dpd
FROM ordered_emis
WHERE emi_count >= 2
GROUP BY loan_id
ORDER BY loan_id;`,
    explanation: "**How it works:** Dual `ROW_NUMBER()` tags both the first and last EMI per loan; `MAX(CASE WHEN ...)` pivots them onto one row per `loan_id`.\n**Why:** Comparing first vs latest DPD reveals whether a borrower is curing or rolling forward into deeper delinquency.\n**Concept:** Dual `ROW_NUMBER()` + conditional pivot."
  },
  {
    id: 24,
    title: "3-Loan Moving Average of Interest Rate",
    domain: "lending",
    difficulty: "Advanced",
    concept: "Window Frame (ROWS BETWEEN)",
    prompt: "For `'Cash Loan'`s ordered by `disbursed_date`, `loan_id`, compute a 3-loan moving average of `interest_rate` (current loan + 2 preceding loans), rounded to 2 decimals (`moving_avg_rate`).",
    hint: "Use `AVG(interest_rate) OVER (ORDER BY disbursed_date, loan_id ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)`.",
    solution: `SELECT loan_id,
       disbursed_date,
       interest_rate,
       ROUND(
         AVG(interest_rate) OVER (
           ORDER BY disbursed_date, loan_id
           ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
         ),
         2
       ) AS moving_avg_rate
FROM loans
WHERE product_type = 'Cash Loan'
ORDER BY disbursed_date, loan_id;`,
    explanation: "**How it works:** `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` restricts the window frame to at most 3 rows.\n**Why:** Moving averages smooth out noisy pricing changes across individual loans.\n**Concept:** Explicit window frame specification."
  },
  {
    id: 25,
    title: "Credit Score Quartiles (NTILE)",
    domain: "lending",
    difficulty: "Advanced",
    concept: "NTILE Window Function",
    prompt: "Divide all customers into 4 quartiles based on `credit_score` ascending (`quartile` 1 = lowest scores, 4 = highest). Then summarize each quartile with `customer_count`, `min_score`, `max_score`, and `avg_income` (rounded to 0 decimals).",
    hint: "Assign `NTILE(4) OVER (ORDER BY credit_score ASC)` in a CTE, then group by `quartile`.",
    solution: `WITH quartiles AS (
  SELECT customer_id,
         credit_score,
         monthly_income,
         NTILE(4) OVER (ORDER BY credit_score ASC) AS quartile
  FROM customers
)
SELECT quartile,
       COUNT(*) AS customer_count,
       MIN(credit_score) AS min_score,
       MAX(credit_score) AS max_score,
       ROUND(AVG(monthly_income), 0) AS avg_income
FROM quartiles
GROUP BY quartile
ORDER BY quartile;`,
    explanation: "**How it works:** `NTILE(4)` splits ordered rows into 4 roughly equal buckets. Grouping by `quartile` profiles income vs credit score.\n**Why:** Risk analysts use score quantiles to check monotonic correlation between credit score and income/default.\n**Concept:** `NTILE(n)` + outer aggregation."
  },

  // ==================== 26-50: UPI & PAYMENTS (BASIC -> ADVANCED) ====================
  {
    id: 26,
    title: "Successful P2M Transactions Over ₹1,000",
    domain: "upi_payments",
    difficulty: "Basic",
    concept: "WHERE Filtering",
    prompt: "List all `upi_transactions` where `txn_type = 'P2M'`, `status = 'Success'`, and `amount > 1000`. Return `txn_id`, `sender_id`, `merchant_id`, `amount`, `cashback_amount`, ordered by `amount` descending.",
    hint: "Filter with three `AND` conditions in `WHERE`.",
    solution: `SELECT txn_id, sender_id, merchant_id, amount, cashback_amount
FROM upi_transactions
WHERE txn_type = 'P2M'
  AND status = 'Success'
  AND amount > 1000
ORDER BY amount DESC;`,
    explanation: "**How it works:** Filters high-value successful merchant payments.\n**Why:** P2M (Peer-to-Merchant) > ₹1,000 is often the threshold for cashback eligibility or merchant MDR campaigns.\n**Concept:** Multi-condition `WHERE`."
  },
  {
    id: 27,
    title: "UPI Users by Bank",
    domain: "upi_payments",
    difficulty: "Basic",
    concept: "GROUP BY",
    prompt: "Count how many `upi_users` are linked to each `bank_name`. Return `bank_name` and `user_count`, ordered by `user_count` descending, `bank_name` ascending.",
    hint: "Group `upi_users` by `bank_name`.",
    solution: `SELECT bank_name, COUNT(*) AS user_count
FROM upi_users
GROUP BY bank_name
ORDER BY user_count DESC, bank_name ASC;`,
    explanation: "**How it works:** Groups users by their linked bank handle.\n**Why:** Knowing issuer bank concentration helps UPI teams anticipate impact when a specific bank's CBS/switch has downtime.\n**Concept:** Simple `GROUP BY`."
  },
  {
    id: 28,
    title: "Failed Transaction Breakdown",
    domain: "upi_payments",
    difficulty: "Basic",
    concept: "WHERE + GROUP BY",
    prompt: "For all `status = 'Failed'` transactions, count occurrences per `failure_reason`, ordered by `fail_count` descending.",
    hint: "Filter `status = 'Failed'` before grouping by `failure_reason`.",
    solution: `SELECT failure_reason, COUNT(*) AS fail_count
FROM upi_transactions
WHERE status = 'Failed'
GROUP BY failure_reason
ORDER BY fail_count DESC;`,
    explanation: "**How it works:** Isolates failed transactions and aggregates by root-cause reason.\n**Why:** Distinguishing user-side failures (`Insufficient_Balance`, `Limit_Exceeded`) from technical failures (`Bank_Server_Down`, `Timeout`) is critical for UPI technical decline (TD) monitoring.\n**Concept:** Pre-aggregation filtering with `WHERE`."
  },
  {
    id: 29,
    title: "GMV and Cashback by Transaction Type",
    domain: "upi_payments",
    difficulty: "Basic",
    concept: "SUM & AVG Aggregation",
    prompt: "For `status = 'Success'` transactions, compute `txn_count`, `total_gmv` (sum of `amount`), and `total_cashback` (sum of `cashback_amount`) per `txn_type`, ordered by `total_gmv` descending.",
    hint: "Filter `status = 'Success'` and group by `txn_type`.",
    solution: `SELECT txn_type,
       COUNT(*) AS txn_count,
       SUM(amount) AS total_gmv,
       SUM(cashback_amount) AS total_cashback
FROM upi_transactions
WHERE status = 'Success'
GROUP BY txn_type
ORDER BY total_gmv DESC;`,
    explanation: "**How it works:** Sums successful volume (GMV) and promotional cost (cashback) per payment rail (`P2P`, `P2M`, `Bill_Pay`).\n**Why:** Only `Success` transactions count toward GMV.\n**Concept:** Multi-metric `GROUP BY`."
  },
  {
    id: 30,
    title: "Top Cashback Earners",
    domain: "upi_payments",
    difficulty: "Intermediate",
    concept: "JOIN & GROUP BY",
    prompt: "Find the top 5 users by total `cashback_amount` earned on successful transactions. Return `user_id`, `full_name`, `total_cashback`, and `successful_txns`.",
    hint: "Join `upi_users` and `upi_transactions` on `user_id = sender_id`, filter `status = 'Success'`, group, and limit 5.",
    solution: `SELECT u.user_id,
       u.full_name,
       SUM(t.cashback_amount) AS total_cashback,
       COUNT(t.txn_id) AS successful_txns
FROM upi_users u
JOIN upi_transactions t ON u.user_id = t.sender_id
WHERE t.status = 'Success'
GROUP BY u.user_id, u.full_name
ORDER BY total_cashback DESC
LIMIT 5;`,
    explanation: "**How it works:** Joins user profiles with their outbound successful transactions and ranks top cashback recipients.\n**Why:** Growth teams monitor top cashback earners to detect promo-hunters or reward abuse.\n**Concept:** `JOIN` + `GROUP BY` + `LIMIT`."
  },
  {
    id: 31,
    title: "UPI Success Rate by Transaction Type",
    domain: "upi_payments",
    difficulty: "Intermediate",
    concept: "Conditional Aggregation",
    prompt: "Calculate `total_txns`, `success_txns`, and `success_rate_pct` (rounded to 2 decimals) for each `txn_type`, ordered by `success_rate_pct` ascending.",
    hint: "Use `SUM(CASE WHEN status = 'Success' THEN 1 ELSE 0 END) * 100.0 / COUNT(*)`.",
    solution: `SELECT txn_type,
       COUNT(*) AS total_txns,
       SUM(CASE WHEN status = 'Success' THEN 1 ELSE 0 END) AS success_txns,
       ROUND(SUM(CASE WHEN status = 'Success' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) AS success_rate_pct
FROM upi_transactions
GROUP BY txn_type
ORDER BY success_rate_pct ASC;`,
    explanation: "**How it works:** Computes success rate across all attempts (both Success and Failed).\n**Why:** UPI Success Rate (SR%) is the #1 reliability KPI for any payments product.\n**Concept:** Conditional `SUM` for conversion/success rates."
  },
  {
    id: 32,
    title: "Merchant Category GMV & Cashback Burn Rate",
    domain: "upi_payments",
    difficulty: "Intermediate",
    concept: "JOIN + Burn Rate",
    prompt: "For successful transactions involving a merchant (`merchant_id IS NOT NULL`), compute per `merchants.category`: `txn_count`, `gmv`, `cashback_spent`, and `burn_rate_pct` (`cashback_spent * 100.0 / gmv`, rounded to 2 decimals). Order by `gmv` descending.",
    hint: "Join `upi_transactions` with `merchants` on `merchant_id` and filter `status = 'Success'`.",
    solution: `SELECT m.category,
       COUNT(*) AS txn_count,
       SUM(t.amount) AS gmv,
       SUM(t.cashback_amount) AS cashback_spent,
       ROUND(SUM(t.cashback_amount) * 100.0 / SUM(t.amount), 2) AS burn_rate_pct
FROM upi_transactions t
JOIN merchants m ON t.merchant_id = m.merchant_id
WHERE t.status = 'Success'
GROUP BY m.category
ORDER BY gmv DESC;`,
    explanation: "**How it works:** Links merchant transactions to merchant categories and calculates cashback as a % of GMV.\n**Why:** Finance & Growth teams track cashback burn rate to ensure promotions stay within unit-economics guardrails.\n**Concept:** `JOIN` + financial ratio."
  },
  {
    id: 33,
    title: "Peak Transaction Hours",
    domain: "upi_payments",
    difficulty: "Intermediate",
    concept: "STRFTIME Hour Extraction",
    prompt: "Extract the hour of day (`txn_hour`, 00-23) from `txn_timestamp` and count total transactions and successful GMV per hour. Order by `txn_count` descending, `txn_hour` ascending.",
    hint: "Use `STRFTIME('%H', txn_timestamp)`.",
    solution: `SELECT STRFTIME('%H', txn_timestamp) AS txn_hour,
       COUNT(*) AS txn_count,
       SUM(CASE WHEN status = 'Success' THEN amount ELSE 0 END) AS success_gmv
FROM upi_transactions
GROUP BY txn_hour
ORDER BY txn_count DESC, txn_hour ASC;`,
    explanation: "**How it works:** `STRFTIME('%H', ...)` extracts the two-digit hour from ISO timestamps.\n**Why:** Peak-hour traffic analysis informs server capacity planning and mealtime/evening promo scheduling.\n**Concept:** Datetime hour bucketing."
  },
  {
    id: 34,
    title: "Users with Zero Failed Transactions",
    domain: "upi_payments",
    difficulty: "Intermediate",
    concept: "NOT EXISTS / Conditional HAVING",
    prompt: "Find all `upi_users` who have made at least 1 transaction and have never had a `'Failed'` transaction. Return `user_id` and `full_name`.",
    hint: "Join `upi_users` with `upi_transactions` and use `HAVING SUM(CASE WHEN status = 'Failed' THEN 1 ELSE 0 END) = 0`.",
    solution: `SELECT u.user_id, u.full_name
FROM upi_users u
JOIN upi_transactions t ON u.user_id = t.sender_id
GROUP BY u.user_id, u.full_name
HAVING SUM(CASE WHEN t.status = 'Failed' THEN 1 ELSE 0 END) = 0
ORDER BY u.user_id;`,
    explanation: "**How it works:** `INNER JOIN` ensures at least 1 transaction; `HAVING SUM(CASE WHEN status = 'Failed' ... ) = 0` guarantees zero failures.\n**Why:** Filtering `WHERE status != 'Failed'` would wrongly include users who had *both* successful and failed transactions!\n**Concept:** Group-level exclusion via `HAVING`."
  },
  {
    id: 35,
    title: "P2P Sender-Receiver Pairs",
    domain: "upi_payments",
    difficulty: "Intermediate",
    concept: "Double JOIN to Same Table",
    prompt: "For all `'P2P'` transactions, display `txn_id`, `sender_name`, `receiver_name`, `amount`, and `txn_timestamp`, ordered by `txn_id`.",
    hint: "Join `upi_users` twice: once as `s` on `t.sender_id = s.user_id` and once as `r` on `t.receiver_user_id = r.user_id`.",
    solution: `SELECT t.txn_id,
       s.full_name AS sender_name,
       r.full_name AS receiver_name,
       t.amount,
       t.txn_timestamp
FROM upi_transactions t
JOIN upi_users s ON t.sender_id = s.user_id
JOIN upi_users r ON t.receiver_user_id = r.user_id
WHERE t.txn_type = 'P2P'
ORDER BY t.txn_id;`,
    explanation: "**How it works:** Aliases `upi_users` twice (`s` and `r`) to resolve both foreign keys to human names.\n**Why:** Essential for P2P network graphs and fraud/money-mule ring investigations.\n**Concept:** Multiple joins to the same dimension table."
  },
  {
    id: 36,
    title: "Merchants With No Transactions",
    domain: "upi_payments",
    difficulty: "Intermediate",
    concept: "LEFT JOIN Anti-Join",
    prompt: "Find any merchants in `merchants` that have zero transactions in `upi_transactions`. Return `merchant_id`, `merchant_name`, `category`.",
    hint: "Use `LEFT JOIN upi_transactions` and `WHERE t.txn_id IS NULL`.",
    solution: `SELECT m.merchant_id, m.merchant_name, m.category
FROM merchants m
LEFT JOIN upi_transactions t ON m.merchant_id = t.merchant_id
WHERE t.txn_id IS NULL;`,
    explanation: "**How it works:** Preserves all merchants and keeps only those with no matching transaction row.\n**Why:** Identifies dormant onboarded merchants.\n**Concept:** `LEFT JOIN` anti-join."
  },
  {
    id: 37,
    title: "Monthly UPI GMV and Active Senders",
    domain: "upi_payments",
    difficulty: "Intermediate",
    concept: "COUNT(DISTINCT)",
    prompt: "For each month (`YYYY-MM`), compute `active_senders` (distinct `sender_id` with at least one successful transaction), `success_txns`, and `total_gmv`.",
    hint: "Filter `status = 'Success'`, group by `STRFTIME('%Y-%m', txn_timestamp)`, and use `COUNT(DISTINCT sender_id)`.",
    solution: `SELECT STRFTIME('%Y-%m', txn_timestamp) AS month,
       COUNT(DISTINCT sender_id) AS active_senders,
       COUNT(*) AS success_txns,
       SUM(amount) AS total_gmv
FROM upi_transactions
WHERE status = 'Success'
GROUP BY month
ORDER BY month;`,
    explanation: "**How it works:** `COUNT(DISTINCT sender_id)` counts unique transacting users (MTU — Monthly Transacting Users), not raw transaction count.\n**Why:** MTU and transactions-per-MTU are core payments growth metrics.\n**Concept:** `COUNT(DISTINCT ...)` with time grouping."
  },
  {
    id: 38,
    title: "Retry After Failure Detection",
    domain: "upi_payments",
    difficulty: "Advanced",
    concept: "Self-Join / Time Window",
    prompt: "Find instances where a user had a `'Failed'` transaction and then made a `'Success'` transaction on the **same day** (`DATE(txn_timestamp)`). Return `sender_id`, `fail_txn_id`, `fail_time`, `success_txn_id`, `success_time`.",
    hint: "Self-join `upi_transactions` `f` (Failed) and `s` (Success) on `f.sender_id = s.sender_id`, `DATE(f.txn_timestamp) = DATE(s.txn_timestamp)`, and `s.txn_timestamp > f.txn_timestamp`.",
    solution: `SELECT f.sender_id,
       f.txn_id AS fail_txn_id,
       f.txn_timestamp AS fail_time,
       s.txn_id AS success_txn_id,
       s.txn_timestamp AS success_time
FROM upi_transactions f
JOIN upi_transactions s
  ON f.sender_id = s.sender_id
 AND DATE(f.txn_timestamp) = DATE(s.txn_timestamp)
 AND s.txn_timestamp > f.txn_timestamp
WHERE f.status = 'Failed'
  AND s.status = 'Success'
ORDER BY f.sender_id, f.txn_timestamp;`,
    explanation: "**How it works:** Self-joins failed attempts to subsequent successful attempts by the same user on the same date.\n**Why:** Measuring retry recovery rate shows how many users bounce back vs abandon after a UPI failure.\n**Concept:** Temporal self-join."
  },
  {
    id: 39,
    title: "User's First Successful UPI Transaction",
    domain: "upi_payments",
    difficulty: "Advanced",
    concept: "ROW_NUMBER() Deduplication",
    prompt: "Find each user's very first successful UPI transaction (`txn_id`, `sender_id`, `txn_type`, `amount`, `txn_timestamp`), ordered by `sender_id`.",
    hint: "Use `ROW_NUMBER() OVER (PARTITION BY sender_id ORDER BY txn_timestamp ASC)` where `status = 'Success'` and filter `rn = 1`.",
    solution: `WITH first_txns AS (
  SELECT txn_id,
         sender_id,
         txn_type,
         amount,
         txn_timestamp,
         ROW_NUMBER() OVER (PARTITION BY sender_id ORDER BY txn_timestamp ASC) AS rn
  FROM upi_transactions
  WHERE status = 'Success'
)
SELECT txn_id, sender_id, txn_type, amount, txn_timestamp
FROM first_txns
WHERE rn = 1
ORDER BY sender_id;`,
    explanation: "**How it works:** Filters to successful transactions first, then numbers each user's transactions chronologically and picks `rn = 1`.\n**Why:** Knowing a user's activation transaction (e.g. P2P vs Bill_Pay) predicts long-term retention.\n**Concept:** `ROW_NUMBER()` first-event extraction."
  },
  {
    id: 40,
    title: "Time Gap Between Consecutive User Transactions",
    domain: "upi_payments",
    difficulty: "Advanced",
    concept: "LAG() + JULIANDAY()",
    prompt: "For each successful transaction by `sender_id = 1`, show `txn_id`, `txn_timestamp`, `prev_txn_timestamp`, and `days_since_prev` (rounded to 2 decimals).",
    hint: "Filter `sender_id = 1 AND status = 'Success'`, use `LAG(txn_timestamp) OVER (ORDER BY txn_timestamp)`, and subtract `JULIANDAY`s.",
    solution: `SELECT txn_id,
       txn_timestamp,
       LAG(txn_timestamp) OVER (ORDER BY txn_timestamp) AS prev_txn_timestamp,
       ROUND(
         JULIANDAY(txn_timestamp) - JULIANDAY(LAG(txn_timestamp) OVER (ORDER BY txn_timestamp)),
         2
       ) AS days_since_prev
FROM upi_transactions
WHERE sender_id = 1
  AND status = 'Success'
ORDER BY txn_timestamp;`,
    explanation: "**How it works:** `LAG(txn_timestamp)` pulls the prior transaction's timestamp; `JULIANDAY` difference gives fractional days.\n**Why:** Inter-transaction time measures user habit formation and engagement frequency.\n**Concept:** `LAG()` with datetime arithmetic."
  },
  {
    id: 41,
    title: "Top 2 Merchants by GMV in Each Month",
    domain: "upi_payments",
    difficulty: "Advanced",
    concept: "CTE + DENSE_RANK",
    prompt: "For each month (`YYYY-MM`), find the top 2 merchants by successful GMV. Return `month`, `merchant_name`, `gmv`, and `rnk`.",
    hint: "Aggregate monthly GMV per merchant in CTE 1, rank per month in CTE 2, filter `rnk <= 2`.",
    solution: `WITH monthly_merchant AS (
  SELECT STRFTIME('%Y-%m', t.txn_timestamp) AS month,
         m.merchant_name,
         SUM(t.amount) AS gmv
  FROM upi_transactions t
  JOIN merchants m ON t.merchant_id = m.merchant_id
  WHERE t.status = 'Success'
  GROUP BY month, m.merchant_name
),
ranked AS (
  SELECT month,
         merchant_name,
         gmv,
         DENSE_RANK() OVER (PARTITION BY month ORDER BY gmv DESC) AS rnk
  FROM monthly_merchant
)
SELECT month, merchant_name, gmv, rnk
FROM ranked
WHERE rnk <= 2
ORDER BY month, rnk, merchant_name;`,
    explanation: "**How it works:** Chains two CTEs: first aggregate to `(month, merchant)` grain, then rank within each `month`.\n**Why:** Multi-CTE pipelines keep complex SQL readable and debuggable.\n**Concept:** Chained CTEs + `DENSE_RANK()`."
  },
  {
    id: 42,
    title: "Cumulative GMV Share (Pareto / Concentration)",
    domain: "upi_payments",
    difficulty: "Advanced",
    concept: "Window SUM() OVER ()",
    prompt: "Compute each merchant's total successful GMV and its percentage share of total merchant GMV (`gmv_share_pct`, rounded to 2 decimals), ordered by `gmv` descending.",
    hint: "Divide `SUM(t.amount)` by `SUM(SUM(t.amount)) OVER ()`.",
    solution: `SELECT m.merchant_name,
       SUM(t.amount) AS gmv,
       ROUND(SUM(t.amount) * 100.0 / SUM(SUM(t.amount)) OVER (), 2) AS gmv_share_pct
FROM upi_transactions t
JOIN merchants m ON t.merchant_id = m.merchant_id
WHERE t.status = 'Success'
GROUP BY m.merchant_name
ORDER BY gmv DESC;`,
    explanation: "**How it works:** `SUM(SUM(t.amount)) OVER ()` computes the grand total across all grouped rows without needing a separate CTE.\n**Why:** Analysts use share-of-total to spot merchant concentration risk.\n**Concept:** Window aggregate over grouped aggregate."
  },
  {
    id: 43,
    title: "Users Active in Both May and June",
    domain: "upi_payments",
    difficulty: "Advanced",
    concept: "INTERSECT Set Operation",
    prompt: "Find `user_id`s who had at least one `'Success'` transaction in **both** `'2025-05'` and `'2025-06'`. Order by `sender_id`.",
    hint: "Use `INTERSECT` between two `SELECT sender_id` queries for each month.",
    solution: `SELECT sender_id
FROM upi_transactions
WHERE status = 'Success' AND STRFTIME('%Y-%m', txn_timestamp) = '2025-05'
INTERSECT
SELECT sender_id
FROM upi_transactions
WHERE status = 'Success' AND STRFTIME('%Y-%m', txn_timestamp) = '2025-06'
ORDER BY sender_id;`,
    explanation: "**How it works:** `INTERSECT` returns only IDs present in both monthly result sets.\n**Why:** Month-over-month retained transactors is a direct measure of UPI stickiness.\n**Concept:** Set intersection with `INTERSECT`."
  },
  {
    id: 44,
    title: "Users Churned in June (Active May, Inactive June)",
    domain: "upi_payments",
    difficulty: "Advanced",
    concept: "EXCEPT Set Operation",
    prompt: "Find `sender_id`s who had a `'Success'` transaction in `'2025-05'` but **zero** `'Success'` transactions in `'2025-06'`. Order by `sender_id`.",
    hint: "Use `EXCEPT` between May and June queries.",
    solution: `SELECT sender_id
FROM upi_transactions
WHERE status = 'Success' AND STRFTIME('%Y-%m', txn_timestamp) = '2025-05'
EXCEPT
SELECT sender_id
FROM upi_transactions
WHERE status = 'Success' AND STRFTIME('%Y-%m', txn_timestamp) = '2025-06'
ORDER BY sender_id;`,
    explanation: "**How it works:** `EXCEPT` subtracts June's active senders from May's active senders.\n**Why:** Churn lists feed win-back cashback campaigns.\n**Concept:** Set difference with `EXCEPT`."
  },
  {
    id: 45,
    title: "Bank-Level Technical Decline Rate",
    domain: "upi_payments",
    difficulty: "Intermediate",
    concept: "JOIN + Conditional Aggregation",
    prompt: "Join `upi_transactions` with `upi_users` to calculate per `bank_name`: `total_txns`, `tech_declines` (where `failure_reason IN ('Bank_Server_Down', 'Timeout')`), and `td_rate_pct` (rounded to 2 decimals).",
    hint: "Use `CASE WHEN t.failure_reason IN ('Bank_Server_Down', 'Timeout') THEN 1 ELSE 0 END`.",
    solution: `SELECT u.bank_name,
       COUNT(*) AS total_txns,
       SUM(CASE WHEN t.failure_reason IN ('Bank_Server_Down', 'Timeout') THEN 1 ELSE 0 END) AS tech_declines,
       ROUND(
         SUM(CASE WHEN t.failure_reason IN ('Bank_Server_Down', 'Timeout') THEN 1 ELSE 0 END) * 100.0 / COUNT(*),
         2
       ) AS td_rate_pct
FROM upi_transactions t
JOIN upi_users u ON t.sender_id = u.user_id
GROUP BY u.bank_name
ORDER BY td_rate_pct DESC, u.bank_name;`,
    explanation: "**How it works:** Isolates technical declines from business declines (like insufficient balance) at the issuer bank level.\n**Why:** NPCI and fintech ops teams monitor bank-wise TD% to reroute traffic or alert partner banks.\n**Concept:** Domain-specific conditional aggregation."
  },
  {
    id: 46,
    title: "Spend Above User's Own Average",
    domain: "upi_payments",
    difficulty: "Advanced",
    concept: "Window AVG() Partitioned",
    prompt: "For all `'Success'` transactions, find transactions where `amount` is greater than that sender's own average successful transaction amount. Return `txn_id`, `sender_id`, `amount`, and `user_avg` (rounded to 2 decimals).",
    hint: "Compute `AVG(amount) OVER (PARTITION BY sender_id)` in a CTE, then filter `amount > user_avg`.",
    solution: `WITH user_stats AS (
  SELECT txn_id,
         sender_id,
         amount,
         AVG(amount) OVER (PARTITION BY sender_id) AS user_avg
  FROM upi_transactions
  WHERE status = 'Success'
)
SELECT txn_id,
       sender_id,
       amount,
       ROUND(user_avg, 2) AS user_avg
FROM user_stats
WHERE amount > user_avg
ORDER BY txn_id;`,
    explanation: "**How it works:** Window `AVG()` computes each user's baseline without collapsing rows, allowing row-level anomaly comparison.\n**Why:** Outlier spend relative to a user's personal baseline is a classic fraud/velocity signal.\n**Concept:** Partitioned window average."
  },
  {
    id: 47,
    title: "Spend Tier Distribution per City",
    domain: "upi_payments",
    difficulty: "Intermediate",
    concept: "JOIN + CASE + GROUP BY",
    prompt: "Bucket successful transactions into `'Micro (<500)'`, `'Mid (500-1999)'`, and `'High (2000+)'`. Count transactions per `u.city` and `spend_tier`, ordered by `u.city`, `txn_count` descending.",
    hint: "Join `upi_transactions` with `upi_users`, bucket `amount` with `CASE`, and group by `u.city, spend_tier`.",
    solution: `SELECT u.city,
       CASE
         WHEN t.amount < 500 THEN 'Micro (<500)'
         WHEN t.amount < 2000 THEN 'Mid (500-1999)'
         ELSE 'High (2000+)'
       END AS spend_tier,
       COUNT(*) AS txn_count
FROM upi_transactions t
JOIN upi_users u ON t.sender_id = u.user_id
WHERE t.status = 'Success'
GROUP BY u.city, spend_tier
ORDER BY u.city, txn_count DESC;`,
    explanation: "**How it works:** Combines user geography with transaction ticket-size bucketing.\n**Why:** Ticket-size distribution by city helps tailor local merchant partnerships.\n**Concept:** Multi-column grouping with `CASE`."
  },
  {
    id: 48,
    title: "Cashback ROI per User",
    domain: "upi_payments",
    difficulty: "Intermediate",
    concept: "HAVING + Financial Ratio",
    prompt: "For users who received at least ₹50 in total cashback on successful transactions, compute `total_gmv`, `total_cashback`, and `gmv_per_rupee_cashback` (`total_gmv / total_cashback`, rounded to 2 decimals).",
    hint: "Filter `status = 'Success'`, group by `sender_id`, and use `HAVING SUM(cashback_amount) >= 50`.",
    solution: `SELECT sender_id,
       SUM(amount) AS total_gmv,
       SUM(cashback_amount) AS total_cashback,
       ROUND(SUM(amount) * 1.0 / SUM(cashback_amount), 2) AS gmv_per_rupee_cashback
FROM upi_transactions
WHERE status = 'Success'
GROUP BY sender_id
HAVING SUM(cashback_amount) >= 50
ORDER BY gmv_per_rupee_cashback DESC;`,
    explanation: "**How it works:** Measures how much GMV each ₹1 of cashback generated per user.\n**Why:** Growth PMs use GMV-per-cashback-rupee to optimize promotional budgets.\n**Concept:** `HAVING` + efficiency ratio."
  },
  {
    id: 49,
    title: "Cumulative Cashback Per User Over Time",
    domain: "upi_payments",
    difficulty: "Advanced",
    concept: "Partitioned Running Total",
    prompt: "Show each successful transaction with `cashback_amount > 0` along with the user's running total of cashback earned up to that transaction (`cum_cashback`). Return `sender_id`, `txn_id`, `txn_timestamp`, `cashback_amount`, `cum_cashback`.",
    hint: "Use `SUM(cashback_amount) OVER (PARTITION BY sender_id ORDER BY txn_timestamp, txn_id)`.",
    solution: `SELECT sender_id,
       txn_id,
       txn_timestamp,
       cashback_amount,
       SUM(cashback_amount) OVER (PARTITION BY sender_id ORDER BY txn_timestamp, txn_id) AS cum_cashback
FROM upi_transactions
WHERE status = 'Success'
  AND cashback_amount > 0
ORDER BY sender_id, txn_timestamp, txn_id;`,
    explanation: "**How it works:** Partitions by `sender_id` so the running sum resets for each user.\n**Why:** Used in real-time cashback cap enforcement (e.g., max ₹100 cashback/month per user).\n**Concept:** `SUM() OVER (PARTITION BY ... ORDER BY ...)`."
  },
  {
    id: 50,
    title: "Daily Transaction Summary with Recursive Calendar",
    domain: "upi_payments",
    difficulty: "Advanced",
    concept: "WITH RECURSIVE Date Spine",
    prompt: "Using a recursive CTE, generate all dates from `'2025-05-01'` to `'2025-05-07'` and left-join successful `upi_transactions` to show `dt`, `txn_count`, and `gmv` (0 for days with no transactions).",
    hint: "Start `WITH RECURSIVE cal(dt) AS (SELECT '2025-05-01' UNION ALL SELECT DATE(dt, '+1 day') FROM cal WHERE dt < '2025-05-07')`.",
    solution: `WITH RECURSIVE cal(dt) AS (
  SELECT '2025-05-01'
  UNION ALL
  SELECT DATE(dt, '+1 day')
  FROM cal
  WHERE dt < '2025-05-07'
)
SELECT c.dt,
       COUNT(t.txn_id) AS txn_count,
       COALESCE(SUM(t.amount), 0) AS gmv
FROM cal c
LEFT JOIN upi_transactions t
  ON DATE(t.txn_timestamp) = c.dt
 AND t.status = 'Success'
GROUP BY c.dt
ORDER BY c.dt;`,
    explanation: "**How it works:** `WITH RECURSIVE` builds a continuous 7-day calendar spine so zero-transaction days aren't silently dropped. Notice `t.status = 'Success'` is placed in the `LEFT JOIN ON` condition, not `WHERE` (which would turn it into an `INNER JOIN`).\n**Why:** Time-series dashboards must show 0s for empty days.\n**Concept:** Recursive CTE date spine + `LEFT JOIN` filter placement."
  }
);
