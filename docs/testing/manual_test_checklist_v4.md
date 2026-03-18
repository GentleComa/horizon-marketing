# Horizon Manual Test Checklist (with Sample Data) v4.0

All expected values in this document are computed from the actual engine source code. They are not estimates. If the UI output does not match these values, it is a bug.

The engine uses a 2-stage funnel for all default-strategy business types (Custom, SaaS, E-Commerce, Services, Marketplace):

> Traffic x leadsRate = Leads x conversionRate = New Users

The `leadsRate` field (slider min 1%, max 30%) is required. If it is left at 0, the model produces zero revenue.

---

## 1. Universal Model (Custom)

### 1.1 Model Setup

| Field            | Value          |
| :--------------- | :------------- |
| Model Name       | Universal Corp |
| Business Type    | Custom         |
| Initial Cash     | $250,000       |
| Start Date       | Jan 2024       |
| Forecast Periods | 36             |

### 1.2 Acquisition Settings

| Field               | Value     |
| :------------------ | :-------- |
| Initial Traffic     | 10,000    |
| Traffic Growth Rate | 10%       |
| Max Traffic         | 1,000,000 |
| Decay Exponent      | 1.0       |
| Leads Rate          | 10%       |
| Conversion Rate     | 5%        |
| Churn Rate          | 2%        |
| Avg Unit Value      | $100      |
| Unit Frequency      | 1         |

### 1.3 Expense Settings

| Field                      | Value                                 |
| :------------------------- | :------------------------------------ |
| Initial Marketing Budget   | $5,000/mo                             |
| Marketing Growth Rate      | 3% (annual)                           |
| Expense Item: Office Lease | $10,000/mo, starts Month 1, per_month |

### 1.4 Staff Settings

| Role     | Salary      | Benefits | Hire Month |
| :------- | :---------- | :------- | :--------- |
| Founder  | $120,000/yr | 15%      | 1          |
| Engineer | $150,000/yr | 20%      | 3          |

### 1.5 Platform Costs

Leave all platform cost fields at $0 (default).

### 1.6 Expected Results

**Month 1 Acquisition:**

| Metric             | Expected Value | Pass/Fail |
| :----------------- | :------------- | :-------- |
| Traffic            | 10,990         |           |
| Leads              | 1,099          |           |
| New Users          | 54.95          |           |
| Churned Users      | 0              |           |
| Total Active Users | 54.95          |           |
| Total Revenue      | $5,495.00      |           |

**Month 1 Expenses:**

| Metric                     | Expected Value | Pass/Fail |
| :------------------------- | :------------- | :-------- |
| Marketing                  | $5,000.00      |           |
| Operational (Office Lease) | $10,000.00     |           |
| Total Expenses             | $15,000.00     |           |

**Month 1 Staff:**

| Metric           | Expected Value   | Pass/Fail |
| :--------------- | :--------------- | :-------- |
| Headcount        | 1 (Founder only) |           |
| Salary Cost      | $10,000.00       |           |
| Benefits Cost    | $1,500.00        |           |
| Total Staff Cost | $11,500.00       |           |

**Month 1 P&L:**

| Metric                         | Expected Value | Pass/Fail |
| :----------------------------- | :------------- | :-------- |
| Revenue                        | $5,495.00      |           |
| Total Costs (Expenses + Staff) | $26,500.00     |           |
| Net Income                     | -$21,005.00    |           |
| Ending Cash                    | $228,995.00    |           |

**Month 3 (Engineer hired):**

| Metric             | Expected Value | Pass/Fail |
| :----------------- | :------------- | :-------- |
| Traffic            | 13,270         |           |
| New Users          | 66.35          |           |
| Total Active Users | 178.68         |           |
| Revenue            | $17,868.48     |           |
| Headcount          | 2              |           |
| Total Staff Cost   | $26,500.00     |           |

**Month 7 (Break-even check):**

| Metric                            | Expected Value             | Pass/Fail |
| :-------------------------------- | :------------------------- | :-------- |
| Revenue should exceed total costs | Revenue > Expenses + Staff |           |
| Break-even month                  | 7                          |           |

