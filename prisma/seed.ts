// SupaBuyer CRM — Seed script
// Generates realistic enterprise CRM data
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const now = new Date();
const daysAgo = (n: number) => new Date(now.getTime() - n * 86400000);
const daysAhead = (n: number) => new Date(now.getTime() + n * 86400000);
const rand = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const randInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const randFloat = (min: number, max: number) => Math.round((Math.random() * (max - min) + min) * 100) / 100;

const owners = [
  { id: "u1", name: "Sarah Chen", role: "Sales Director" },
  { id: "u2", name: "Marcus Reed", role: "Account Executive" },
  { id: "u3", name: "Priya Patel", role: "Sales Manager" },
  { id: "u4", name: "Diego Torres", role: "SDR Lead" },
  { id: "u5", name: "Aiko Tanaka", role: "Account Manager" },
];

const firstNames = ["James", "Olivia", "Raj", "Emma", "Liam", "Sofia", "Noah", "Ava", "Lucas", "Mia", "Ethan", "Isabella", "Mason", "Amelia", "Logan", "Harper", "Ravi", "Yuki", "Omar", "Zara", "Leo", "Nina", "Arjun", "Chloe", "Hugo"];
const lastNames = ["Anderson", "Bennett", "Carter", "Davidson", "Ellis", "Foster", "Gupta", "Hughes", "Ivanov", "Jenkins", "Khan", "Lopez", "Mitchell", "Novak", "O'Brien", "Park", "Quinn", "Reyes", "Singh", "Thompson", "Underwood", "Vargas", "Walsh", "Xu", "Young"];
const companies = ["Nexus Technologies", "Apex Industries", "Vertex Solutions", "Quantum Labs", "Stellar Dynamics", "Pioneer Group", "Horizon Systems", "Cobalt Manufacturing", "Meridian Corp", "Zenith Partners", "Atlas Logistics", "Beacon Digital", "Cipher Analytics", "Delta Foods", "Echo Media", "Flux Energy", "Granite Construction", "Helix Biotech", "Ionix Software", "Jade Retail"];
const industries = ["Technology", "Manufacturing", "Healthcare", "Finance", "Retail", "Logistics", "Media", "Energy", "Construction", "Biotech"];
const sources = ["Website", "Referral", "Cold Call", "LinkedIn", "Event", "Email Campaign", "Google Ads", "Trade Show", "Partner"];
const leadStages = ["New", "Contacted", "Qualified", "Proposal", "Negotiation"];
const dealStages = ["Prospecting", "Qualification", "Proposal", "Negotiation", "Closed Won", "Closed Lost"];
const countries = ["India", "India", "India", "United States", "United Kingdom", "Singapore", "UAE", "Australia"];
const cities = ["Mumbai", "Bengaluru", "Delhi NCR", "Pune", "Hyderabad", "Chennai", "Gurugram", "Ahmedabad", "Singapore", "London", "Dubai", "Sydney"];
const categories = ["Software", "Hardware", "Services", "Consulting", "Subscription", "Support"];
const segments = ["Enterprise", "SMB", "Startup", "VIP"];
const productNames = [
  { name: "SupaBuyer Pro License", category: "Software", unit: "License" },
  { name: "Enterprise CRM Seat", category: "Subscription", unit: "Seat/Mo" },
  { name: "Marketplace Premium", category: "Subscription", unit: "Account/Mo" },
  { name: "Inventory Sync Module", category: "Software", unit: "License" },
  { name: "AI Insights Add-on", category: "Subscription", unit: "Seat/Mo" },
  { name: "Onboarding Service", category: "Services", unit: "Hours" },
  { name: "Premium Support Plan", category: "Support", unit: "Plan/Yr" },
  { name: "Custom Integration", category: "Consulting", unit: "Hours" },
  { name: "Data Migration Kit", category: "Services", unit: "Project" },
  { name: "Analytics Dashboard", category: "Software", unit: "License" },
  { name: "WhatsApp Business API", category: "Subscription", unit: "Account/Mo" },
  { name: "Workflow Automation Pack", category: "Software", unit: "License" },
];

