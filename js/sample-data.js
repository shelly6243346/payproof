/* PayProof sample data. All vendors, people, and amounts are fictional. */
(function (global) {
  "use strict";

  var COMPANY = {
    name: "Maple Street Kitchen",
    legalName: "Maple Street Kitchen LLC",
    industry: "Restaurant",
    employees: 18,
    address: "418 Maple Street, Portland, OR 97214",
    bookkeeper: "Jordan Hale",
    owner: "Samira Chen",
    sample: true
  };

  var VENDORS = [
    {
      id: "v-harbor",
      name: "Harbor & Hearth Produce",
      email: "billing@harborhearth.example",
      phone: "503-555-0148",
      terms: "Net 15",
      bankName: "Cedar Ridge Credit Union",
      accountLast4: "4419",
      routingLast4: "2210",
      remitTo: "Harbor & Hearth Produce, PO Box 188, Hood River, OR 97031",
      priceList: [
        { sku: "TOM-25", name: "Roma tomatoes, 25 lb", agreed: 28.5 },
        { sku: "LET-24", name: "Romaine hearts, 24 ct", agreed: 31.0 },
        { sku: "ONI-50", name: "Yellow onions, 50 lb", agreed: 22.75 }
      ],
      bankLog: [
        {
          date: "2025-11-02",
          from: "Cedar Ridge Credit Union ···4419",
          to: "Cedar Ridge Credit Union ···4419",
          note: "On file at vendor setup. No change.",
          status: "verified"
        }
      ]
    },
    {
      id: "v-northline",
      name: "Northline HVAC Supply",
      email: "ar@northlinehvac.example",
      phone: "503-555-0192",
      terms: "Net 30",
      bankName: "Westfork Community Bank",
      accountLast4: "9088",
      routingLast4: "7741",
      remitTo: "Northline HVAC Supply, 90 Industrial Way, Vancouver, WA 98660",
      priceList: [
        { sku: "FLT-20", name: "MERV-13 filter 20x25", agreed: 18.4 },
        { sku: "BLT-A", name: "Blower belt A-section", agreed: 12.1 }
      ],
      bankLog: [
        {
          date: "2026-12-18",
          from: "Westfork Community Bank ···9088",
          to: "Northline HVAC Supply LLC ···6621 (new)",
          note: "Invoice NL-7781 lists a new remit-to account. Phone the vendor using the number already on file before paying.",
          status: "alert"
        },
        {
          date: "2025-08-14",
          from: "Westfork Community Bank ···4410",
          to: "Westfork Community Bank ···9088",
          note: "Vendor confirmed by phone. Bookkeeper updated the record.",
          status: "verified"
        }
      ]
    },
    {
      id: "v-cedar",
      name: "Cedar & Pine Linens",
      email: "invoices@cedarpine.example",
      phone: "971-555-0114",
      terms: "2/10 Net 30",
      bankName: "Pioneer Trust",
      accountLast4: "3301",
      routingLast4: "1904",
      remitTo: "Cedar & Pine Linens, 12 SE Belmont, Portland, OR 97214",
      priceList: [
        { sku: "NAP-W", name: "White napkins, 12 dz", agreed: 18.0 },
        { sku: "APR-B", name: "Bistro apron, black", agreed: 14.5 }
      ],
      bankLog: [
        {
          date: "2026-03-01",
          from: "Pioneer Trust ···3301",
          to: "Pioneer Trust ···3301",
          note: "On file. No change.",
          status: "verified"
        }
      ]
    },
    {
      id: "v-bright",
      name: "BrightPack Packaging",
      email: "ap@brightpack.example",
      phone: "503-555-0177",
      terms: "Net 30",
      bankName: "Columbia State Bank",
      accountLast4: "5520",
      routingLast4: "3088",
      remitTo: "BrightPack Packaging, 700 NW Front Ave, Portland, OR 97209",
      priceList: [
        { sku: "BOX-8", name: "Takeout box 8 inch, 200 ct", agreed: 46.0 },
        { sku: "CUP-16", name: "Cold cup 16 oz, 500 ct", agreed: 38.25 }
      ],
      bankLog: [
        {
          date: "2026-01-09",
          from: "Columbia State Bank ···5520",
          to: "Columbia State Bank ···5520",
          note: "On file. No change.",
          status: "verified"
        }
      ]
    },
    {
      id: "v-oak",
      name: "Oak & Iron Repair",
      email: "office@oakiron.example",
      phone: "503-555-0160",
      terms: "Due on receipt",
      bankName: "First Cascade Bank",
      accountLast4: "7744",
      routingLast4: "6122",
      remitTo: "Oak & Iron Repair, 55 SE Division, Portland, OR 97202",
      priceList: [{ sku: "LAB-HR", name: "On-site repair labor, hour", agreed: 95.0 }],
      bankLog: [
        {
          date: "2026-06-20",
          from: "First Cascade Bank ···7744",
          to: "First Cascade Bank ···7744",
          note: "On file. No change.",
          status: "verified"
        }
      ]
    }
  ];

  var POS = [
    {
      id: "PO-4418",
      vendorId: "v-bright",
      date: "2026-12-10",
      lines: [{ sku: "BOX-8", qty: 40, unit: 46.0 }]
    },
    {
      id: "PO-4390",
      vendorId: "v-harbor",
      date: "2026-12-20",
      lines: [
        { sku: "TOM-25", qty: 8, unit: 28.5 },
        { sku: "LET-24", qty: 6, unit: 31.0 }
      ]
    },
    {
      id: "PO-4402",
      vendorId: "v-northline",
      date: "2026-12-12",
      lines: [
        { sku: "FLT-20", qty: 12, unit: 18.4 },
        { sku: "BLT-A", qty: 4, unit: 12.1 }
      ]
    }
  ];

  var RECEIPTS = [
    {
      id: "RCV-4418",
      poId: "PO-4418",
      date: "2026-12-16",
      lines: [{ sku: "BOX-8", qty: 36 }]
    },
    {
      id: "RCV-4390",
      poId: "PO-4390",
      date: "2026-12-21",
      lines: [
        { sku: "TOM-25", qty: 8 },
        { sku: "LET-24", qty: 6 }
      ]
    },
    {
      id: "RCV-4402",
      poId: "PO-4402",
      date: "2026-12-15",
      lines: [
        { sku: "FLT-20", qty: 12 },
        { sku: "BLT-A", qty: 4 }
      ]
    }
  ];

  function conf(n) {
    return n;
  }

  var INVOICES = [
    {
      id: "inv-hh-10482",
      vendorId: "v-harbor",
      vendorName: "Harbor & Hearth Produce",
      invoiceNumber: "HH-10482",
      invoiceDate: "2026-12-21",
      dueDate: "2027-01-05",
      po: "PO-4390",
      terms: "Net 15",
      taxRate: 0,
      tax: 0,
      subtotal: 414.0,
      total: 414.0,
      remitTo: "Harbor & Hearth Produce, PO Box 188, Hood River, OR 97031",
      bankName: "Cedar Ridge Credit Union",
      accountLast4: "4419",
      routingLast4: "2210",
      status: "needs_review",
      source: "Email PDF",
      receivedAt: "2026-12-21T08:14:00",
      notes: "",
      sample: true,
      lines: [
        { sku: "TOM-25", desc: "Roma tomatoes, 25 lb", qty: 8, unit: 28.5, amount: 228.0 },
        { sku: "LET-24", desc: "Romaine hearts, 24 ct", qty: 6, unit: 31.0, amount: 186.0 }
      ],
      confidence: {
        vendor: conf(0.98),
        invoiceNumber: conf(0.97),
        invoiceDate: conf(0.96),
        dueDate: conf(0.94),
        po: conf(0.93),
        terms: conf(0.91),
        tax: conf(0.99),
        total: conf(0.98),
        remitTo: conf(0.9),
        bank: conf(0.88)
      }
    },
    {
      id: "inv-hh-10482-dup",
      vendorId: "v-harbor",
      vendorName: "Harbor & Hearth Produce",
      invoiceNumber: "HH-10482",
      invoiceDate: "2026-12-21",
      dueDate: "2027-01-05",
      po: "PO-4390",
      terms: "Net 15",
      taxRate: 0,
      tax: 0,
      subtotal: 414.0,
      total: 414.0,
      remitTo: "Harbor & Hearth Produce, PO Box 188, Hood River, OR 97031",
      bankName: "Cedar Ridge Credit Union",
      accountLast4: "4419",
      routingLast4: "2210",
      status: "needs_review",
      source: "Photo of paper copy",
      receivedAt: "2026-12-22T16:02:00",
      notes: "",
      sample: true,
      lines: [
        { sku: "TOM-25", desc: "Roma tomatoes, 25 lb", qty: 8, unit: 28.5, amount: 228.0 },
        { sku: "LET-24", desc: "Romaine hearts, 24 ct", qty: 6, unit: 31.0, amount: 186.0 }
      ],
      confidence: {
        vendor: conf(0.93),
        invoiceNumber: conf(0.9),
        invoiceDate: conf(0.88),
        dueDate: conf(0.86),
        po: conf(0.84),
        terms: conf(0.8),
        tax: conf(0.95),
        total: conf(0.92),
        remitTo: conf(0.81),
        bank: conf(0.79)
      }
    },
    {
      id: "inv-hh-10501",
      vendorId: "v-harbor",
      vendorName: "Harbor & Hearth Produce",
      invoiceNumber: "HH-10501",
      invoiceDate: "2026-12-26",
      dueDate: "2027-01-10",
      po: "",
      terms: "Net 15",
      taxRate: 0,
      tax: 0,
      subtotal: 269.1,
      total: 269.1,
      remitTo: "Harbor & Hearth Produce, PO Box 188, Hood River, OR 97031",
      bankName: "Cedar Ridge Credit Union",
      accountLast4: "4419",
      routingLast4: "2210",
      status: "needs_review",
      source: "Email PDF",
      receivedAt: "2026-12-26T07:40:00",
      notes: "",
      sample: true,
      lines: [
        { sku: "TOM-25", desc: "Roma tomatoes, 25 lb", qty: 6, unit: 33.6, amount: 201.6 },
        { sku: "ONI-50", desc: "Yellow onions, 50 lb", qty: 3, unit: 22.5, amount: 67.5 }
      ],
      confidence: {
        vendor: conf(0.97),
        invoiceNumber: conf(0.96),
        invoiceDate: conf(0.95),
        dueDate: conf(0.93),
        po: conf(0.4),
        terms: conf(0.9),
        tax: conf(0.98),
        total: conf(0.97),
        remitTo: conf(0.89),
        bank: conf(0.87)
      }
    },
    {
      id: "inv-nl-7781",
      vendorId: "v-northline",
      vendorName: "Northline HVAC Supply",
      invoiceNumber: "NL-7781",
      invoiceDate: "2026-12-18",
      dueDate: "2027-01-17",
      po: "PO-4402",
      terms: "Net 30",
      taxRate: 0,
      tax: 0,
      subtotal: 269.2,
      total: 269.2,
      remitTo: "Northline HVAC Supply LLC, 4410 Market St, Wilmington, DE 19801",
      bankName: "Atlantic Wire Bank",
      accountLast4: "6621",
      routingLast4: "0199",
      status: "needs_review",
      source: "Email PDF",
      receivedAt: "2026-12-18T11:22:00",
      notes: "",
      sample: true,
      lines: [
        { sku: "FLT-20", desc: "MERV-13 filter 20x25", qty: 12, unit: 18.4, amount: 220.8 },
        { sku: "BLT-A", desc: "Blower belt A-section", qty: 4, unit: 12.1, amount: 48.4 }
      ],
      confidence: {
        vendor: conf(0.96),
        invoiceNumber: conf(0.95),
        invoiceDate: conf(0.94),
        dueDate: conf(0.92),
        po: conf(0.91),
        terms: conf(0.9),
        tax: conf(0.97),
        total: conf(0.96),
        remitTo: conf(0.72),
        bank: conf(0.68)
      }
    },
    {
      id: "inv-cp-3302",
      vendorId: "v-cedar",
      vendorName: "Cedar & Pine Linens",
      invoiceNumber: "CP-3302",
      invoiceDate: "2026-12-19",
      dueDate: "2027-01-18",
      po: "",
      terms: "2/10 Net 30",
      taxRate: 0,
      tax: 0,
      subtotal: 280.0,
      total: 280.0,
      remitTo: "Cedar & Pine Linens, 12 SE Belmont, Portland, OR 97214",
      bankName: "Pioneer Trust",
      accountLast4: "3301",
      routingLast4: "1904",
      status: "needs_review",
      source: "Scanned PDF",
      receivedAt: "2026-12-19T14:05:00",
      notes: "",
      sample: true,
      lines: [
        { sku: "NAP-W", desc: "White napkins, 12 dz", qty: 12, unit: 18.0, amount: 226.0 },
        { sku: "APR-B", desc: "Bistro apron, black", qty: 4, unit: 14.5, amount: 58.0 }
      ],
      confidence: {
        vendor: conf(0.97),
        invoiceNumber: conf(0.96),
        invoiceDate: conf(0.95),
        dueDate: conf(0.93),
        po: conf(0.35),
        terms: conf(0.92),
        tax: conf(0.98),
        total: conf(0.9),
        remitTo: conf(0.88),
        bank: conf(0.86)
      }
    },
    {
      id: "inv-bp-2190",
      vendorId: "v-bright",
      vendorName: "BrightPack Packaging",
      invoiceNumber: "BP-2190",
      invoiceDate: "2026-12-17",
      dueDate: "2027-01-16",
      po: "PO-4418",
      terms: "Net 30",
      taxRate: 0,
      tax: 0,
      subtotal: 1840.0,
      total: 1840.0,
      remitTo: "BrightPack Packaging, 700 NW Front Ave, Portland, OR 97209",
      bankName: "Columbia State Bank",
      accountLast4: "5520",
      routingLast4: "3088",
      status: "needs_review",
      source: "Email PDF",
      receivedAt: "2026-12-17T09:18:00",
      notes: "",
      sample: true,
      lines: [{ sku: "BOX-8", desc: "Takeout box 8 inch, 200 ct", qty: 40, unit: 46.0, amount: 1840.0 }],
      confidence: {
        vendor: conf(0.98),
        invoiceNumber: conf(0.97),
        invoiceDate: conf(0.96),
        dueDate: conf(0.95),
        po: conf(0.94),
        terms: conf(0.93),
        tax: conf(0.99),
        total: conf(0.98),
        remitTo: conf(0.91),
        bank: conf(0.9)
      }
    },
    {
      id: "inv-hh-10490",
      vendorId: "v-harbor",
      vendorName: "Harbor & Hearth Produce",
      invoiceNumber: "HH-10490",
      invoiceDate: "2026-12-23",
      dueDate: "2027-01-07",
      po: "",
      terms: "Net 15",
      taxRate: 0,
      tax: 0,
      subtotal: 186.0,
      total: 186.0,
      remitTo: "Harbor & Hearth Produce, PO Box 188, Hood River, OR 97031",
      bankName: "Cedar Ridge Credit Union",
      accountLast4: "4419",
      routingLast4: "2210",
      status: "approved",
      source: "Email PDF",
      receivedAt: "2026-12-23T08:01:00",
      notes: "Approved by Jordan Hale. Ready for the next payment run.",
      approvedBy: "Jordan Hale",
      approvedAt: "2026-12-23T15:10:00",
      sample: true,
      lines: [{ sku: "LET-24", desc: "Romaine hearts, 24 ct", qty: 6, unit: 31.0, amount: 186.0 }],
      confidence: {
        vendor: conf(0.99),
        invoiceNumber: conf(0.98),
        invoiceDate: conf(0.97),
        dueDate: conf(0.96),
        po: conf(0.3),
        terms: conf(0.94),
        tax: conf(0.99),
        total: conf(0.98),
        remitTo: conf(0.92),
        bank: conf(0.91)
      }
    },
    {
      id: "inv-cp-3288",
      vendorId: "v-cedar",
      vendorName: "Cedar & Pine Linens",
      invoiceNumber: "CP-3288",
      invoiceDate: "2026-12-20",
      dueDate: "2027-01-19",
      po: "",
      terms: "2/10 Net 30",
      taxRate: 0,
      tax: 0,
      subtotal: 216.0,
      total: 216.0,
      earlyPayDiscount: 0.02,
      earlyPayBy: "2026-12-30",
      remitTo: "Cedar & Pine Linens, 12 SE Belmont, Portland, OR 97214",
      bankName: "Pioneer Trust",
      accountLast4: "3301",
      routingLast4: "1904",
      status: "approved",
      source: "Email PDF",
      receivedAt: "2026-12-20T10:44:00",
      notes: "2% discount if paid by Dec 30.",
      approvedBy: "Samira Chen",
      approvedAt: "2026-12-21T09:00:00",
      sample: true,
      lines: [{ sku: "NAP-W", desc: "White napkins, 12 dz", qty: 12, unit: 18.0, amount: 216.0 }],
      confidence: {
        vendor: conf(0.98),
        invoiceNumber: conf(0.97),
        invoiceDate: conf(0.96),
        dueDate: conf(0.95),
        po: conf(0.32),
        terms: conf(0.94),
        tax: conf(0.99),
        total: conf(0.98),
        remitTo: conf(0.9),
        bank: conf(0.89)
      }
    },
    {
      id: "inv-oi-441",
      vendorId: "v-oak",
      vendorName: "Oak & Iron Repair",
      invoiceNumber: "OI-441",
      invoiceDate: "2026-12-15",
      dueDate: "2026-12-15",
      po: "",
      terms: "Due on receipt",
      taxRate: 0,
      tax: 0,
      subtotal: 285.0,
      total: 285.0,
      remitTo: "Oak & Iron Repair, 55 SE Division, Portland, OR 97202",
      bankName: "First Cascade Bank",
      accountLast4: "7744",
      routingLast4: "6122",
      status: "approved",
      source: "Photo",
      receivedAt: "2026-12-15T17:30:00",
      notes: "Walk-in cooler gasket and labor.",
      approvedBy: "Samira Chen",
      approvedAt: "2026-12-16T08:20:00",
      sample: true,
      lines: [
        { sku: "LAB-HR", desc: "On-site repair labor, hour", qty: 2, unit: 95.0, amount: 190.0 },
        { sku: "GSK-1", desc: "Cooler door gasket", qty: 1, unit: 95.0, amount: 95.0 }
      ],
      confidence: {
        vendor: conf(0.94),
        invoiceNumber: conf(0.9),
        invoiceDate: conf(0.88),
        dueDate: conf(0.87),
        po: conf(0.28),
        terms: conf(0.85),
        tax: conf(0.96),
        total: conf(0.93),
        remitTo: conf(0.84),
        bank: conf(0.8)
      }
    },
    {
      id: "inv-cp-3290",
      vendorId: "v-cedar",
      vendorName: "Cedar & Pine Linens",
      invoiceNumber: "CP-3290",
      invoiceDate: "2026-12-12",
      dueDate: "2027-01-11",
      po: "",
      terms: "2/10 Net 30",
      taxRate: 0,
      tax: 0,
      subtotal: 58.0,
      total: 58.0,
      remitTo: "Cedar & Pine Linens, 12 SE Belmont, Portland, OR 97214",
      bankName: "Pioneer Trust",
      accountLast4: "3301",
      routingLast4: "1904",
      status: "on_hold",
      source: "Email PDF",
      receivedAt: "2026-12-12T13:12:00",
      notes: "Waiting on the kitchen manager to confirm the apron count.",
      sample: true,
      lines: [{ sku: "APR-B", desc: "Bistro apron, black", qty: 4, unit: 14.5, amount: 58.0 }],
      confidence: {
        vendor: conf(0.97),
        invoiceNumber: conf(0.96),
        invoiceDate: conf(0.95),
        dueDate: conf(0.93),
        po: conf(0.3),
        terms: conf(0.91),
        tax: conf(0.98),
        total: conf(0.97),
        remitTo: conf(0.89),
        bank: conf(0.88)
      }
    },
    {
      id: "inv-nl-7702",
      vendorId: "v-northline",
      vendorName: "Northline HVAC Supply",
      invoiceNumber: "NL-7702",
      invoiceDate: "2026-11-28",
      dueDate: "2026-12-28",
      po: "",
      terms: "Net 30",
      taxRate: 0,
      tax: 0,
      subtotal: 73.6,
      total: 73.6,
      remitTo: "Northline HVAC Supply, 90 Industrial Way, Vancouver, WA 98660",
      bankName: "Westfork Community Bank",
      accountLast4: "9088",
      routingLast4: "7741",
      status: "exported",
      source: "Email PDF",
      receivedAt: "2026-11-28T09:00:00",
      notes: "Exported to QuickBooks sample file on Dec 2.",
      approvedBy: "Jordan Hale",
      approvedAt: "2026-11-29T10:00:00",
      exportedAt: "2026-12-02T11:15:00",
      sample: true,
      lines: [{ sku: "FLT-20", desc: "MERV-13 filter 20x25", qty: 4, unit: 18.4, amount: 73.6 }],
      confidence: {
        vendor: conf(0.98),
        invoiceNumber: conf(0.97),
        invoiceDate: conf(0.96),
        dueDate: conf(0.95),
        po: conf(0.3),
        terms: conf(0.93),
        tax: conf(0.99),
        total: conf(0.98),
        remitTo: conf(0.91),
        bank: conf(0.9)
      }
    },
    {
      id: "inv-hh-10310",
      vendorId: "v-harbor",
      vendorName: "Harbor & Hearth Produce",
      invoiceNumber: "HH-10310",
      invoiceDate: "2026-12-08",
      dueDate: "2026-12-23",
      po: "",
      terms: "Net 15",
      taxRate: 0,
      tax: 0,
      subtotal: 228.0,
      total: 228.0,
      remitTo: "Harbor & Hearth Produce, PO Box 188, Hood River, OR 97031",
      bankName: "Cedar Ridge Credit Union",
      accountLast4: "4419",
      routingLast4: "2210",
      status: "exported",
      source: "Email PDF",
      receivedAt: "2026-12-08T07:50:00",
      notes: "Prior invoice used for price history.",
      approvedBy: "Jordan Hale",
      approvedAt: "2026-12-08T16:00:00",
      exportedAt: "2026-12-09T09:00:00",
      sample: true,
      lines: [{ sku: "TOM-25", desc: "Roma tomatoes, 25 lb", qty: 8, unit: 28.5, amount: 228.0 }],
      confidence: {
        vendor: conf(0.99),
        invoiceNumber: conf(0.98),
        invoiceDate: conf(0.97),
        dueDate: conf(0.96),
        po: conf(0.3),
        terms: conf(0.94),
        tax: conf(0.99),
        total: conf(0.98),
        remitTo: conf(0.92),
        bank: conf(0.91)
      }
    },
    {
      id: "inv-pending-email",
      vendorId: "",
      vendorName: "Unknown vendor",
      invoiceNumber: "",
      invoiceDate: "",
      dueDate: "",
      po: "",
      terms: "",
      taxRate: 0,
      tax: 0,
      subtotal: 0,
      total: 0,
      remitTo: "",
      bankName: "",
      accountLast4: "",
      routingLast4: "",
      status: "pending_extraction",
      source: "Forwarded email",
      receivedAt: "2026-12-29T07:05:00",
      notes: "Attachment saved. Extraction has not been run yet.",
      sample: true,
      pendingFile: "invoice-scan-dec29.pdf",
      lines: [],
      confidence: {}
    }
  ];

  var RULES = [
    { id: "r1", max: 500, role: "Bookkeeper", label: "Up to $500" },
    { id: "r2", max: 2500, role: "Owner", label: "$500.01 to $2,500" },
    { id: "r3", max: 999999999, role: "Owner + second approver", label: "Over $2,500" }
  ];

  var SETTINGS = {
    companyName: COMPANY.name,
    bookkeeper: COMPANY.bookkeeper,
    owner: COMPANY.owner,
    currency: "USD",
    taxDefault: 0,
    exportTarget: "qbo"
  };

  var ACTIVITY = [
    {
      at: "2026-12-29T07:05:00",
      actor: "Inbox",
      action: "Received",
      detail: "Forwarded email with invoice-scan-dec29.pdf queued for extraction."
    },
    {
      at: "2026-12-23T15:10:00",
      actor: "Jordan Hale",
      action: "Approved",
      detail: "HH-10490 Harbor & Hearth Produce · $186.00"
    },
    {
      at: "2026-12-21T09:00:00",
      actor: "Samira Chen",
      action: "Approved",
      detail: "CP-3288 Cedar & Pine Linens · $216.00 · early-pay window open"
    },
    {
      at: "2026-12-18T11:22:00",
      actor: "PayProof checks",
      action: "Flagged",
      detail: "NL-7781 bank details do not match the vendor record on file."
    },
    {
      at: "2026-12-02T11:15:00",
      actor: "Jordan Hale",
      action: "Exported",
      detail: "NL-7702 included in QuickBooks sample CSV."
    }
  ];

  global.PayProofSample = {
    COMPANY: COMPANY,
    VENDORS: VENDORS,
    POS: POS,
    RECEIPTS: RECEIPTS,
    INVOICES: INVOICES,
    RULES: RULES,
    SETTINGS: SETTINGS,
    ACTIVITY: ACTIVITY
  };
})(window);