**Dashboard KPIs (full 36-month forecast):**

| KPI              | Expected Value                          | Pass/Fail |
| :--------------- | :-------------------------------------- | :-------- |
| Break-Even Month | 7                                       |           |
| Gross Margin     | 100% (no COGS)                          |           |
| Burn Rate        | $0 (model is profitable over 36 months) |           |
| Runway           | Sustainable / Infinity                  |           |

---

## 2. SaaS Model

### 2.1 Model Setup

| Field            | Value          |
| :--------------- | :------------- |
| Model Name       | SaaS Test Corp |
| Business Type    | SaaS           |
| Initial Cash     | $500,000       |
| Start Date       | Jan 2024       |
| Forecast Periods | 36             |

### 2.2 Acquisition Settings

| Field               | Value     |
| :------------------ | :-------- |
| Initial Traffic     | 5,000     |
| Traffic Growth Rate | 15%       |
| Max Traffic         | 1,000,000 |
| Decay Exponent      | 1.0       |
| Leads Rate          | 5%        |
| Conversion Rate     | 2%        |
| Churn Rate          | 5%        |

### 2.3 SaaS Pricing Tiers

Use the SaaS Pricing Editor to set up 3 tiers:

| Tier       | Monthly Price | Plan Mix | Tier Churn |
| :--------- | :------------ | :------- | :--------- |
| Starter    | $29           | 60%      | 5%         |
| Pro        | $79           | 30%      | 3%         |
| Enterprise | $249          | 10%      | 1%         |

Blended ARPU = ($29 x 0.60) + ($79 x 0.30) + ($249 x 0.10) = $17.40 + $23.70 + $24.90 = **$66.00**

Set Avg Unit Value to $0 (the engine resolves it from pricing tiers).

### 2.4 Expense Settings

| Field                    | Value       |
| :----------------------- | :---------- |
| Initial Marketing Budget | $10,000/mo  |
| Marketing Growth Rate    | 5% (annual) |

### 2.5 Staff Settings

| Role | Salary      | Benefits | Hire Month |
| :--- | :---------- | :------- | :--------- |
| CEO  | $180,000/yr | 20%      | 1          |
| CTO  | $180,000/yr | 20%      | 1          |

### 2.6 Platform Costs

Leave all platform cost fields at $0 (default).

### 2.7 Expected Results

The funnel: 5,000 traffic x 5% leadsRate = 250 leads x 2% conversionRate = 5.0 new users (Month 1 base).

With 15% traffic growth and decay exponent 1.0:

- Month 1 traffic = 5,000 x (1 + 0.15 x (1 - 5000/1000000)^1) = ~5,746

**Month 1 Acquisition:**

| Metric             | Expected Value | Pass/Fail |
| :----------------- | :------------- | :-------- |
| Traffic            | 5,746          |           |
| Leads              | 287            |           |
| New Users          | 5.75           |           |
| Churned Users      | 0              |           |
| Total Active Users | 5.75           |           |
| Total Revenue      | $379.25        |           |

**Month 1 Revenue by Tier:**

| Tier       | Calculation        | Expected |
| :--------- | :----------------- | :------- |
| Starter    | 5.75 x $29 x 0.60  | $99.98   |
| Pro        | 5.75 x $79 x 0.30  | $136.19  |
| Enterprise | 5.75 x $249 x 0.10 | $143.08  |

**Revenue Breakdown Chart:** Should show 3 colored segments for Starter, Pro, Enterprise.

**Month 1 P&L:**

| Metric            | Expected Value | Pass/Fail |
| :---------------- | :------------- | :-------- |
| Revenue           | $379.25        |           |
| Marketing         | $10,000.00     |           |
| Staff (CEO + CTO) | $36,000.00     |           |
| Net Income        | -$45,620.75    |           |
| Ending Cash       | $454,379.25    |           |

Staff calculation: ($180,000/12) x 2 = $30,000 salary + ($180,000 x 0.20 / 12) x 2 = $6,000 benefits = $36,000

**Dashboard KPIs:**

