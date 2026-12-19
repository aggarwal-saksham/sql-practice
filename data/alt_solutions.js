// Alternative idiomatic SQL approaches for questions where multiple distinct patterns exist.
(function () {
  const ALT = {
    2: [
      {
        title: "Approach 2 (OR instead of IN)",
        sql: `SELECT customer_id, full_name, city, credit_score
FROM customers
WHERE (city = 'Bengaluru' OR city = 'Mumbai' OR city = 'Hyderabad')
  AND credit_score >= 750
ORDER BY credit_score DESC;`
      }
    ],
    3: [
      {
        title: "Approach 2 (GROUP BY instead of DISTINCT)",
        sql: `SELECT rejection_reason
FROM loan_applications
WHERE rejection_reason IS NOT NULL
GROUP BY rejection_reason
ORDER BY rejection_reason ASC;`
      }
    ],
    4: [
      {
        title: "Approach 2 (Nested IIF)",
        sql: `SELECT customer_id,
       full_name,
       credit_score,
       IIF(credit_score >= 750, 'Prime',
         IIF(credit_score >= 680, 'Near-Prime', 'Sub-Prime')) AS credit_band
FROM customers
ORDER BY customer_id;`
      }
    ],
    5: [
      {
        title: "Approach 2 (ROW_NUMBER Window Function)",
        sql: `WITH ranked AS (
  SELECT loan_id, customer_id, product_type, principal_amount, interest_rate,
         ROW_NUMBER() OVER (ORDER BY principal_amount DESC) AS rn
  FROM loans
)
SELECT loan_id, customer_id, product_type, principal_amount, interest_rate
FROM ranked
WHERE rn <= 5;`
      }
    ],
    8: [
      {
        title: "Approach 2 (CTE + WHERE instead of HAVING)",
        sql: `WITH city_counts AS (
  SELECT city, COUNT(*) AS customer_count
  FROM customers
  GROUP BY city
)
SELECT city, customer_count
FROM city_counts
WHERE customer_count >= 2
ORDER BY customer_count DESC, city ASC;`
      }
    ],
    10: [
      {
        title: "Approach 2 (NOT EXISTS — Safe with NULLs)",
        sql: `SELECT c.customer_id, c.full_name, c.signup_date, c.kyc_status
FROM customers c
WHERE NOT EXISTS (
  SELECT 1 FROM loan_applications la WHERE la.customer_id = c.customer_id
)
ORDER BY c.customer_id;`
      },
      {
        title: "Approach 3 (NOT IN Subquery)",
        sql: `SELECT customer_id, full_name, signup_date, kyc_status
FROM customers
WHERE customer_id NOT IN (
  SELECT DISTINCT customer_id FROM loan_applications WHERE customer_id IS NOT NULL
)
ORDER BY customer_id;`
      }
    ],
    11: [
      {
        title: "Approach 2 (COUNT with CASE / NULL)",
        sql: `SELECT c.employment_type,
       COUNT(*) AS total_apps,
       COUNT(CASE WHEN la.stage = 'Disbursed' THEN 1 END) AS disbursed_apps,
       ROUND(COUNT(CASE WHEN la.stage = 'Disbursed' THEN 1 END) * 100.0 / COUNT(*), 2) AS disbursal_rate_pct
FROM loan_applications la
JOIN customers c ON la.customer_id = c.customer_id
WHERE la.product_type = 'Cash Loan'
GROUP BY c.employment_type
ORDER BY disbursal_rate_pct DESC;`
      }
    ],
    14: [
      {
        title: "Approach 2 (Subquery on loans first)",
        sql: `SELECT c.customer_id, c.full_name, l.loan_count, l.total_borrowed
FROM customers c
JOIN (
  SELECT customer_id, COUNT(*) AS loan_count, SUM(principal_amount) AS total_borrowed
  FROM loans
  GROUP BY customer_id
  HAVING COUNT(*) > 1
) l ON c.customer_id = l.customer_id
ORDER BY l.loan_count DESC, c.customer_id;`
      }
    ],
    18: [
      {
        title: "Approach 2 (Window AVG() OVER PARTITION BY)",
        sql: `WITH with_avg AS (
  SELECT loan_id, product_type, principal_amount,
         AVG(principal_amount) OVER (PARTITION BY product_type) AS prod_avg
  FROM loans
)
SELECT loan_id, product_type, principal_amount
FROM with_avg
WHERE principal_amount > prod_avg
ORDER BY loan_id;`
      },
      {
        title: "Approach 3 (JOIN to Derived Table)",
        sql: `SELECT l.loan_id, l.product_type, l.principal_amount
FROM loans l
JOIN (
  SELECT product_type, AVG(principal_amount) AS avg_p
  FROM loans
  GROUP BY product_type
) p ON l.product_type = p.product_type
WHERE l.principal_amount > p.avg_p
ORDER BY l.loan_id;`
      }
    ],
    19: [
      {
        title: "Approach 2 (Correlated Subquery — Pre-Window-Function Style)",
        sql: `SELECT l1.loan_id,
       l1.disbursed_date,
       l1.principal_amount,
       (SELECT SUM(l2.principal_amount)
        FROM loans l2
        WHERE l2.disbursed_date < l1.disbursed_date
           OR (l2.disbursed_date = l1.disbursed_date AND l2.loan_id <= l1.loan_id)
       ) AS cumulative_principal
FROM loans l1
ORDER BY l1.disbursed_date, l1.loan_id;`
      }
    ],
    20: [
      {
        title: "Approach 2 (Correlated Subquery for Dense Rank)",
        sql: `SELECT l1.product_type,
       l1.loan_id,
       l1.principal_amount,
       (SELECT COUNT(DISTINCT l2.principal_amount)
        FROM loans l2
        WHERE l2.product_type = l1.product_type
          AND l2.principal_amount >= l1.principal_amount) AS amt_rank
FROM loans l1
WHERE (SELECT COUNT(DISTINCT l2.principal_amount)
       FROM loans l2
       WHERE l2.product_type = l1.product_type
         AND l2.principal_amount >= l1.principal_amount) <= 3
ORDER BY l1.product_type, amt_rank, l1.loan_id;`
      }
    ],
    21: [
      {
        title: "Approach 2 (Self-Join on Shifted Month)",
        sql: `WITH monthly AS (
  SELECT STRFTIME('%Y-%m', disbursed_date) AS month,
         MIN(DATE(disbursed_date, 'start of month')) AS month_start,
         SUM(principal_amount) AS total_principal
  FROM loans
  GROUP BY month
)
SELECT cur.month,
       cur.total_principal,
       prev.total_principal AS prev_month_principal,
       ROUND((cur.total_principal - prev.total_principal) * 100.0 / prev.total_principal, 2) AS mom_growth_pct
FROM monthly cur
LEFT JOIN monthly prev
  ON prev.month_start = DATE(cur.month_start, '-1 month')
ORDER BY cur.month;`
      }
    ],
    23: [
      {
        title: "Approach 2 (FIRST_VALUE & LAST_VALUE Window Functions)",
        sql: `WITH win AS (
  SELECT loan_id,
         COUNT(*) OVER (PARTITION BY loan_id) AS emi_count,
         FIRST_VALUE(dpd_days) OVER (
           PARTITION BY loan_id ORDER BY emi_number ASC
         ) AS first_dpd,
         FIRST_VALUE(dpd_days) OVER (
           PARTITION BY loan_id ORDER BY emi_number DESC
         ) AS latest_dpd
  FROM repayments
)
SELECT DISTINCT loan_id, emi_count, first_dpd, latest_dpd
FROM win
WHERE emi_count >= 2
ORDER BY loan_id;`
      }
    ],
    34: [
      {
        title: "Approach 2 (EXISTS + NOT EXISTS)",
        sql: `SELECT u.user_id, u.full_name
FROM upi_users u
WHERE EXISTS (
  SELECT 1 FROM upi_transactions t WHERE t.sender_id = u.user_id
)
AND NOT EXISTS (
  SELECT 1 FROM upi_transactions t WHERE t.sender_id = u.user_id AND t.status = 'Failed'
)
ORDER BY u.user_id;`
      }
    ],
    36: [
      {
        title: "Approach 2 (NOT EXISTS)",
        sql: `SELECT m.merchant_id, m.merchant_name, m.category
FROM merchants m
WHERE NOT EXISTS (
  SELECT 1 FROM upi_transactions t WHERE t.merchant_id = m.merchant_id
);`
      }
    ],
    39: [
      {
        title: "Approach 2 (Correlated MIN(txn_timestamp))",
        sql: `SELECT t.txn_id, t.sender_id, t.txn_type, t.amount, t.txn_timestamp
FROM upi_transactions t
WHERE t.status = 'Success'
  AND t.txn_timestamp = (
    SELECT MIN(t2.txn_timestamp)
    FROM upi_transactions t2
    WHERE t2.sender_id = t.sender_id AND t2.status = 'Success'
  )
ORDER BY t.sender_id;`
      }
    ],
    43: [
      {
        title: "Approach 2 (GROUP BY + Conditional HAVING)",
        sql: `SELECT sender_id
FROM upi_transactions
WHERE status = 'Success'
  AND STRFTIME('%Y-%m', txn_timestamp) IN ('2025-05', '2025-06')
GROUP BY sender_id
HAVING COUNT(DISTINCT STRFTIME('%Y-%m', txn_timestamp)) = 2
ORDER BY sender_id;`
      },
      {
        title: "Approach 3 (INNER JOIN Two Monthly Sets)",
        sql: `SELECT DISTINCT m.sender_id
FROM upi_transactions m
JOIN upi_transactions j ON m.sender_id = j.sender_id
WHERE m.status = 'Success' AND STRFTIME('%Y-%m', m.txn_timestamp) = '2025-05'
  AND j.status = 'Success' AND STRFTIME('%Y-%m', j.txn_timestamp) = '2025-06'
ORDER BY m.sender_id;`
      }
    ],
    44: [
      {
        title: "Approach 2 (LEFT JOIN Anti-Join)",
        sql: `SELECT DISTINCT m.sender_id
FROM upi_transactions m
LEFT JOIN upi_transactions j
  ON m.sender_id = j.sender_id
 AND j.status = 'Success'
 AND STRFTIME('%Y-%m', j.txn_timestamp) = '2025-06'
WHERE m.status = 'Success'
  AND STRFTIME('%Y-%m', m.txn_timestamp) = '2025-05'
  AND j.txn_id IS NULL
ORDER BY m.sender_id;`
      }
    ],
    46: [
      {
        title: "Approach 2 (Correlated Subquery)",
        sql: `SELECT t1.txn_id,
       t1.sender_id,
       t1.amount,
       ROUND((SELECT AVG(t2.amount)
              FROM upi_transactions t2
              WHERE t2.sender_id = t1.sender_id AND t2.status = 'Success'), 2) AS user_avg
FROM upi_transactions t1
WHERE t1.status = 'Success'
  AND t1.amount > (
    SELECT AVG(t2.amount)
    FROM upi_transactions t2
    WHERE t2.sender_id = t1.sender_id AND t2.status = 'Success'
  )
ORDER BY t1.txn_id;`
      }
    ],
    63: [
      {
        title: "Approach 2 (EXISTS Subquery)",
        sql: `SELECT CASE
         WHEN EXISTS (
           SELECT 1 FROM sip_mandates s
           WHERE s.folio_id = fo.folio_id AND s.status = 'Active'
         ) THEN 'Has_SIP_Mandate'
         ELSE 'No_Active_SIP'
       END AS sip_segment,
       COUNT(*) AS folio_count
FROM mf_folios fo
GROUP BY sip_segment;`
      }
    ],
    74: [
      {
        title: "Approach 2 (LEFT JOIN Anti-Join)",
        sql: `SELECT fo.folio_id, fo.customer_name
FROM mf_folios fo
LEFT JOIN mf_transactions t
  ON fo.folio_id = t.folio_id AND t.txn_type = 'Redemption'
WHERE t.mf_txn_id IS NULL
ORDER BY fo.folio_id;`
      }
    ],
    78: [
      {
        title: "Approach 2 (SUM / COUNT Conditional)",
        sql: `SELECT plan_name,
       COUNT(*) AS total_policies,
       SUM(CASE WHEN is_renewed = 1 THEN 1 ELSE 0 END) AS renewed_count,
       ROUND(SUM(CASE WHEN is_renewed = 1 THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) AS renewal_rate_pct
FROM policies
GROUP BY plan_name
ORDER BY renewal_rate_pct DESC;`
      }
    ],
    84: [
      {
        title: "Approach 2 (NOT EXISTS)",
        sql: `SELECT p.policy_id, p.customer_name, p.plan_name, p.annual_premium
FROM policies p
WHERE NOT EXISTS (
  SELECT 1 FROM claims c WHERE c.policy_id = p.policy_id
)
ORDER BY p.policy_id;`
      }
    ],
    94: [
      {
        title: "Approach 2 (LEFT JOIN + Distinct Policy CTE)",
        sql: `WITH policy_seg AS (
  SELECT p.policy_id,
         p.is_renewed,
         CASE WHEN COUNT(c.claim_id) > 0 THEN 'Had_Claim' ELSE 'No_Claim' END AS claim_segment
  FROM policies p
  LEFT JOIN claims c ON p.policy_id = c.policy_id
  GROUP BY p.policy_id, p.is_renewed
)
SELECT claim_segment,
       COUNT(*) AS policy_count,
       ROUND(AVG(is_renewed) * 100.0, 2) AS renewal_rate_pct
FROM policy_seg
GROUP BY claim_segment
ORDER BY renewal_rate_pct DESC;`
      }
    ],
    105: [
      {
        title: "Approach 2 (EXISTS per User in CTE)",
        sql: `WITH user_conv AS (
  SELECT u.user_id,
         u.utm_source,
         CASE WHEN EXISTS (
           SELECT 1 FROM app_events e
           WHERE e.user_id = u.user_id AND e.event_name = 'first_txn'
         ) THEN 1 ELSE 0 END AS is_converted
  FROM app_users u
)
SELECT utm_source,
       COUNT(*) AS total_users,
       SUM(is_converted) AS converted_users,
       ROUND(AVG(is_converted) * 100.0, 2) AS conversion_pct
FROM user_conv
GROUP BY utm_source
ORDER BY conversion_pct DESC;`
      }
    ],
    112: [
      {
        title: "Approach 2 (GROUP BY + HAVING)",
        sql: `SELECT user_id
FROM app_events
WHERE event_name IN ('pan_verify', 'kyc_complete')
GROUP BY user_id
HAVING SUM(CASE WHEN event_name = 'pan_verify' THEN 1 ELSE 0 END) > 0
   AND SUM(CASE WHEN event_name = 'kyc_complete' THEN 1 ELSE 0 END) = 0
ORDER BY user_id;`
      }
    ],
    136: [
      {
        title: "Approach 2 (Correlated Subquery — Nth Highest)",
        sql: `SELECT l1.product_type, l1.loan_id, l1.principal_amount
FROM loans l1
WHERE 1 = (
  SELECT COUNT(DISTINCT l2.principal_amount)
  FROM loans l2
  WHERE l2.product_type = l1.product_type
    AND l2.principal_amount > l1.principal_amount
)
ORDER BY l1.product_type, l1.loan_id;`
      }
    ],
    139: [
      {
        title: "Approach 2 (NOT EXISTS Delayed EMI)",
        sql: `SELECT r.loan_id, COUNT(*) AS emis_paid
FROM repayments r
WHERE NOT EXISTS (
  SELECT 1 FROM repayments r2
  WHERE r2.loan_id = r.loan_id AND r2.dpd_days > 0
)
GROUP BY r.loan_id
ORDER BY r.loan_id;`
      }
    ],
    144: [
      {
        title: "Approach 2 (JOIN to MAX(emi_number) Subquery)",
        sql: `SELECT r.loan_id, r.emi_number, r.due_date, r.paid_amount, r.dpd_days
FROM repayments r
JOIN (
  SELECT loan_id, MAX(emi_number) AS max_emi
  FROM repayments
  GROUP BY loan_id
) m ON r.loan_id = m.loan_id AND r.emi_number = m.max_emi
ORDER BY r.dpd_days DESC, r.loan_id ASC;`
      }
    ]
  };

  if (window.QUESTIONS) {
    for (const q of window.QUESTIONS) {
      if (ALT[q.id]) {
        q.altSolutions = ALT[q.id];
      }
    }
  }
})();
