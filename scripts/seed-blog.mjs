/**
 * Seed script: inserts all 12 blog articles into the blog_posts table.
 * Run with: node scripts/seed-blog.mjs
 */
import "dotenv/config";
import mysql from "mysql2/promise";

const ARTICLES = [
  {
    slug: "saas-runway-bank-balance-trap",
    title: "SaaS Runway: The Bank Balance Trap",
    excerpt:
      "Your bank balance is not your runway. Here's the difference — and why it matters when you're making hiring decisions.",
    category: "SaaS & Subscriptions",
    date: "February 24, 2026",
    readTime: "5 min read",
    author: "Startup Anthology",
    content: `<p>Most early-stage SaaS founders check their bank balance and call it runway. That's a mistake that leads to bad hiring decisions, missed fundraising windows, and surprises that shouldn't be surprises.</p>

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

<p>Your bank balance is a snapshot. Runway is a forecast. Make sure you're looking at the right number when you're deciding whether to hire.</p>`,
  },
  {
    slug: "marketplace-gmv-vs-revenue",
    title: "Marketplace Dynamics: GMV vs. Revenue",
    excerpt:
      "GMV is not revenue. If you're building a marketplace, this distinction will come up in every investor conversation you have.",
    category: "Marketplace & Platforms",
    date: "February 21, 2026",
    readTime: "5 min read",
    author: "Startup Anthology",
    content: `<p>If you're building a two-sided marketplace, you'll spend a lot of time talking about GMV. Investors will ask about it. You'll track it. You'll celebrate milestones around it. But GMV is not revenue, and treating it like revenue is a modeling error that will catch up with you.</p>

<h2>What GMV is</h2>

<p>Gross Merchandise Value (GMV) is the total dollar value of transactions processed through your marketplace. If 1,000 buyers each spend $100 on your platform in a month, your GMV is $100,000. That's the total economic activity your marketplace facilitated.</p>

<p>Revenue is what you keep. If you charge a 15% take rate on every transaction, your revenue from that same $100,000 in GMV is $15,000. That's the money that actually flows to your business.</p>

<h2>Why the distinction matters</h2>

<p>GMV is a useful metric for understanding the scale and health of your marketplace. It tells you how much economic activity you're enabling, which is a proxy for the value you're creating for buyers and sellers. High GMV growth is a strong signal that your marketplace is working.</p>

<p>But GMV is not what pays your engineers or your AWS bill. Revenue does. When you're modeling your business — setting hiring plans, calculating runway, projecting profitability — you need to work from revenue, not GMV.</p>

<p>The confusion between the two is common enough that investors will specifically ask about your take rate and how it's trending. A marketplace with $10M in GMV and a 5% take rate has $500,000 in revenue. A marketplace with $2M in GMV and a 25% take rate has $500,000 in revenue too. The unit economics are completely different, even though the revenue is identical.</p>

<h2>Take rate mechanics</h2>

<p>Your take rate is the percentage of each transaction you keep. Most marketplaces charge either the buyer, the seller, or both. Common structures include a seller-side fee, a buyer-side fee, or a split fee where both sides pay a smaller percentage.</p>

<p>Your take rate is one of the most important levers in your business model. Too high and sellers will find alternatives. Too low and you'll struggle to reach profitability. Most mature marketplaces operate in the 10–30% range, though this varies significantly by category.</p>

<h2>Modeling it correctly</h2>

<p>In Horizon's Marketplace model, you set your take rate as a percentage and the model applies it to your GMV projections to calculate revenue automatically. This means your income statement, burn rate, and profitability projections all flow from realistic revenue numbers — not inflated GMV figures.</p>

<p>When you're presenting to investors, know both numbers cold. GMV shows traction. Revenue shows business model viability. You need both to tell a complete story.</p>`,
  },
  {
    slug: "service-business-cash-flow-gaps",
    title: "Managing Cash Flow Gaps in a Service Business",
    excerpt:
      "Service businesses spend money before clients pay. Here's how to model that timing gap — and avoid running out of cash while technically profitable.",
    category: "Services & Consulting",
    date: "February 19, 2026",
    readTime: "5 min read",
    author: "Startup Anthology",
    content: `<p>A service business can be profitable on paper and still run out of cash. This isn't a paradox — it's a timing problem. You pay your team this month. Your client pays you next month. The gap between those two events is where service businesses get into trouble.</p>

<h2>The mechanics of the gap</h2>

<p>In most service businesses, costs are incurred before revenue is recognized. You staff a project, do the work, invoice the client, and then wait 30, 60, or sometimes 90 days for payment. Meanwhile, payroll runs every two weeks regardless of whether your receivables have cleared.</p>

<h2>Why your income statement lies to you</h2>

<p>Accrual accounting records revenue when it's earned, not when it's collected. So your income statement might show a profitable month even when your bank account is shrinking. This is the core reason why cash flow forecasting is more important for service businesses than for almost any other business type.</p>

<h2>How to model it</h2>

<p>The key variable is your average collection period — the number of days between invoicing a client and receiving payment. If your standard terms are net-30 but your clients routinely pay in 45 days, your model needs to reflect 45 days, not 30.</p>

<p>Build your cash flow forecast by applying your collection period to your revenue projections. If you project $100,000 in revenue in January and your average collection period is 45 days, that cash arrives in mid-March, not in January.</p>

<h2>Practical ways to close the gap</h2>

<p>The most effective lever is upfront payment. Requiring a 25–50% deposit before starting a project immediately improves your cash position and reduces the gap between cost and collection.</p>

<p>Shorter payment terms help too. Moving from net-60 to net-30 cuts your collection period in half. A revolving line of credit is a useful backstop for service businesses with predictable revenue.</p>

<p>Model the gap explicitly in Horizon using the expense timing controls and revenue recognition settings. Seeing the gap visualized — the months where cash dips before receivables clear — makes it much easier to plan around it before it becomes a crisis.</p>`,
  },
  {
    slug: "scenario-planning-guide",
    title: "Best Case, Worst Case: How to Build Scenarios",
    excerpt:
      "A financial model isn't a prediction. It's a tool for stress-testing your assumptions. Here's how to set up optimistic, base, and pessimistic scenarios in Horizon.",
    category: "Strategy",
    date: "February 17, 2026",
    readTime: "5 min read",
    author: "Startup Anthology",
    content: `<p>Every financial model is wrong. The question is whether it's usefully wrong — whether it helps you understand the range of outcomes your business might face and make better decisions as a result.</p>

<h2>The three-scenario framework</h2>

<p>The standard approach is to build three versions of your model: optimistic, base, and pessimistic. The base case is your best estimate of what will actually happen. The optimistic case models what happens if things go better than expected. The pessimistic case models what happens if things go worse.</p>

<h2>How to set your scenario assumptions</h2>

<p>The most common mistake in scenario planning is making the optimistic case too optimistic and the pessimistic case not pessimistic enough. A useful rule of thumb: your pessimistic case should be something you genuinely believe could happen, not a catastrophic scenario you've designed to make the base case look good by comparison.</p>

<h2>What to look for in the comparison</h2>

<p>When you compare your three scenarios side by side, focus on a few key questions. First, what's the runway gap between your base and pessimistic cases? Second, which assumptions drive the biggest differences between scenarios? Third, what's the earliest month where the pessimistic scenario creates a problem?</p>

<h2>Scenarios as a decision tool</h2>

<p>The real value of scenario planning isn't the models themselves — it's the conversations they enable. When you present three scenarios to your board or your investors, you're showing that you understand the uncertainty in your business and have thought through the implications.</p>

<p>Horizon's scenario planning tool lets you build and compare multiple scenarios using multipliers applied to your base case assumptions. Change one number and see the impact across all your financial statements simultaneously.</p>`,
  },
  {
    slug: "hiring-budget-guide",
    title: "Budgeting for Teams: Salary vs. Fully Loaded Cost",
    excerpt:
      "A $100K salary doesn't cost $100K. Here's how to calculate what an employee actually costs — and why it matters for your financial model.",
    category: "Expenses",
    date: "February 14, 2026",
    readTime: "5 min read",
    author: "Startup Anthology",
    content: `<p>When a startup employee negotiates a $100,000 salary, the company's actual cost for that person is closer to $130,000–$145,000. The gap between the salary number and the fully loaded cost is one of the most consistently underestimated line items in early-stage financial models.</p>

<h2>What's in the fully loaded cost</h2>

<p>The fully loaded cost of an employee includes their base salary plus every other cost the company incurs to employ them. The major components are payroll taxes, benefits, and equipment.</p>

<p>Payroll taxes in the US include the employer's share of Social Security (6.2%), Medicare (1.45%), FUTA, and SUTA. Together, these typically add 8–12% to your base salary cost.</p>

<h2>A practical example</h2>

<p>Take a software engineer with a $120,000 base salary. Payroll taxes add roughly $10,000–$12,000. Health insurance adds $8,000–$12,000 per year. A 401(k) match at 3% adds $3,600. Equipment costs in year one add $3,000–$5,000. Total fully loaded cost: $145,000–$153,000 — roughly 20–28% above the base salary.</p>

<h2>How to use this in your model</h2>

<p>The simplest approach is to apply a fully loaded cost multiplier to each role. A multiplier of 1.25–1.30 is a reasonable starting point for most US-based startups with a standard benefits package.</p>

<p>Horizon's Staff page lets you enter base salary and applies a configurable overhead multiplier to calculate the fully loaded cost that flows into your expense projections. Every hire you add automatically updates your burn rate and runway calculations.</p>

<p>Know what your people actually cost. It's the only way to build a hiring plan you can actually afford.</p>`,
  },
  {
    slug: "ltv-cac-explained",
    title: "LTV:CAC Ratio — The Metric Investors Obsess Over",
    excerpt:
      "What is a good LTV:CAC ratio? What does it actually measure? Here's a plain-language explanation of the metric that shows up in every SaaS investor conversation.",
    category: "Metrics",
    date: "February 12, 2026",
    readTime: "6 min read",
    author: "Startup Anthology",
    content: `<p>If you're building a SaaS company and talking to investors, you will be asked about your LTV:CAC ratio. It's one of the most cited metrics in startup finance, and also one of the most frequently misunderstood. Here's what it actually measures and why it matters.</p>

<h2>What LTV and CAC are</h2>

<p>Customer Acquisition Cost (CAC) is the total cost of acquiring one new customer. This includes all sales and marketing expenses divided by the number of new customers acquired in the same period. If you spent $50,000 on sales and marketing in Q1 and acquired 100 new customers, your CAC is $500.</p>

<p>Customer Lifetime Value (LTV) is the total revenue you expect to generate from a customer over the entire duration of their relationship with your company. The standard formula for a subscription business is: ARPA divided by your monthly churn rate. If your average customer pays $100 per month and your monthly churn rate is 2%, your LTV is $5,000.</p>

<h2>What the ratio tells you</h2>

<p>The LTV:CAC ratio tells you how much value you generate for every dollar you spend acquiring customers. An LTV:CAC ratio of 3:1 means you generate $3 in lifetime value for every $1 spent on acquisition. The commonly cited benchmark for SaaS companies is 3:1 or better.</p>

<h2>What a good ratio looks like</h2>

<p>Below 1:1 means you're destroying value — you spend more to acquire customers than they're worth. Between 1:1 and 3:1 is marginal — you're generating value but not efficiently enough to build a sustainable business at scale. Above 3:1 is healthy. Above 5:1 might mean you're underinvesting in growth.</p>

<h2>The CAC payback period</h2>

<p>A related metric is the CAC payback period — how many months it takes to recover your acquisition cost from a customer's revenue. If your CAC is $500 and your customer pays $100 per month with a 70% gross margin, your monthly gross profit per customer is $70. Your CAC payback period is 500 / 70 = 7.1 months.</p>

<p>Horizon calculates both LTV:CAC and CAC payback period automatically based on your acquisition cost inputs, pricing, churn rate, and gross margin assumptions.</p>`,
  },
  {
    slug: "understanding-forecast-logic-flow",
    title: "Understanding Your Forecast's Flow: From Inputs to Net Income",
    excerpt:
      "A financial model is a chain of connected assumptions. Here's how the pieces connect — from customer acquisition all the way down to your bottom line.",
    category: "Getting Started",
    date: "January 29, 2026",
    readTime: "5 min read",
    author: "Startup Anthology",
    content: `<p>A financial model is a chain of connected assumptions. Change one input and the effects ripple through every downstream calculation. Understanding how that chain works is the key to using your model as a decision tool rather than just a reporting document.</p>

<h2>The starting point: acquisition</h2>

<p>Every financial model starts with customers. How many new customers do you acquire each month? What does it cost to acquire them? For subscription businesses, what percentage of existing customers leave each month?</p>

<p>These acquisition inputs drive your revenue. Your revenue, combined with your cost structure, drives your profitability. Your profitability, combined with your cash position and financing, drives your runway. The whole model flows from the top.</p>

<h2>Revenue: the first output</h2>

<p>Once you have your acquisition inputs, the model calculates revenue. For a SaaS business, this means applying your pricing to your active customer count — new customers added minus churned customers. For a marketplace, it means applying your take rate to your GMV projections.</p>

<h2>Costs: the second layer</h2>

<p>Costs in a financial model typically fall into two categories: cost of goods sold (COGS) and operating expenses (OpEx). COGS are the costs directly associated with delivering your product or service. OpEx covers everything else: sales, marketing, R&D, G&A.</p>

<p>The relationship between revenue and COGS gives you gross margin. SaaS businesses typically target 70–80% gross margins. Services businesses often run at 30–50%.</p>

<h2>The bottom line: net income</h2>

<p>Subtract COGS and OpEx from revenue and you get operating income. Add interest income and subtract interest expense and taxes and you get net income — the bottom line.</p>

<h2>Cash flow: the reality check</h2>

<p>Net income and cash flow are not the same thing. Net income is an accounting concept; cash flow is what actually hits your bank account. For most early-stage startups, the cash flow statement is the most important financial statement.</p>

<p>Horizon's Model Guide visualizes this entire flow — from acquisition inputs through revenue, costs, and down to net income and cash position — so you can see exactly how your assumptions connect to your outcomes.</p>

<p>If you want to go deeper on how the Income Statement, Balance Sheet, and Cash Flow Statement connect to each other — and what to look for in each one — read the <a href="/guides/financial-statements" style="color: #bb935b; text-decoration: underline;">Understanding Your Financial Statements</a> guide.</p>`,
  },
  {
    slug: "guided-setup-wizard-tutorial",
    title: "Build Your First Financial Model in Minutes",
    excerpt:
      "Blank-page syndrome is real. Here's how to get a working financial model built fast — and what to focus on once you have the structure in place.",
    category: "Getting Started",
    date: "January 22, 2026",
    readTime: "4 min read",
    author: "Startup Anthology",
    content: `<p>The hardest part of building a financial model isn't the math. It's starting. A blank spreadsheet with infinite flexibility is paralyzing. Most founders either spend weeks building something overly complex or avoid the whole thing until a board meeting forces their hand.</p>

<p>There's a better approach: start with structure, then add detail.</p>

<h2>Step 1: Lock in your business type</h2>

<p>The first decision in any financial model is what kind of business you're modeling. A SaaS company has fundamentally different revenue mechanics than a marketplace, a professional services firm, or a land development project. Choosing your business type determines which inputs matter.</p>

<h2>Step 2: Set your acquisition assumptions</h2>

<p>Once you have your business type, the most important inputs are your acquisition assumptions: how many new customers do you expect to acquire each month, and what does it cost to acquire them? Don't spend too long trying to get these perfect. Use your best current estimate and build the model.</p>

<h2>Step 3: Build your cost structure</h2>

<p>Add your current team members with their actual salaries. Then add the roles you plan to hire over the next 12–18 months with estimated start dates and compensation. This gives you a projected burn rate that reflects your actual hiring plan.</p>

<h2>Step 4: Review your outputs</h2>

<p>Once you have acquisition assumptions, pricing, and a cost structure in place, your model will generate a projected income statement, cash flow statement, and key metrics like runway, burn rate, and LTV:CAC ratio.</p>

<h2>What to do after you have a working model</h2>

<p>A working model is a starting point, not a finished product. Once you have the structure in place, build scenarios — optimistic, base, and pessimistic. Then update it monthly.</p>

<p>Horizon's guided setup walks you through each of these steps in sequence, with explanations of each input and its downstream impact. You can have a working model in under 30 minutes.</p>`,
  },
  {
    slug: "comparing-financial-scenarios",
    title: "Reading Your Scenario Results: What the Numbers Are Telling You",
    excerpt:
      "Running scenarios is step one. Step two is knowing what to do with the output. Here's how to interpret the gap between your optimistic and pessimistic cases.",
    category: "Strategy",
    date: "January 15, 2026",
    readTime: "5 min read",
    author: "Startup Anthology",
    content: `<p>You've built your three scenarios. You have an optimistic case, a base case, and a pessimistic case. Now what? Most founders stare at the numbers and aren't sure what they're supposed to do with them. Here's how to actually read your scenario output and turn it into decisions.</p>

<h2>Start with the runway gap</h2>

<p>The first number to look at is the difference in runway between your base case and your pessimistic case. If your base case shows 16 months of runway and your pessimistic case shows 9 months, you have a 7-month gap. That gap is your risk exposure.</p>

<h2>Find the breakeven spread</h2>

<p>The second comparison is the month where each scenario reaches cash flow breakeven. That spread tells you how dependent your path to sustainability is on things going well. A wide spread means your breakeven timeline is highly sensitive to your assumptions.</p>

<h2>Identify the assumptions driving the spread</h2>

<p>Not all assumptions create equal spread between scenarios. The assumptions that create the largest spread are your highest-risk inputs. Those are the ones to monitor most closely and build contingency plans around.</p>

<h2>Set your decision thresholds in advance</h2>

<p>The most useful thing you can do with scenario output is set decision thresholds before you need them. For example: if monthly churn exceeds 5% for two consecutive months, you'll cut discretionary spending by 20%. These aren't reactive decisions made under pressure — they're pre-committed responses to specific data signals.</p>

<h2>Track which scenario you're in</h2>

<p>Every month when you close your books, compare your actuals to your three scenarios. Horizon's scenario comparison view overlays your actuals against each scenario so you can see at a glance where you stand.</p>`,
  },
  {
    slug: "job-costing-for-contractors",
    title: "Understanding Job Costing for Contractors",
    excerpt:
      "Job costing is how contractors know if a project made money. Here's how it works, why it matters, and how to use it to set better bid prices.",
    category: "Contractor & Services",
    date: "February 10, 2026",
    readTime: "6 min read",
    author: "Startup Anthology",
    content: `<p>Most contractors know whether their business made money last year. Fewer know whether any individual project made money. Job costing is the practice of tracking costs at the project level — and it's the foundation of a profitable contracting business.</p>

<h2>The three cost buckets</h2>

<p>Every project cost falls into one of three categories: materials, labor, and overhead.</p>

<p>Materials are the direct costs of the physical inputs to a project. Labor is the cost of the people doing the work — for employees, this means their hourly rate plus the fully loaded cost of employment. Overhead is the cost of running your business that doesn't tie directly to any single project.</p>

<h2>Why accurate estimates matter</h2>

<p>Job costing starts before the project does — with your bid. If your estimate is wrong, your job cost will be wrong, and your margin will be wrong. The most common estimating errors are underestimating labor hours, not accounting for material waste, and forgetting overhead allocation.</p>

<p>Track your estimate vs. actual on every project. Over time, you'll identify the patterns in your estimating errors.</p>

<h2>Setting bid prices that protect your margins</h2>

<p>Your bid price needs to cover materials, labor, overhead, and your target profit margin. A simple formula: bid price = (materials + labor + overhead) / (1 - target margin).</p>

<p>The target margin needs to be high enough to cover the risk inherent in the project. Fixed-price contracts carry more risk than time-and-materials contracts because you absorb cost overruns.</p>

<h2>Using job costing data to improve your business</h2>

<p>After you've tracked job costs on 10 or 20 projects, you have data that most contractors never collect. You can see which project types are most profitable, which clients are most profitable, and which estimators are most accurate.</p>

<p>Horizon's Contractor/Construction model is built around job costing logic — you enter project revenue, direct costs by category, and overhead allocation, and the model shows you project-level margins alongside your overall business financials.</p>`,
  },
  {
    slug: "real-estate-noi-cap-rate",
    title: "Real Estate NOI and Cap Rate Analysis",
    excerpt:
      "Net Operating Income and Cap Rate are the two numbers that drive every real estate investment decision. Here's what they mean and how to use them.",
    category: "Property & Real Estate",
    date: "January 8, 2026",
    readTime: "6 min read",
    author: "Startup Anthology",
    content: `<p>Real estate investment analysis comes down to two numbers: Net Operating Income (NOI) and Cap Rate. Everything else — cash-on-cash return, equity multiple, IRR — is built on top of these two.</p>

<h2>Net Operating Income</h2>

<p>NOI is the annual income generated by a property after operating expenses but before debt service and income taxes. The formula is: NOI = Gross Rental Income - Vacancy and Credit Loss - Operating Expenses.</p>

<p>Operating expenses include property taxes, insurance, property management fees, maintenance and repairs, utilities (if paid by the owner), and reserves for capital expenditures. What's not included in NOI: mortgage payments, depreciation, and income taxes.</p>

<h2>Cap Rate</h2>

<p>The capitalization rate (cap rate) is the ratio of a property's NOI to its market value. Cap Rate = NOI / Property Value. If a property generates $100,000 in NOI and is worth $1,250,000, the cap rate is 8%.</p>

<p>Cap rate serves two purposes: it's a valuation tool and a return metric. The cap rate represents your unlevered return on the property — what you'd earn if you paid all cash with no mortgage.</p>

<h2>What drives cap rates</h2>

<p>Cap rates vary by property type, location, and market conditions. Class A multifamily properties in major metros might trade at 4–5% cap rates. Class B industrial properties in secondary markets might trade at 6–8%.</p>

<h2>Using NOI and cap rate in your model</h2>

<p>When you're underwriting an acquisition, model the NOI conservatively. Use market rents, not optimistic projections. Use a vacancy rate that reflects the property's current condition and the local market.</p>

<p>Horizon's Real Estate model tracks NOI and cap rate at the property level, with inputs for unit count, average rent, vacancy rate, and operating expense categories.</p>`,
  },
  {
    slug: "land-development-absorption-rate",
    title: "Managing Absorption Rate in Land Development",
    excerpt:
      "Absorption rate determines when your cash comes in. Here's how to forecast lot sales velocity, plan your development phases, and manage cash flow in a land development project.",
    category: "Property & Real Estate",
    date: "January 5, 2026",
    readTime: "6 min read",
    author: "Startup Anthology",
    content: `<p>Land development is a cash-intensive business with long timelines and lumpy revenue. You spend money for months or years before you sell a single lot. The metric that governs all of this is absorption rate — how fast your lots sell.</p>

<h2>What absorption rate is</h2>

<p>Absorption rate in land development is the number of lots sold per month. If you have a 200-lot subdivision and you expect to sell 10 lots per month, your absorption rate is 10 lots/month and your sell-out period is 20 months.</p>

<h2>How to estimate absorption rate</h2>

<p>The most reliable approach is to look at comparable subdivisions in your market. How fast are similar lots selling? Talk to local homebuilders — they're the primary buyers of finished lots in most markets, and they have a clear sense of how much product they can absorb and at what pace.</p>

<p>Be conservative. Developers consistently overestimate absorption rates because they're optimistic about their product and the market.</p>

<h2>Phasing your development around absorption</h2>

<p>Most land development projects are phased — you don't develop all the lots at once. Phasing lets you match your development spending to your sales pace, which reduces your peak capital requirement and your exposure if the market softens.</p>

<p>A typical phasing strategy is to develop enough lots to maintain a 6–12 month supply at your projected absorption rate.</p>

<h2>Cash flow timing in a land development model</h2>

<p>The cash flow profile of a land development project has three distinct phases: pre-development (spending only), development (spending plus early sales), and sell-out (sales only). The peak cash requirement typically occurs somewhere in the development phase.</p>

<p>Horizon's Land Development model tracks absorption rate, development phases, and the resulting cash flow timing. You can see your peak cash requirement, the month you expect to reach cash flow breakeven, and the total profit at sell-out.</p>`,
  },
];

async function main() {
  const db = await mysql.createConnection(process.env.DATABASE_URL);

  console.log(`Seeding ${ARTICLES.length} blog posts...`);

  for (const article of ARTICLES) {
    try {
      await db.execute(
        `INSERT INTO blog_posts (slug, title, excerpt, category, author, content, readTime, publishedAt, published)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
         ON DUPLICATE KEY UPDATE
           title = VALUES(title),
           excerpt = VALUES(excerpt),
           category = VALUES(category),
           author = VALUES(author),
           content = VALUES(content),
           readTime = VALUES(readTime),
           publishedAt = VALUES(publishedAt),
           published = 1`,
        [
          article.slug,
          article.title,
          article.excerpt,
          article.category,
          article.author,
          article.content,
          article.readTime,
          article.date,
        ]
      );
      console.log(`  ✓ ${article.slug}`);
    } catch (err) {
      console.error(`  ✗ ${article.slug}: ${err.message}`);
    }
  }

  await db.end();
  console.log("Done.");
}

main().catch(console.error);