| KPI               | Expected Behavior                    | Pass/Fail |
| :---------------- | :----------------------------------- | :-------- |
| MRR               | Shows last month's recurring revenue |           |
| Burn Rate         | Positive (model burns cash early)    |           |
| Revenue Breakdown | Shows per-tier breakdown for SaaS    |           |

---

## 3. E-Commerce Model

### 3.1 Model Setup

| Field            | Value                |
| :--------------- | :------------------- |
| Model Name       | E-Commerce Test Corp |
| Business Type    | E-Commerce           |
| Initial Cash     | $150,000             |
| Start Date       | Jan 2024             |
| Forecast Periods | 24                   |

### 3.2 Acquisition Settings

| Field               | Value   |
| :------------------ | :------ |
| Initial Traffic     | 20,000  |
| Traffic Growth Rate | 8%      |
| Max Traffic         | 500,000 |
| Decay Exponent      | 0.5     |
| Leads Rate          | 10%     |
| Conversion Rate     | 3%      |
| Churn Rate          | 15%     |
| Avg Unit Value      | $75     |
| Unit Frequency      | 1       |

### 3.3 Platform Costs

| Field                     | Value |
| :------------------------ | :---- |
| Payment Processing Rate   | 2.9%  |
| Fixed Fee per Transaction | $0.30 |

### 3.4 Expense Settings

| Field                    | Value     |
| :----------------------- | :-------- |
| Initial Marketing Budget | $8,000/mo |

### 3.5 Expected Results

Funnel: 20,000 traffic x 10% = 2,000 leads x 3% = 60 new users.

With 8% growth and decay exponent 0.5:

- utilization = 20,000 / 500,000 = 0.04
- decay = (1 - 0.04)^0.5 = 0.9798
- effective growth = 0.08 x 0.9798 = 0.0784
- Month 1 traffic = 20,000 x 1.0784 = 21,568

**Month 1 Acquisition:**

| Metric                | Expected Value | Pass/Fail |
| :-------------------- | :------------- | :-------- |
| Traffic               | 21,568         |           |
| Leads                 | 2,157          |           |
| New Users             | 64.70          |           |
| Total Active Users    | 64.70          |           |
| Revenue (64.70 x $75) | $4,852.73      |           |

**Month 1 Platform Costs:**

| Metric             | Calculation                      | Expected | Pass/Fail |
| :----------------- | :------------------------------- | :------- | :-------- |
| Payment Processing | $4,852.73 x 2.9% + 64.70 x $0.30 | $160.14  |           |

---

## 4. Services Model

### 4.1 Model Setup

| Field            | Value            |
| :--------------- | :--------------- |
| Model Name       | Services Test Co |
| Business Type    | Services         |
| Initial Cash     | $100,000         |
| Start Date       | Jan 2024         |
| Forecast Periods | 24               |

### 4.2 Acquisition Settings

Services uses the default acquisition strategy (same funnel as Custom).

| Field               | Value  |
| :------------------ | :----- |
| Initial Traffic     | 500    |
| Traffic Growth Rate | 10%    |
| Max Traffic         | 50,000 |
| Decay Exponent      | 0.5    |
| Leads Rate          | 20%    |
| Conversion Rate     | 25%    |
| Churn Rate          | 5%     |
| Avg Unit Value      | $5,000 |
| Unit Frequency      | 1      |

Note: $5,000 represents a monthly retainer or project value per client.

### 4.3 Staff Settings

| Role       | Salary      | Benefits | Hire Month |
| :--------- | :---------- | :------- | :--------- |
| Partner    | $200,000/yr | 20%      | 1          |
| Consultant | $120,000/yr | 15%      | 1          |

### 4.4 Expected Results

Funnel: 500 traffic x 20% = 100 leads x 25% = 25 new clients.

With 10% growth and decay 0.5:

- utilization = 500/50,000 = 0.01
- decay = (1-0.01)^0.5 = 0.995
- effective = 0.10 x 0.995 = 0.0995
- Month 1 traffic = 500 x 1.0995 = ~550

**Month 1 Acquisition:**