async function main() {
  console.log("Seeding SupaBuyer CRM...");

  // Clean
  await db.notification.deleteMany();
  await db.auditLog.deleteMany();
  await db.campaign.deleteMany();
  await db.ticket.deleteMany();
  await db.activity.deleteMany();
  await db.task.deleteMany();
  await db.salesOrder.deleteMany();
  await db.quotation.deleteMany();
  await db.opportunity.deleteMany();
  await db.contact.deleteMany();
  await db.customer.deleteMany();
  await db.lead.deleteMany();
  await db.leadConversion.deleteMany();
  await db.product.deleteMany();

  // ---- Products ----
  const products: any[] = [];
  for (const p of productNames) {
    const price = randFloat(2000, 200000);
    const cost = Math.round(price * randFloat(0.3, 0.6) * 100) / 100;
    const product = await db.product.create({
      data: {
        name: p.name,
        sku: "SB-" + p.name.slice(0, 3).toUpperCase() + "-" + randInt(1000, 9999),
        category: p.category,
        description: `${p.name} — part of the SupaBuyer enterprise suite. Includes full feature access, priority support, and regular updates.`,
        price,
        cost,
        unit: p.unit,
        stock: randInt(0, 500),
        reorderLevel: 10,
        taxRate: randFloat(5, 18),
        status: rand(["Active", "Active", "Active", "Inactive"]),
        tags: rand(["featured", "new", "popular", ""]),
      },
    });
    products.push(product);
  }
  console.log(`  ✓ ${products.length} products`);

  // ---- Leads ----
  const leads: any[] = [];
  const leadCount = 48;
  for (let i = 0; i < leadCount; i++) {
    const fn = rand(firstNames);
    const ln = rand(lastNames);
    const company = rand(companies);
    const stage = rand(leadStages);
    const owner = rand(owners);
    const score = stage === "Negotiation" ? randInt(75, 95) : stage === "Proposal" ? randInt(60, 85) : stage === "Qualified" ? randInt(45, 75) : stage === "Contacted" ? randInt(25, 55) : randInt(5, 30);
    const lead = await db.lead.create({
      data: {
        firstName: fn,
        lastName: ln,
        email: `${fn.toLowerCase()}.${ln.toLowerCase()}@${company.split(" ")[0].toLowerCase()}.com`,
        phone: `+91 ${randInt(70, 99)}${randInt(100, 999)}${randInt(10000, 99999)}`,
        company,
        title: rand(["CTO", "VP Sales", "Procurement Manager", "CEO", "Head of Operations", "IT Director", "Marketing Lead"]),
        source: rand(sources),
        status: stage,
        score,
        estimatedValue: randInt(50000, 5000000),
        currency: "INR",
        ownerId: owner.id,
        tags: rand([["hot"], ["enterprise"], ["smb"], ["priority"], ["follow-up"], []]).join(","),
        industry: rand(industries),
        country: rand(countries),
        city: rand(cities),
        notes: rand([
          "Interested in enterprise plan, requested demo with leadership team.",
          "Budget approved for Q2, evaluating vendors. Strong fit.",
          "Referred by existing customer — high trust signal.",
          "Downloaded whitepaper, attended webinar. Needs nurture.",
          "Pricing concerns — comparing with competitor. Emphasize ROI.",
          "",
        ]),
        lastContacted: daysAgo(randInt(0, 20)),
        createdAt: daysAgo(randInt(1, 60)),
      },
    });
    leads.push(lead);
  }
  console.log(`  ✓ ${leads.length} leads`);

  // ---- Customers ----
  const customers: any[] = [];
  const customerCount = 32;
  for (let i = 0; i < customerCount; i++) {
    const company = rand(companies) + (i > 15 ? " " + rand(["Inc", "Ltd", "GmbH", "Pvt Ltd"]) : "");
    const segment = rand(segments);
    const ltv = segment === "Enterprise" ? randInt(5000000, 50000000) : segment === "VIP" ? randInt(2000000, 20000000) : segment === "SMB" ? randInt(200000, 3000000) : randInt(50000, 800000);
    const owner = rand(owners);
    const customer = await db.customer.create({
      data: {
        name: company,
        type: "Company",
        email: `info@${company.split(" ")[0].toLowerCase()}.com`,
        phone: `+91 ${randInt(70, 99)}${randInt(100, 999)}${randInt(10000, 99999)}`,
        website: `https://${company.split(" ")[0].toLowerCase()}.com`,
        industry: rand(industries),
        employees: randInt(10, 5000),
        annualRevenue: randInt(5000000, 500000000),
        gstNumber: i % 3 === 0 ? `GST${randInt(10000000, 99999999)}X1Z` : null,
        billingAddress: `${randInt(100, 999)} ${rand(["Market", "Main", "Oak", "Park", "Commerce"])} St, ${rand(cities)}`,
        country: rand(countries),
        city: rand(cities),
        status: rand(["Active", "Active", "Active", "Active", "Inactive", "Churned", "Prospect"]),
        segment,
        healthScore: randInt(35, 98),
        lifetimeValue: ltv,
        currency: "INR",
        ownerId: owner.id,
        tags: rand(["key-account", "growth", "at-risk", ""]),
        notes: rand([
          "Strategic account. Quarterly business reviews scheduled.",
          "Expanding into new markets — opportunity for upsell.",
          "Renewal due in 90 days. Health score trending up.",
          "",
        ]),
        createdAt: daysAgo(randInt(30, 400)),
      },
    });
    customers.push(customer);

    // Contacts for customer
    const contactCount = randInt(1, 4);
    for (let c = 0; c < contactCount; c++) {
      const fn = rand(firstNames);
      const ln = rand(lastNames);
      await db.contact.create({
        data: {
          customerId: customer.id,
          firstName: fn,
          lastName: ln,
          email: `${fn.toLowerCase()}.${ln.toLowerCase()}@${company.split(" ")[0].toLowerCase()}.com`,
          phone: `+91 ${randInt(70, 99)}${randInt(100, 999)}${randInt(10000, 99999)}`,
          mobile: `+91 ${randInt(70, 99)}${randInt(100, 999)}${randInt(10000, 99999)}`,
          title: rand(["CEO", "CFO", "CTO", "VP Operations", "Procurement Head", "IT Manager", "Finance Director"]),
          department: rand(["Executive", "Operations", "IT", "Finance", "Procurement", "Sales"]),
          linkedin: `https://linkedin.com/in/${fn.toLowerCase()}-${ln.toLowerCase()}`,
          isPrimary: c === 0,
          notes: "",
        },
      });
    }
  }
  console.log(`  ✓ ${customers.length} customers (with contacts)`);

  // ---- Opportunities ----
  const opportunities: any[] = [];
  const oppCount = 36;
  for (let i = 0; i < oppCount; i++) {
    const customer = rand(customers);
    const stage = rand(dealStages);
    const prob = stage === "Closed Won" ? 100 : stage === "Closed Lost" ? 0 : stage === "Negotiation" ? randInt(70, 90) : stage === "Proposal" ? randInt(45, 70) : stage === "Qualification" ? randInt(20, 45) : randInt(5, 25);
    const owner = rand(owners);
    const value = randInt(100000, 10000000);
    const opp = await db.opportunity.create({
      data: {
        title: `${rand(["Enterprise License", "Platform Upgrade", "Annual Subscription", "Custom Solution", "Multi-seat Deal", "Renewal + Expansion"])} — ${customer.name}`,
        customerId: customer.id,
        value,
        currency: "INR",
        stage,
        probability: prob,
        expectedClose: daysAhead(randInt(-10, 90)),
        source: rand(sources),
        competitors: rand([["Salesforce", "HubSpot"], ["Zoho", "Pipedrive"], ["Microsoft Dynamics"], [""]])[0],
        ownerId: owner.id,
        type: rand(["New Business", "Expansion", "Renewal", "Upsell"]),
        lostReason: stage === "Closed Lost" ? rand(["Price too high", "Went with competitor", "No budget", "Timing"]) : null,
        wonAt: stage === "Closed Won" ? daysAgo(randInt(0, 40)) : null,
        createdAt: daysAgo(randInt(5, 90)),
      },
    });
    opportunities.push(opp);
  }
  console.log(`  ✓ ${opportunities.length} opportunities`);

  // ---- Quotations ----
  for (let i = 0; i < 18; i++) {
    const customer = rand(customers);
    const opp = rand(opportunities);
    const items = [];
    let subtotal = 0;
    const itemCount = randInt(2, 5);
    for (let j = 0; j < itemCount; j++) {
      const p = rand(products);
      const qty = randInt(1, 20);
      const lineTotal = p.price * qty;
      subtotal += lineTotal;
      items.push({ productId: p.id, name: p.name, sku: p.sku, qty, price: p.price, total: lineTotal });
    }
    const discount = Math.round(subtotal * randFloat(0, 0.15));
    const tax = Math.round((subtotal - discount) * 0.1);
    await db.quotation.create({
      data: {
        number: `Q-2024-${String(1000 + i).padStart(4, "0")}`,
        customerId: customer.id,
        opportunityId: opp.id,
        subject: rand(["Enterprise Platform Proposal", "Annual Subscription Quote", "Custom Implementation", "Renewal & Support"]),
        status: rand(["Draft", "Sent", "Sent", "Accepted", "Accepted", "Rejected", "Expired"]),
        subtotal,
        discount,
        tax,
        total: subtotal - discount + tax,
        currency: "INR",
        validUntil: daysAhead(30),
        terms: "Net 30. Payment due within 30 days of invoice. Prices valid for 30 days.",
        notes: "Thank you for choosing SupaBuyer.",
        items: JSON.stringify(items),
        ownerId: rand(owners).id,
        createdAt: daysAgo(randInt(0, 45)),
      },
    });
  }
  console.log(`  ✓ 18 quotations`);

  // ---- Sales Orders ----
  for (let i = 0; i < 14; i++) {
    const customer = rand(customers);
    const items = [];
    let subtotal = 0;
    for (let j = 0; j < randInt(1, 4); j++) {
      const p = rand(products);
      const qty = randInt(1, 15);
      subtotal += p.price * qty;
      items.push({ productId: p.id, name: p.name, qty, price: p.price, total: p.price * qty });
    }
    const tax = Math.round(subtotal * 0.1);
    await db.salesOrder.create({
      data: {
        number: `SO-2024-${String(2000 + i).padStart(4, "0")}`,
        customerId: customer.id,
        opportunityId: rand(opportunities).id,
        status: rand(["Pending", "Confirmed", "Processing", "Shipped", "Delivered", "Delivered", "Cancelled"]),
        subtotal,
        tax,
        total: subtotal + tax,
        currency: "INR",
        deliveryDate: daysAhead(randInt(-5, 20)),
        items: JSON.stringify(items),
        ownerId: rand(owners).id,
        createdAt: daysAgo(randInt(0, 30)),
      },
    });
  }
  console.log(`  ✓ 14 sales orders`);

  // ---- Tasks ----
  const taskTitles = ["Follow up on proposal", "Send pricing sheet", "Schedule product demo", "Prepare contract", "Call back decision maker", "Send onboarding kit", "Review requirements", "Quarterly business review", "Renewal discussion", "Technical discovery call", "Send case study", "Update CRM records"];
  for (let i = 0; i < 40; i++) {
    const title = rand(taskTitles);
    const status = rand(["Open", "Open", "In Progress", "Completed", "Completed", "Cancelled"]);
    await db.task.create({
      data: {
        title,
        description: `${title}. Ensure all details are captured and next steps documented.`,
        priority: rand(["Low", "Medium", "Medium", "High", "Urgent"]),
        status,
        type: rand(["Task", "Call", "Meeting", "Email", "Follow-up"]),
        dueDate: rand([daysAhead(randInt(0, 14)), daysAgo(randInt(0, 10))]),
        assigneeId: rand(owners).id,
        ownerId: rand(owners).id,
        leadId: rand(leads).id,
        relatedType: rand(["Lead", "Customer", "Opportunity"]),
        completedAt: status === "Completed" ? daysAgo(randInt(0, 5)) : null,
        createdAt: daysAgo(randInt(0, 20)),
      },
    });
  }
  console.log(`  ✓ 40 tasks`);

  // ---- Activities ----
  const activityTitles = [
    { type: "Call", title: "Discovery call with prospect" },
    { type: "Email", title: "Sent proposal follow-up email" },
    { type: "Meeting", title: "Product demo presentation" },
    { type: "Note", title: "Added internal note on requirements" },
    { type: "WhatsApp", title: "Quick check-in on WhatsApp" },
    { type: "Call", title: "Pricing negotiation call" },
    { type: "Email", title: "Shared case study and ROI calculator" },
    { type: "Meeting", title: "Stakeholder alignment meeting" },
    { type: "Note", title: "Competitor analysis notes" },
    { type: "Visit", title: "On-site client visit" },
  ];
  for (let i = 0; i < 80; i++) {
    const a = rand(activityTitles);
    await db.activity.create({
      data: {
        type: a.type,
        title: a.title,
        description: rand([`${a.title}. Discussed key requirements and next steps.`, `${a.title}. Positive engagement.`, `${a.title}. Follow-up scheduled.`, ""]),
        direction: rand(["Incoming", "Outgoing"]),
        duration: a.type === "Call" ? randInt(5, 45) : a.type === "Meeting" ? randInt(30, 90) : null,
        outcome: rand(["Positive", "Neutral", "Needs follow-up", ""]),
        leadId: Math.random() > 0.5 ? rand(leads).id : null,
        customerId: Math.random() > 0.4 ? rand(customers).id : null,
        opportunityId: Math.random() > 0.5 ? rand(opportunities).id : null,
        performedBy: rand(owners).name,
        occurredAt: daysAgo(randInt(0, 30)),
      },
    });
  }
  console.log(`  ✓ 80 activities`);

  // ---- Tickets ----
  const ticketSubjects = ["Cannot access account", "Invoice discrepancy", "Feature request: bulk import", "Integration error with Slack", "Slow dashboard performance", "Need to update billing details", "API rate limit issue", "Mobile app login problem", "Export to Excel failing", "Duplicate contacts appearing"];
  for (let i = 0; i < 22; i++) {
    const subject = rand(ticketSubjects);
    const status = rand(["Open", "Open", "In Progress", "On Hold", "Resolved", "Resolved", "Closed"]);
    await db.ticket.create({
      data: {
        number: `TKT-${String(3000 + i).padStart(4, "0")}`,
        subject,
        description: `${subject}. Customer reported the issue via ${rand(["email", "phone", "chat", "portal"])}. Awaiting resolution.`,
        customerId: rand(customers).id,
        priority: rand(["Low", "Medium", "Medium", "High", "Urgent"]),
        status,
        category: rand(["Billing", "Technical", "General", "Product", "Service"]),
        channel: rand(["Email", "Phone", "Chat", "Web"]),
        slaDue: daysAhead(randInt(-2, 3)),
        assigneeId: rand(owners).id,
        resolution: status === "Resolved" || status === "Closed" ? "Issue resolved. Guided customer through solution. Confirmed working." : null,
        firstResponseAt: status !== "Open" ? daysAgo(randInt(0, 2)) : null,
        resolvedAt: status === "Resolved" || status === "Closed" ? daysAgo(randInt(0, 3)) : null,
        createdAt: daysAgo(randInt(0, 15)),
      },
    });
  }
  console.log(`  ✓ 22 tickets`);

  // ---- Campaigns ----
  const campaignData = [
    { name: "Q4 Enterprise Outreach", type: "Email", status: "Active", budget: 2500000, spent: 1820000, impressions: 145000, clicks: 8200, leads: 312, conversions: 48, revenue: 48000000 },
    { name: "Black Friday Promo", type: "Multi-channel", status: "Completed", budget: 4000000, spent: 3850000, impressions: 520000, clicks: 28000, leads: 1240, conversions: 186, revenue: 92000000 },
    { name: "Webinar Series — AI in Sales", type: "Email", status: "Active", budget: 1200000, spent: 780000, impressions: 88000, clicks: 5400, leads: 210, conversions: 32, revenue: 16000000 },
    { name: "Referral Program 2024", type: "Email", status: "Active", budget: 800000, spent: 320000, impressions: 42000, clicks: 2100, leads: 88, conversions: 24, revenue: 14500000 },
    { name: "WhatsApp Broadcast — Renewals", type: "WhatsApp", status: "Scheduled", budget: 500000, spent: 0, impressions: 0, clicks: 0, leads: 0, conversions: 0, revenue: 0 },
    { name: "LinkedIn ABM — Fortune 500", type: "Social", status: "Active", budget: 3500000, spent: 2100000, impressions: 95000, clicks: 4100, leads: 145, conversions: 28, revenue: 68000000 },
    { name: "Product Launch — SupaBuyer v3", type: "Multi-channel", status: "Completed", budget: 6000000, spent: 5800000, impressions: 880000, clicks: 52000, leads: 2100, conversions: 312, revenue: 145000000 },
  ];
  for (const c of campaignData) {
    await db.campaign.create({
      data: {
        ...c,
        channel: c.type,
        objective: rand(["Lead Generation", "Engagement", "Retention", "Promotion"]),
        startDate: daysAgo(randInt(10, 60)),
        endDate: c.status === "Completed" ? daysAgo(randInt(1, 10)) : daysAhead(randInt(10, 30)),
        ownerId: rand(owners).id,
      },
    });
  }
  console.log(`  ✓ ${campaignData.length} campaigns`);

  // ---- Notifications ----
  const notifs = [
    { title: "New lead assigned", message: "Olivia Bennett from Nexus Technologies assigned to you", type: "info", category: "Lead" },
    { title: "Deal moved to Negotiation", message: "Enterprise License — Apex Industries is now in Negotiation", type: "success", category: "Deal" },
    { title: "Task overdue", message: "Follow up on proposal was due yesterday", type: "warning", category: "Task" },
    { title: "Quotation accepted", message: "Q-2024-1003 has been accepted by Vertex Solutions", type: "success", category: "Deal" },
    { title: "Urgent ticket", message: "TKT-3005 marked as Urgent — API rate limit issue", type: "error", category: "Alert" },
    { title: "Monthly target achieved", message: "Team hit 108% of October revenue target 🎉", type: "success", category: "System" },
    { title: "New mention", message: "Sarah Chen mentioned you in a comment", type: "info", category: "Mention" },
    { title: "Campaign milestone", message: "Q4 Enterprise Outreach reached 300+ leads", type: "info", category: "System" },
  ];
  for (let i = 0; i < notifs.length; i++) {
    await db.notification.create({
      data: {
        ...notifs[i],
        read: i > 3,
        actionUrl: "#",
        createdAt: daysAgo(randInt(0, 3)),
      },
    });
  }
  console.log(`  ✓ ${notifs.length} notifications`);

  // ---- Audit Logs ----
  const auditActions = [
    { action: "LOGIN", entity: "Auth", details: "User logged in successfully" },
    { action: "CREATE", entity: "Lead", details: "Created new lead: James Anderson" },
    { action: "UPDATE", entity: "Opportunity", details: "Updated deal stage to Negotiation" },
    { action: "DELETE", entity: "Task", details: "Deleted completed task" },
    { action: "CREATE", entity: "Quotation", details: "Generated quotation Q-2024-1008" },
    { action: "UPDATE", entity: "Customer", details: "Updated customer health score" },
    { action: "LOGIN", entity: "Auth", details: "User logged in from new device" },
    { action: "CREATE", entity: "Campaign", details: "Created email campaign" },
  ];
  for (let i = 0; i < 30; i++) {
    const a = rand(auditActions);
    const owner = rand(owners);
    await db.auditLog.create({
      data: {
        userId: owner.id,
        userName: owner.name,
        action: a.action,
        entity: a.entity,
        entityId: rand(["cuid1", "cuid2", "cuid3"]),
        details: a.details,
        ipAddress: `192.168.1.${randInt(1, 255)}`,
        userAgent: "Chrome 120 / macOS",
        createdAt: daysAgo(randInt(0, 14)),
      },
    });
  }
  console.log(`  ✓ 30 audit logs`);

  console.log("\n✅ SupaBuyer CRM seeded successfully!");
  console.log(`   Total: ${products.length} products, ${leads.length} leads, ${customers.length} customers, ${opportunities.length} opportunities`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
