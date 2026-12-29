(function () {
  "use strict";

  var store = PayProofStore;
  var checks = PayProofChecks;
  var state = store.load();
  var highlight = null;
  var inboxFilter = { q: "", status: "all" };

  function $(id) {
    return document.getElementById(id);
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function money(n) {
    return "$" + checks.money(n).toFixed(2);
  }

  function toast(msg) {
    var el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    $("toasts").appendChild(el);
    setTimeout(function () {
      el.remove();
    }, 3200);
  }

  function persist() {
    store.save(state);
  }

  function invoiceById(id) {
    return state.invoices.filter(function (i) {
      return i.id === id;
    })[0];
  }

  function vendorById(id) {
    return state.vendors.filter(function (v) {
      return v.id === id;
    })[0];
  }

  function parseHash() {
    var h = (location.hash || "#/inbox").replace(/^#/, "");
    var parts = h.split("/").filter(Boolean);
    return { name: parts[0] || "inbox", id: parts[1] || "" };
  }

  function setNav(name) {
    document.querySelectorAll("[data-nav]").forEach(function (a) {
      if (a.getAttribute("data-nav") === name) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  function statusLabel(s) {
    return String(s || "").replace(/_/g, " ");
  }

  function flagChips(inv) {
    return checks
      .flags(state, inv)
      .map(function (f) {
        var warn = f === "price";
        var labels = {
          duplicate: "Duplicate",
          math: "Math error",
          price: "Price change",
          match: "3-way match",
          bank: "Bank change"
        };
        return '<span class="flag' + (warn ? " flag-warn" : "") + '">' + esc(labels[f] || f) + "</span>";
      })
      .join("");
  }

  function renderInbox() {
    $("pageTitle").textContent = "Inbox";
    var rows = state.invoices.filter(function (inv) {
      var q = inboxFilter.q.toLowerCase();
      var hit =
        !q ||
        (inv.vendorName || "").toLowerCase().indexOf(q) >= 0 ||
        (inv.invoiceNumber || "").toLowerCase().indexOf(q) >= 0;
      var st = inboxFilter.status === "all" || inv.status === inboxFilter.status;
      return hit && st;
    });

    var html =
      '<div class="panel">' +
      '<div class="toolbar filters" style="margin-bottom:12px">' +
      '<label class="sr-only" for="q">Search invoices</label>' +
      '<input id="q" type="search" placeholder="Search vendor or invoice #" value="' +
      esc(inboxFilter.q) +
      '">' +
      '<label class="sr-only" for="statusFilter">Status</label>' +
      '<select id="statusFilter">' +
      ["all", "pending_extraction", "needs_review", "on_hold", "approved", "rejected", "exported"]
        .map(function (s) {
          return (
            '<option value="' +
            s +
            '"' +
            (inboxFilter.status === s ? " selected" : "") +
            ">" +
            (s === "all" ? "All statuses" : statusLabel(s)) +
            "</option>"
          );
        })
        .join("") +
      "</select>" +
      '<label class="btn btn-secondary btn-small">Upload CSV of bills<input id="csvFile" type="file" accept=".csv,text/csv" hidden></label>' +
      '<label class="btn btn-secondary btn-small">Upload invoice file<input id="docFile" type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,image/*,application/pdf" hidden></label>' +
      "</div>";

    if (!rows.length) {
      html += '<div class="empty"><p>No bills match this filter.</p><p>Reset sample data or clear the search to see the sample inbox.</p></div>';
    } else {
      html +=
        '<div class="table-wrap"><table class="data"><thead><tr>' +
        "<th>Vendor</th><th>Invoice</th><th>Due</th><th>Total</th><th>Status</th><th>Flags</th>" +
        "</tr></thead><tbody>";
      rows.forEach(function (inv) {
        html +=
          '<tr tabindex="0" data-open="' +
          esc(inv.id) +
          '">' +
          "<td>" +
          esc(inv.vendorName || "Unknown vendor") +
          (inv.sample ? ' <span class="chip">Sample</span>' : "") +
          "</td>" +
          "<td>" +
          esc(inv.invoiceNumber || "—") +
          "</td>" +
          "<td>" +
          esc(inv.dueDate || "—") +
          "</td>" +
          "<td>" +
          (inv.total ? money(inv.total) : "—") +
          "</td>" +
          '<td><span class="chip chip-' +
          esc(inv.status) +
          '">' +
          esc(statusLabel(inv.status)) +
          "</span></td>" +
          "<td>" +
          (flagChips(inv) || "—") +
          "</td>" +
          "</tr>";
      });
      html += "</tbody></table></div>";
    }
    html += "</div>";
    $("view").innerHTML = html;

    $("q").addEventListener("input", function (e) {
      inboxFilter.q = e.target.value;
      renderInbox();
      $("q").focus();
      $("q").setSelectionRange(inboxFilter.q.length, inboxFilter.q.length);
    });
    $("statusFilter").addEventListener("change", function (e) {
      inboxFilter.status = e.target.value;
      renderInbox();
    });
    $("csvFile").addEventListener("change", onCsv);
    $("docFile").addEventListener("change", onDoc);
    document.querySelectorAll("[data-open]").forEach(function (tr) {
      function open() {
        location.hash = "#/invoice/" + tr.getAttribute("data-open");
      }
      tr.addEventListener("click", open);
      tr.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function onCsv(e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var text = String(reader.result || "");
      var lines = text.split(/\r?\n/).filter(Boolean);
      if (lines.length < 2) {
        toast("That CSV has no bill rows.");
        return;
      }
      var headers = lines[0].split(",").map(function (h) {
        return h.trim().toLowerCase();
      });
      var added = 0;
      for (var i = 1; i < lines.length; i++) {
        var cols = lines[i].split(",");
        var row = {};
        headers.forEach(function (h, idx) {
          row[h] = (cols[idx] || "").trim();
        });
        var vendorName = row.vendor || row.supplier || "Imported vendor";
        var vendor = state.vendors.filter(function (v) {
          return v.name.toLowerCase() === vendorName.toLowerCase();
        })[0];
        var total = Number(row.total || row.amount || 0);
        var inv = {
          id: "inv-csv-" + Date.now() + "-" + i,
          vendorId: vendor ? vendor.id : "",
          vendorName: vendorName,
          invoiceNumber: row.invoice_number || row.invoicenumber || row.billno || "CSV-" + i,
          invoiceDate: row.invoice_date || row.date || "",
          dueDate: row.due_date || row.duedate || "",
          po: row.po || "",
          terms: row.terms || "",
          taxRate: 0,
          tax: Number(row.tax || 0),
          subtotal: Number(row.subtotal || total),
          total: total,
          remitTo: vendor ? vendor.remitTo : "",
          bankName: vendor ? vendor.bankName : "",
          accountLast4: vendor ? vendor.accountLast4 : "",
          routingLast4: vendor ? vendor.routingLast4 : "",
          status: "needs_review",
          source: "CSV upload",
          receivedAt: new Date().toISOString(),
          notes: "Imported from CSV. Review extracted fields before approval.",
          sample: false,
          lines: [
            {
              sku: "CSV",
              desc: row.description || "Imported bill",
              qty: 1,
              unit: total,
              amount: total
            }
          ],
          confidence: {
            vendor: 0.7,
            invoiceNumber: 0.7,
            invoiceDate: 0.7,
            dueDate: 0.7,
            po: 0.5,
            terms: 0.5,
            tax: 0.6,
            total: 0.8,
            remitTo: 0.4,
            bank: 0.4
          }
        };
        state.invoices.unshift(inv);
        added++;
      }
      store.log(state, state.settings.bookkeeper, "Imported", added + " bill(s) from CSV " + file.name);
      persist();
      toast("Imported " + added + " bill(s) from CSV.");
      renderInbox();
    };
    reader.readAsText(file);
  }

  function onDoc(e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    var inv = {
      id: "inv-up-" + Date.now(),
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
      source: "File upload",
      receivedAt: new Date().toISOString(),
      notes: "Uploaded " + file.name + ". Extraction is simulated in this demo.",
      sample: false,
      pendingFile: file.name,
      lines: [],
      confidence: {}
    };
    state.invoices.unshift(inv);
    store.log(state, state.settings.bookkeeper, "Uploaded", file.name + " queued as pending extraction.");
    persist();
    toast("File queued as pending extraction.");
    location.hash = "#/invoice/" + inv.id;
  }

  function fieldList(inv) {
    var fields = [
      ["vendor", "Vendor", inv.vendorName],
      ["invoiceNumber", "Invoice #", inv.invoiceNumber],
      ["invoiceDate", "Invoice date", inv.invoiceDate],
      ["dueDate", "Due date", inv.dueDate],
      ["po", "PO", inv.po || "—"],
      ["terms", "Payment terms", inv.terms],
      ["tax", "Tax", money(inv.tax)],
      ["total", "Total", money(inv.total)],
      ["remitTo", "Remit to", inv.remitTo],
      ["bank", "Bank details", (inv.bankName || "—") + " ···" + (inv.accountLast4 || "----")]
    ];
    (inv.lines || []).forEach(function (line, i) {
      fields.push(["line." + i + ".desc", "Line " + (i + 1) + " item", line.desc]);
      fields.push(["line." + i + ".qty", "Line " + (i + 1) + " qty", String(line.qty)]);
      fields.push(["line." + i + ".unit", "Line " + (i + 1) + " unit price", money(line.unit)]);
      fields.push(["line." + i + ".amount", "Line " + (i + 1) + " amount", money(line.amount)]);
    });
    return fields;
  }

  function confFor(inv, key) {
    if (inv.confidence && inv.confidence[key] != null) return inv.confidence[key];
    if (key.indexOf("line.") === 0) return 0.9;
    return 0.85;
  }

  function renderInvoice(id) {
    var inv = invoiceById(id);
    if (!inv) {
      $("pageTitle").textContent = "Invoice";
      $("view").innerHTML = '<div class="panel empty"><p>That invoice is not in this workspace.</p><a href="#/inbox">Back to inbox</a></div>';
      return;
    }
    $("pageTitle").textContent = inv.invoiceNumber || "Pending extraction";
    var doc = PayProofDoc.render(inv, highlight);
    var rule = checks.requiredRole(state, inv.total || 0);
    var results = checks.run(state, inv);

    var fieldsHtml = "";
    if (inv.status === "pending_extraction") {
      fieldsHtml =
        '<div class="empty"><p>This file is waiting for extraction.</p>' +
        '<button class="btn" type="button" id="runExtract">Run sample extraction</button></div>';
    } else {
      fieldList(inv).forEach(function (f) {
        var c = confFor(inv, f[0]);
        fieldsHtml +=
          '<button type="button" class="field-btn" data-field="' +
          esc(f[0]) +
          '" aria-pressed="' +
          (highlight === f[0] ? "true" : "false") +
          '">' +
          '<span class="k">' +
          esc(f[1]) +
          " · " +
          Math.round(c * 100) +
          "% confidence</span>" +
          '<span class="v">' +
          esc(f[2] || "—") +
          "</span>" +
          '<span class="conf" aria-hidden="true"><span style="width:' +
          Math.round(c * 100) +
          '%"></span></span>' +
          "</button>";
      });
    }

    var checksHtml = results
      .map(function (r) {
        return (
          '<div class="check check-' +
          r.severity +
          '"><strong>' +
          esc(r.title) +
          "</strong><div>" +
          esc(r.detail) +
          "</div></div>"
        );
      })
      .join("");

    $("view").innerHTML =
      '<p><a href="#/inbox">← Inbox</a></p>' +
      '<div class="review">' +
      '<section class="doc-pane" aria-label="Invoice document">' +
      "<p class=\"chip\">Click a field to highlight its source on the sample invoice.</p>" +
      '<div class="doc-stage" id="docStage">' +
      doc.svg +
      "</div></section>" +
      '<section class="fields-pane" aria-label="Extracted fields">' +
      "<h2>Extracted fields</h2>" +
      fieldsHtml +
      "<h2>Checks</h2>" +
      checksHtml +
      "<p>Approval rule for this amount: <strong>" +
      esc(rule.role) +
      "</strong> (" +
      esc(rule.label) +
      ").</p>" +
      '<label for="note">Note</label>' +
      '<textarea id="note" rows="3" style="width:100%">' +
      esc(inv.notes || "") +
      "</textarea>" +
      '<div class="actions">' +
      '<button class="btn" type="button" id="approveBtn">Approve</button>' +
      '<button class="btn btn-warn" type="button" id="holdBtn">Hold</button>' +
      '<button class="btn btn-danger" type="button" id="rejectBtn">Reject</button>' +
      "</div>" +
      "<p class=\"muted\">Approving records a decision. PayProof does not send money.</p>" +
      "</section></div>";

    document.querySelectorAll("[data-field]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        highlight = btn.getAttribute("data-field");
        renderInvoice(id);
        var again = document.querySelector('[data-field="' + highlight + '"]');
        if (again) again.focus();
      });
    });

    var extractBtn = $("runExtract");
    if (extractBtn) {
      extractBtn.addEventListener("click", function () {
        simulateExtract(inv);
      });
    }

    function decide(status, action) {
      inv.notes = $("note").value;
      inv.status = status;
      if (status === "approved") {
        inv.approvedBy = state.settings.bookkeeper;
        inv.approvedAt = new Date().toISOString();
      }
      store.log(state, state.settings.bookkeeper, action, (inv.invoiceNumber || inv.pendingFile || inv.id) + " · " + money(inv.total || 0));
      persist();
      toast(action + ".");
      renderInvoice(id);
    }
    $("approveBtn").addEventListener("click", function () {
      if (inv.status === "pending_extraction") {
        toast("Run extraction before approving.");
        return;
      }
      decide("approved", "Approved");
    });
    $("holdBtn").addEventListener("click", function () {
      decide("on_hold", "Held");
    });
    $("rejectBtn").addEventListener("click", function () {
      decide("rejected", "Rejected");
    });
  }

  function simulateExtract(inv) {
    inv.vendorId = "v-harbor";
    inv.vendorName = "Harbor & Hearth Produce";
    inv.invoiceNumber = "HH-UP-" + String(Date.now()).slice(-4);
    inv.invoiceDate = "2026-12-29";
    inv.dueDate = "2027-01-13";
    inv.po = "";
    inv.terms = "Net 15";
    inv.tax = 0;
    inv.subtotal = 91.0;
    inv.total = 91.0;
    inv.remitTo = "Harbor & Hearth Produce, PO Box 188, Hood River, OR 97031";
    inv.bankName = "Cedar Ridge Credit Union";
    inv.accountLast4 = "4419";
    inv.routingLast4 = "2210";
    inv.status = "needs_review";
    inv.lines = [{ sku: "ONI-50", desc: "Yellow onions, 50 lb", qty: 4, unit: 22.75, amount: 91.0 }];
    inv.confidence = {
      vendor: 0.86,
      invoiceNumber: 0.8,
      invoiceDate: 0.82,
      dueDate: 0.78,
      po: 0.3,
      terms: 0.77,
      tax: 0.9,
      total: 0.88,
      remitTo: 0.74,
      bank: 0.7
    };
    inv.notes = "Simulated extraction for demo upload. Sample vendor, not a real bill.";
    store.log(state, "PayProof", "Extracted", "Simulated extraction for " + (inv.pendingFile || inv.id));
    persist();
    toast("Sample extraction complete. Review the fields.");
    highlight = "total";
    renderInvoice(inv.id);
  }

  function renderVendors(id) {
    if (id) {
      var v = vendorById(id);
      if (!v) {
        $("view").innerHTML = '<div class="panel empty">Vendor not found.</div>';
        return;
      }
      $("pageTitle").textContent = v.name;
      var history = state.invoices.filter(function (inv) {
        return inv.vendorId === v.id && inv.lines && inv.lines.length;
      });
      var priceRows = "";
      history.forEach(function (inv) {
        inv.lines.forEach(function (line) {
          priceRows +=
            "<tr><td>" +
            esc(inv.invoiceDate) +
            "</td><td>" +
            esc(inv.invoiceNumber) +
            "</td><td>" +
            esc(line.desc) +
            "</td><td>" +
            money(line.unit) +
            "</td></tr>";
        });
      });
      var bankRows = (v.bankLog || [])
        .map(function (b) {
          return (
            "<tr><td>" +
            esc(b.date) +
            "</td><td>" +
            esc(b.from) +
            "</td><td>" +
            esc(b.to) +
            "</td><td>" +
            esc(b.status) +
            "</td><td>" +
            esc(b.note) +
            "</td></tr>"
          );
        })
        .join("");
      $("view").innerHTML =
        '<p><a href="#/vendors">← Vendors</a></p>' +
        '<div class="panel"><p><span class="chip">Sample vendor</span></p>' +
        "<p>" +
        esc(v.email) +
        " · " +
        esc(v.phone) +
        " · " +
        esc(v.terms) +
        "</p>" +
        "<p>Bank on file: " +
        esc(v.bankName) +
        " ···" +
        esc(v.accountLast4) +
        "</p>" +
        "<h2>Price history</h2>" +
        '<div class="table-wrap"><table class="data"><thead><tr><th>Date</th><th>Invoice</th><th>Item</th><th>Unit price</th></tr></thead><tbody>' +
        (priceRows || '<tr><td colspan="4">No invoices yet.</td></tr>') +
        "</tbody></table></div>" +
        "<h2>Bank-detail change log</h2>" +
        '<div class="table-wrap"><table class="data"><thead><tr><th>Date</th><th>From</th><th>To</th><th>Status</th><th>Note</th></tr></thead><tbody>' +
        bankRows +
        "</tbody></table></div></div>";
      return;
    }
    $("pageTitle").textContent = "Vendors";
    var html = '<div class="panel"><div class="table-wrap"><table class="data"><thead><tr><th>Vendor</th><th>Terms</th><th>Bank on file</th><th>Alerts</th></tr></thead><tbody>';
    state.vendors.forEach(function (v) {
      var alert = (v.bankLog || []).some(function (b) {
        return b.status === "alert";
      });
      html +=
        '<tr tabindex="0" data-vendor="' +
        esc(v.id) +
        '"><td>' +
        esc(v.name) +
        ' <span class="chip">Sample</span></td><td>' +
        esc(v.terms) +
        "</td><td>" +
        esc(v.bankName) +
        " ···" +
        esc(v.accountLast4) +
        "</td><td>" +
        (alert ? '<span class="flag">Bank change</span>' : "—") +
        "</td></tr>";
    });
    html += "</tbody></table></div></div>";
    $("view").innerHTML = html;
    document.querySelectorAll("[data-vendor]").forEach(function (tr) {
      function open() {
        location.hash = "#/vendors/" + tr.getAttribute("data-vendor");
      }
      tr.addEventListener("click", open);
      tr.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function renderApprovals() {
    $("pageTitle").textContent = "Approval rules";
    var rows = state.rules
      .map(function (r, i) {
        return (
          "<tr><td>" +
          esc(r.label) +
          '</td><td><input data-role="' +
          i +
          '" value="' +
          esc(r.role) +
          '"></td><td>' +
          (r.max >= 999999999 ? "No upper limit" : money(r.max)) +
          "</td></tr>"
        );
      })
      .join("");
    $("view").innerHTML =
      '<div class="panel"><p>Rules decide who should approve a bill. PayProof still waits for a person to click Approve.</p>' +
      '<div class="table-wrap"><table class="data"><thead><tr><th>Amount</th><th>Required approver</th><th>Limit</th></tr></thead><tbody>' +
      rows +
      "</tbody></table></div>" +
      '<p><button class="btn" type="button" id="saveRules">Save rules</button></p></div>';
    $("saveRules").addEventListener("click", function () {
      document.querySelectorAll("[data-role]").forEach(function (inp) {
        state.rules[Number(inp.getAttribute("data-role"))].role = inp.value;
      });
      store.log(state, state.settings.owner, "Updated rules", "Approval roles saved.");
      persist();
      toast("Approval rules saved.");
    });
  }

  function renderPayments() {
    $("pageTitle").textContent = "Payment run planner";
    var approved = state.invoices
      .filter(function (inv) {
        return inv.status === "approved";
      })
      .sort(function (a, b) {
        return (a.dueDate || "").localeCompare(b.dueDate || "");
      });
    if (!approved.length) {
      $("view").innerHTML = '<div class="panel empty"><p>No approved bills are waiting for a payment run.</p><p>Approve a bill in the inbox first. Planning a run does not send money.</p></div>';
      return;
    }
    var html =
      '<div class="panel"><p>Choose bills for a planned run. Early-pay discounts are marked. This planner never pays a vendor.</p>' +
      '<div class="table-wrap"><table class="data"><thead><tr><th></th><th>Vendor</th><th>Invoice</th><th>Due</th><th>Total</th><th>Early pay</th></tr></thead><tbody>';
    approved.forEach(function (inv) {
      var checked = state.paymentPlan.indexOf(inv.id) >= 0;
      var early = inv.earlyPayDiscount
        ? (inv.earlyPayDiscount * 100).toFixed(0) + "% if paid by " + inv.earlyPayBy
        : "—";
      html +=
        "<tr><td><input type=\"checkbox\" data-plan=\"" +
        esc(inv.id) +
        '"' +
        (checked ? " checked" : "") +
        "></td><td>" +
        esc(inv.vendorName) +
        "</td><td>" +
        esc(inv.invoiceNumber) +
        "</td><td>" +
        esc(inv.dueDate) +
        "</td><td>" +
        money(inv.total) +
        "</td><td>" +
        esc(early) +
        "</td></tr>";
    });
    html +=
      '</tbody></table></div><p><button class="btn" type="button" id="savePlan">Save planned run</button></p>' +
      "<p>Selected total: <strong id=\"planTotal\">$0.00</strong></p></div>";
    $("view").innerHTML = html;
    function updateTotal() {
      var sum = 0;
      document.querySelectorAll("[data-plan]").forEach(function (cb) {
        if (cb.checked) {
          var inv = invoiceById(cb.getAttribute("data-plan"));
          if (inv) sum += inv.total;
        }
      });
      $("planTotal").textContent = money(sum);
    }
    document.querySelectorAll("[data-plan]").forEach(function (cb) {
      cb.addEventListener("change", updateTotal);
    });
    updateTotal();
    $("savePlan").addEventListener("click", function () {
      state.paymentPlan = [];
      document.querySelectorAll("[data-plan]").forEach(function (cb) {
        if (cb.checked) state.paymentPlan.push(cb.getAttribute("data-plan"));
      });
      store.log(state, state.settings.bookkeeper, "Planned payment run", state.paymentPlan.length + " approved bill(s). No payment sent.");
      persist();
      toast("Payment run saved. No money was sent.");
    });
  }

  function csvEscape(v) {
    var s = String(v == null ? "" : v);
    if (/[",\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function download(name, text) {
    var blob = new Blob([text], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function exportable() {
    return state.invoices.filter(function (inv) {
      return inv.status === "approved" || inv.status === "exported";
    });
  }

  function renderExports() {
    $("pageTitle").textContent = "Exports";
    var bills = exportable();
    $("view").innerHTML =
      '<div class="panel"><p>Download approved bills as CSV formatted for QuickBooks Online or Xero bill import. Exporting does not pay anyone.</p>' +
      "<p>" +
      bills.length +
      " approved or previously exported bill(s) are ready.</p>" +
      '<div class="actions">' +
      '<button class="btn" type="button" id="qboBtn">Download QuickBooks CSV</button>' +
      '<button class="btn btn-secondary" type="button" id="xeroBtn">Download Xero CSV</button>' +
      "</div>" +
      (bills.length
        ? ""
        : '<div class="empty"><p>Approve a bill before exporting.</p></div>') +
      "</div>";
    $("qboBtn").addEventListener("click", function () {
      if (!bills.length) {
        toast("No approved bills to export.");
        return;
      }
      var lines = ["BillNo,Supplier,BillDate,DueDate,Terms,Memo,Account,LineDescription,LineAmount"];
      bills.forEach(function (inv) {
        (inv.lines || [{ desc: "Bill", amount: inv.total }]).forEach(function (line) {
          lines.push(
            [inv.invoiceNumber, inv.vendorName, inv.invoiceDate, inv.dueDate, inv.terms, inv.notes, "Cost of Goods Sold", line.desc, checks.money(line.amount).toFixed(2)]
              .map(csvEscape)
              .join(",")
          );
        });
        inv.status = "exported";
        inv.exportedAt = new Date().toISOString();
      });
      store.log(state, state.settings.bookkeeper, "Exported", "QuickBooks CSV with " + bills.length + " bill(s).");
      persist();
      download("payproof-quickbooks-bills.csv", lines.join("\n"));
      toast("QuickBooks CSV downloaded.");
      renderExports();
    });
    $("xeroBtn").addEventListener("click", function () {
      if (!bills.length) {
        toast("No approved bills to export.");
        return;
      }
      var lines = ["ContactName,InvoiceNumber,InvoiceDate,DueDate,Description,Quantity,UnitAmount,AccountCode,TaxType,Currency"];
      bills.forEach(function (inv) {
        (inv.lines || [{ desc: "Bill", qty: 1, unit: inv.total }]).forEach(function (line) {
          lines.push(
            [inv.vendorName, inv.invoiceNumber, inv.invoiceDate, inv.dueDate, line.desc, line.qty, checks.money(line.unit).toFixed(2), "300", "Tax Exempt", "USD"]
              .map(csvEscape)
              .join(",")
          );
        });
        inv.status = "exported";
        inv.exportedAt = new Date().toISOString();
      });
      store.log(state, state.settings.bookkeeper, "Exported", "Xero CSV with " + bills.length + " bill(s).");
      persist();
      download("payproof-xero-bills.csv", lines.join("\n"));
      toast("Xero CSV downloaded.");
      renderExports();
    });
  }

  function renderActivity() {
    $("pageTitle").textContent = "Activity";
    if (!state.activity.length) {
      $("view").innerHTML = '<div class="panel empty">No activity yet.</div>';
      return;
    }
    var rows = state.activity
      .map(function (a) {
        return (
          "<tr><td>" +
          esc((a.at || "").replace("T", " ").slice(0, 19)) +
          "</td><td>" +
          esc(a.actor) +
          "</td><td>" +
          esc(a.action) +
          "</td><td>" +
          esc(a.detail) +
          "</td></tr>"
        );
      })
      .join("");
    $("view").innerHTML =
      '<div class="panel"><div class="table-wrap"><table class="data"><thead><tr><th>When</th><th>Who</th><th>Action</th><th>Detail</th></tr></thead><tbody>' +
      rows +
      "</tbody></table></div></div>";
  }

  function renderSettings() {
    $("pageTitle").textContent = "Settings";
    $("view").innerHTML =
      '<div class="panel">' +
      "<p>This demo stores the sample workspace in your browser. No account is required.</p>" +
      '<p><label>Company name<br><input id="setCompany" value="' +
      esc(state.settings.companyName) +
      '"></label></p>' +
      '<p><label>Bookkeeper<br><input id="setBook" value="' +
      esc(state.settings.bookkeeper) +
      '"></label></p>' +
      '<p><label>Owner<br><input id="setOwner" value="' +
      esc(state.settings.owner) +
      '"></label></p>' +
      '<p><button class="btn" type="button" id="saveSettings">Save settings</button></p>' +
      "<p>Sample company: Maple Street Kitchen, a fictional 18-person restaurant.</p>" +
      "</div>";
    $("saveSettings").addEventListener("click", function () {
      state.settings.companyName = $("setCompany").value;
      state.settings.bookkeeper = $("setBook").value;
      state.settings.owner = $("setOwner").value;
      persist();
      toast("Settings saved.");
    });
  }

  function render() {
    var route = parseHash();
    setNav(route.name === "invoice" ? "inbox" : route.name);
    if (route.name === "inbox") renderInbox();
    else if (route.name === "invoice") renderInvoice(route.id);
    else if (route.name === "vendors") renderVendors(route.id);
    else if (route.name === "approvals") renderApprovals();
    else if (route.name === "payments") renderPayments();
    else if (route.name === "exports") renderExports();
    else if (route.name === "activity") renderActivity();
    else if (route.name === "settings") renderSettings();
    else renderInbox();
  }

  $("resetBtn").addEventListener("click", function () {
    state = store.reset();
    highlight = null;
    toast("Sample data restored.");
    render();
  });

  $("menuBtn").addEventListener("click", function () {
    var open = $("sidebar").classList.toggle("open");
    $("menuBtn").setAttribute("aria-expanded", open ? "true" : "false");
  });

  window.addEventListener("hashchange", function () {
    highlight = null;
    render();
  });

  if (!location.hash) location.hash = "#/inbox";
  render();
})();