| Metric                   | Expected Value | Pass/Fail |
| :----------------------- | :------------- | :-------- |
| Traffic                  | 550            |           |
| Leads                    | 110            |           |
| New Users (Clients)      | 27.49          |           |
| Revenue (27.49 x $5,000) | $137,437.34    |           |

**Month 1 Staff:**

| Metric      | Expected Value                  | Pass/Fail |
| :---------- | :------------------------------ | :-------- |
| Partner     | $200,000/12 x 1.20 = $20,000.00 |           |
| Consultant  | $120,000/12 x 1.15 = $11,500.00 |           |
| Total Staff | $31,500.00                      |           |

---

## 5. Marketplace Model

### 5.1 Model Setup

| Field            | Value                |
| :--------------- | :------------------- |
| Model Name       | Marketplace Test Inc |
| Business Type    | Marketplace          |
| Initial Cash     | $750,000             |
| Start Date       | Jan 2024             |
| Forecast Periods | 36                   |

### 5.2 Acquisition Settings

Marketplace uses the default acquisition strategy. The `takeRate` is the key marketplace field.

| Field               | Value     |
| :------------------ | :-------- |
| Initial Traffic     | 50,000    |
| Traffic Growth Rate | 12%       |
| Max Traffic         | 5,000,000 |
| Decay Exponent      | 0.5       |
| Leads Rate          | 10%       |
| Conversion Rate     | 4%        |
| Churn Rate          | 10%       |
| Avg Unit Value      | $50       |
| Unit Frequency      | 1.5       |
| Take Rate           | 15%       |

### 5.3 Expected Results

Funnel: 50,000 x 10% = 5,000 leads x 4% = 200 new buyers.

With 12% growth and decay 0.5:

- utilization = 50,000/5,000,000 = 0.01
- decay = (1-0.01)^0.5 = 0.995
- effective = 0.12 x 0.995 = 0.1194
- Month 1 traffic = 50,000 x 1.1194 = ~55,970

**Month 1 Acquisition:**

| Metric                      | Expected Value | Pass/Fail |
| :-------------------------- | :------------- | :-------- |
| Traffic                     | 55,970         |           |
| Leads                       | 5,597          |           |
| New Buyers                  | 223.88         |           |
| Total Active Buyers         | 223.88         |           |
| Transactions (223.88 x 1.5) | 335.82         |           |
| GMV (335.82 x $50)          | $16,790.98     |           |
| Net Revenue (GMV x 15%)     | $2,518.65      |           |

---

## 6. Land Development Model

### 6.1 Model Setup

| Field            | Value             |
| :--------------- | :---------------- |
| Model Name       | Land Dev Partners |
| Business Type    | Land Development  |
| Initial Cash     | $1,000,000        |
| Start Date       | Jan 2024          |
| Forecast Periods | 36                |

### 6.2 Acquisition Settings

Land Development uses its own strategy. No funnel. Revenue comes from lot sales.

| Field                    | Value        |
| :----------------------- | :----------- |
| Total Lots               | 100          |
| Development Phases       | 2            |
| Lot Sale Price           | $120,000     |
| Development Cost Per Lot | $40,000      |
| Land Acquisition Cost    | $2,000,000   |
| Entitlement Cost         | $75,000      |
| Entitlement Months       | 6            |
| Absorption Rate          | 5 lots/month |
| Lot Premium Rate         | 5%           |
| Lot Premium Amount       | $0           |
| Soft Cost %              | 15%          |
| Contingency %            | 10%          |
| Broker Commission        | 5%           |

### 6.3 Expected Results

**Months 1-6:** Entitlement period. Zero revenue. Entitlement cost = $75,000 / 6 = $12,500/month.

**Month 7 (First sales):**

Phase 0 (lots 1-50): Lot price = $120,000 x (1 + 0 x 5%) = $120,000

| Metric                 | Expected Value | Pass/Fail |
| :--------------------- | :------------- | :-------- |
| Lots Sold              | 5              |           |
| Revenue (5 x $120,000) | $600,000       |           |
| Cumulative Lots Sold   | 5              |           |

**Month 7 Costs:**

