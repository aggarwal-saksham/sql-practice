window.QUESTIONS = window.QUESTIONS || [];

window.QUESTIONS.push(
  // ==================== 101-125: GROWTH, FUNNEL & RETENTION (BASIC -> ADVANCED) ====================
  {
    id: 101,
    title: "Signups by Acquisition Channel",
    domain: "growth_funnel",
    difficulty: "Basic",
    concept: "GROUP BY + COUNT",
    prompt: "Count how many users signed up from each `utm_source` in `app_users`, ordered by `user_count` descending, `utm_source` ascending.",
    hint: "Group `app_users` by `utm_source`.",
    solution: `SELECT utm_source, COUNT(*) AS user_count
FROM app_users
GROUP BY utm_source
ORDER BY user_count DESC, utm_source ASC;`,
    explanation: "**How it works:** Counts user signups per marketing attribution source.\n**Why:** Top-of-funnel channel volume is the starting point for marketing attribution.\n**Concept:** `GROUP BY` frequency count."
  },
  {
    id: 102,
    title: "Platform Split by City",
    domain: "growth_funnel",
    difficulty: "Basic",
    concept: "Multi-Column GROUP BY",
    prompt: "Count users by `city` and `platform` (`Android` vs `iOS`) in `app_users`, ordered by `city` ascending, `user_count` descending.",
    hint: "Group by `city, platform`.",
    solution: `SELECT city, platform, COUNT(*) AS user_count
FROM app_users
GROUP BY city, platform
ORDER BY city ASC, user_count DESC;`,
    explanation: "**How it works:** Breaks down OS mix per city.\n**Why:** Android dominates Tier-2/3 India, while iOS has higher share in Mumbai/Bengaluru.\n**Concept:** Two-dimensional `GROUP BY`."
  },
  {
    id: 103,
    title: "Daily Active Users (DAU)",
    domain: "growth_funnel",
    difficulty: "Basic",
    concept: "COUNT(DISTINCT) Time Series",
    prompt: "Calculate Daily Active Users (`dau` = distinct `user_id`s with any event on that `event_date`) from `app_events`, ordered by `event_date` ascending.",
    hint: "Group by `event_date` and use `COUNT(DISTINCT user_id)`.",
    solution: `SELECT event_date, COUNT(DISTINCT user_id) AS dau
FROM app_events
GROUP BY event_date
ORDER BY event_date ASC;`,
    explanation: "**How it works:** Counts unique users per day regardless of how many events they fired.\n**Why:** DAU is the core engagement pulse of any consumer fintech app.\n**Concept:** `COUNT(DISTINCT)` per day."
  },
  {
    id: 104,
    title: "Onboarding Funnel Step Counts",
    domain: "growth_funnel",
    difficulty: "Intermediate",
    concept: "Funnel Aggregation",
    prompt: "Count distinct users who reached each of the 4 onboarding funnel steps (`app_open`, `pan_verify`, `kyc_complete`, `first_txn`) in `app_events`, ordered by `unique_users` descending.",
    hint: "Filter `event_name IN (...)` and group by `event_name` with `COUNT(DISTINCT user_id)`.",
    solution: `SELECT event_name, COUNT(DISTINCT user_id) AS unique_users
FROM app_events
WHERE event_name IN ('app_open', 'pan_verify', 'kyc_complete', 'first_txn')
GROUP BY event_name
ORDER BY unique_users DESC;`,
    explanation: "**How it works:** Counts unique users at each funnel milestone.\n**Why:** Reveals where the biggest drop-off occurs (e.g., PAN verification vs KYC completion).\n**Concept:** Funnel step counting."
  },
  {
    id: 105,
    title: "Channel-Wise First Transaction Conversion Rate",
    domain: "growth_funnel",
    difficulty: "Intermediate",
    concept: "JOIN + Conditional COUNT(DISTINCT)",
    prompt: "For each `utm_source` in `app_users`, calculate `total_users`, `converted_users` (distinct users who have a `'first_txn'` event), and `conversion_pct` (rounded to 2 decimals). Order by `conversion_pct` descending.",
    hint: "Left join `app_users` to `app_events` with `e.event_name = 'first_txn'` in `ON`.",
    solution: `SELECT u.utm_source,
       COUNT(DISTINCT u.user_id) AS total_users,
       COUNT(DISTINCT e.user_id) AS converted_users,
       ROUND(COUNT(DISTINCT e.user_id) * 100.0 / COUNT(DISTINCT u.user_id), 2) AS conversion_pct
FROM app_users u
LEFT JOIN app_events e
  ON u.user_id = e.user_id
 AND e.event_name = 'first_txn'
GROUP BY u.utm_source
ORDER BY conversion_pct DESC;`,
    explanation: "**How it works:** `COUNT(DISTINCT e.user_id)` ignores `NULL`s, counting only users who completed `first_txn`.\n**Why:** Paid channels (`Meta`, `Influencer`) may bring cheap installs that fail to convert to `first_txn`, whereas `Organic` and `Referral` convert better.\n**Concept:** Attribution conversion funnel."
  },
  {
    id: 106,
    title: "Platform-Wise KYC Completion Rate",
    domain: "growth_funnel",
    difficulty: "Intermediate",
    concept: "LEFT JOIN + Conversion Rate",
    prompt: "Compare `Android` vs `iOS` on `total_users`, `kyc_completed_users`, and `kyc_pct` (rounded to 2 decimals).",
    hint: "Left join `app_users` to `app_events` on `e.event_name = 'kyc_complete'`.",
    solution: `SELECT u.platform,
       COUNT(DISTINCT u.user_id) AS total_users,
       COUNT(DISTINCT e.user_id) AS kyc_completed_users,
       ROUND(COUNT(DISTINCT e.user_id) * 100.0 / COUNT(DISTINCT u.user_id), 2) AS kyc_pct
FROM app_users u
LEFT JOIN app_events e
  ON u.user_id = e.user_id
 AND e.event_name = 'kyc_complete'
GROUP BY u.platform
ORDER BY kyc_pct DESC;`,
    explanation: "**How it works:** Measures KYC completion rate by mobile OS.\n**Why:** Large gaps between Android and iOS KYC rates often point to an OS-specific camera/SDK bug in DigiLocker or selfie KYC.\n**Concept:** Platform funnel comparison."
  },
  {
    id: 107,
    title: "Referral Program Payout Summary",
    domain: "growth_funnel",
    difficulty: "Basic",
    concept: "Conditional Aggregation",
    prompt: "From `referrals`, compute `total_referrals`, `credited_referrals` (`reward_credited = 1`), and `total_reward_paid`.",
    hint: "Use `COUNT(*)`, `SUM(reward_credited)`, and `SUM(reward_amount)`.",
    solution: `SELECT COUNT(*) AS total_referrals,
       SUM(reward_credited) AS credited_referrals,
       SUM(reward_amount) AS total_reward_paid
FROM referrals;`,
    explanation: "**How it works:** Summarizes referral volume and reward payouts.\n**Why:** Tracks referral program cost and reward fulfillment rate.\n**Concept:** Simple aggregate summary."
  },
  {
    id: 108,
    title: "Top Referrers Leaderboard",
    domain: "growth_funnel",
    difficulty: "Intermediate",
    concept: "JOIN + GROUP BY",
    prompt: "Find users who referred at least 1 other user. Return `referrer_id`, `utm_source`, `platform`, `referral_count`, and `total_earned`, ordered by `referral_count` descending, `referrer_id` ascending.",
    hint: "Join `referrals` with `app_users` on `r.referrer_id = u.user_id`.",
    solution: `SELECT r.referrer_id,
       u.utm_source,
       u.platform,
       COUNT(*) AS referral_count,
       SUM(r.reward_amount) AS total_earned
FROM referrals r
JOIN app_users u ON r.referrer_id = u.user_id
GROUP BY r.referrer_id, u.utm_source, u.platform
ORDER BY referral_count DESC, r.referrer_id ASC;`,
    explanation: "**How it works:** Aggregates referrals per referrer and enriches with referrer attributes.\n**Why:** Identifies power-referrers (brand advocates) vs potential referral-farm fraud.\n**Concept:** `JOIN` + `GROUP BY`."
  },
  {
    id: 109,
    title: "Time to First Transaction (Hours/Days)",
    domain: "growth_funnel",
    difficulty: "Intermediate",
    concept: "JOIN + JULIANDAY",
    prompt: "For users who completed `'first_txn'`, compute `days_to_activate` (`first_txn_date - signup_date`). Return `user_id`, `signup_date`, `first_txn_date`, `days_to_activate`, ordered by `days_to_activate` descending, `user_id` ascending.",
    hint: "Join `app_users` and `app_events` where `event_name = 'first_txn'`.",
    solution: `SELECT u.user_id,
       u.signup_date,
       e.event_date AS first_txn_date,
       CAST(JULIANDAY(e.event_date) - JULIANDAY(u.signup_date) AS INTEGER) AS days_to_activate
FROM app_users u
JOIN app_events e ON u.user_id = e.user_id
WHERE e.event_name = 'first_txn'
ORDER BY days_to_activate DESC, u.user_id ASC;`,
    explanation: "**How it works:** Measures activation latency from signup to first transaction.\n**Why:** Same-day activation (`days_to_activate = 0`) strongly correlates with D30 retention.\n**Concept:** Activation latency calculation."
  },
  {
    id: 110,
    title: "D1, D7, and D30 User Retention",
    domain: "growth_funnel",
    difficulty: "Advanced",
    concept: "Cohort Retention Analysis",
    prompt: "Across all users in `app_users`, calculate how many users were active (`app_open` or any event) on **Day 1** (`event_date = DATE(signup_date, '+1 day')`), **Day 7** (`+7 days`), and **Day 30** (`+30 days`). Return `total_users`, `d1_users`, `d7_users`, `d30_users`.",
    hint: "Join `app_users` to `app_events` and use `COUNT(DISTINCT CASE WHEN JULIANDAY(e.event_date) - JULIANDAY(u.signup_date) = 1 THEN u.user_id END)`.",
    solution: `SELECT COUNT(DISTINCT u.user_id) AS total_users,
       COUNT(DISTINCT CASE WHEN CAST(JULIANDAY(e.event_date) - JULIANDAY(u.signup_date) AS INTEGER) = 1 THEN u.user_id END) AS d1_users,
       COUNT(DISTINCT CASE WHEN CAST(JULIANDAY(e.event_date) - JULIANDAY(u.signup_date) AS INTEGER) = 7 THEN u.user_id END) AS d7_users,
       COUNT(DISTINCT CASE WHEN CAST(JULIANDAY(e.event_date) - JULIANDAY(u.signup_date) AS INTEGER) = 30 THEN u.user_id END) AS d30_users
FROM app_users u
LEFT JOIN app_events e ON u.user_id = e.user_id;`,
    explanation: "**How it works:** Computes exact-day D1, D7, D30 retention counts in a single pass using `COUNT(DISTINCT CASE WHEN ...)`. `CAST(... AS INTEGER)` ensures exact integer day matching.\n**Why:** D1/D7/D30 retention is the #1 product-market fit metric asked in Product Data Analyst interviews.\n**Concept:** N-day retention with conditional `COUNT(DISTINCT)`."
  },
  {
    id: 111,
    title: "Funnel Step Drop-Off Rates (Step-to-Step)",
    domain: "growth_funnel",
    difficulty: "Advanced",
    concept: "CTE + LAG() Funnel Drop-Off",
    prompt: "Order the 4 funnel steps (`1: app_open`, `2: pan_verify`, `3: kyc_complete`, `4: first_txn`) and compute `users`, `prev_step_users`, and `step_conversion_pct` (rounded to 2 decimals).",
    hint: "Map each `event_name` to a numeric `step_order` in a CTE, count `DISTINCT user_id`, then use `LAG(users) OVER (ORDER BY step_order)`.",
    solution: `WITH step_counts AS (
  SELECT CASE event_name
           WHEN 'app_open' THEN 1
           WHEN 'pan_verify' THEN 2
           WHEN 'kyc_complete' THEN 3
           WHEN 'first_txn' THEN 4
         END AS step_order,
         event_name,
         COUNT(DISTINCT user_id) AS users
  FROM app_events
  WHERE event_name IN ('app_open', 'pan_verify', 'kyc_complete', 'first_txn')
  GROUP BY event_name
)
SELECT step_order,
       event_name,
       users,
       LAG(users) OVER (ORDER BY step_order) AS prev_step_users,
       ROUND(users * 100.0 / LAG(users) OVER (ORDER BY step_order), 2) AS step_conversion_pct
FROM step_counts
ORDER BY step_order;`,
    explanation: "**How it works:** Assigns explicit funnel ordering, aggregates distinct users per step, and uses `LAG()` to compute step-to-step conversion.\n**Why:** Pinpoints the exact step with the worst drop-off.\n**Concept:** Ordered funnel + `LAG()`."
  },
  {
    id: 112,
    title: "Users Stuck After PAN Verification",
    domain: "growth_funnel",
    difficulty: "Intermediate",
    concept: "INTERSECT / EXCEPT or HAVING",
    prompt: "Find `user_id`s who completed `'pan_verify'` but never completed `'kyc_complete'`. Order by `user_id`.",
    hint: "Use `EXCEPT` between `pan_verify` users and `kyc_complete` users.",
    solution: `SELECT user_id FROM app_events WHERE event_name = 'pan_verify'
EXCEPT
SELECT user_id FROM app_events WHERE event_name = 'kyc_complete'
ORDER BY user_id;`,
    explanation: "**How it works:** Set difference cleanly isolates users who dropped off between PAN verification and KYC.\n**Why:** Feeds automated WhatsApp/push-notification drop-off recovery journeys.\n**Concept:** `EXCEPT` set difference."
  },
  {
    id: 113,
    title: "User Engagement: Active Days per User",
    domain: "growth_funnel",
    difficulty: "Intermediate",
    concept: "COUNT(DISTINCT event_date)",
    prompt: "For each user in `app_users`, count how many distinct days (`active_days`) they had at least one event. Return `user_id`, `utm_source`, `active_days`, ordered by `active_days` descending, `user_id` ascending.",
    hint: "Left join `app_users` to `app_events` and use `COUNT(DISTINCT e.event_date)`.",
    solution: `SELECT u.user_id,
       u.utm_source,
       COUNT(DISTINCT e.event_date) AS active_days
FROM app_users u
LEFT JOIN app_events e ON u.user_id = e.user_id
GROUP BY u.user_id, u.utm_source
ORDER BY active_days DESC, u.user_id ASC;`,
    explanation: "**How it works:** Counts unique calendar days per user.\n**Why:** Active-days distribution (L5/L7/L30 stickiness) separates power users from one-day visitors.\n**Concept:** `COUNT(DISTINCT date)`."
  },
  {
    id: 114,
    title: "Cumulative Signups Over Time",
    domain: "growth_funnel",
    difficulty: "Advanced",
    concept: "Daily Aggregation + Running Sum",
    prompt: "Aggregate daily signups from `app_users` and compute the running total of signups (`cumulative_users`), ordered by `signup_date`.",
    hint: "Group by `signup_date` in a CTE, then `SUM(daily_signups) OVER (ORDER BY signup_date)`.",
    solution: `WITH daily AS (
  SELECT signup_date, COUNT(*) AS daily_signups
  FROM app_users
  GROUP BY signup_date
)
SELECT signup_date,
       daily_signups,
       SUM(daily_signups) OVER (ORDER BY signup_date) AS cumulative_users
FROM daily
ORDER BY signup_date;`,
    explanation: "**How it works:** Aggregates to daily grain first, then accumulates.\n**Why:** Tracks total registered user base growth.\n**Concept:** CTE + running total."
  },
  {
    id: 115,
    title: "Referral Attribution Check",
    domain: "growth_funnel",
    difficulty: "Intermediate",
    concept: "JOIN + Data Quality Check",
    prompt: "Verify whether every `referee_id` in `referrals` has `utm_source = 'Referral'` in `app_users`. Return `referral_id`, `referee_id`, `utm_source`, `reward_credited`.",
    hint: "Join `referrals` to `app_users` on `r.referee_id = u.user_id`.",
    solution: `SELECT r.referral_id,
       r.referee_id,
       u.utm_source,
       r.reward_credited
FROM referrals r
JOIN app_users u ON r.referee_id = u.user_id
ORDER BY r.referral_id;`,
    explanation: "**How it works:** Cross-checks the referral table against user attribution.\n**Why:** Data Analysts frequently run attribution sanity checks to catch tracking discrepancies (e.g., referee 10 marked `Organic` despite a referral record!).\n**Concept:** Cross-table data quality audit."
  },
  {
    id: 116,
    title: "Events per User Session/Day",
    domain: "growth_funnel",
    difficulty: "Intermediate",
    concept: "Two-Level Aggregation",
    prompt: "Find the average number of events fired per active user-day (`avg_events_per_user_day`, rounded to 2 decimals).",
    hint: "Count events per `(user_id, event_date)` in a CTE, then take `AVG()`.",
    solution: `WITH user_day AS (
  SELECT user_id, event_date, COUNT(*) AS events_cnt
  FROM app_events
  GROUP BY user_id, event_date
)
SELECT ROUND(AVG(events_cnt), 2) AS avg_events_per_user_day
FROM user_day;`,
    explanation: "**How it works:** Two-stage aggregation: first grain `(user_id, event_date)`, then average across all user-days.\n**Why:** Measures session depth.\n**Concept:** Nested/CTE two-level aggregation."
  },
  {
    id: 117,
    title: "Rank Channels by Conversion Rate",
    domain: "growth_funnel",
    difficulty: "Advanced",
    concept: "CTE + DENSE_RANK()",
    prompt: "Rank each `utm_source` by its `'first_txn'` conversion rate descending. Return `utm_source`, `total_users`, `conversion_pct`, and `channel_rank`.",
    hint: "Compute conversion rate per channel in a CTE, then `DENSE_RANK() OVER (ORDER BY conversion_pct DESC)`.",
    solution: `WITH channel_conv AS (
  SELECT u.utm_source,
         COUNT(DISTINCT u.user_id) AS total_users,
         ROUND(COUNT(DISTINCT e.user_id) * 100.0 / COUNT(DISTINCT u.user_id), 2) AS conversion_pct
  FROM app_users u
  LEFT JOIN app_events e
    ON u.user_id = e.user_id
   AND e.event_name = 'first_txn'
  GROUP BY u.utm_source
)
SELECT utm_source,
       total_users,
       conversion_pct,
       DENSE_RANK() OVER (ORDER BY conversion_pct DESC) AS channel_rank
FROM channel_conv
ORDER BY channel_rank, utm_source;`,
    explanation: "**How it works:** Ranks acquisition channels on quality (conversion %) rather than raw volume.\n**Why:** Guides performance marketing budget reallocation.\n**Concept:** CTE + `DENSE_RANK()`."
  },
  {
    id: 118,
    title: "Users Who Activated on Same Day as Signup",
    domain: "growth_funnel",
    difficulty: "Intermediate",
    concept: "JOIN on Equal Dates",
    prompt: "Find users whose `'first_txn'` happened on the exact same `event_date` as their `signup_date`. Return `user_id`, `signup_date`, `platform`, `utm_source`.",
    hint: "Join `app_users` and `app_events` on `u.user_id = e.user_id AND u.signup_date = e.event_date` where `e.event_name = 'first_txn'`.",
    solution: `SELECT u.user_id, u.signup_date, u.platform, u.utm_source
FROM app_users u
JOIN app_events e
  ON u.user_id = e.user_id
 AND u.signup_date = e.event_date
WHERE e.event_name = 'first_txn'
ORDER BY u.user_id;`,
    explanation: "**How it works:** Joins on both user ID and date equality.\n**Why:** Day-0 activation is a North Star onboarding metric.\n**Concept:** Multi-condition `JOIN`."
  },
  {
    id: 119,
    title: "First and Last Event Date per User",
    domain: "growth_funnel",
    difficulty: "Intermediate",
    concept: "MIN / MAX + JULIANDAY",
    prompt: "For each user in `app_events`, find `first_event_date`, `last_event_date`, and `lifespan_days` (`last - first`). Order by `lifespan_days` descending, `user_id` ascending.",
    hint: "Group by `user_id` and compute `MIN(event_date)`, `MAX(event_date)`.",
    solution: `SELECT user_id,
       MIN(event_date) AS first_event_date,
       MAX(event_date) AS last_event_date,
       CAST(JULIANDAY(MAX(event_date)) - JULIANDAY(MIN(event_date)) AS INTEGER) AS lifespan_days
FROM app_events
GROUP BY user_id
ORDER BY lifespan_days DESC, user_id ASC;`,
    explanation: "**How it works:** Computes observed user lifespan in the app.\n**Why:** Identifies long-retained vs single-day churned users.\n**Concept:** `MIN()`/`MAX()` date span."
  },
  {
    id: 120,
    title: "3-Day Rolling DAU",
    domain: "growth_funnel",
    difficulty: "Advanced",
    concept: "CTE + Moving Average",
    prompt: "Compute daily `dau` from `app_events`, and then a 3-day moving average (`rolling_3d_dau`, rounded to 2 decimals) using the current day and 2 preceding days.",
    hint: "First compute daily `dau` in a CTE, then `AVG(dau) OVER (ORDER BY event_date ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)`.",
    solution: `WITH daily_dau AS (
  SELECT event_date, COUNT(DISTINCT user_id) AS dau
  FROM app_events
  GROUP BY event_date
)
SELECT event_date,
       dau,
       ROUND(
         AVG(dau) OVER (ORDER BY event_date ROWS BETWEEN 2 PRECEDING AND CURRENT ROW),
         2
       ) AS rolling_3d_dau
FROM daily_dau
ORDER BY event_date;`,
    explanation: "**How it works:** Smooths daily active user fluctuations with a 3-day rolling window.\n**Why:** Eliminates weekday/weekend noise in product growth dashboards.\n**Concept:** Moving average over aggregated time series."
  },

  // ==================== 121-150: SUPPORT, COLLECTIONS & CROSS-DOMAIN MASTERY ====================
  {
    id: 121,
    title: "Open (Unresolved) Support Tickets",
    domain: "support_ops",
    difficulty: "Basic",
    concept: "IS NULL",
    prompt: "Find all support tickets that have not been resolved yet (`resolved_at IS NULL`). Return `ticket_id`, `customer_id`, `product`, `issue_category`, `priority`, `created_at`.",
    hint: "Filter `WHERE resolved_at IS NULL`.",
    solution: `SELECT ticket_id, customer_id, product, issue_category, priority, created_at
FROM support_tickets
WHERE resolved_at IS NULL;`,
    explanation: "**How it works:** Uses `IS NULL` to find open backlog tickets.\n**Why:** Ops leads monitor open ticket aging daily.\n**Concept:** `IS NULL` filtering."
  },
  {
    id: 122,
    title: "Ticket Volume and Avg CSAT by Product",
    domain: "support_ops",
    difficulty: "Basic",
    concept: "GROUP BY + AVG (NULL-safe)",
    prompt: "For each `product` in `support_tickets`, calculate `ticket_count` and `avg_csat` (rounded to 2 decimals), ordered by `ticket_count` descending.",
    hint: "Group by `product`; `AVG(csat_score)` automatically ignores `NULL`s.",
    solution: `SELECT product,
       COUNT(*) AS ticket_count,
       ROUND(AVG(csat_score), 2) AS avg_csat
FROM support_tickets
GROUP BY product
ORDER BY ticket_count DESC, product ASC;`,
    explanation: "**How it works:** `COUNT(*)` counts all tickets (including open ones), while `AVG(csat_score)` averages only rated tickets.\n**Why:** Pinpoints which product line generates the most support load and lowest satisfaction.\n**Concept:** `AVG()` NULL-skipping behavior."
  },
  {
    id: 123,
    title: "Ticket Resolution Time in Hours",
    domain: "support_ops",
    difficulty: "Intermediate",
    concept: "JULIANDAY Hours Calculation",
    prompt: "For all resolved tickets (`resolved_at IS NOT NULL`), compute `resolution_hours` (`(JULIANDAY(resolved_at) - JULIANDAY(created_at)) * 24`, rounded to 2 decimals). Return `ticket_id`, `product`, `priority`, `resolution_hours`, ordered by `resolution_hours` descending.",
    hint: "Multiply `JULIANDAY` difference by `24.0`.",
    solution: `SELECT ticket_id,
       product,
       priority,
       ROUND((JULIANDAY(resolved_at) - JULIANDAY(created_at)) * 24.0, 2) AS resolution_hours
FROM support_tickets
WHERE resolved_at IS NOT NULL
ORDER BY resolution_hours DESC;`,
    explanation: "**How it works:** `JULIANDAY` returns fractional days; multiplying by `24.0` converts to hours.\n**Why:** Support SLAs are measured in hours (e.g., Critical <= 2h, High <= 8h, Low <= 24h).\n**Concept:** Sub-day datetime arithmetic."
  },
  {
    id: 124,
    title: "SLA Breach Detection by Priority",
    domain: "support_ops",
    difficulty: "Intermediate",
    concept: "CASE SLA Thresholds",
    prompt: "Define SLA targets: `'Critical'` <= 2h, `'High'` <= 6h, `'Medium'` <= 12h, `'Low'` <= 24h. For resolved tickets, flag `sla_status` as `'Breached'` or `'Met'`. Return `ticket_id`, `priority`, `resolution_hours`, `sla_status`.",
    hint: "Compute `resolution_hours` in a CTE and apply a `CASE` against `priority`.",
    solution: `WITH res AS (
  SELECT ticket_id,
         priority,
         ROUND((JULIANDAY(resolved_at) - JULIANDAY(created_at)) * 24.0, 2) AS resolution_hours
  FROM support_tickets
  WHERE resolved_at IS NOT NULL
)
SELECT ticket_id,
       priority,
       resolution_hours,
       CASE
         WHEN priority = 'Critical' AND resolution_hours > 2 THEN 'Breached'
         WHEN priority = 'High' AND resolution_hours > 6 THEN 'Breached'
         WHEN priority = 'Medium' AND resolution_hours > 12 THEN 'Breached'
         WHEN priority = 'Low' AND resolution_hours > 24 THEN 'Breached'
         ELSE 'Met'
       END AS sla_status
FROM res
ORDER BY ticket_id;`,
    explanation: "**How it works:** Evaluates priority-specific SLA thresholds.\n**Why:** SLA Compliance % is a core Support Ops KPI.\n**Concept:** Rule-based `CASE` classification."
  },
  {
    id: 125,
    title: "Support Agent Performance Leaderboard",
    domain: "support_ops",
    difficulty: "Intermediate",
    concept: "JOIN + Multiple Aggregates",
    prompt: "For agents in the `'Support'` team, show `agent_id`, `agent_name`, `tickets_handled`, `resolved_tickets`, and `avg_csat` (rounded to 2 decimals), ordered by `avg_csat` descending.",
    hint: "Join `agents` and `support_tickets` where `a.team = 'Support'`.",
    solution: `SELECT a.agent_id,
       a.agent_name,
       COUNT(t.ticket_id) AS tickets_handled,
       COUNT(t.resolved_at) AS resolved_tickets,
       ROUND(AVG(t.csat_score), 2) AS avg_csat
FROM agents a
LEFT JOIN support_tickets t ON a.agent_id = t.agent_id
WHERE a.team = 'Support'
GROUP BY a.agent_id, a.agent_name
ORDER BY avg_csat DESC, resolved_tickets DESC;`,
    explanation: "**How it works:** `COUNT(t.resolved_at)` counts only non-null resolved timestamps.\n**Why:** Balances productivity (`resolved_tickets`) with quality (`avg_csat`).\n**Concept:** `COUNT(col)` vs `COUNT(*)`."
  },
  {
    id: 126,
    title: "Collection Call Outcomes Summary",
    domain: "support_ops",
    difficulty: "Basic",
    concept: "GROUP BY + Percentage",
    prompt: "Summarize `collection_calls` by `outcome` (`PTP`, `Paid`, `No_Answer`, `Refused`): return `outcome`, `call_count`, and `pct_of_calls` (rounded to 2 decimals), ordered by `call_count` descending.",
    hint: "Use `COUNT(*) * 100.0 / SUM(COUNT(*)) OVER ()`.",
    solution: `SELECT outcome,
       COUNT(*) AS call_count,
       ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) AS pct_of_calls
FROM collection_calls
GROUP BY outcome
ORDER BY call_count DESC;`,
    explanation: "**How it works:** Breaks down dialer/collector call outcomes.\n**Why:** High `No_Answer` rates indicate bad contactability/dialer timing; `PTP` -> `Paid` measures collector persuasion.\n**Concept:** Distribution + window share."
  },
  {
    id: 127,
    title: "Promise-to-Pay (PTP) to Paid Conversion per Loan",
    domain: "support_ops",
    difficulty: "Advanced",
    concept: "Self-Join / Conditional HAVING",
    prompt: "Find `loan_id`s in `collection_calls` that had a `'PTP'` call followed by a `'Paid'` call on a later date. Return `loan_id`, `ptp_date`, `paid_date`, `days_to_pay`.",
    hint: "Self-join `collection_calls` `p` (`outcome = 'PTP'`) and `d` (`outcome = 'Paid'`) on `p.loan_id = d.loan_id AND d.call_date > p.call_date`.",
    solution: `SELECT p.loan_id,
       p.call_date AS ptp_date,
       d.call_date AS paid_date,
       CAST(JULIANDAY(d.call_date) - JULIANDAY(p.call_date) AS INTEGER) AS days_to_pay
FROM collection_calls p
JOIN collection_calls d
  ON p.loan_id = d.loan_id
 AND d.call_date > p.call_date
WHERE p.outcome = 'PTP'
  AND d.outcome = 'Paid'
ORDER BY p.loan_id;`,
    explanation: "**How it works:** Links Promise-to-Pay calls to subsequent payment confirmations.\n**Why:** PTP-kept rate measures collection team effectiveness.\n**Concept:** Sequential event self-join."
  },
  {
    id: 128,
    title: "Collections Agent Recovered Amount",
    domain: "support_ops",
    difficulty: "Intermediate",
    concept: "JOIN + Conditional SUM",
    prompt: "For `'Collections'` team agents, calculate `total_calls`, `paid_calls`, and `recovered_amount` (sum of `promised_amount` where `outcome = 'Paid'`). Order by `recovered_amount` descending.",
    hint: "Join `agents` and `collection_calls` where `a.team = 'Collections'`.",
    solution: `SELECT a.agent_id,
       a.agent_name,
       COUNT(c.call_id) AS total_calls,
       SUM(CASE WHEN c.outcome = 'Paid' THEN 1 ELSE 0 END) AS paid_calls,
       SUM(CASE WHEN c.outcome = 'Paid' THEN c.promised_amount ELSE 0 END) AS recovered_amount
FROM agents a
LEFT JOIN collection_calls c ON a.agent_id = c.agent_id
WHERE a.team = 'Collections'
GROUP BY a.agent_id, a.agent_name
ORDER BY recovered_amount DESC;`,
    explanation: "**How it works:** Evaluates collection agents on actual cash recovered, not just call volume.\n**Why:** Incentives in collections ops are tied to recovered rupees.\n**Concept:** Conditional `SUM` + `LEFT JOIN`."
  },
  {
    id: 129,
    title: "Shift-Wise Support Performance",
    domain: "support_ops",
    difficulty: "Intermediate",
    concept: "JOIN + GROUP BY",
    prompt: "Compare `'Morning'` vs `'Evening'` support shifts on `ticket_count`, `avg_csat` (rounded to 2 decimals), and `avg_res_hours` (rounded to 2 decimals).",
    hint: "Join `agents` and `support_tickets` where `a.team = 'Support'` and group by `a.shift`.",
    solution: `SELECT a.shift,
       COUNT(t.ticket_id) AS ticket_count,
       ROUND(AVG(t.csat_score), 2) AS avg_csat,
       ROUND(AVG((JULIANDAY(t.resolved_at) - JULIANDAY(t.created_at)) * 24.0), 2) AS avg_res_hours
FROM agents a
JOIN support_tickets t ON a.agent_id = t.agent_id
WHERE a.team = 'Support'
GROUP BY a.shift
ORDER BY avg_csat DESC;`,
    explanation: "**How it works:** Compares shift-level SLA and CSAT.\n**Why:** Evening/night shifts often have fewer senior escalations and longer resolution times.\n**Concept:** Multi-metric shift comparison."
  },
  {
    id: 130,
    title: "Rank Support Tickets by Resolution Time per Product",
    domain: "support_ops",
    difficulty: "Advanced",
    concept: "CTE + RANK()",
    prompt: "For resolved tickets, rank tickets within each `product` by `resolution_hours` descending (slowest = rank 1). Return `product`, `ticket_id`, `issue_category`, `resolution_hours`, `slow_rank`.",
    hint: "Compute `resolution_hours` in a CTE, then `RANK() OVER (PARTITION BY product ORDER BY resolution_hours DESC)`.",
    solution: `WITH res AS (
  SELECT product,
         ticket_id,
         issue_category,
         ROUND((JULIANDAY(resolved_at) - JULIANDAY(created_at)) * 24.0, 2) AS resolution_hours
  FROM support_tickets
  WHERE resolved_at IS NOT NULL
)
SELECT product,
       ticket_id,
       issue_category,
       resolution_hours,
       RANK() OVER (PARTITION BY product ORDER BY resolution_hours DESC) AS slow_rank
FROM res
ORDER BY product, slow_rank, ticket_id;`,
    explanation: "**How it works:** Identifies the slowest-resolved tickets inside each product vertical.\n**Why:** Feeds weekly ops post-mortems.\n**Concept:** Partitioned `RANK()`."
  },
  {
    id: 131,
    title: "Customers With Low CSAT (< 4) Follow-Up List",
    domain: "support_ops",
    difficulty: "Basic",
    concept: "WHERE + ORDER BY",
    prompt: "List all tickets with `csat_score < 4`. Return `ticket_id`, `customer_id`, `product`, `issue_category`, `csat_score`, `agent_id`.",
    hint: "Filter `csat_score < 4` (note: NULLs are automatically excluded by `< 4`).",
    solution: `SELECT ticket_id, customer_id, product, issue_category, csat_score, agent_id
FROM support_tickets
WHERE csat_score < 4
ORDER BY csat_score ASC, ticket_id ASC;`,
    explanation: "**How it works:** `csat_score < 4` returns only non-null scores 1, 2, or 3.\n**Why:** Detractor tickets (CSAT 1–3) trigger QA call-listening reviews.\n**Concept:** Comparison with NULLs."
  },
  {
    id: 132,
    title: "Agent Ticket Share Percentage",
    domain: "support_ops",
    difficulty: "Advanced",
    concept: "Window Grand Total Share",
    prompt: "Calculate each support agent's `tickets_handled` and their percentage share of all support tickets (`ticket_share_pct`, rounded to 2 decimals).",
    hint: "Use `COUNT(t.ticket_id) * 100.0 / SUM(COUNT(t.ticket_id)) OVER ()`.",
    solution: `SELECT a.agent_name,
       COUNT(t.ticket_id) AS tickets_handled,
       ROUND(COUNT(t.ticket_id) * 100.0 / SUM(COUNT(t.ticket_id)) OVER (), 2) AS ticket_share_pct
FROM agents a
JOIN support_tickets t ON a.agent_id = t.agent_id
GROUP BY a.agent_id, a.agent_name
ORDER BY tickets_handled DESC;`,
    explanation: "**How it works:** Computes workload distribution across agents.\n**Why:** Ensures balanced ticket routing.\n**Concept:** Grouped count over window grand total."
  },
  {
    id: 133,
    title: "Daily Ticket Creation Running Total",
    domain: "support_ops",
    difficulty: "Advanced",
    concept: "STRFTIME Date + Running Sum",
    prompt: "Aggregate `support_tickets` by `created_date` (`DATE(created_at)`) and compute `daily_tickets` and `cumulative_tickets`.",
    hint: "Group by `DATE(created_at)` in a CTE, then `SUM(daily_tickets) OVER (ORDER BY created_date)`.",
    solution: `WITH daily AS (
  SELECT DATE(created_at) AS created_date, COUNT(*) AS daily_tickets
  FROM support_tickets
  GROUP BY DATE(created_at)
)
SELECT created_date,
       daily_tickets,
       SUM(daily_tickets) OVER (ORDER BY created_date) AS cumulative_tickets
FROM daily
ORDER BY created_date;`,
    explanation: "**How it works:** Extracts date from timestamp and computes cumulative ticket volume.\n**Why:** Tracks monthly support volume trajectory.\n**Concept:** `DATE()` truncation + running total."
  },
  {
    id: 134,
    title: "High-Priority Ticket Resolution vs Low-Priority",
    domain: "support_ops",
    difficulty: "Intermediate",
    concept: "CASE Grouping",
    prompt: "Group resolved tickets into `'Urgent'` (`Critical`, `High`) vs `'Standard'` (`Medium`, `Low`) and compute `ticket_count` and `avg_res_hours` (rounded to 2 decimals).",
    hint: "Use `CASE WHEN priority IN ('Critical','High') THEN 'Urgent' ELSE 'Standard' END`.",
    solution: `SELECT CASE WHEN priority IN ('Critical', 'High') THEN 'Urgent' ELSE 'Standard' END AS priority_group,
       COUNT(*) AS ticket_count,
       ROUND(AVG((JULIANDAY(resolved_at) - JULIANDAY(created_at)) * 24.0), 2) AS avg_res_hours
FROM support_tickets
WHERE resolved_at IS NOT NULL
GROUP BY priority_group
ORDER BY avg_res_hours ASC;`,
    explanation: "**How it works:** Validates that Urgent tickets are indeed resolved faster than Standard tickets.\n**Why:** Confirms triage/prioritization rules are working.\n**Concept:** Derived group bucketing."
  },
  {
    id: 135,
    title: "Agents With Zero Resolved Tickets Under 4 Hours",
    domain: "support_ops",
    difficulty: "Intermediate",
    concept: "Subquery / Conditional HAVING",
    prompt: "Find support agents who have handled tickets, along with how many of their tickets were resolved within 4 hours (`fast_resolutions`).",
    hint: "Use `SUM(CASE WHEN resolved_at IS NOT NULL AND (JULIANDAY(resolved_at) - JULIANDAY(created_at)) * 24 <= 4 THEN 1 ELSE 0 END)`.",
    solution: `SELECT a.agent_name,
       COUNT(t.ticket_id) AS total_tickets,
       SUM(
         CASE
           WHEN t.resolved_at IS NOT NULL
            AND (JULIANDAY(t.resolved_at) - JULIANDAY(t.created_at)) * 24.0 <= 4 THEN 1
           ELSE 0
         END
       ) AS fast_resolutions
FROM agents a
JOIN support_tickets t ON a.agent_id = t.agent_id
GROUP BY a.agent_id, a.agent_name
ORDER BY fast_resolutions DESC, a.agent_name;`,
    explanation: "**How it works:** Counts tickets meeting a 4-hour fast-resolution SLA per agent.\n**Why:** Recognizes high-speed agents.\n**Concept:** Conditional `SUM` with datetime threshold."
  },

  // ==================== 136-150: ADVANCED INTERVIEW CAPSTONES (LENDING & UPI) ====================
  {
    id: 136,
    title: "Second Highest Principal Loan per Product",
    domain: "lending",
    difficulty: "Advanced",
    concept: "DENSE_RANK() Nth Highest",
    prompt: "Find the **2nd highest** `principal_amount` loan(s) in each `product_type`. Return `product_type`, `loan_id`, `principal_amount`.",
    hint: "Use `DENSE_RANK() OVER (PARTITION BY product_type ORDER BY principal_amount DESC)` and filter `rnk = 2`.",
    solution: `WITH ranked AS (
  SELECT product_type,
         loan_id,
         principal_amount,
         DENSE_RANK() OVER (PARTITION BY product_type ORDER BY principal_amount DESC) AS rnk
  FROM loans
)
SELECT product_type, loan_id, principal_amount
FROM ranked
WHERE rnk = 2
ORDER BY product_type, loan_id;`,
    explanation: "**How it works:** `DENSE_RANK()` handles ties properly without skipping rank 2.\n**Why:** 'Nth highest per group' is a classic SQL interview staple.\n**Concept:** `DENSE_RANK()` = N."
  },
  {
    id: 137,
    title: "Customer Total Exposure (Multiple Loans)",
    domain: "lending",
    difficulty: "Intermediate",
    concept: "JOIN + Active Exposure",
    prompt: "For each customer with at least one `'Active'` or `'NPA'` loan, compute `open_loans` and `total_exposure` (sum of `principal_amount`). Order by `total_exposure` descending.",
    hint: "Filter `l.loan_status IN ('Active', 'NPA')` and group by customer.",
    solution: `SELECT c.customer_id,
       c.full_name,
       COUNT(l.loan_id) AS open_loans,
       SUM(l.principal_amount) AS total_exposure
FROM customers c
JOIN loans l ON c.customer_id = l.customer_id
WHERE l.loan_status IN ('Active', 'NPA')
GROUP BY c.customer_id, c.full_name
ORDER BY total_exposure DESC;`,
    explanation: "**How it works:** Excludes `Closed` and `Written_Off` loans to measure live credit exposure per borrower.\n**Why:** Credit bureaus and risk engines cap total open exposure per PAN.\n**Concept:** Filtered `JOIN` + `GROUP BY`."
  },
  {
    id: 138,
    title: "EMI Payment Mode Shift (NACH vs UPI)",
    domain: "lending",
    difficulty: "Intermediate",
    concept: "Conditional Aggregation",
    prompt: "For `repayments` where `paid_amount > 0`, group by `payment_mode` and compute `emi_count`, `total_collected`, and `avg_dpd` (rounded to 2 decimals).",
    hint: "Filter `paid_amount > 0` and group by `payment_mode`.",
    solution: `SELECT payment_mode,
       COUNT(*) AS emi_count,
       SUM(paid_amount) AS total_collected,
       ROUND(AVG(dpd_days), 2) AS avg_dpd
FROM repayments
WHERE paid_amount > 0
GROUP BY payment_mode
ORDER BY emi_count DESC;`,
    explanation: "**How it works:** Compares auto-debit (`NACH`) vs manual `UPI` repayments.\n**Why:** NACH auto-debit almost always has ~0 DPD, while manual UPI payments occur after a NACH bounce (higher DPD).\n**Concept:** Payment rail performance analysis."
  },
  {
    id: 139,
    title: "Loans With Zero Delayed EMIs (Clean Track)",
    domain: "lending",
    difficulty: "Intermediate",
    concept: "HAVING MAX(dpd_days) = 0",
    prompt: "Find all `loan_id`s in `repayments` that have never had a late EMI (`MAX(dpd_days) = 0`). Return `loan_id` and `emis_paid`.",
    hint: "Group `repayments` by `loan_id` and use `HAVING MAX(dpd_days) = 0`.",
    solution: `SELECT loan_id, COUNT(*) AS emis_paid
FROM repayments
GROUP BY loan_id
HAVING MAX(dpd_days) = 0
ORDER BY loan_id;`,
    explanation: "**How it works:** If the maximum DPD across all EMIs of a loan is 0, every single EMI was paid on time.\n**Why:** Clean-track borrowers qualify for top-up loans or lower rates.\n**Concept:** `HAVING MAX(...) = 0`."
  },
  {
    id: 140,
    title: "State-Wise Loan Penetration & Avg Credit Score",
    domain: "lending",
    difficulty: "Intermediate",
    concept: "LEFT JOIN + COUNT(DISTINCT)",
    prompt: "For each `state` in `customers`, compute `total_customers`, `borrowers` (distinct customers with >=1 loan), and `avg_credit_score` (rounded to 1 decimal). Order by `total_customers` descending, `state` ascending.",
    hint: "Left join `customers` to `loans` and use `COUNT(DISTINCT c.customer_id)` and `COUNT(DISTINCT l.customer_id)`.",
    solution: `SELECT c.state,
       COUNT(DISTINCT c.customer_id) AS total_customers,
       COUNT(DISTINCT l.customer_id) AS borrowers,
       ROUND(AVG(c.credit_score), 1) AS avg_credit_score
FROM customers c
LEFT JOIN loans l ON c.customer_id = l.customer_id
GROUP BY c.state
ORDER BY total_customers DESC, c.state ASC;`,
    explanation: "**How it works:** Uses `COUNT(DISTINCT ...)` to prevent repeat loans from inflating customer counts.\n**Why:** Measures geographic penetration from registered users to funded borrowers.\n**Concept:** Fan-out safe `LEFT JOIN`."
  },
  {
    id: 141,
    title: "Approval Funnel Drop-Off: Applied vs Disbursed by Month",
    domain: "lending",
    difficulty: "Intermediate",
    concept: "STRFTIME + Conditional Aggregation",
    prompt: "For each application month (`YYYY-MM` of `applied_date`), compute `total_apps`, `disbursed_apps`, `rejected_apps`, and `disbursal_pct` (rounded to 2 decimals).",
    hint: "Group `loan_applications` by `STRFTIME('%Y-%m', applied_date)`.",
    solution: `SELECT STRFTIME('%Y-%m', applied_date) AS app_month,
       COUNT(*) AS total_apps,
       SUM(CASE WHEN stage = 'Disbursed' THEN 1 ELSE 0 END) AS disbursed_apps,
       SUM(CASE WHEN stage = 'Rejected' THEN 1 ELSE 0 END) AS rejected_apps,
       ROUND(SUM(CASE WHEN stage = 'Disbursed' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) AS disbursal_pct
FROM loan_applications
GROUP BY app_month
ORDER BY app_month;`,
    explanation: "**How it works:** Tracks monthly underwriting funnel efficiency.\n**Why:** Sudden drops in `disbursal_pct` signal tightened credit policy or KYC vendor outages.\n**Concept:** Monthly funnel conversion."
  },
  {
    id: 142,
    title: "Customers With Multiple Applications (Re-Applicants)",
    domain: "lending",
    difficulty: "Intermediate",
    concept: "Self-Join / HAVING",
    prompt: "Find customers who submitted more than 1 loan application. Return `customer_id`, `full_name`, `app_count`, `disbursed_count`.",
    hint: "Join `customers` and `loan_applications`, group by customer, `HAVING COUNT(*) > 1`.",
    solution: `SELECT c.customer_id,
       c.full_name,
       COUNT(la.app_id) AS app_count,
       SUM(CASE WHEN la.stage = 'Disbursed' THEN 1 ELSE 0 END) AS disbursed_count
FROM customers c
JOIN loan_applications la ON c.customer_id = la.customer_id
GROUP BY c.customer_id, c.full_name
HAVING COUNT(la.app_id) > 1
ORDER BY c.customer_id;`,
    explanation: "**How it works:** Distinguishes repeat borrowers from previously rejected re-applicants.\n**Why:** Helps risk teams study re-application behavior.\n**Concept:** `HAVING COUNT(*) > 1` + conditional count."
  },
  {
    id: 143,
    title: "Interest Rate Spread vs Product Average",
    domain: "lending",
    difficulty: "Advanced",
    concept: "Window AVG() OVER (PARTITION BY)",
    prompt: "For every loan, show `loan_id`, `product_type`, `interest_rate`, `product_avg_rate` (rounded to 2 decimals), and `rate_diff` (`interest_rate - product_avg_rate`, rounded to 2 decimals). Order by `rate_diff` descending.",
    hint: "Use `AVG(interest_rate) OVER (PARTITION BY product_type)`.",
    solution: `SELECT loan_id,
       product_type,
       interest_rate,
       ROUND(AVG(interest_rate) OVER (PARTITION BY product_type), 2) AS product_avg_rate,
       ROUND(interest_rate - AVG(interest_rate) OVER (PARTITION BY product_type), 2) AS rate_diff
FROM loans
ORDER BY rate_diff DESC, loan_id ASC;`,
    explanation: "**How it works:** Compares each loan's pricing against its product benchmark without a self-join or subquery.\n**Why:** Checks risk-based pricing dispersion.\n**Concept:** Partitioned window average comparison."
  },
  {
    id: 144,
    title: "Latest Repayment Status per Loan",
    domain: "lending",
    difficulty: "Advanced",
    concept: "ROW_NUMBER() Latest Record",
    prompt: "For every loan in `repayments`, fetch only its most recent EMI row (highest `emi_number`). Return `loan_id`, `emi_number`, `due_date`, `paid_amount`, `dpd_days`, ordered by `dpd_days` descending, `loan_id` ascending.",
    hint: "Use `ROW_NUMBER() OVER (PARTITION BY loan_id ORDER BY emi_number DESC)` and filter `rn = 1`.",
    solution: `WITH latest_emi AS (
  SELECT loan_id,
         emi_number,
         due_date,
         paid_amount,
         dpd_days,
         ROW_NUMBER() OVER (PARTITION BY loan_id ORDER BY emi_number DESC) AS rn
  FROM repayments
)
SELECT loan_id, emi_number, due_date, paid_amount, dpd_days
FROM latest_emi
WHERE rn = 1
ORDER BY dpd_days DESC, loan_id ASC;`,
    explanation: "**How it works:** Deduplicates repayment history to the latest EMI snapshot per loan.\n**Why:** Snapshot tables in fintech data warehouses rely heavily on `ROW_NUMBER() ... DESC`.\n**Concept:** Latest-record deduplication."
  },
  {
    id: 145,
    title: "UPI Day-of-Week Traffic Pattern",
    domain: "upi_payments",
    difficulty: "Intermediate",
    concept: "STRFTIME('%w') + CASE",
    prompt: "Map `STRFTIME('%w', txn_timestamp)` (`0`=Sun .. `6`=Sat) to `'Weekend'` (`0`,`6`) vs `'Weekday'` (`1`-`5`) and compute `txn_count`, `success_gmv`, and `avg_ticket_size` (rounded to 2 decimals) for successful transactions.",
    hint: "Use `CASE WHEN STRFTIME('%w', txn_timestamp) IN ('0','6') THEN 'Weekend' ELSE 'Weekday' END`.",
    solution: `SELECT CASE
         WHEN STRFTIME('%w', txn_timestamp) IN ('0', '6') THEN 'Weekend'
         ELSE 'Weekday'
       END AS day_type,
       COUNT(*) AS txn_count,
       SUM(amount) AS success_gmv,
       ROUND(AVG(amount), 2) AS avg_ticket_size
FROM upi_transactions
WHERE status = 'Success'
GROUP BY day_type;`,
    explanation: "**How it works:** `STRFTIME('%w', ...)` returns 0 for Sunday through 6 for Saturday.\n**Why:** P2M food/grocery spikes on weekends while Bill_Pay/P2P spikes on weekdays.\n**Concept:** Day-of-week segmentation."
  },
  {
    id: 146,
    title: "Top P2M Merchant per City",
    domain: "upi_payments",
    difficulty: "Advanced",
    concept: "JOIN + CTE + DENSE_RANK",
    prompt: "Find the top merchant by successful GMV in each `merchants.city`. Return `city`, `merchant_name`, `gmv`.",
    hint: "Group by `m.city, m.merchant_name` in CTE 1, rank by `gmv DESC` partitioned by `city` in CTE 2.",
    solution: `WITH city_merch AS (
  SELECT m.city,
         m.merchant_name,
         SUM(t.amount) AS gmv
  FROM upi_transactions t
  JOIN merchants m ON t.merchant_id = m.merchant_id
  WHERE t.status = 'Success'
  GROUP BY m.city, m.merchant_name
),
ranked AS (
  SELECT city,
         merchant_name,
         gmv,
         DENSE_RANK() OVER (PARTITION BY city ORDER BY gmv DESC) AS rnk
  FROM city_merch
)
SELECT city, merchant_name, gmv
FROM ranked
WHERE rnk = 1
ORDER BY gmv DESC;`,
    explanation: "**How it works:** Aggregates merchant GMV per city, then picks rank 1 per city.\n**Why:** Identifies anchor merchants in each metro.\n**Concept:** Chained CTE + `DENSE_RANK()`."
  },
  {
    id: 147,
    title: "UPI User Tenure vs Spend",
    domain: "upi_payments",
    difficulty: "Intermediate",
    concept: "COALESCE + LEFT JOIN",
    prompt: "List all 10 `upi_users` with their `total_success_txns` and `total_spend` (0 if none), ordered by `total_spend` descending, `user_id` ascending.",
    hint: "Left join `upi_users` to `upi_transactions` with `t.status = 'Success'` in `ON`.",
    solution: `SELECT u.user_id,
       u.full_name,
       COUNT(t.txn_id) AS total_success_txns,
       COALESCE(SUM(t.amount), 0) AS total_spend
FROM upi_users u
LEFT JOIN upi_transactions t
  ON u.user_id = t.sender_id
 AND t.status = 'Success'
GROUP BY u.user_id, u.full_name
ORDER BY total_spend DESC, u.user_id ASC;`,
    explanation: "**How it works:** Preserves all users including zero-spend users.\n**Why:** Prevents survivorship bias when reporting user-level averages.\n**Concept:** `LEFT JOIN` + `COALESCE`."
  },
  {
    id: 148,
    title: "Mutual Fund SIP vs Lumpsum Mix by City",
    domain: "mutual_funds",
    difficulty: "Intermediate",
    concept: "Conditional Pivot",
    prompt: "For each `city` in `mf_folios`, compute `sip_volume`, `lumpsum_volume`, and `sip_share_pct` (`sip_volume * 100.0 / (sip_volume + lumpsum_volume)`, rounded to 2 decimals) for successful purchases.",
    hint: "Use conditional `SUM(CASE WHEN t.txn_type = 'SIP' ...)` and `SUM(CASE WHEN t.txn_type = 'Lumpsum' ...)`.",
    solution: `SELECT fo.city,
       SUM(CASE WHEN t.txn_type = 'SIP' THEN t.amount ELSE 0 END) AS sip_volume,
       SUM(CASE WHEN t.txn_type = 'Lumpsum' THEN t.amount ELSE 0 END) AS lumpsum_volume,
       ROUND(
         SUM(CASE WHEN t.txn_type = 'SIP' THEN t.amount ELSE 0 END) * 100.0
         / SUM(t.amount),
         2
       ) AS sip_share_pct
FROM mf_folios fo
JOIN mf_transactions t ON fo.folio_id = t.folio_id
WHERE t.status = 'Success'
  AND t.txn_type IN ('SIP', 'Lumpsum')
GROUP BY fo.city
ORDER BY sip_share_pct DESC;`,
    explanation: "**How it works:** Pivots SIP and Lumpsum into side-by-side columns and computes SIP mix %.\n**Why:** SIPs are stickier than Lumpsums.\n**Concept:** Conditional pivot + mix percentage."
  },
  {
    id: 149,
    title: "EMI Principal Coverage (Paid vs Original Principal)",
    domain: "lending",
    difficulty: "Advanced",
    concept: "Multi-Table CTE Join",
    prompt: "For each loan that has at least 1 repayment record, compute `total_paid` from `repayments` and `pct_of_principal_repaid` (`total_paid * 100.0 / principal_amount`, rounded to 2 decimals). Return `loan_id`, `product_type`, `principal_amount`, `total_paid`, `pct_of_principal_repaid`, ordered by `pct_of_principal_repaid` descending.",
    hint: "Aggregate `repayments` by `loan_id` in a CTE, then join `loans`.",
    solution: `WITH paid_by_loan AS (
  SELECT loan_id, SUM(paid_amount) AS total_paid
  FROM repayments
  GROUP BY loan_id
)
SELECT l.loan_id,
       l.product_type,
       l.principal_amount,
       p.total_paid,
       ROUND(p.total_paid * 100.0 / l.principal_amount, 2) AS pct_of_principal_repaid
FROM loans l
JOIN paid_by_loan p ON l.loan_id = p.loan_id
ORDER BY pct_of_principal_repaid DESC;`,
    explanation: "**How it works:** Aggregates child table first in a CTE, then joins to parent `loans`.\n**Why:** Pre-aggregating before joining is the safest, cleanest pattern for parent-child ratio queries.\n**Concept:** Pre-aggregate CTE + `JOIN`."
  },
  {
    id: 150,
    title: "Cross-Product Customer Executive Summary (UNION ALL)",
    domain: "lending",
    difficulty: "Advanced",
    concept: "UNION ALL Summary Table",
    prompt: "Build a single executive KPI summary table from the lending database with two columns (`metric_name`, `metric_value`) using `UNION ALL` for: `'Total Customers'`, `'Verified Customers'`, `'Total Disbursed Loans'`, `'Active Loans'`, and `'NPA/Written-Off Loans'`.",
    hint: "Write 5 `SELECT 'label' AS metric_name, COUNT(*) AS metric_value FROM ...` queries joined by `UNION ALL`.",
    solution: `SELECT 'Total Customers' AS metric_name, COUNT(*) AS metric_value FROM customers
UNION ALL
SELECT 'Verified Customers', COUNT(*) FROM customers WHERE kyc_status = 'Verified'
UNION ALL
SELECT 'Total Disbursed Loans', COUNT(*) FROM loans
UNION ALL
SELECT 'Active Loans', COUNT(*) FROM loans WHERE loan_status = 'Active'
UNION ALL
SELECT 'NPA/Written-Off Loans', COUNT(*) FROM loans WHERE loan_status IN ('NPA', 'Written_Off');`,
    explanation: "**How it works:** `UNION ALL` stacks multiple metric queries vertically into a tidy KPI table without deduplication overhead.\n**Why:** Executive Slack/email digests and Looker/Metabase KPI tiles are frequently powered by `UNION ALL` metric tables.\n**Concept:** `UNION ALL` KPI stacking."
  }
);
