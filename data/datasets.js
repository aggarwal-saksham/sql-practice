// 6 realistic fintech datasets in SQLite
// Each dataset has schema metadata (for the left-pane Schema viewer) and SQLite DDL + seed data.

window.DATASETS = {
  lending: {
    id: "lending",
    name: "Lending (Cash & Home Loans)",
    description: "Customers, loan applications, disbursed loans, and EMI repayment schedules with DPD.",
    tables: [
      {
        name: "customers",
        columns: [
          "customer_id INT PK", "full_name TEXT", "city TEXT", "state TEXT",
          "age INT", "monthly_income INT", "credit_score INT",
          "employment_type TEXT", "signup_date DATE", "kyc_status TEXT"
        ]
      },
      {
        name: "loan_applications",
        columns: [
          "app_id INT PK", "customer_id INT FK", "product_type TEXT",
          "applied_amount INT", "tenure_months INT", "applied_date DATE",
          "stage TEXT", "rejection_reason TEXT"
        ]
      },
      {
        name: "loans",
        columns: [
          "loan_id INT PK", "app_id INT FK", "customer_id INT FK",
          "product_type TEXT", "principal_amount INT", "interest_rate REAL",
          "tenure_months INT", "emi_amount INT", "disbursed_date DATE", "loan_status TEXT"
        ]
      },
      {
        name: "repayments",
        columns: [
          "repayment_id INT PK", "loan_id INT FK", "emi_number INT",
          "due_date DATE", "paid_date DATE", "emi_amount INT",
          "paid_amount INT", "payment_mode TEXT", "dpd_days INT"
        ]
      }
    ],
    sql: `
CREATE TABLE customers (
  customer_id INTEGER PRIMARY KEY,
  full_name TEXT,
  city TEXT,
  state TEXT,
  age INTEGER,
  monthly_income INTEGER,
  credit_score INTEGER,
  employment_type TEXT,
  signup_date TEXT,
  kyc_status TEXT
);

CREATE TABLE loan_applications (
  app_id INTEGER PRIMARY KEY,
  customer_id INTEGER,
  product_type TEXT,
  applied_amount INTEGER,
  tenure_months INTEGER,
  applied_date TEXT,
  stage TEXT,
  rejection_reason TEXT
);

CREATE TABLE loans (
  loan_id INTEGER PRIMARY KEY,
  app_id INTEGER,
  customer_id INTEGER,
  product_type TEXT,
  principal_amount INTEGER,
  interest_rate REAL,
  tenure_months INTEGER,
  emi_amount INTEGER,
  disbursed_date TEXT,
  loan_status TEXT
);

CREATE TABLE repayments (
  repayment_id INTEGER PRIMARY KEY,
  loan_id INTEGER,
  emi_number INTEGER,
  due_date TEXT,
  paid_date TEXT,
  emi_amount INTEGER,
  paid_amount INTEGER,
  payment_mode TEXT,
  dpd_days INTEGER
);

INSERT INTO customers VALUES
(1,'Aarav Sharma','Bengaluru','Karnataka',29,85000,765,'Salaried','2025-01-05','Verified'),
(2,'Priya Nair','Mumbai','Maharashtra',34,120000,790,'Salaried','2025-01-12','Verified'),
(3,'Rohan Verma','Delhi','Delhi',26,42000,640,'Self-Employed','2025-01-18','Verified'),
(4,'Sneha Reddy','Hyderabad','Telangana',31,95000,745,'Salaried','2025-02-02','Verified'),
(5,'Vikram Joshi','Pune','Maharashtra',28,60000,710,'Salaried','2025-02-14','Verified'),
(6,'Ananya Iyer','Chennai','Tamil Nadu',38,150000,810,'Salaried','2025-02-20','Verified'),
(7,'Karan Malhotra','Gurugram','Haryana',24,35000,590,'Gig_Worker','2025-03-01','Pending'),
(8,'Meera Patel','Ahmedabad','Gujarat',33,78000,730,'Self-Employed','2025-03-10','Verified'),
(9,'Arjun Das','Kolkata','West Bengal',41,110000,775,'Salaried','2025-03-15','Verified'),
(10,'Divya Kulkarni','Bengaluru','Karnataka',27,52000,685,'Salaried','2025-04-04','Verified'),
(11,'Siddharth Rao','Hyderabad','Telangana',35,135000,802,'Salaried','2025-04-19','Verified'),
(12,'Neha Gupta','Jaipur','Rajasthan',25,38000,615,'Self-Employed','2025-05-03','Rejected'),
(13,'Rahul Menon','Kochi','Kerala',30,72000,752,'Salaried','2025-05-11','Verified'),
(14,'Pooja Singh','Lucknow','Uttar Pradesh',29,48000,660,'Salaried','2025-05-22','Verified'),
(15,'Aditya Bansal','Noida','Uttar Pradesh',36,165000,820,'Salaried','2025-06-01','Verified'),
(16,'Kavita Deshmukh','Pune','Maharashtra',32,68000,705,'Self-Employed','2025-06-14','Verified'),
(17,'Nikhil Jain','Indore','Madhya Pradesh',23,30000,580,'Gig_Worker','2025-07-02','Pending'),
(18,'Ritu Chatterjee','Kolkata','West Bengal',39,92000,760,'Salaried','2025-07-18','Verified'),
(19,'Manish Tiwari','Bhopal','Madhya Pradesh',27,45000,670,'Salaried','2025-08-05','Verified'),
(20,'Shreya Kapoor','Mumbai','Maharashtra',31,115000,785,'Salaried','2025-08-21','Verified');

INSERT INTO loan_applications VALUES
(101,1,'Cash Loan',200000,24,'2025-01-10','Disbursed',NULL),
(102,2,'Home Loan',3500000,180,'2025-01-15','Disbursed',NULL),
(103,3,'Cash Loan',150000,12,'2025-01-20','Rejected','Low Credit Score'),
(104,4,'Cash Loan',300000,24,'2025-02-05','Disbursed',NULL),
(105,5,'Cash Loan',100000,12,'2025-02-18','Disbursed',NULL),
(106,6,'Home Loan',4500000,240,'2025-02-25','Disbursed',NULL),
(107,7,'Cash Loan',80000,12,'2025-03-03','Rejected','KYC Incomplete'),
(108,8,'Cash Loan',250000,18,'2025-03-14','Disbursed',NULL),
(109,9,'Home Loan',2800000,120,'2025-03-20','Disbursed',NULL),
(110,10,'Cash Loan',120000,12,'2025-04-08','Approved',NULL),
(111,11,'Cash Loan',400000,36,'2025-04-22','Disbursed',NULL),
(112,12,'Cash Loan',100000,12,'2025-05-05','Rejected','KYC Failed'),
(113,13,'Cash Loan',180000,24,'2025-05-15','Disbursed',NULL),
(114,14,'Cash Loan',150000,18,'2025-05-25','Rejected','High FOIR'),
(115,15,'Home Loan',5000000,240,'2025-06-05','Disbursed',NULL),
(116,16,'Cash Loan',220000,24,'2025-06-18','Disbursed',NULL),
(117,17,'Cash Loan',50000,6,'2025-07-04','Credit_Check',NULL),
(118,18,'Cash Loan',350000,36,'2025-07-20','Disbursed',NULL),
(119,19,'Cash Loan',90000,12,'2025-08-08','Disbursed',NULL),
(120,20,'Home Loan',3200000,180,'2025-08-25','Disbursed',NULL),
(121,1,'Cash Loan',100000,12,'2025-09-02','Disbursed',NULL),
(122,3,'Cash Loan',100000,12,'2025-09-10','Rejected','Low Credit Score'),
(123,5,'Cash Loan',150000,18,'2025-09-15','Disbursed',NULL),
(124,10,'Cash Loan',120000,12,'2025-10-01','Disbursed',NULL);

INSERT INTO loans VALUES
(1001,101,1,'Cash Loan',200000,14.5,24,9650,'2025-01-12','Active'),
(1002,102,2,'Home Loan',3500000,8.75,180,34980,'2025-01-25','Active'),
(1003,104,4,'Cash Loan',300000,13.5,24,14330,'2025-02-07','Active'),
(1004,105,5,'Cash Loan',100000,16.0,12,9070,'2025-02-20','Closed'),
(1005,106,6,'Home Loan',4500000,8.5,240,39050,'2025-03-02','Active'),
(1006,108,8,'Cash Loan',250000,15.0,18,15590,'2025-03-16','NPA'),
(1007,109,9,'Home Loan',2800000,8.9,120,35310,'2025-03-28','Active'),
(1008,111,11,'Cash Loan',400000,12.5,36,13380,'2025-04-24','Active'),
(1009,113,13,'Cash Loan',180000,14.0,24,8640,'2025-05-17','Active'),
(1010,115,15,'Home Loan',5000000,8.4,240,43075,'2025-06-12','Active'),
(1011,116,16,'Cash Loan',220000,15.5,24,10720,'2025-06-20','NPA'),
(1012,118,18,'Cash Loan',350000,13.0,36,11790,'2025-07-22','Active'),
(1013,119,19,'Cash Loan',90000,17.5,12,8230,'2025-08-10','Written_Off'),
(1014,120,20,'Home Loan',3200000,8.6,180,31680,'2025-09-01','Active'),
(1015,121,1,'Cash Loan',100000,14.0,12,8980,'2025-09-04','Active'),
(1016,123,5,'Cash Loan',150000,15.5,18,9390,'2025-09-17','Active'),
(1017,124,10,'Cash Loan',120000,16.5,12,10920,'2025-10-03','Active');

INSERT INTO repayments VALUES
(1,1001,1,'2025-02-12','2025-02-12',9650,9650,'NACH',0),
(2,1001,2,'2025-03-12','2025-03-12',9650,9650,'NACH',0),
(3,1001,3,'2025-04-12','2025-04-15',9650,9650,'UPI',3),
(4,1001,4,'2025-05-12','2025-05-12',9650,9650,'NACH',0),
(5,1002,1,'2025-02-25','2025-02-25',34980,34980,'NACH',0),
(6,1002,2,'2025-03-25','2025-03-25',34980,34980,'NACH',0),
(7,1003,1,'2025-03-07','2025-03-07',14330,14330,'NACH',0),
(8,1003,2,'2025-04-07','2025-04-20',14330,14330,'UPI',13),
(9,1004,1,'2025-03-20','2025-03-20',9070,9070,'NACH',0),
(10,1004,2,'2025-04-20','2025-04-20',9070,9070,'NACH',0),
(11,1005,1,'2025-04-02','2025-04-02',39050,39050,'NACH',0),
(12,1006,1,'2025-04-16','2025-05-05',15590,15590,'UPI',19),
(13,1006,2,'2025-05-16','2025-07-02',15590,10000,'UPI',47),
(14,1006,3,'2025-06-16',NULL,15590,0,'None',120),
(15,1007,1,'2025-04-28','2025-04-28',35310,35310,'NACH',0),
(16,1008,1,'2025-05-24','2025-05-24',13380,13380,'NACH',0),
(17,1009,1,'2025-06-17','2025-06-19',8640,8640,'UPI',2),
(18,1010,1,'2025-07-12','2025-07-12',43075,43075,'NACH',0),
(19,1011,1,'2025-07-20','2025-08-25',10720,10720,'UPI',36),
(20,1011,2,'2025-08-20',NULL,10720,0,'None',95),
(21,1012,1,'2025-08-22','2025-08-22',11790,11790,'NACH',0),
(22,1013,1,'2025-09-10',NULL,8230,0,'None',110),
(23,1013,2,'2025-10-10',NULL,8230,0,'None',80),
(24,1014,1,'2025-10-01','2025-10-01',31680,31680,'NACH',0),
(25,1015,1,'2025-10-04','2025-10-04',8980,8980,'NACH',0),
(26,1016,1,'2025-10-17','2025-10-22',9390,9390,'UPI',5),
(27,1017,1,'2025-11-03','2025-11-03',10920,10920,'NACH',0);
`
  },

  upi_payments: {
    id: "upi_payments",
    name: "UPI & Bill Payments",
    description: "UPI users, merchants, P2P/P2M/BillPay transactions, success/failure reasons, and cashback.",
    tables: [
      {
        name: "upi_users",
        columns: ["user_id INT PK", "full_name TEXT", "vpa_handle TEXT", "bank_name TEXT", "onboarded_date DATE", "city TEXT"]
      },
      {
        name: "merchants",
        columns: ["merchant_id INT PK", "merchant_name TEXT", "category TEXT", "city TEXT", "onboarded_date DATE"]
      },
      {
        name: "upi_transactions",
        columns: [
          "txn_id INT PK", "sender_id INT FK", "receiver_user_id INT", "merchant_id INT FK",
          "txn_type TEXT", "amount REAL", "status TEXT", "failure_reason TEXT",
          "txn_timestamp DATETIME", "cashback_amount REAL"
        ]
      }
    ],
    sql: `
CREATE TABLE upi_users (
  user_id INTEGER PRIMARY KEY,
  full_name TEXT,
  vpa_handle TEXT,
  bank_name TEXT,
  onboarded_date TEXT,
  city TEXT
);

CREATE TABLE merchants (
  merchant_id INTEGER PRIMARY KEY,
  merchant_name TEXT,
  category TEXT,
  city TEXT,
  onboarded_date TEXT
);

CREATE TABLE upi_transactions (
  txn_id INTEGER PRIMARY KEY,
  sender_id INTEGER,
  receiver_user_id INTEGER,
  merchant_id INTEGER,
  txn_type TEXT,
  amount REAL,
  status TEXT,
  failure_reason TEXT,
  txn_timestamp TEXT,
  cashback_amount REAL
);

INSERT INTO upi_users VALUES
(1,'Aarav Sharma','aarav@sqlpay','HDFC','2025-01-05','Bengaluru'),
(2,'Priya Nair','priya@sqlpay','ICICI','2025-01-10','Mumbai'),
(3,'Rohan Verma','rohan@sqlpay','SBI','2025-01-15','Delhi'),
(4,'Sneha Reddy','sneha@sqlpay','Axis','2025-02-01','Hyderabad'),
(5,'Vikram Joshi','vikram@sqlpay','Kotak','2025-02-10','Pune'),
(6,'Ananya Iyer','ananya@sqlpay','HDFC','2025-02-18','Chennai'),
(7,'Karan Malhotra','karan@sqlpay','SBI','2025-03-02','Gurugram'),
(8,'Meera Patel','meera@sqlpay','ICICI','2025-03-12','Ahmedabad'),
(9,'Arjun Das','arjun@sqlpay','Axis','2025-04-01','Kolkata'),
(10,'Divya Kulkarni','divya@sqlpay','HDFC','2025-04-15','Bengaluru');

INSERT INTO merchants VALUES
(201,'Swiggy','Food_Delivery','Bengaluru','2024-06-01'),
(202,'Zomato','Food_Delivery','Gurugram','2024-06-01'),
(203,'BigBasket','Groceries','Bengaluru','2024-07-15'),
(204,'BESCOM','Utilities','Bengaluru','2024-08-01'),
(205,'Airtel','Telecom','Delhi','2024-08-10'),
(206,'Uber','Transport','Mumbai','2024-09-01'),
(207,'Amazon','E-Commerce','Hyderabad','2024-09-15'),
(208,'Zepto','Groceries','Mumbai','2024-10-01');

INSERT INTO upi_transactions VALUES
(1001,1,NULL,201,'P2M',450.0,'Success',NULL,'2025-05-01 13:15:00',15.0),
(1002,1,2,NULL,'P2P',2000.0,'Success',NULL,'2025-05-01 18:20:00',0.0),
(1003,2,NULL,203,'P2M',1850.0,'Success',NULL,'2025-05-02 09:45:00',25.0),
(1004,3,NULL,205,'Bill_Pay',799.0,'Failed','Bank_Server_Down','2025-05-02 11:05:00',0.0),
(1005,3,NULL,205,'Bill_Pay',799.0,'Success',NULL,'2025-05-02 11:08:00',20.0),
(1006,4,NULL,202,'P2M',620.0,'Success',NULL,'2025-05-03 20:30:00',10.0),
(1007,5,1,NULL,'P2P',5000.0,'Success',NULL,'2025-05-04 10:00:00',0.0),
(1008,6,NULL,204,'Bill_Pay',2450.0,'Success',NULL,'2025-05-05 14:10:00',50.0),
(1009,7,NULL,206,'P2M',320.0,'Failed','Insufficient_Balance','2025-05-05 19:00:00',0.0),
(1010,1,NULL,207,'P2M',3499.0,'Success',NULL,'2025-05-06 21:15:00',75.0),
(1011,8,NULL,208,'P2M',890.0,'Success',NULL,'2025-05-07 08:30:00',15.0),
(1012,2,4,NULL,'P2P',1500.0,'Success',NULL,'2025-05-08 16:40:00',0.0),
(1013,9,NULL,201,'P2M',540.0,'Failed','Timeout','2025-05-09 21:00:00',0.0),
(1014,1,NULL,201,'P2M',480.0,'Success',NULL,'2025-05-10 13:05:00',10.0),
(1015,4,NULL,203,'P2M',2100.0,'Success',NULL,'2025-05-11 10:25:00',30.0),
(1016,5,NULL,205,'Bill_Pay',599.0,'Success',NULL,'2025-05-12 12:00:00',15.0),
(1017,6,NULL,207,'P2M',4999.0,'Failed','Limit_Exceeded','2025-05-13 22:10:00',0.0),
(1018,6,NULL,207,'P2M',2500.0,'Success',NULL,'2025-05-13 22:15:00',50.0),
(1019,10,NULL,208,'P2M',670.0,'Success',NULL,'2025-05-14 09:10:00',12.0),
(1020,1,3,NULL,'P2P',1200.0,'Success',NULL,'2025-05-15 17:50:00',0.0),
(1021,2,NULL,206,'P2M',410.0,'Success',NULL,'2025-06-01 08:45:00',8.0),
(1022,3,NULL,204,'Bill_Pay',1800.0,'Success',NULL,'2025-06-02 15:20:00',40.0),
(1023,4,NULL,201,'P2M',710.0,'Success',NULL,'2025-06-03 20:10:00',15.0),
(1024,7,NULL,202,'P2M',280.0,'Failed','Bank_Server_Down','2025-06-04 13:30:00',0.0),
(1025,8,NULL,207,'P2M',1999.0,'Success',NULL,'2025-06-05 19:45:00',40.0),
(1026,1,NULL,203,'P2M',1600.0,'Success',NULL,'2025-06-06 11:00:00',20.0),
(1027,5,NULL,208,'P2M',520.0,'Success',NULL,'2025-06-07 18:15:00',10.0),
(1028,9,2,NULL,'P2P',3000.0,'Success',NULL,'2025-06-08 14:00:00',0.0),
(1029,1,NULL,204,'Bill_Pay',3100.0,'Success',NULL,'2025-06-10 10:30:00',60.0),
(1030,2,NULL,201,'P2M',590.0,'Success',NULL,'2025-06-12 21:00:00',12.0);
`
  },

  mutual_funds: {
    id: "mutual_funds",
    name: "AMC (Mutual Funds & SIPs)",
    description: "Mutual fund schemes, investor folios, SIP/Lumpsum/Redemption orders, and SIP mandates.",
    tables: [
      {
        name: "mf_funds",
        columns: ["fund_id INT PK", "fund_name TEXT", "category TEXT", "expense_ratio REAL", "launch_date DATE"]
      },
      {
        name: "mf_folios",
        columns: ["folio_id INT PK", "customer_id INT", "customer_name TEXT", "fund_id INT FK", "opened_date DATE", "city TEXT"]
      },
      {
        name: "mf_transactions",
        columns: ["mf_txn_id INT PK", "folio_id INT FK", "txn_type TEXT", "amount REAL", "nav REAL", "units REAL", "txn_date DATE", "status TEXT"]
      },
      {
        name: "sip_mandates",
        columns: ["mandate_id INT PK", "folio_id INT FK", "monthly_amount REAL", "start_date DATE", "status TEXT", "cancelled_date DATE"]
      }
    ],
    sql: `
CREATE TABLE mf_funds (
  fund_id INTEGER PRIMARY KEY,
  fund_name TEXT,
  category TEXT,
  expense_ratio REAL,
  launch_date TEXT
);

CREATE TABLE mf_folios (
  folio_id INTEGER PRIMARY KEY,
  customer_id INTEGER,
  customer_name TEXT,
  fund_id INTEGER,
  opened_date TEXT,
  city TEXT
);

CREATE TABLE mf_transactions (
  mf_txn_id INTEGER PRIMARY KEY,
  folio_id INTEGER,
  txn_type TEXT,
  amount REAL,
  nav REAL,
  units REAL,
  txn_date TEXT,
  status TEXT
);

CREATE TABLE sip_mandates (
  mandate_id INTEGER PRIMARY KEY,
  folio_id INTEGER,
  monthly_amount REAL,
  start_date TEXT,
  status TEXT,
  cancelled_date TEXT
);

INSERT INTO mf_funds VALUES
(1,'Apex Nifty 50 Index Fund','Index',0.06,'2021-07-15'),
(2,'Apex Nifty Next 50 Index Fund','Index',0.12,'2022-01-20'),
(3,'Apex ELSS Tax Saver Nifty 50','ELSS',0.12,'2023-02-10'),
(4,'Apex Liquid Fund','Liquid',0.15,'2020-11-05'),
(5,'Apex Flexi Cap Fund','Equity',0.42,'2022-06-01'),
(6,'Apex US Total Stock Market FoF','Equity',0.06,'2022-02-23');

INSERT INTO mf_folios VALUES
(101,1,'Aarav Sharma',1,'2025-01-10','Bengaluru'),
(102,1,'Aarav Sharma',3,'2025-02-01','Bengaluru'),
(103,2,'Priya Nair',1,'2025-01-15','Mumbai'),
(104,2,'Priya Nair',5,'2025-03-05','Mumbai'),
(105,3,'Rohan Verma',4,'2025-02-10','Delhi'),
(106,4,'Sneha Reddy',2,'2025-01-25','Hyderabad'),
(107,5,'Vikram Joshi',1,'2025-03-12','Pune'),
(108,6,'Ananya Iyer',6,'2025-02-18','Chennai'),
(109,8,'Meera Patel',3,'2025-03-20','Ahmedabad'),
(110,9,'Arjun Das',5,'2025-04-02','Kolkata');

INSERT INTO mf_transactions VALUES
(1,101,'SIP',5000,15.20,328.95,'2025-01-15','Success'),
(2,101,'SIP',5000,15.50,322.58,'2025-02-15','Success'),
(3,101,'SIP',5000,15.80,316.46,'2025-03-15','Success'),
(4,101,'Lumpsum',25000,16.00,1562.50,'2025-04-05','Success'),
(5,102,'Lumpsum',50000,12.50,4000.00,'2025-02-10','Success'),
(6,103,'SIP',10000,15.20,657.89,'2025-01-20','Success'),
(7,103,'SIP',10000,15.60,641.03,'2025-02-20','Success'),
(8,103,'Redemption',15000,16.10,931.68,'2025-04-10','Success'),
(9,104,'Lumpsum',40000,18.00,2222.22,'2025-03-10','Success'),
(10,105,'Lumpsum',100000,1050.00,95.24,'2025-02-12','Success'),
(11,105,'Redemption',60000,1060.00,56.60,'2025-04-15','Success'),
(12,106,'SIP',3000,14.00,214.29,'2025-02-01','Success'),
(13,106,'SIP',3000,14.20,211.27,'2025-03-01','Failed'),
(14,106,'SIP',3000,14.40,208.33,'2025-04-01','Success'),
(15,107,'SIP',2000,15.50,129.03,'2025-03-15','Success'),
(16,107,'SIP',2000,15.90,125.79,'2025-04-15','Success'),
(17,108,'Lumpsum',75000,22.50,3333.33,'2025-02-20','Success'),
(18,109,'SIP',4000,13.00,307.69,'2025-03-25','Success'),
(19,109,'SIP',4000,13.20,303.03,'2025-04-25','Success'),
(20,110,'Lumpsum',30000,18.50,1621.62,'2025-04-05','Success');

INSERT INTO sip_mandates VALUES
(1,101,5000,'2025-01-15','Active',NULL),
(2,103,10000,'2025-01-20','Cancelled','2025-03-25'),
(3,106,3000,'2025-02-01','Active',NULL),
(4,107,2000,'2025-03-15','Active',NULL),
(5,109,4000,'2025-03-25','Paused',NULL),
(6,104,5000,'2025-03-15','Active',NULL);
`
  },

  insurance: {
    id: "insurance",
    name: "Health Insurance",
    description: "Health insurance policies, premiums, renewals, and cashless/reimbursement claims.",
    tables: [
      {
        name: "policies",
        columns: [
          "policy_id INT PK", "customer_id INT", "customer_name TEXT", "plan_name TEXT",
          "sum_insured INT", "annual_premium INT", "start_date DATE", "end_date DATE",
          "is_renewed INT", "city TEXT"
        ]
      },
      {
        name: "claims",
        columns: [
          "claim_id INT PK", "policy_id INT FK", "hospital_name TEXT", "claim_type TEXT",
          "claimed_amount INT", "approved_amount INT", "claim_status TEXT",
          "filed_date DATE", "settled_date DATE"
        ]
      }
    ],
    sql: `
CREATE TABLE policies (
  policy_id INTEGER PRIMARY KEY,
  customer_id INTEGER,
  customer_name TEXT,
  plan_name TEXT,
  sum_insured INTEGER,
  annual_premium INTEGER,
  start_date TEXT,
  end_date TEXT,
  is_renewed INTEGER,
  city TEXT
);

CREATE TABLE claims (
  claim_id INTEGER PRIMARY KEY,
  policy_id INTEGER,
  hospital_name TEXT,
  claim_type TEXT,
  claimed_amount INTEGER,
  approved_amount INTEGER,
  claim_status TEXT,
  filed_date TEXT,
  settled_date TEXT
);

INSERT INTO policies VALUES
(501,1,'Aarav Sharma','Gold',1000000,14500,'2024-01-10','2025-01-09',1,'Bengaluru'),
(502,2,'Priya Nair','Family_Floater',1500000,22000,'2024-02-15','2025-02-14',1,'Mumbai'),
(503,3,'Rohan Verma','Base',500000,7200,'2024-03-01','2025-02-28',0,'Delhi'),
(504,4,'Sneha Reddy','Silver',750000,10800,'2024-03-20','2025-03-19',1,'Hyderabad'),
(505,5,'Vikram Joshi','Base',500000,6900,'2024-04-05','2025-04-04',0,'Pune'),
(506,6,'Ananya Iyer','Family_Floater',2000000,28500,'2024-05-10','2025-05-09',1,'Chennai'),
(507,8,'Meera Patel','Gold',1000000,15200,'2024-06-01','2025-05-31',1,'Ahmedabad'),
(508,9,'Arjun Das','Silver',750000,11400,'2024-07-12','2025-07-11',0,'Kolkata'),
(509,10,'Divya Kulkarni','Base',500000,7500,'2024-08-01','2025-07-31',1,'Bengaluru'),
(510,11,'Siddharth Rao','Gold',1000000,14800,'2024-09-15','2025-09-14',1,'Hyderabad');

INSERT INTO claims VALUES
(9001,501,'Manipal Hospital','Cashless',120000,108000,'Settled','2024-06-10','2024-06-14'),
(9002,502,'Kokilaben Hospital','Cashless',250000,230000,'Settled','2024-07-05','2024-07-11'),
(9003,503,'Max Healthcare','Reimbursement',45000,0,'Rejected','2024-08-12',NULL),
(9004,504,'Apollo Hospital','Cashless',85000,80000,'Settled','2024-09-01','2024-09-04'),
(9005,506,'Fortis Malar','Cashless',310000,290000,'Settled','2024-10-15','2024-10-22'),
(9006,506,'Apollo Hospital','Reimbursement',42000,38000,'Settled','2024-12-01','2024-12-12'),
(9007,507,'Sterling Hospital','Cashless',95000,95000,'Settled','2025-01-20','2025-01-23'),
(9008,508,'AMRI Hospital','Reimbursement',60000,0,'Under_Review','2025-03-05',NULL),
(9009,509,'Manipal Hospital','Cashless',38000,35000,'Settled','2025-04-10','2025-04-13'),
(9010,510,'Yashoda Hospital','Cashless',180000,165000,'Settled','2025-05-18','2025-05-24');
`
  },

  growth_funnel: {
    id: "growth_funnel",
    name: "App Growth, Funnel & Retention",
    description: "Onboarding funnel events, UTM attribution channels, daily activity, and referral rewards.",
    tables: [
      {
        name: "app_users",
        columns: ["user_id INT PK", "signup_date DATE", "platform TEXT", "utm_source TEXT", "city TEXT"]
      },
      {
        name: "app_events",
        columns: ["event_id INT PK", "user_id INT FK", "event_name TEXT", "event_date DATE"]
      },
      {
        name: "referrals",
        columns: ["referral_id INT PK", "referrer_id INT FK", "referee_id INT FK", "referral_date DATE", "reward_credited INT", "reward_amount INT"]
      }
    ],
    sql: `
CREATE TABLE app_users (
  user_id INTEGER PRIMARY KEY,
  signup_date TEXT,
  platform TEXT,
  utm_source TEXT,
  city TEXT
);

CREATE TABLE app_events (
  event_id INTEGER PRIMARY KEY,
  user_id INTEGER,
  event_name TEXT,
  event_date TEXT
);

CREATE TABLE referrals (
  referral_id INTEGER PRIMARY KEY,
  referrer_id INTEGER,
  referee_id INTEGER,
  referral_date TEXT,
  reward_credited INTEGER,
  reward_amount INTEGER
);

INSERT INTO app_users VALUES
(1,'2025-05-01','Android','Organic','Bengaluru'),
(2,'2025-05-01','iOS','Google_Ads','Mumbai'),
(3,'2025-05-01','Android','Referral','Delhi'),
(4,'2025-05-02','Android','Meta','Hyderabad'),
(5,'2025-05-02','Android','Google_Ads','Pune'),
(6,'2025-05-03','iOS','Organic','Chennai'),
(7,'2025-05-03','Android','Influencer','Jaipur'),
(8,'2025-05-04','Android','Referral','Bengaluru'),
(9,'2025-05-05','iOS','Meta','Mumbai'),
(10,'2025-05-05','Android','Organic','Kolkata'),
(11,'2025-05-06','Android','Google_Ads','Bengaluru'),
(12,'2025-05-07','iOS','Referral','Delhi');

INSERT INTO app_events VALUES
(1,1,'app_open','2025-05-01'),(2,1,'pan_verify','2025-05-01'),(3,1,'kyc_complete','2025-05-01'),(4,1,'first_txn','2025-05-01'),
(5,1,'app_open','2025-05-02'),(6,1,'app_open','2025-05-08'),(7,1,'app_open','2025-05-31'),
(8,2,'app_open','2025-05-01'),(9,2,'pan_verify','2025-05-01'),(10,2,'kyc_complete','2025-05-02'),(11,2,'first_txn','2025-05-02'),
(12,2,'app_open','2025-05-08'),
(13,3,'app_open','2025-05-01'),(14,3,'pan_verify','2025-05-01'),(15,3,'kyc_complete','2025-05-01'),
(16,4,'app_open','2025-05-02'),(17,4,'pan_verify','2025-05-02'),
(18,5,'app_open','2025-05-02'),(19,5,'pan_verify','2025-05-02'),(20,5,'kyc_complete','2025-05-03'),(21,5,'first_txn','2025-05-04'),
(22,5,'app_open','2025-05-09'),
(23,6,'app_open','2025-05-03'),(24,6,'pan_verify','2025-05-03'),(25,6,'kyc_complete','2025-05-03'),(26,6,'first_txn','2025-05-03'),
(27,6,'app_open','2025-05-04'),(28,6,'app_open','2025-05-10'),(29,6,'app_open','2025-06-02'),
(30,7,'app_open','2025-05-03'),
(31,8,'app_open','2025-05-04'),(32,8,'pan_verify','2025-05-04'),(33,8,'kyc_complete','2025-05-04'),(34,8,'first_txn','2025-05-05'),
(35,9,'app_open','2025-05-05'),(36,9,'pan_verify','2025-05-05'),
(37,10,'app_open','2025-05-05'),(38,10,'pan_verify','2025-05-05'),(39,10,'kyc_complete','2025-05-06'),
(40,11,'app_open','2025-05-06'),(41,11,'pan_verify','2025-05-06'),(42,11,'kyc_complete','2025-05-06'),(43,11,'first_txn','2025-05-06'),
(44,12,'app_open','2025-05-07'),(45,12,'pan_verify','2025-05-07');

INSERT INTO referrals VALUES
(1,1,3,'2025-05-01',1,250),
(2,1,8,'2025-05-04',1,250),
(3,2,12,'2025-05-07',0,0),
(4,6,10,'2025-05-05',1,250);
`
  },

  support_ops: {
    id: "support_ops",
    name: "Customer Support & Collections Ops",
    description: "Support tickets, SLA resolution times, CSAT ratings, and loan collection agent calls.",
    tables: [
      {
        name: "agents",
        columns: ["agent_id INT PK", "agent_name TEXT", "team TEXT", "shift TEXT", "joined_date DATE"]
      },
      {
        name: "support_tickets",
        columns: [
          "ticket_id INT PK", "customer_id INT", "product TEXT", "issue_category TEXT",
          "priority TEXT", "created_at DATETIME", "resolved_at DATETIME", "csat_score INT", "agent_id INT FK"
        ]
      },
      {
        name: "collection_calls",
        columns: ["call_id INT PK", "loan_id INT", "agent_id INT FK", "call_date DATE", "outcome TEXT", "promised_amount INT"]
      }
    ],
    sql: `
CREATE TABLE agents (
  agent_id INTEGER PRIMARY KEY,
  agent_name TEXT,
  team TEXT,
  shift TEXT,
  joined_date TEXT
);

CREATE TABLE support_tickets (
  ticket_id INTEGER PRIMARY KEY,
  customer_id INTEGER,
  product TEXT,
  issue_category TEXT,
  priority TEXT,
  created_at TEXT,
  resolved_at TEXT,
  csat_score INTEGER,
  agent_id INTEGER
);

CREATE TABLE collection_calls (
  call_id INTEGER PRIMARY KEY,
  loan_id INTEGER,
  agent_id INTEGER,
  call_date TEXT,
  outcome TEXT,
  promised_amount INTEGER
);

INSERT INTO agents VALUES
(1,'Rakesh Kumar','Support','Morning','2024-01-10'),
(2,'Swati Mishra','Support','Evening','2024-03-15'),
(3,'Deepak Nair','Support','Morning','2024-06-01'),
(4,'Priyanka Bose','Collections','Morning','2024-02-20'),
(5,'Amitabh Roy','Collections','Evening','2024-04-12');

INSERT INTO support_tickets VALUES
(701,1,'Loan','EMI_Debit_Issue','High','2025-05-01 09:00:00','2025-05-01 13:00:00',5,1),
(702,2,'UPI','Pending_Txn','Critical','2025-05-01 10:30:00','2025-05-01 11:30:00',5,1),
(703,3,'Loan','Foreclosure_Query','Low','2025-05-02 14:00:00','2025-05-03 16:00:00',3,2),
(704,4,'Mutual_Fund','NAV_Mismatch','Medium','2025-05-03 11:00:00','2025-05-03 17:00:00',4,3),
(705,5,'Insurance','Claim_Status','High','2025-05-04 15:00:00','2025-05-05 09:00:00',4,2),
(706,6,'UPI','Cashback_Missing','Low','2025-05-05 18:00:00','2025-05-06 18:00:00',2,2),
(707,7,'Loan','KYC_Hold','Medium','2025-05-06 10:00:00',NULL,NULL,3),
(708,8,'UPI','Bank_Link_Error','High','2025-05-07 12:00:00','2025-05-07 14:00:00',5,1),
(709,9,'Mutual_Fund','SIP_Cancel','Low','2025-05-08 16:00:00','2025-05-09 10:00:00',4,3),
(710,10,'Insurance','Policy_Download','Low','2025-05-09 09:30:00','2025-05-09 10:30:00',5,1);

INSERT INTO collection_calls VALUES
(801,1006,4,'2025-05-02','PTP',15590),
(802,1006,4,'2025-05-05','Paid',15590),
(803,1006,5,'2025-06-18','No_Answer',0),
(804,1011,4,'2025-07-22','PTP',10720),
(805,1011,5,'2025-08-25','Paid',10720),
(806,1013,5,'2025-09-12','No_Answer',0),
(807,1013,4,'2025-09-15','Refused',0),
(808,1003,4,'2025-04-10','PTP',14330),
(809,1003,4,'2025-04-20','Paid',14330);
`
  }
};
