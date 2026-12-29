(function (global) {
  "use strict";

  function money(n) {
    return Math.round((Number(n) || 0) * 100) / 100;
  }

  function vendorById(state, id) {
    return state.vendors.filter(function (v) {
      return v.id === id;
    })[0];
  }

  function lastPrice(state, invoice, sku) {
    var prior = state.invoices
      .filter(function (inv) {
        return (
          inv.vendorId === invoice.vendorId &&
          inv.id !== invoice.id &&
          inv.invoiceDate &&
          inv.invoiceDate < (invoice.invoiceDate || "9999")
        );
      })
      .sort(function (a, b) {
        return a.invoiceDate < b.invoiceDate ? 1 : -1;
      });
    for (var i = 0; i < prior.length; i++) {
      var line = (prior[i].lines || []).filter(function (l) {
        return l.sku === sku;
      })[0];
      if (line) return { price: line.unit, invoiceNumber: prior[i].invoiceNumber, date: prior[i].invoiceDate };
    }
    return null;
  }

  function agreedPrice(vendor, sku) {
    if (!vendor) return null;
    var row = (vendor.priceList || []).filter(function (p) {
      return p.sku === sku;
    })[0];
    return row ? row.agreed : null;
  }

  function run(state, invoice) {
    var results = [];
    if (!invoice || invoice.status === "pending_extraction") {
      return [
        {
          id: "pending",
          severity: "info",
          title: "Extraction pending",
          detail: "Run extraction to read this document and start the checks."
        }
      ];
    }

    var dup = state.invoices.filter(function (other) {
      return (
        other.id !== invoice.id &&
        other.vendorId === invoice.vendorId &&
        other.invoiceNumber &&
        other.invoiceNumber === invoice.invoiceNumber
      );
    });
    if (dup.length) {
      results.push({
        id: "duplicate",
        severity: "fail",
        title: "Possible duplicate invoice",
        detail:
          "Invoice " +
          invoice.invoiceNumber +
          " from " +
          invoice.vendorName +
          " is already in the inbox (" +
          dup
            .map(function (d) {
              return d.source + ", " + d.status.replace("_", " ");
            })
            .join("; ") +
          ")."
      });
    } else {
      results.push({
        id: "duplicate",
        severity: "pass",
        title: "No duplicate found",
        detail: "No other bill from this vendor uses invoice number " + invoice.invoiceNumber + "."
      });
    }

    var mathIssues = [];
    var lineSum = 0;
    (invoice.lines || []).forEach(function (line, idx) {
      var expected = money(line.qty * line.unit);
      lineSum += money(line.amount);
      if (Math.abs(expected - money(line.amount)) > 0.009) {
        mathIssues.push(
          "Line " +
            (idx + 1) +
            " (" +
            line.desc +
            "): " +
            line.qty +
            " × " +
            money(line.unit).toFixed(2) +
            " = " +
            expected.toFixed(2) +
            ", but the invoice shows " +
            money(line.amount).toFixed(2) +
            "."
        );
      }
    });
    lineSum = money(lineSum);
    if (Math.abs(lineSum - money(invoice.subtotal)) > 0.009) {
      mathIssues.push(
        "Line amounts add to " + lineSum.toFixed(2) + ", but the subtotal is " + money(invoice.subtotal).toFixed(2) + "."
      );
    }
    var expectedTax = money(money(invoice.subtotal) * (invoice.taxRate || 0));
    if (Math.abs(expectedTax - money(invoice.tax)) > 0.009 && invoice.taxRate) {
      mathIssues.push("Tax does not match the stated rate.");
    }
    if (Math.abs(money(invoice.subtotal) + money(invoice.tax) - money(invoice.total)) > 0.009) {
      mathIssues.push(
        "Subtotal " +
          money(invoice.subtotal).toFixed(2) +
          " + tax " +
          money(invoice.tax).toFixed(2) +
          " does not equal total " +
          money(invoice.total).toFixed(2) +
          "."
      );
    }
    results.push({
      id: "math",
      severity: mathIssues.length ? "fail" : "pass",
      title: mathIssues.length ? "Math does not add up" : "Math checks out",
      detail: mathIssues.length ? mathIssues.join(" ") : "Line totals, tax, and invoice total are consistent."
    });

    var vendor = vendorById(state, invoice.vendorId);
    var priceIssues = [];
    (invoice.lines || []).forEach(function (line) {
      var last = lastPrice(state, invoice, line.sku);
      var agreed = agreedPrice(vendor, line.sku);
      if (last && Math.abs(line.unit - last.price) > 0.009) {
        var pct = (((line.unit - last.price) / last.price) * 100).toFixed(1);
        priceIssues.push(
          line.desc +
            " is $" +
            money(line.unit).toFixed(2) +
            " vs $" +
            money(last.price).toFixed(2) +
            " on " +
            last.invoiceNumber +
            " (" +
            pct +
            "%)."
        );
      } else if (agreed != null && Math.abs(line.unit - agreed) > 0.009) {
        priceIssues.push(
          line.desc + " is $" + money(line.unit).toFixed(2) + " vs agreed price $" + money(agreed).toFixed(2) + "."
        );
      }
    });
    results.push({
      id: "price",
      severity: priceIssues.length ? "warn" : "pass",
      title: priceIssues.length ? "Price change vs last invoice or price list" : "Prices match history",
      detail: priceIssues.length ? priceIssues.join(" ") : "Unit prices match the last invoice and the agreed price list."
    });

    if (invoice.po) {
      var po = state.pos.filter(function (p) {
        return p.id === invoice.po;
      })[0];
      var rcv = state.receipts.filter(function (r) {
        return r.poId === invoice.po;
      })[0];
      var matchIssues = [];
      if (!po) {
        matchIssues.push("PO " + invoice.po + " is not on file.");
      } else {
        (invoice.lines || []).forEach(function (line) {
          var poLine = (po.lines || []).filter(function (l) {
            return l.sku === line.sku;
          })[0];
          var rcvLine = rcv
            ? (rcv.lines || []).filter(function (l) {
                return l.sku === line.sku;
              })[0]
            : null;
          if (!poLine) matchIssues.push(line.desc + " is not on " + po.id + ".");
          else {
            if (line.qty > poLine.qty) matchIssues.push(line.desc + " billed qty " + line.qty + " exceeds PO qty " + poLine.qty + ".");
            if (Math.abs(line.unit - poLine.unit) > 0.009) {
              matchIssues.push(line.desc + " unit price differs from the PO.");
            }
          }
          if (!rcv) matchIssues.push("No receiving record for " + invoice.po + ".");
          else if (!rcvLine) matchIssues.push(line.desc + " has no receiving line.");
          else if (line.qty > rcvLine.qty) {
            matchIssues.push(
              line.desc + " billed qty " + line.qty + " but only " + rcvLine.qty + " were received (" + rcv.id + ")."
            );
          }
        });
      }
      results.push({
        id: "match",
        severity: matchIssues.length ? "fail" : "pass",
        title: matchIssues.length ? "3-way match failed" : "3-way match passed",
        detail: matchIssues.length
          ? matchIssues.join(" ")
          : "Invoice, PO " + invoice.po + ", and receiving record agree on quantity and price."
      });
    } else {
      results.push({
        id: "match",
        severity: "info",
        title: "No PO on this invoice",
        detail: "3-way match needs a purchase order and a receiving record. This bill can still be reviewed."
      });
    }

    if (vendor) {
      var bankChanged =
        (invoice.accountLast4 && invoice.accountLast4 !== vendor.accountLast4) ||
        (invoice.bankName && invoice.bankName !== vendor.bankName);
      results.push({
        id: "bank",
        severity: bankChanged ? "fail" : "pass",
        title: bankChanged ? "Vendor bank details changed" : "Bank details match the vendor record",
        detail: bankChanged
          ? "This invoice remits to " +
            invoice.bankName +
            " ···" +
            invoice.accountLast4 +
            ". The vendor record on file is " +
            vendor.bankName +
            " ···" +
            vendor.accountLast4 +
            ". Call the vendor using the phone number already on file before you approve payment."
          : "Remit-to bank matches " + vendor.bankName + " ···" + vendor.accountLast4 + "."
      });
    }

    return results;
  }

  function flags(state, invoice) {
    return run(state, invoice)
      .filter(function (r) {
        return r.severity === "fail" || r.severity === "warn";
      })
      .map(function (r) {
        return r.id;
      });
  }

  function requiredRole(state, amount) {
    var rules = state.rules.slice().sort(function (a, b) {
      return a.max - b.max;
    });
    for (var i = 0; i < rules.length; i++) {
      if (amount <= rules[i].max) return rules[i];
    }
    return rules[rules.length - 1];
  }

  global.PayProofChecks = {
    run: run,
    flags: flags,
    requiredRole: requiredRole,
    money: money,
    lastPrice: lastPrice
  };
})(window);