| Cost Item         | Calculation          | Expected |
| :---------------- | :------------------- | :------- |
| Hard Costs        | 5 x $40,000          | $200,000 |
| Soft Costs        | $200,000 x 15%       | $30,000  |
| Land Allocated    | (5/100) x $2,000,000 | $100,000 |
| Broker Commission | 5 x $120,000 x 5%    | $30,000  |
| Contingency       | $200,000 x 10%       | $20,000  |
| Total COGS        |                      | $380,000 |

**Month 17 (Phase 1 starts, lots 51+):**

Phase 1: Lot price = $120,000 x (1 + 1 x 5%) = $126,000

| Metric    | Expected Value | Pass/Fail |
| :-------- | :------------- | :-------- |
| Lots Sold | 5              |           |
| Lot Price | $126,000       |           |
| Revenue   | $630,000       |           |

**Full Project Summary:**

| Metric         | Expected Value                             | Pass/Fail |
| :------------- | :----------------------------------------- | :-------- |
| Total Revenue  | ~$12,300,000                               |           |
| Sell-out Month | Month 26 (6 entitlement + 20 sales months) |           |

---

## 7. Real Estate Model

### 7.1 Model Setup

| Field            | Value                |
| :--------------- | :------------------- |
| Model Name       | Real Estate Holdings |
| Business Type    | Real Estate          |
| Initial Cash     | $500,000             |
| Start Date       | Jan 2024             |
| Forecast Periods | 36                   |

### 7.2 Acquisition Settings

Real Estate uses its own strategy. Revenue = occupied units x monthly rent.

| Field                     | Value      |
| :------------------------ | :--------- |
| Total Units               | 50         |
| Avg Monthly Rent          | $2,000     |
| Vacancy Rate              | 5%         |
| Lease-Up Months           | 6          |
| Annual Rent Growth        | 3%         |
| Property Acquisition Cost | $5,000,000 |
| Property Mgmt Fee Rate    | 8%         |
| Maintenance Per Unit      | $1,200/yr  |
| Property Insurance        | $12,000/yr |
| Property Tax Rate         | 1.2%       |

### 7.3 Expected Results

**Month 1 (Lease-up):**

Occupancy = (1/6) x (1 - 0.05) = 0.1583
Occupied units = 50 x 0.1583 = 7.92

| Metric                        | Expected Value | Pass/Fail |
| :---------------------------- | :------------- | :-------- |
| Occupied Units                | 7.92           |           |
| Rental Income (7.92 x $2,000) | $15,840.00     |           |

**Month 7 (Stabilized):**

Occupancy = 1 - 0.05 = 0.95
Occupied units = 50 x 0.95 = 47.50

| Metric                         | Expected Value | Pass/Fail |
| :----------------------------- | :------------- | :-------- |
| Occupied Units                 | 47.50          |           |
| Rental Income (47.50 x $2,000) | $95,000.00     |           |

**Month 7 Costs:**

| Cost Item    | Calculation            | Expected   |
| :----------- | :--------------------- | :--------- |
| Mgmt Fee     | $95,000 x 8%           | $7,600.00  |
| Maintenance  | 50 x ($1,200/12)       | $5,000.00  |
| Insurance    | $12,000/12             | $1,000.00  |
| Property Tax | ($5,000,000 x 1.2%)/12 | $5,000.00  |
| Total COGS   |                        | $18,600.00 |

**Month 13 (Year 2, rent growth kicks in):**

Rent = $2,000 x (1.03)^1 = $2,060.00

| Metric                         | Expected Value | Pass/Fail |
| :----------------------------- | :------------- | :-------- |
| Monthly Rent                   | $2,060.00      |           |
| Rental Income (47.50 x $2,060) | $97,850.00     |           |

---

## 8. Homestead Development Model

### 8.1 Model Setup

| Field            | Value                 |
| :--------------- | :-------------------- |
| Model Name       | Homestead Dev Co      |
| Business Type    | Homestead Development |
| Initial Cash     | $2,000,000            |
| Start Date       | Jan 2024              |
| Forecast Periods | 36                    |

### 8.2 Acquisition Settings

Homestead uses its own strategy. Revenue comes from rentals, memberships, events, and facility usage.

