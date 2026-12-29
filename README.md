# PayProof

PayProof is an AI accounts-payable inbox for small businesses and their bookkeepers. Vendor invoices arrive as PDFs, photos, or email. PayProof reads each bill, extracts the fields, and shows **field provenance**: click any extracted value and the invoice image highlights exactly where it came from, with a confidence score. It then checks for duplicates, price changes, math errors, 3-way match issues, and vendor bank-detail changes. A person approves every bill. Approved bills export as CSV for QuickBooks Online or Xero. Nothing pays automatically.

This repository is a static demo. Sample vendors, invoices, and prices are fictional and labeled as sample data.

![PayProof landing page with a sample invoice and provenance highlight](docs/screenshot.png)

## Pain point

Small teams still receive vendor bills as a pile of PDFs, photos, and forwarded emails. Someone keys vendor, invoice number, dates, PO, line items, tax, totals, payment terms, and remit-to details into the books. If software fills those fields in, the reviewer still has to hunt through the page to see whether each number is real. Duplicates, quiet price increases, math mistakes, quantity mismatches, and a new bank account on the remit-to line can slip through when the inbox is busy.

## Target users

- Owners and office managers at restaurants, contractors, clinics, and agencies with about 5–100 employees
- Bookkeepers who review and export bills for those businesses

## Why it's fundable now

Finance-operations AI is attracting disclosed funding, including tools that read invoices and tools that automate adjacent order-to-cash work. The sources below were opened and checked. Several of them cover **accounts receivable / order-to-cash**, which is adjacent to accounts payable rather than the same workflow. Numbers are taken only from those pages.

- New Market Pitch, [What are the latest funding trends in order-to-cash automation?](https://newmarketpitch.com/blogs/news/order-to-cash-automation-funding-trends) (updated 1 December 2026) tracks order-to-cash automation, not accounts payable. It reports 16 deals worth at least $225M year to date, led by Stuut's $53M Series B in October 2026. The same table lists Causa Prima seed rounds of $10M in June 2026 and $20M in October 2026 for AI agents that resolve buyer-supplier invoice disputes. The page notes that more deals have not brought a bigger total than the comparable 2025 period.
- Automation Today, [Startup Nabs $4 Million Seed Round for Accounts Receivable AI Agent](https://automationtoday.net/news/startup-nabs-4-million-seed-round-for-accounts-receivable-ai-agent/) (14 January 2025) reports that Fazeshift raised a $4 million seed round, led by Gradient Ventures, for an AI agent focused on accounts receivable.
- Accountio, [The Funded Startups Automating Accounts Receivable with AI](https://accountio.co.uk/ai/ai-accounts-receivable-automation-startups/) (21 September 2026) covers Tabs, Fazeshift, Monk, and Paraglide. It says those four have raised at least $147 million for AI accounts receivable software since 2024, and that Fazeshift's most recent disclosed round on that page is a $17 million Series A in May 2026. This is receivables automation, adjacent to PayProof's payables inbox.
- New Market Pitch, [AI accounting funding tracker](https://newmarketpitch.com/blogs/news/ai-accounting-list-deals) (updated 8 December 2026) lists AI accounting financings across bookkeeping, copilots, tax, audit, receivables, and payables. Examples on that tracker include Finto's $3.4M seed in July 2026 for AI accounts payable automation from invoice to payment, Derive's ~$1.8M seed in December 2026 for supplier invoice checks and approvals, and larger payables rounds such as Xelix's $160M Series B in July 2025. The tracker summary says AI accounting startups raised at least $4.2B across financings involving 159 companies in its research window.
- Product Hunt's [daily leaderboard for 29 December 2026](https://www.producthunt.com/leaderboard/daily/2026/12/29/all) lists **Invofox Field Provenance** with the tagline "See where every extracted value came from." That is the same review habit PayProof is built around: extracted values should point back to the source document.
- GitHub Trending [this week](https://github.com/trending?since=weekly) includes [opendatalab/MinerU](https://github.com/opendatalab/MinerU), described as transforming complex documents such as PDFs and Office docs into LLM-ready markdown/JSON for agentic workflows. Document-to-structure tooling is becoming ordinary infrastructure for invoice reading.

**Inspired by:** 2026 finance-ops AI funding (including order-to-cash and accounts-receivable rounds, which sit next to payables), Product Hunt interest in field provenance for extracted values, and open document parsers that turn PDFs into structured JSON for agent workflows.

## How to run

No build step, API keys, or backend.

1. Clone this repository.
2. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8765
```

Then visit `http://127.0.0.1:8765/`.

The marketing site is `index.html`. The sample workspace is `app.html`. Paths are relative, so the same files work from `file://` and from GitHub Pages at [https://shelly6243346.github.io/payproof/](https://shelly6243346.github.io/payproof/) once Pages is enabled for the `main` branch root.

In the app you can:

- Review the sample inbox, open a bill, and click a field to highlight its source
- Approve, hold, or reject with a note
- Upload a CSV of bills (`samples/bills-import.csv`) or an invoice file (creates a pending-extraction item)
- Inspect vendor price history and bank-detail change logs
- Edit approval rules, plan a payment run, export QuickBooks or Xero CSV, and read the activity log
- Reset sample data from the top bar

State is stored in `localStorage`.

## Next steps

- Replace simulated extraction with a real document model that returns field boxes and confidence
- Ingest bills from a dedicated AP email address
- Connect live QuickBooks Online and Xero APIs instead of CSV download
- Add multi-user sign-in, client workspaces for bookkeepers, and a real audit trail
- Keep a human approval step before any payment file is released
