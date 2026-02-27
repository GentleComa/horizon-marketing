/*
 * Design: "Warm Precision" — Blog Post Detail
 * Brand: Startup Anthology only.
 * Articles: Original content based on Horizon help center topics.
 */
import { Link, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { BRAND, LOGIN_URL } from "@/lib/constants";
import { ArrowLeft, ArrowRight, Calendar, Clock } from "lucide-react";
import { Helmet } from "react-helmet-async";

// ─── ARTICLE DEFINITIONS ─────────────────────────────────────────────────────

interface Article {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
  author: string;
  content: string;
}

const ARTICLES: Article[] = [
  {
    slug: "saas-runway-bank-balance-trap",
    title: "SaaS Runway: The Bank Balance Trap",
    excerpt: "Your bank balance is not your runway. Here's the difference — and why it matters when you're making hiring decisions.",
    category: "SaaS & Subscriptions",
    date: "February 24, 2026",
    readTime: "5 min read",
    author: "Startup Anthology",
    content: `
<p>Most early-stage SaaS founders check their bank balance and call it runway. That's a mistake that leads to bad hiring decisions, missed fundraising windows, and surprises that shouldn't be surprises.</p>

<p>Your bank balance tells you how much cash you have right now. Runway tells you how long that cash will last given your current and planned spending. Those are two very different numbers, and conflating them is one of the most common financial errors at the seed and Series A stage.</p>

<h2>What runway actually is</h2>

<p>Runway is the number of months you can operate before you run out of cash. The basic formula is straightforward: divide your current cash balance by your monthly net burn rate. If you have $600,000 in the bank and you're burning $50,000 per month, you have 12 months of runway.</p>

<p>But that calculation only works if your burn rate is flat — and it almost never is. The moment you hire someone, your burn rate increases. The moment a customer churns, your revenue drops and your net burn goes up. Runway is a moving target, not a static number.</p>

<h2>The three inputs that actually matter</h2>

<p>Accurate runway forecasting requires three things: your starting cash position, your projected monthly burn (not your current burn), and your projected monthly revenue. Most founders get the first one right and estimate the other two poorly.</p>

<p>Projected burn is where the bank balance trap hits hardest. You look at last month's expenses, assume they'll stay roughly the same, and divide into your cash. But if you're planning to hire two engineers in Q2, your burn rate in month four is going to be $20,000–$30,000 higher than it is today. That hiring plan needs to be in your runway model, not just in your head.</p>

<h2>Why the hiring plan changes everything</h2>

<p>Headcount is the largest expense for most SaaS companies, and it's also the most predictable. You know when you're planning to hire, roughly what those roles will cost, and how long it takes to ramp a new employee to full productivity. That information belongs in your financial model.</p>

<p>When you build runway with a staffing plan baked in, you get a much more honest picture. A company with $600,000 in the bank and a plan to hire four people over the next six months might have eight months of runway, not twelve. That's a fundraising timeline, not a comfortable cushion.</p>

<h2>The right way to think about it</h2>

<p>Treat runway as a forecast, not a calculation. Update it every month when you close your books. When you make a new hire, model the impact immediately. When a customer churns, recalculate. The goal is to never be surprised by your own cash position.</p>

<p>Horizon's financial model keeps your runway calculation live — it updates automatically as you adjust your staffing plan, revenue assumptions, and expense inputs. The dashboard shows you runway in months alongside your burn rate and cash position so the relationship between those numbers is always visible.</p>

<p>Your bank balance is a snapshot. Runway is a forecast. Make sure you're looking at the right number when you're deciding whether to hire.</p>
    `.trim(),
  },
  {
    slug: "marketplace-gmv-vs-revenue",
    title: "Marketplace Dynamics: GMV vs. Revenue",
    excerpt: "GMV is not revenue. If you're building a marketplace, this distinction will come up in every investor conversation you have.",
    category: "Marketplace & Platforms",
    date: "February 21, 2026",
    readTime: "5 min read",
    author: "Startup Anthology",
    content: `
<p>If you're building a two-sided marketplace, you'll spend a lot of time talking about GMV. Investors will ask about it. You'll track it. You'll celebrate milestones around it. But GMV is not revenue, and treating it like revenue is a modeling error that will catch up with you.</p>

<h2>What GMV is</h2>

<p>Gross Merchandise Value (GMV) is the total dollar value of transactions processed through your marketplace. If 1,000 buyers each spend $100 on your platform in a month, your GMV is $100,000. That's the total economic activity your marketplace facilitated.</p>

<p>Revenue is what you keep. If you charge a 15% take rate on every transaction, your revenue from that same $100,000 in GMV is $15,000. That's the money that actually flows to your business.</p>

<h2>Why the distinction matters</h2>

<p>GMV is a useful metric for understanding the scale and health of your marketplace. It tells you how much economic activity you're enabling, which is a proxy for the value you're creating for buyers and sellers. High GMV growth is a strong signal that your marketplace is working.</p>

<p>But GMV is not what pays your engineers or your AWS bill. Revenue does. When you're modeling your business — setting hiring plans, calculating runway, projecting profitability — you need to work from revenue, not GMV.</p>

<p>The confusion between the two is common enough that investors will specifically ask about your take rate and how it's trending. A marketplace with $10M in GMV and a 5% take rate has $500,000 in revenue. A marketplace with $2M in GMV and a 25% take rate has $500,000 in revenue too. The unit economics are completely different, even though the revenue is identical.</p>

<h2>Take rate mechanics</h2>

<p>Your take rate is the percentage of each transaction you keep. Most marketplaces charge either the buyer, the seller, or both. Common structures include:</p>

<p>A seller-side fee where you charge the person or business listing on your platform a percentage of each sale. This is the model used by most e-commerce marketplaces. A buyer-side fee where you charge the person purchasing a service fee on top of the transaction price. This is common in ticketing and travel. A split fee where both sides pay a smaller percentage, which can reduce friction but requires higher GMV to generate the same revenue.</p>

<p>Your take rate is one of the most important levers in your business model. Too high and sellers will find alternatives. Too low and you'll struggle to reach profitability. Most mature marketplaces operate in the 10–30% range, though this varies significantly by category.</p>

<h2>Modeling it correctly</h2>

<p>In Horizon's Marketplace model, you set your take rate as a percentage and the model applies it to your GMV projections to calculate revenue automatically. This means your income statement, burn rate, and profitability projections all flow from realistic revenue numbers — not inflated GMV figures.</p>

<p>When you're presenting to investors, know both numbers cold. GMV shows traction. Revenue shows business model viability. You need both to tell a complete story.</p>
    `.trim(),
  },
  {
    slug: "service-business-cash-flow-gaps",
    title: "Managing Cash Flow Gaps in a Service Business",
    excerpt: "Service businesses spend money before clients pay. Here's how to model that timing gap — and avoid running out of cash while technically profitable.",
    category: "Services & Consulting",
    date: "February 19, 2026",
    readTime: "5 min read",
    author: "Startup Anthology",
    content: `
<p>A service business can be profitable on paper and still run out of cash. This isn't a paradox — it's a timing problem. You pay your team this month. Your client pays you next month. The gap between those two events is where service businesses get into trouble.</p>

<h2>The mechanics of the gap</h2>

<p>In most service businesses, costs are incurred before revenue is recognized. You staff a project, do the work, invoice the client, and then wait 30, 60, or sometimes 90 days for payment. Meanwhile, payroll runs every two weeks regardless of whether your receivables have cleared.</p>

<p>If you're growing, this gap compounds. More projects mean more staff, which means more upfront costs, which means a larger cash gap before the corresponding revenue arrives. A consulting firm that doubles its headcount in Q1 might not see the cash from that additional capacity until Q3.</p>

<h2>Why your income statement lies to you</h2>

<p>Accrual accounting records revenue when it's earned, not when it's collected. So your income statement might show a profitable month even when your bank account is shrinking. This is the core reason why cash flow forecasting is more important for service businesses than for almost any other business type.</p>

<p>The income statement answers: are we making money? The cash flow statement answers: do we have money? For a service business, you need both answers, and you need them to be based on realistic payment timing assumptions.</p>

<h2>How to model it</h2>

<p>The key variable is your average collection period — the number of days between invoicing a client and receiving payment. If your standard terms are net-30 but your clients routinely pay in 45 days, your model needs to reflect 45 days, not 30.</p>

<p>Build your cash flow forecast by applying your collection period to your revenue projections. If you project $100,000 in revenue in January and your average collection period is 45 days, that cash arrives in mid-March, not in January. Your January cash position needs to account for that delay.</p>

<p>On the expense side, most service business costs are relatively predictable — payroll, rent, software subscriptions. Model these on their actual payment dates, not on an accrual basis. The goal is to see your actual cash position at the end of each month, not your accounting profit.</p>

<h2>Practical ways to close the gap</h2>

<p>The most effective lever is upfront payment. Requiring a 25–50% deposit before starting a project immediately improves your cash position and reduces the gap between cost and collection. Many clients will accept this, especially for larger engagements.</p>

<p>Shorter payment terms help too. Moving from net-60 to net-30 cuts your collection period in half. Some clients will push back, but the ones who won't are worth identifying early.</p>

<p>A revolving line of credit is a useful backstop for service businesses with predictable revenue. It's not a substitute for good cash flow modeling, but it provides a buffer when timing gaps widen unexpectedly.</p>

<p>Model the gap explicitly in Horizon using the expense timing controls and revenue recognition settings. Seeing the gap visualized — the months where cash dips before receivables clear — makes it much easier to plan around it before it becomes a crisis.</p>
    `.trim(),
  },
  {
    slug: "scenario-planning-guide",
    title: "Best Case, Worst Case: How to Build Scenarios",
    excerpt: "A financial model isn't a prediction. It's a tool for stress-testing your assumptions. Here's how to set up optimistic, base, and pessimistic scenarios in Horizon.",
    category: "Strategy",
    date: "February 17, 2026",
    readTime: "5 min read",
    author: "Startup Anthology",
    content: `
<p>Every financial model is wrong. The question is whether it's usefully wrong — whether it helps you understand the range of outcomes your business might face and make better decisions as a result.</p>

<p>Single-point forecasts are the least useful kind of model. They give you one number — projected revenue, projected runway, projected profitability — with no indication of how sensitive that number is to your assumptions. Scenario planning fixes this by showing you what happens when your assumptions are off.</p>

<h2>The three-scenario framework</h2>

<p>The standard approach is to build three versions of your model: optimistic, base, and pessimistic. The base case is your best estimate of what will actually happen. The optimistic case models what happens if things go better than expected. The pessimistic case models what happens if things go worse.</p>

<p>The goal isn't to predict which scenario will occur. It's to understand the range of outcomes and identify which assumptions have the most impact on your business. If your pessimistic scenario still shows 12 months of runway, you have a lot of flexibility. If it shows three months, you need to act now.</p>

<h2>How to set your scenario assumptions</h2>

<p>The most common mistake in scenario planning is making the optimistic case too optimistic and the pessimistic case not pessimistic enough. Founders are naturally optimistic, which means base cases often look like other companies' optimistic cases.</p>

<p>A useful rule of thumb: your pessimistic case should be something you genuinely believe could happen, not a catastrophic scenario you've designed to make the base case look good by comparison. If you're a SaaS company, a pessimistic scenario might assume 20% higher churn, 30% lower new customer acquisition, and a 15% increase in CAC. Those are plausible outcomes in a difficult market.</p>

<p>Your optimistic case should similarly be achievable, not aspirational. It might assume you close a large enterprise deal you're currently pursuing, or that a new marketing channel performs at the high end of your projections.</p>

<h2>What to look for in the comparison</h2>

<p>When you compare your three scenarios side by side, focus on a few key questions. First, what's the runway gap between your base and pessimistic cases? If the pessimistic scenario cuts your runway by six months, you need to know that before you make hiring decisions based on the base case.</p>

<p>Second, which assumptions drive the biggest differences between scenarios? The inputs that create the largest spread between optimistic and pessimistic outcomes are your highest-risk assumptions. Those are the ones to monitor most closely and update most frequently.</p>

<p>Third, what's the earliest month where the pessimistic scenario creates a problem? That's your decision deadline — the point by which you need to either see the pessimistic scenario not materializing or take corrective action.</p>

<h2>Scenarios as a decision tool</h2>

<p>The real value of scenario planning isn't the models themselves — it's the conversations they enable. When you present three scenarios to your board or your investors, you're showing that you understand the uncertainty in your business and have thought through the implications. That's a much stronger position than presenting a single forecast and hoping it's right.</p>

<p>Horizon's scenario planning tool lets you build and compare multiple scenarios using multipliers applied to your base case assumptions. Change one number and see the impact across all your financial statements simultaneously.</p>
    `.trim(),
  },
  {
    slug: "hiring-budget-guide",
    title: "Budgeting for Teams: Salary vs. Fully Loaded Cost",
    excerpt: "A $100K salary doesn't cost $100K. Here's how to calculate what an employee actually costs — and why it matters for your financial model.",
    category: "Expenses",
    date: "February 14, 2026",
    readTime: "5 min read",
    author: "Startup Anthology",
    content: `
<p>When a startup employee negotiates a $100,000 salary, the company's actual cost for that person is closer to $130,000–$145,000. The gap between the salary number and the fully loaded cost is one of the most consistently underestimated line items in early-stage financial models.</p>

<p>Getting this wrong doesn't just affect your expense projections — it affects your runway calculation, your hiring plan, and ultimately how many people you can afford to bring on before your next funding round.</p>

<h2>What's in the fully loaded cost</h2>

<p>The fully loaded cost of an employee includes their base salary plus every other cost the company incurs to employ them. The major components are payroll taxes, benefits, and equipment.</p>

<p>Payroll taxes in the US include the employer's share of Social Security (6.2% of wages up to the annual wage base), Medicare (1.45% of all wages), federal unemployment tax (FUTA, typically 0.6% after credits), and state unemployment tax (SUTA, which varies by state but is often 2–5% of wages up to a state-specific wage base). Together, these typically add 8–12% to your base salary cost.</p>

<p>Benefits vary widely depending on what you offer, but a competitive benefits package for a startup commonly includes health insurance (employer contribution of $500–$1,200 per month per employee depending on plan and coverage), dental and vision (typically $50–$100 per month), a 401(k) match if you offer one, and paid time off (which has an implicit cost even if it's not a direct cash outlay).</p>

<p>Equipment and tooling costs — a laptop, software licenses, a desk if you have an office — add another $2,000–$5,000 in the first year for most roles.</p>

<h2>A practical example</h2>

<p>Take a software engineer with a $120,000 base salary. Payroll taxes add roughly $10,000–$12,000. Health insurance (employer portion) adds $8,000–$12,000 per year. A 401(k) match at 3% adds $3,600. Equipment and setup costs in year one add $3,000–$5,000. Total fully loaded cost: $145,000–$153,000 — roughly 20–28% above the base salary.</p>

<p>For a team of 10 engineers at $120,000 each, the difference between budgeting on salary versus fully loaded cost is $250,000–$330,000 per year. That's a meaningful number when you're managing runway.</p>

<h2>How to use this in your model</h2>

<p>The simplest approach is to apply a fully loaded cost multiplier to each role. A multiplier of 1.25–1.30 is a reasonable starting point for most US-based startups with a standard benefits package. If you offer more generous benefits or are in a high-tax state, use 1.35.</p>

<p>For more precision, build out the components separately: base salary, payroll taxes as a percentage of salary, a fixed monthly benefits cost per employee, and a one-time equipment cost in the hire month. This gives you a more accurate picture and makes it easier to model the impact of benefits changes.</p>

<p>Horizon's Staff page lets you enter base salary and applies a configurable overhead multiplier to calculate the fully loaded cost that flows into your expense projections. Every hire you add automatically updates your burn rate and runway calculations.</p>

<p>Know what your people actually cost. It's the only way to build a hiring plan you can actually afford.</p>
    `.trim(),
  },
  {
    slug: "ltv-cac-explained",
    title: "LTV:CAC Ratio — The Metric Investors Obsess Over",
    excerpt: "What is a good LTV:CAC ratio? What does it actually measure? Here's a plain-language explanation of the metric that shows up in every SaaS investor conversation.",
    category: "Metrics",
    date: "February 12, 2026",
    readTime: "6 min read",
    author: "Startup Anthology",
    content: `
<p>If you're building a SaaS company and talking to investors, you will be asked about your LTV:CAC ratio. It's one of the most cited metrics in startup finance, and also one of the most frequently misunderstood. Here's what it actually measures and why it matters.</p>

<h2>What LTV and CAC are</h2>

<p>Customer Acquisition Cost (CAC) is the total cost of acquiring one new customer. This includes all sales and marketing expenses — salaries, ad spend, tools, events, commissions — divided by the number of new customers acquired in the same period. If you spent $50,000 on sales and marketing in Q1 and acquired 100 new customers, your CAC is $500.</p>

<p>Customer Lifetime Value (LTV) is the total revenue you expect to generate from a customer over the entire duration of their relationship with your company. The standard formula for a subscription business is: Average Revenue Per Account (ARPA) divided by your monthly churn rate. If your average customer pays $100 per month and your monthly churn rate is 2%, your LTV is $5,000.</p>

<h2>What the ratio tells you</h2>

<p>The LTV:CAC ratio tells you how much value you generate for every dollar you spend acquiring a customer. An LTV:CAC ratio of 3:1 means that for every $1 you spend acquiring a customer, you generate $3 in lifetime value. That's the commonly cited benchmark for a healthy SaaS business.</p>

<p>A ratio below 1:1 means you're spending more to acquire customers than they're worth — a business model that doesn't work at any scale. A ratio between 1:1 and 3:1 is marginal; you're generating positive returns but not enough to justify aggressive growth investment. A ratio above 3:1 suggests you have room to invest more in growth.</p>

<p>Very high ratios (above 5:1 or 6:1) can actually be a signal that you're underinvesting in growth — that you could be acquiring more customers profitably but aren't spending enough to do so.</p>

<h2>The payback period companion metric</h2>

<p>LTV:CAC is most useful when paired with CAC payback period — the number of months it takes to recover your customer acquisition cost from a customer's gross margin contribution. A company with a 3:1 LTV:CAC ratio but a 36-month payback period has a very different cash flow profile than one with the same ratio and a 12-month payback period.</p>

<p>For capital-efficient growth, most investors want to see a CAC payback period under 18 months. Under 12 months is strong. Over 24 months means you're funding a lot of growth with cash that won't come back for a long time.</p>

<h2>Common mistakes in the calculation</h2>

<p>The most common error is using blended CAC — total sales and marketing spend divided by total new customers — without separating new customer acquisition costs from account expansion costs. If your sales team spends 40% of their time on upsells and renewals, only 60% of their cost should go into your new customer CAC calculation.</p>

<p>The second common error is using gross revenue instead of gross margin in the LTV calculation. LTV should reflect the profit contribution of a customer, not just their revenue. If your gross margin is 70%, your effective LTV is 70% of the revenue-based LTV figure.</p>

<h2>How Horizon calculates it</h2>

<p>Horizon auto-calculates LTV and CAC from your model inputs — your acquisition assumptions, pricing, churn rate, and cost structure — and displays the ratio on your dashboard with color-coded health indicators. You don't need to run the calculation manually; it updates in real time as you adjust your assumptions.</p>

<p>Know your ratio. Know what's driving it. And know what it would take to improve it — that's the conversation investors want to have.</p>
    `.trim(),
  },
  {
    slug: "understanding-forecast-logic-flow",
    title: "Understanding Your Forecast's Flow: From Inputs to Net Income",
    excerpt: "A financial model is a chain of connected assumptions. Here's how the pieces connect — from customer acquisition all the way down to your bottom line.",
    category: "Getting Started",
    date: "January 29, 2026",
    readTime: "5 min read",
    author: "Startup Anthology",
    content: `
<p>A financial model isn't a black box. Every number in your income statement, balance sheet, and cash flow statement traces back to a set of assumptions you made about your business. Understanding that chain — how inputs flow through to outputs — is what separates founders who use their model as a decision tool from those who just update it before board meetings.</p>

<h2>Where it starts: acquisition assumptions</h2>

<p>For most businesses, the model starts with customer acquisition. How many new customers do you expect to acquire each month? What does it cost to acquire them? How do you expect that number to grow?</p>

<p>These inputs drive everything downstream. Your revenue projection is a function of how many customers you have and what they pay. Your sales and marketing expense is a function of how aggressively you're acquiring them. Your headcount plan is a function of how many customers you need to support.</p>

<p>Get the acquisition assumptions wrong and every output in your model is wrong. This is why investors spend so much time on the top of the funnel — it's the foundation everything else is built on.</p>

<h2>Revenue: the first output</h2>

<p>Once you have your customer count and pricing, revenue is straightforward: customers multiplied by average revenue per customer. For subscription businesses, you also need to account for churn — customers who cancel each month reduce your active customer base and therefore your revenue.</p>

<p>The relationship between new customer acquisition, churn, and net revenue growth is one of the most important dynamics in a SaaS model. A business acquiring 100 new customers per month with 5% monthly churn will eventually plateau at 2,000 customers, regardless of how long it operates. Understanding that ceiling — and what it takes to raise it — is a core function of the model.</p>

<h2>Costs: the second layer</h2>

<p>Costs in a financial model typically fall into two categories: cost of goods sold (COGS) and operating expenses (OpEx). COGS are the costs directly associated with delivering your product or service — hosting, payment processing, customer support. OpEx covers everything else: sales, marketing, R&D, G&A.</p>

<p>The relationship between revenue and COGS gives you gross margin — the percentage of revenue left after direct costs. Gross margin is a fundamental indicator of business model health. SaaS businesses typically target 70–80% gross margins. Services businesses often run at 30–50%.</p>

<p>Operating expenses are where most of your headcount costs live. As you grow, OpEx tends to scale with headcount, which is why your staffing plan is such a critical input to the model.</p>

<h2>The bottom line: net income</h2>

<p>Subtract COGS and OpEx from revenue and you get operating income (EBIT). Add interest income and subtract interest expense and taxes and you get net income — the bottom line.</p>

<p>For early-stage startups, net income is almost always negative. That's expected. What matters is the trajectory: is the loss shrinking as a percentage of revenue? Is gross margin improving? Is the path to profitability visible at some reasonable scale?</p>

<h2>Cash flow: the reality check</h2>

<p>Net income and cash flow are not the same thing. Net income is an accounting concept; cash flow is what actually hits your bank account. The difference comes from timing — when you recognize revenue versus when you collect it, when you recognize expenses versus when you pay them.</p>

<p>For most early-stage startups, the cash flow statement is the most important financial statement. It's the one that tells you whether you're going to run out of money before you reach profitability.</p>

<p>Horizon's Model Guide visualizes this entire flow — from acquisition inputs through revenue, costs, and down to net income and cash position — so you can see exactly how your assumptions connect to your outcomes.</p>

<p>If you want to go deeper on how the Income Statement, Balance Sheet, and Cash Flow Statement connect to each other — and what to look for in each one — read the <a href="/guides/financial-statements" style="color: #bb935b; text-decoration: underline;">Understanding Your Financial Statements</a> guide.</p>
    `.trim(),
  },
  {
    slug: "guided-setup-wizard-tutorial",
    title: "Build Your First Financial Model in Minutes",
    excerpt: "Blank-page syndrome is real. Here's how to get a working financial model built fast — and what to focus on once you have the structure in place.",
    category: "Getting Started",
    date: "January 22, 2026",
    readTime: "4 min read",
    author: "Startup Anthology",
    content: `
<p>The hardest part of building a financial model isn't the math. It's starting. A blank spreadsheet with infinite flexibility is paralyzing. You don't know where to begin, what to include, or how to structure it. Most founders either spend weeks building something overly complex or avoid the whole thing until a board meeting forces their hand.</p>

<p>There's a better approach: start with structure, then add detail.</p>

<h2>Step 1: Lock in your business type</h2>

<p>The first decision in any financial model is what kind of business you're modeling. A SaaS company has fundamentally different revenue mechanics than a marketplace, a professional services firm, or a land development project. The revenue drivers, cost structure, and key metrics are all different.</p>

<p>Choosing your business type isn't just an organizational decision — it determines which inputs matter. A SaaS model needs monthly recurring revenue, churn rate, and customer acquisition cost. A marketplace model needs GMV, take rate, and buyer/seller acquisition costs. Starting with the right template means you're building on a structure that matches your actual business.</p>

<h2>Step 2: Set your acquisition assumptions</h2>

<p>Once you have your business type, the most important inputs are your acquisition assumptions: how many new customers do you expect to acquire each month, and what does it cost to acquire them? These numbers drive everything downstream — revenue, burn rate, runway.</p>

<p>Don't spend too long trying to get these perfect. Use your best current estimate and build the model. You can refine the assumptions later. The goal at this stage is to get a working model, not a perfect one.</p>

<h2>Step 3: Build your cost structure</h2>

<p>Costs fall into two buckets: the cost of delivering your product or service (COGS), and your operating expenses (sales, marketing, R&D, G&A). For most early-stage companies, the biggest cost is headcount — so your staffing plan is the most important part of your expense model.</p>

<p>Add your current team members with their actual salaries. Then add the roles you plan to hire over the next 12–18 months with estimated start dates and compensation. This gives you a projected burn rate that reflects your actual hiring plan, not just your current expenses.</p>

<h2>Step 4: Review your outputs</h2>

<p>Once you have acquisition assumptions, pricing, and a cost structure in place, your model will generate a projected income statement, cash flow statement, and key metrics like runway, burn rate, and LTV:CAC ratio. Review these outputs critically.</p>

<p>Does the revenue trajectory look realistic given your acquisition assumptions? Does the runway calculation match your intuition about how long your current cash will last? If something looks off, trace it back to the input that's driving it.</p>

<h2>What to do after you have a working model</h2>

<p>A working model is a starting point, not a finished product. Once you have the structure in place, the next step is to build scenarios — optimistic, base, and pessimistic — so you understand the range of outcomes your business might face.</p>

<p>Then update it monthly. Close your books, compare actuals to projections, and update your forward assumptions based on what you're learning. A model that gets updated regularly is a decision tool. A model that gets built once and forgotten is just a document.</p>

<p>Horizon's guided setup walks you through each of these steps in sequence, with explanations of each input and its downstream impact. You can have a working model in under 30 minutes.</p>
    `.trim(),
  },
  {
    slug: "comparing-financial-scenarios",
    title: "Reading Your Scenario Results: What the Numbers Are Telling You",
    excerpt: "Running scenarios is step one. Step two is knowing what to do with the output. Here's how to interpret the gap between your optimistic and pessimistic cases.",
    category: "Strategy",
    date: "January 15, 2026",
    readTime: "5 min read",
    author: "Startup Anthology",
    content: `
<p>You've built your three scenarios. You have an optimistic case, a base case, and a pessimistic case. Now what? Most founders stare at the numbers and aren't sure what they're supposed to do with them. Here's how to actually read your scenario output and turn it into decisions.</p>

<h2>Start with the runway gap</h2>

<p>The first number to look at is the difference in runway between your base case and your pessimistic case. If your base case shows 16 months of runway and your pessimistic case shows 9 months, you have a 7-month gap. That gap is your risk exposure.</p>

<p>A 7-month gap means that if things go worse than expected, you have 7 fewer months to figure it out. That's not a reason to panic — it's a reason to know your early warning indicators so you can tell quickly whether you're tracking toward the base case or the pessimistic case.</p>

<h2>Find the breakeven spread</h2>

<p>The second comparison is the month where each scenario reaches cash flow breakeven — the point where you stop burning cash. In the optimistic case, you might reach breakeven in month 18. In the base case, month 24. In the pessimistic case, month 34 or never.</p>

<p>That spread tells you how dependent your path to sustainability is on things going well. A wide spread means your breakeven timeline is highly sensitive to your assumptions. A narrow spread means you'll get to breakeven roughly on schedule regardless of which scenario materializes — which is a much more resilient position.</p>

<h2>Identify the assumptions driving the spread</h2>

<p>Not all assumptions create equal spread between scenarios. Some inputs — usually your top-line growth rate and churn — drive most of the difference between optimistic and pessimistic outcomes. Others — usually fixed costs — barely move the needle.</p>

<p>The assumptions that create the largest spread are your highest-risk inputs. Those are the ones to monitor most closely, update most frequently, and build contingency plans around. If your churn rate is the single biggest driver of the gap between your base and pessimistic cases, then churn is the metric you need to watch every month.</p>

<h2>Set your decision thresholds in advance</h2>

<p>The most useful thing you can do with scenario output is set decision thresholds before you need them. For example: if monthly churn exceeds 5% for two consecutive months, you'll cut discretionary spending by 20%. If new customer acquisition falls below 15 per month for a quarter, you'll delay the next hire.</p>

<p>These aren't reactive decisions made under pressure — they're pre-committed responses to specific data signals. Having them in place means you respond faster and more rationally when the pessimistic scenario starts materializing.</p>

<h2>Track which scenario you're in</h2>

<p>Every month when you close your books, compare your actuals to your three scenarios. Are you tracking above your base case, in line with it, or below it? The answer tells you which scenario is materializing and whether your current spending decisions are appropriate for that scenario.</p>

<p>Horizon's scenario comparison view overlays your actuals against each scenario so you can see at a glance where you stand. The goal is to always know which scenario you're in — not to be surprised by it six months later.</p>
    `.trim(),
  },
  {
    slug: "job-costing-for-contractors",
    title: "Understanding Job Costing for Contractors",
    excerpt: "Job costing is how contractors know if a project made money. Here's how it works, why it matters, and how to use it to set better bid prices.",
    category: "Contractor & Services",
    date: "February 10, 2026",
    readTime: "6 min read",
    author: "Startup Anthology",
    content: `
<p>Most contractors know whether their business made money last year. Fewer know whether any individual project made money. Job costing is the practice of tracking costs at the project level — and it's the foundation of a profitable contracting business.</p>

<p>Without job costing, you're managing your business on averages. Some projects are profitable, some aren't, and you don't know which is which until you look at your annual P&L and wonder why the numbers don't match your workload. Job costing gives you project-level visibility so you can identify what's working and fix what isn't.</p>

<h2>The three cost buckets</h2>

<p>Every project cost falls into one of three categories: materials, labor, and overhead.</p>

<p>Materials are the direct costs of the physical inputs to a project — lumber, concrete, electrical components, fixtures. These are typically the easiest to track because they come with invoices and receipts. The challenge is making sure every material purchase gets assigned to the right project, not just expensed to a general account.</p>

<p>Labor is the cost of the people doing the work. For employees, this means their hourly rate plus the fully loaded cost of employment — payroll taxes, benefits, workers' compensation insurance. For subcontractors, it's the contract amount. Labor is often the largest cost on a project and the hardest to estimate accurately before the work begins.</p>

<p>Overhead is the cost of running your business that doesn't tie directly to any single project — your office, your truck, your insurance, your admin staff. Overhead needs to be allocated across your projects to get an accurate picture of true project profitability. A common method is to calculate an overhead rate as a percentage of direct labor costs and apply it to each project.</p>

<h2>Why accurate estimates matter</h2>

<p>Job costing starts before the project does — with your bid. If your estimate is wrong, your job cost will be wrong, and your margin will be wrong. The most common estimating errors are underestimating labor hours, not accounting for material waste, and forgetting overhead allocation.</p>

<p>Track your estimate vs. actual on every project. Over time, you'll identify the patterns in your estimating errors — the project types where you consistently underestimate labor, the materials where your waste factor is too low, the overhead items you routinely forget to include. That data makes your future estimates more accurate.</p>

<h2>Setting bid prices that protect your margins</h2>

<p>Your bid price needs to cover materials, labor, overhead, and your target profit margin. A simple formula: bid price = (materials + labor + overhead) / (1 - target margin). If your direct costs are $80,000 and you want a 20% margin, your bid price is $80,000 / 0.80 = $100,000.</p>

<p>The target margin needs to be high enough to cover the risk inherent in the project. Fixed-price contracts carry more risk than time-and-materials contracts because you absorb cost overruns. Projects with significant uncertainty — unusual site conditions, complex coordination requirements, tight timelines — warrant higher margins than straightforward work.</p>

<h2>Using job costing data to improve your business</h2>

<p>After you've tracked job costs on 10 or 20 projects, you have data that most contractors never collect. You can see which project types are most profitable, which clients are most profitable, which crew configurations produce the best margins, and which estimators are most accurate.</p>

<p>Horizon's Contractor/Construction model is built around job costing logic — you enter project revenue, direct costs by category, and overhead allocation, and the model shows you project-level margins alongside your overall business financials. That visibility is what separates contractors who grow profitably from those who stay busy but never get ahead.</p>
    `.trim(),
  },
  {
    slug: "real-estate-noi-cap-rate",
    title: "Real Estate NOI and Cap Rate Analysis",
    excerpt: "Net Operating Income and Cap Rate are the two numbers that drive every real estate investment decision. Here's what they mean and how to use them.",
    category: "Property & Real Estate",
    date: "January 8, 2026",
    readTime: "6 min read",
    author: "Startup Anthology",
    content: `
<p>Real estate investment analysis comes down to two numbers: Net Operating Income (NOI) and Cap Rate. Everything else — cash-on-cash return, equity multiple, IRR — is built on top of these two. If you understand them, you can evaluate any income-producing property.</p>

<h2>Net Operating Income</h2>

<p>NOI is the annual income generated by a property after operating expenses but before debt service and income taxes. The formula is straightforward: NOI = Gross Rental Income - Vacancy and Credit Loss - Operating Expenses.</p>

<p>Gross rental income is the total rent you'd collect if every unit were occupied at market rate for the full year. Vacancy and credit loss is a deduction for the units that will be empty or where tenants won't pay — typically modeled as a percentage of gross income. Five percent is a common assumption for stabilized properties in strong markets; 10–15% is more appropriate for value-add properties or weaker markets.</p>

<p>Operating expenses include property taxes, insurance, property management fees, maintenance and repairs, utilities (if paid by the owner), and reserves for capital expenditures. What's not included in NOI: mortgage payments, depreciation, and income taxes. NOI is a pre-financing, pre-tax metric.</p>

<h2>Cap Rate</h2>

<p>The capitalization rate (cap rate) is the ratio of a property's NOI to its market value. Cap Rate = NOI / Property Value. If a property generates $100,000 in NOI and is worth $1,250,000, the cap rate is 8%.</p>

<p>Cap rate serves two purposes. First, it's a valuation tool: if you know the NOI and the prevailing cap rate for comparable properties in the market, you can estimate the property's value. Value = NOI / Cap Rate. Second, it's a return metric: the cap rate represents your unlevered return on the property — what you'd earn if you paid all cash with no mortgage.</p>

<h2>What drives cap rates</h2>

<p>Cap rates vary by property type, location, and market conditions. Class A multifamily properties in major metros might trade at 4–5% cap rates. Class B industrial properties in secondary markets might trade at 6–8%. Retail and office properties have seen cap rate compression in some markets and expansion in others depending on demand trends.</p>

<p>Lower cap rates mean higher valuations relative to income — investors are paying more for each dollar of NOI. This typically reflects lower perceived risk, stronger rent growth expectations, or both. Higher cap rates mean lower valuations relative to income, reflecting higher risk or weaker growth expectations.</p>

<h2>Using NOI and cap rate in your model</h2>

<p>When you're underwriting an acquisition, model the NOI conservatively. Use market rents, not optimistic projections. Use a vacancy rate that reflects the property's current condition and the local market, not a stabilized assumption you haven't earned yet. Use actual operating expenses from the seller's records, adjusted for any items you know will change under your ownership.</p>

<p>Then apply the prevailing cap rate for comparable properties to get your estimate of stabilized value. Compare that to your acquisition price plus renovation costs to assess whether the deal makes sense.</p>

<p>Horizon's Real Estate model tracks NOI and cap rate at the property level, with inputs for unit count, average rent, vacancy rate, and operating expense categories. The model shows you how your NOI and implied value change as you adjust your assumptions — useful for both underwriting new acquisitions and tracking the performance of existing properties.</p>
    `.trim(),
  },
  {
    slug: "land-development-absorption-rate",
    title: "Managing Absorption Rate in Land Development",
    excerpt: "Absorption rate determines when your cash comes in. Here's how to forecast lot sales velocity, plan your development phases, and manage cash flow in a land development project.",
    category: "Property & Real Estate",
    date: "January 5, 2026",
    readTime: "6 min read",
    author: "Startup Anthology",
    content: `
<p>Land development is a cash-intensive business with long timelines and lumpy revenue. You spend money for months or years before you sell a single lot. When sales do start, they come in over an extended period based on market demand. The metric that governs all of this is absorption rate — how fast your lots sell.</p>

<p>Get the absorption rate right and your cash flow model is accurate. Get it wrong and you either run out of cash waiting for sales that are slower than expected, or you leave money on the table by not developing fast enough to meet demand.</p>

<h2>What absorption rate is</h2>

<p>Absorption rate in land development is the number of lots sold per month (or per quarter). If you have a 200-lot subdivision and you expect to sell 10 lots per month, your absorption rate is 10 lots/month and your sell-out period is 20 months.</p>

<p>Absorption rate is driven by local market demand, your price point relative to comparable lots, the amenities and location of your development, and the overall pace of residential construction in your market. It's not a number you control directly — it's a market variable you estimate and then monitor.</p>

<h2>How to estimate absorption rate</h2>

<p>The most reliable approach is to look at comparable subdivisions in your market. How fast are similar lots selling? What's the price per square foot or per lot for comparable product? How long has the comparable project been on the market and how many lots have sold?</p>

<p>Talk to local homebuilders. They're the primary buyers of finished lots in most markets, and they have a clear sense of how much product they can absorb and at what pace. Their appetite for your lots is a direct input to your absorption rate assumption.</p>

<p>Be conservative. Developers consistently overestimate absorption rates because they're optimistic about their product and the market. A conservative absorption rate assumption protects you from cash flow shortfalls when sales are slower than expected.</p>

<h2>Phasing your development around absorption</h2>

<p>Most land development projects are phased — you don't develop all the lots at once. Phasing lets you match your development spending to your sales pace, which reduces your peak capital requirement and your exposure if the market softens.</p>

<p>A typical phasing strategy is to develop enough lots to maintain a 6–12 month supply at your projected absorption rate. If you're selling 10 lots per month, you want 60–120 finished lots available at any time. This gives you enough inventory to meet demand without carrying excessive finished lot inventory that's tying up capital.</p>

<p>The timing of each development phase needs to account for the time between when you start spending money and when lots are ready to sell. If your development timeline is 9 months, you need to start Phase 2 development 9 months before you expect to need Phase 2 lots — which means well before Phase 1 is sold out.</p>

<h2>Cash flow timing in a land development model</h2>

<p>The cash flow profile of a land development project has three distinct phases. In the pre-development phase, you're spending on land acquisition, entitlements, engineering, and permits with no revenue. In the development phase, you're spending on infrastructure and lot improvements while starting to generate sales revenue from the first phase. In the sell-out phase, development spending winds down and revenue continues until the last lot is sold.</p>

<p>The peak cash requirement typically occurs somewhere in the development phase, when you're carrying both development costs and the land acquisition debt. Modeling this accurately requires tracking both the timing of your development expenditures and the timing of your lot sale revenue — which depends on your absorption rate assumption.</p>

<p>Horizon's Land Development model tracks absorption rate, development phases, and the resulting cash flow timing. You can see your peak cash requirement, the month you expect to reach cash flow breakeven, and the total profit at sell-out — all driven by your absorption rate and phasing assumptions.</p>
    `.trim(),
  },
];

// ─── COMPONENT ───────────────────────────────────────────────────────────────

export default function BlogPost() {
  const { slug } = useParams<{ slug: string }>();
  const post = ARTICLES.find((a) => a.slug === slug);

  // Same-category related articles (exclude current post, max 3)
  const related = post
    ? ARTICLES.filter((a) => a.slug !== slug && a.category === post.category).slice(0, 3)
    : [];

  if (!post) {
    return (
      <div className="min-h-screen bg-background">
        <Helmet>
          <title>Article Not Found | Startup Anthology Blog</title>
        </Helmet>
        <Nav />
        <main className="pt-16 py-24">
          <div className="max-w-2xl mx-auto px-4 text-center">
            <h1 className="text-3xl font-bold mb-4">Article not found</h1>
            <p className="text-muted-foreground mb-8">
              That article doesn't exist or may have moved.
            </p>
            <Link href="/blog">
              <Button variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Blog
              </Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{post.title} | Startup Anthology Blog</title>
        <meta name="description" content={post.excerpt} />
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={post.excerpt} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={`https://startupanthology.com/blog/${post.slug}`} />
        <meta property="og:site_name" content="Startup Anthology" />
        <meta property="og:image" content="https://files.manuscdn.com/user_upload_by_module/session_file/310519663348395478/AYpGtHRonMwcfibX.webp" />
        <meta name="twitter:card" content="summary_large_image" />
        <link rel="canonical" href={`https://startupanthology.com/blog/${post.slug}`} />
      </Helmet>
      <Nav />
      <main className="pt-16">

        {/* Article header */}
        <section className="py-16 lg:py-20">
          <div className="max-w-2xl mx-auto px-4">
            <Link href="/blog">
              <Button
                variant="ghost"
                size="sm"
                className="mb-8 p-0 h-auto text-muted-foreground hover:bg-transparent hover:text-foreground"
              >
                <ArrowLeft className="mr-1.5 h-4 w-4" />
                Back to Blog
              </Button>
            </Link>

            <div className="flex flex-wrap items-center gap-3 mb-6">
              <span
                className="text-xs font-medium px-2.5 py-1 rounded-full"
                style={{ backgroundColor: `${BRAND.gold}15`, color: BRAND.gold }}
              >
                {post.category}
              </span>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" />
                {post.date}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                {post.readTime}
              </div>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight mb-4">
              {post.title}
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed mb-8">
              {post.excerpt}
            </p>
            <div className="border-t border-border/50 pt-6 text-sm text-muted-foreground">
              By <span className="font-medium text-foreground">{post.author}</span>
            </div>
          </div>
        </section>

        {/* Article body */}
        <section className="pb-16">
          <div className="max-w-2xl mx-auto px-4">
            <div
              className="prose prose-neutral dark:prose-invert max-w-none
                prose-headings:font-bold prose-headings:tracking-tight
                prose-h2:text-xl prose-h2:mt-10 prose-h2:mb-4
                prose-p:text-base prose-p:leading-relaxed prose-p:text-foreground prose-p:mb-5"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          </div>
        </section>

        {/* Related Articles */}
        {related.length > 0 && (
          <section className="py-16 border-t border-border/50">
            <div className="max-w-2xl mx-auto px-4">
              <h2 className="text-lg font-bold mb-6">More in {post!.category}</h2>
              <div className="space-y-4">
                {related.map((r) => (
                  <div key={r.slug} className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <Link href={`/blog/${r.slug}`}>
                        <span className="font-medium text-sm hover:underline cursor-pointer" style={{ color: BRAND.gold }}>
                          {r.title}
                        </span>
                      </Link>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{r.excerpt}</p>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                      <Clock className="h-3 w-3" />
                      {r.readTime}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* CTA */}
        <section className="py-16 bg-secondary/30">
          <div className="max-w-2xl mx-auto px-4 text-center">
            <h2 className="text-2xl font-bold mb-4">See these concepts in your own model</h2>
            <p className="text-muted-foreground mb-6">
              Horizon applies these principles automatically. Build your first forecast free — no credit card required.
            </p>
            <a href={LOGIN_URL}>
              <Button className="text-white" style={{ backgroundColor: BRAND.gold }}>
                Try Horizon Free
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </a>
          </div>
        </section>

      </main>
      <Footer />
    </div>
  );
}