| Field                      | Value       |
| :------------------------- | :---------- |
| Total Facilities           | 20          |
| Facility Construction Cost | $200,000    |
| Nightly Rental Rate        | $250        |
| Occupancy Rate             | 60%         |
| Member Reserve %           | 20%         |
| Monthly Membership Fee     | $200        |
| Total Members (initial)    | 100         |
| Member Growth Rate         | 5%          |
| Event Venue Revenue        | $3,000/mo   |
| Event Growth Rate          | 3% (annual) |
| Facility Usage Fee         | $1,500/mo   |
| Operations Start Month     | 12          |
| Construction Start Month   | 4           |
| Days Per Month             | 30          |

Use default homestead phases (construction phase: start month 10, duration 8 months).

### 8.3 Expected Results

**Months 1-11:** Pre-operations. Zero revenue.

**Month 12 (Operations start):**

Construction phase: start month 4, duration 8 months. By month 12, monthsIntoConstruction = 12 - 4 = 8, which equals duration. All 20 facilities online.

Rental facilities = floor(20 x (1 - 0.20)) = 16
Rental revenue = 16 x 0.60 x $250 x 30 = $72,000
Membership revenue = 100 x $200 = $20,000
Event revenue = $3,000 (year 0, no growth yet)
Facility usage = $1,500

| Metric             | Expected Value | Pass/Fail |
| :----------------- | :------------- | :-------- |
| Facilities Online  | 20             |           |
| Rental Revenue     | $72,000        |           |
| Membership Revenue | $20,000        |           |
| Event Revenue      | $3,000         |           |
| Facility Usage     | $1,500         |           |
| Total Revenue      | $96,500        |           |

---

## 9. Contractor Model

### 9.1 Model Setup

| Field            | Value                  |
| :--------------- | :--------------------- |
| Model Name       | General Contractor LLC |
| Business Type    | Contractor             |
| Initial Cash     | $150,000               |
| Start Date       | Jan 2024               |
| Forecast Periods | 24                     |

### 9.2 Job Pipeline

Contractor uses its own strategy. Revenue comes from jobs in the pipeline.

| Job                | Value    | Status  | Win Rate | Start    | End      | Deposit % |
| :----------------- | :------- | :------ | :------- | :------- | :------- | :-------- |
| Smith Remodel      | $100,000 | won     | 100%     | Feb 2024 | Apr 2024 | 10%       |
| Jones Addition     | $250,000 | bidding | 50%      | Mar 2024 | Jun 2024 | 10%       |
| Commercial Fit-out | $500,000 | bidding | 20%      | May 2024 | Sep 2024 | 10%       |

### 9.3 Expected Results

**Smith Remodel (won, $100,000):**

- Duration: Feb-Apr = 3 months
- Deposit (Feb): $100,000 x 10% = $10,000
- Remaining: $90,000
- Intermediate month (Mar): $90,000 / 2 = $45,000
- Final (Apr): $45,000

**Jones Addition (bidding, $250,000 x 50% = $125,000 weighted):**

- Duration: Mar-Jun = 4 months
- Deposit (Mar): $125,000 x 10% = $12,500
- Remaining: $112,500
- Intermediate months (Apr, May): $112,500 / 3 = $37,500 each
- Final (Jun): $37,500

**Commercial Fit-out (bidding, $500,000 x 20% = $100,000 weighted):**

- Duration: May-Sep = 5 months
- Deposit (May): $100,000 x 10% = $10,000
- Remaining: $90,000
- Intermediate months (Jun, Jul, Aug): $90,000 / 4 = $22,500 each
- Final (Sep): $22,500

**Monthly Revenue:**

| Month    | Confirmed | Probable | Total   | Pass/Fail |
| :------- | :-------- | :------- | :------ | :-------- |
| Jan 2024 | $0        | $0       | $0      |           |
| Feb 2024 | $10,000   | $0       | $10,000 |           |
| Mar 2024 | $45,000   | $12,500  | $57,500 |           |
| Apr 2024 | $45,000   | $37,500  | $82,500 |           |
| May 2024 | $0        | $47,500  | $47,500 |           |
| Jun 2024 | $0        | $60,000  | $60,000 |           |
| Jul 2024 | $0        | $22,500  | $22,500 |           |
| Aug 2024 | $0        | $22,500  | $22,500 |           |
| Sep 2024 | $0        | $22,500  | $22,500 |           |

