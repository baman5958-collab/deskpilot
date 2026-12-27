import { CATEGORIES, PRIORITIES, STATUSES, type Category, type Ticket } from "@/lib/types";

const CUSTOMERS = [
  "Asha Menon", "Liam Carter", "Sofia Rossi", "Noah Kim", "Priya Nair", "Mateo Alvarez", "Emma Fischer",
  "Omar Haddad", "Grace Okafor", "Kenji Watanabe", "Lucia Fernandez", "Arjun Mehta",
];

const ISSUES: Record<Category, [string, string][]> = {
  billing: [
    ["Charged twice for this month", "My card shows two identical charges for the Pro plan. Please refund the duplicate."],
    ["Invoice is missing our VAT number", "Our finance team needs the VAT number on the latest invoice before they can pay it."],
    ["Cannot update payment method", "Saving a new card fails with a generic error. The old card expires this week."],
  ],
  technical: [
    ["Dashboard times out on large reports", "Reports covering more than 90 days never finish loading and show a timeout."],
    ["Webhook deliveries are failing", "Since yesterday our endpoint receives no events, although it responds to manual tests."],
    ["CSV export has broken characters", "Names with accents appear garbled when the exported CSV is opened in a spreadsheet."],
  ],
  account: [
    ["Locked out after password reset", "The reset link says it has expired even when I open it immediately."],
    ["Need to transfer workspace ownership", "Our administrator is leaving and we need ownership moved to another teammate."],
    ["Two-factor codes are rejected", "Codes from my authenticator app are refused since I changed phones."],
  ],
  "feature-request": [
    ["Request: dark mode for reports", "Our night shift would like a dark theme for the reporting screens."],
    ["Request: bulk assign tickets", "Selecting several tickets and assigning them at once would save us hours."],
    ["Request: Slack notifications", "We would like urgent items to be posted to a Slack channel automatically."],
  ],
};

/** Deterministic data so tests and screenshots are reproducible. */
export function seedTickets(count = 42): Ticket[] {
  const base = Date.UTC(2026, 11, 26, 9, 0, 0);
  return Array.from({ length: count }, (_, i) => {
    const category = CATEGORIES[i % CATEGORIES.length]!;
    const [subject, description] = ISSUES[category][Math.floor(i / CATEGORIES.length) % 3]!;
    const customerName = CUSTOMERS[(i * 5) % CUSTOMERS.length]!;
    const createdAt = new Date(base - i * 7 * 3_600_000).toISOString();
    return {
      id: `TCK-${1000 + count - i}`,
      subject,
      description,
      customerName,
      customerEmail: `${customerName.toLowerCase().replace(/\s+/g, ".")}@example.com`,
      status: STATUSES[(i * 7 + Math.floor(i / 5)) % STATUSES.length]!,
      priority: PRIORITIES[(i * 3 + Math.floor(i / 4)) % PRIORITIES.length]!,
      category,
      createdAt,
      updatedAt: createdAt,
    };
  });
}