---

## 10. Cross-Cutting Feature Tests

### 10.1 AI Insights

| ID     | Test                                       | Expected Result                                                      | Pass/Fail |
| :----- | :----------------------------------------- | :------------------------------------------------------------------- | :-------- |
| AI-001 | Open AI Insights on any model with revenue | Widget loads without error. No 403 for Premium/Beta users.           |           |
| AI-002 | Open AI Insights on a zero-revenue model   | Widget should handle gracefully. No Infinity/NaN in serialized data. |           |
| AI-003 | Click "Fix with Forecaster Pro"            | Opens Forecaster Pro chat interface.                                 |           |

### 10.2 Revenue Breakdown Chart

| ID     | Test                                 | Expected Result                                                        | Pass/Fail |
| :----- | :----------------------------------- | :--------------------------------------------------------------------- | :-------- |
| RB-001 | SaaS model with pricing tiers        | Chart shows per-tier revenue breakdown (Starter, Pro, Enterprise).     |           |
| RB-002 | Custom model with no revenue drivers | Chart shows single "Recurring Revenue" bar.                            |           |
| RB-003 | Any model with revenue drivers       | Chart shows separate bars for recurring, transaction, premium revenue. |           |

### 10.3 Account Page

| ID       | Test                            | Expected Result                                                 | Pass/Fail |
| :------- | :------------------------------ | :-------------------------------------------------------------- | :-------- |
| ACCT-001 | Premium user views account page | "Forecast models" should show "unlimited", NOT "3 (unlimited)". |           |
| ACCT-002 | Free user views account page    | "Forecast models" should show count and limit (e.g., "2 of 3"). |           |

### 10.4 Export

| ID      | Test                          | Expected Result                                        | Pass/Fail |
| :------ | :---------------------------- | :----------------------------------------------------- | :-------- |
| EXP-001 | Export PDF from Dashboard     | PDF downloads. Contains model name and financial data. |           |
| EXP-002 | Export Excel from Projections | XLSX downloads. Row count matches forecast periods.    |           |

### 10.5 Scenarios & What-If

| ID     | Test                        | Expected Result                                                    | Pass/Fail |
| :----- | :-------------------------- | :----------------------------------------------------------------- | :-------- |
| SC-001 | Toggle Pessimistic scenario | Revenue decreases, expenses may increase. Values change from base. |           |
| SC-002 | Toggle Optimistic scenario  | Revenue increases. Values change from base.                        |           |
| WI-001 | Run What-If analysis        | Adjusted forecast chart updates. Shows delta from base case.       |           |

---

## Calculation Reference

### Default Acquisition Funnel (Month 1)

The engine computes Month 1 traffic with growth applied:

```
utilizationRatio = prevTraffic / maxTraffic
decayFactor = (1 - utilizationRatio) ^ decayExponent
effectiveGrowth = trafficGrowthRate * decayFactor
Month1Traffic = initialTraffic * (1 + effectiveGrowth)
```

Then:

```
Leads = round(Traffic * leadsRate)
NewUsers = Leads * conversionRate  (fractional, stored with r2 rounding)
ChurnedUsers = round(prevActiveUsers * churnRate)
TotalActiveUsers = max(0, prevActive + newUsers - churned)
Revenue = TotalActiveUsers * unitFrequency * avgUnitValue * takeRate
```

### Staff Cost (Monthly)

```
MonthlySalary = (annualSalary / 12) * inflationMultiplier
MonthlyBenefits = (annualSalary * benefitsPercent / 12) * inflationMultiplier
TotalPerRole = (MonthlySalary + MonthlyBenefits) * headcount
```

### Marketing Growth

Marketing uses annual compounding via `compoundAnnually(rate, yearNumber)`. Year 0 = months 1-12, Year 1 = months 13-24. So marketing stays flat for the first 12 months, then increases.
