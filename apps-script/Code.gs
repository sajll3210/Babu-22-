/**
 * Babu22 Automated Deposit & Withdraw Email Relay + Optional Google Sheets Ledger
 *
 * Works in TWO modes:
 *   Mode A (Recommended - Babu22 Full-Stack Relay):
 *     Create a standalone script at https://script.google.com, paste this code,
 *     and deploy as Web App (Execute as: Me, Who has access: Anyone).
 *     Add the Web App URL as GAS_WEBHOOK_URL in AI Studio Secrets.
 *     No Google Sheet is required for Mode A — Babu22 handles Postgres + Firestore
 *     balances, screenshots, withdrawals, and approval tokens, and uses this script
 *     to deliver Gmail notifications via MailApp.sendEmail.
 *
 *   Mode B (Google Sheets Ledger):
 *     Open a Google Sheet -> Extensions -> Apps Script, paste this code, and deploy.
 *     Sheets ("Deposits", "Withdrawals", "Balances") are auto-created on first use.
 */

const DEFAULT_ADMIN_EMAIL = ["khanmd1056", "gmail.com"].join("@");
const SHEET_DEPOSITS = "Deposits";
const SHEET_WITHDRAWALS = "Withdrawals";
const SHEET_BALANCES = "Balances";

function getAdminEmail_() {
  const props = PropertiesService.getScriptProperties();
  return (props.getProperty("ADMIN_EMAIL") || DEFAULT_ADMIN_EMAIL).trim();
}

function verifyWebhookSecret_(providedSecret) {
  const expected = (
    PropertiesService.getScriptProperties().getProperty("GAS_WEBHOOK_SECRET") || ""
  ).trim();
  if (!expected) return true;
  return String(providedSecret || "").trim() === expected;
}

function getOrCreateSheet_(sheetName, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error(
      "No active Google Spreadsheet bound to this script. Use Extensions -> Apps Script inside a Google Sheet for Sheet mode."
    );
  }
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    sheet.appendRow(headers);
  } else if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
  }
  return sheet;
}

function doPost(e) {
  try {
    const rawData = e.postData && e.postData.contents ? e.postData.contents : "{}";
    const data = JSON.parse(rawData);

    // Mode A: Server-side Email Relay for Babu22 (Deposit & Withdraw notifications)
    if (data.action === "send_email") {
      if (!verifyWebhookSecret_(data.secret)) {
        return jsonResponse({ success: false, message: "Unauthorized webhook secret" });
      }

      const rawTo = Array.isArray(data.to) ? data.to : [data.to || getAdminEmail_()];
      let cleanRecipients = rawTo
        .map(function (r) {
          return String(r || "").trim();
        })
        .filter(function (r) {
          return r.indexOf("@") !== -1;
        });

      if (cleanRecipients.length === 0) {
        cleanRecipients = [getAdminEmail_()];
      }

      MailApp.sendEmail({
        to: cleanRecipients.join(","),
        subject: String(data.subject || "Babu22 Notification"),
        htmlBody: String(data.htmlBody || ""),
        body: String(data.textBody || "")
      });

      return jsonResponse({
        success: true,
        emailId: "gas_" + Utilities.getUuid().slice(0, 8)
      });
    }

    // Mode B: Standalone Google Sheets Deposit & Withdraw endpoints
    if (data.action === "create_deposit") {
      return handleCreateDeposit(data);
    }

    if (data.action === "create_withdraw") {
      return handleCreateWithdraw(data);
    }

    return jsonResponse({ success: false, message: "Invalid action" });
  } catch (err) {
    return jsonResponse({ success: false, message: err.message });
  }
}

function doGet(e) {
  try {
    const params = e.parameter || {};
    const action = String(params.action || "");

    if (
      action === "approve_deposit" ||
      action === "reject_deposit" ||
      action === "approve_withdraw" ||
      action === "reject_withdraw"
    ) {
      if (String(params.confirm || "") !== "1") {
        const confirmUrl =
          ScriptApp.getService().getUrl() +
          "?action=" +
          encodeURIComponent(action) +
          "&requestId=" +
          encodeURIComponent(params.requestId || "") +
          "&token=" +
          encodeURIComponent(params.token || "") +
          "&confirm=1";

        const isReject = action.indexOf("reject_") === 0;
        const label = action.replace("_", " ").toUpperCase();
        return HtmlService.createHtmlOutput(
          '<div style="font-family:Arial,sans-serif;max-width:480px;margin:40px auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;text-align:center;">' +
            "<h2>Confirm " +
            label +
            "</h2>" +
            "<p>Request ID: <strong>" +
            escapeHtml_(params.requestId || "") +
            "</strong></p>" +
            '<a href="' +
            confirmUrl +
            '" style="display:inline-block;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;color:#fff;background:' +
            (isReject ? "#e11d48" : "#16a34a") +
            ';">' +
            "CONFIRM " +
            label +
            "</a>" +
            "</div>"
        );
      }

      if (action === "approve_deposit") return handleApproveDeposit(params.requestId, params.token);
      if (action === "reject_deposit") return handleRejectDeposit(params.requestId, params.token);
      if (action === "approve_withdraw") return handleApproveWithdraw(params.requestId, params.token);
      if (action === "reject_withdraw") return handleRejectWithdraw(params.requestId, params.token);
    }

    if (action === "get_balance") {
      const userId = String(params.userId || "").trim();
      if (!userId) {
        return jsonResponse({ success: false, message: "userId is required" });
      }
      return jsonResponse({ success: true, userId: userId, balance: getUserBalance(userId) });
    }

    return HtmlService.createHtmlOutput("<h3>Babu22 Apps Script Backend is running.</h3>");
  } catch (err) {
    return jsonResponse({ success: false, message: err.message });
  }
}

function handleCreateDeposit(data) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const userId = String(data.userId || "").trim();
    const method = String(data.method || "").trim();
    const amount = Number(data.amount);
    const transactionId = String(data.transactionId || "").trim().toUpperCase();

    if (!userId || !method || !transactionId || isNaN(amount) || amount <= 0) {
      return jsonResponse({ success: false, message: "সব তথ্য সঠিকভাবে দিন।" });
    }

    const sheet = getOrCreateSheet_(SHEET_DEPOSITS, [
      "RequestID",
      "UserID",
      "Method",
      "Amount",
      "TransactionID",
      "Status",
      "Token",
      "CreatedAt",
      "ReviewedAt"
    ]);
    const existingRows = sheet.getDataRange().getValues();
    for (let i = 1; i < existingRows.length; i++) {
      if (String(existingRows[i][4] || "").trim().toUpperCase() === transactionId) {
        return jsonResponse({
          success: false,
          message: "এই Transaction ID ইতিমধ্যেই ব্যবহার হয়েছে!"
        });
      }
    }

    const requestId = "DEP_" + Utilities.getUuid().slice(0, 8).toUpperCase();
    const token = Utilities.getUuid().replace(/-/g, "");
    const now = new Date();

    sheet.appendRow([
      requestId,
      userId,
      method,
      amount,
      transactionId,
      "Pending",
      token,
      now,
      ""
    ]);

    const webAppUrl = ScriptApp.getService().getUrl();
    const approveUrl =
      webAppUrl +
      "?action=approve_deposit&requestId=" +
      encodeURIComponent(requestId) +
      "&token=" +
      encodeURIComponent(token);
    const rejectUrl =
      webAppUrl +
      "?action=reject_deposit&requestId=" +
      encodeURIComponent(requestId) +
      "&token=" +
      encodeURIComponent(token);

    MailApp.sendEmail({
      to: getAdminEmail_(),
      subject: "[Deposit Pending] BDT " + amount + " (" + method + ")",
      htmlBody:
        '<div style="font-family:Arial,sans-serif;line-height:1.6;color:#222;">' +
        "<h2>নতুন ডিপোজিট রিকোয়েস্ট এসেছে</h2>" +
        "<p><strong>Request ID:</strong> " +
        escapeHtml_(requestId) +
        "</p>" +
        "<p><strong>User ID:</strong> " +
        escapeHtml_(userId) +
        "</p>" +
        "<p><strong>Payment Method:</strong> " +
        escapeHtml_(method) +
        "</p>" +
        "<p><strong>Amount:</strong> BDT " +
        amount +
        "</p>" +
        "<p><strong>Transaction ID:</strong> " +
        escapeHtml_(transactionId) +
        "</p>" +
        "<p><strong>Date:</strong> " +
        now.toISOString() +
        "</p><br/>" +
        '<a href="' +
        approveUrl +
        '" style="display:inline-block;padding:12px 22px;background:#16a34a;color:#fff;text-decoration:none;border-radius:6px;font-weight:bold;margin-right:8px;">APPROVE DEPOSIT</a>' +
        '<a href="' +
        rejectUrl +
        '" style="display:inline-block;padding:12px 22px;background:#e11d48;color:#fff;text-decoration:none;border-radius:6px;font-weight:bold;">REJECT DEPOSIT</a>' +
        "</div>"
    });

    return jsonResponse({
      success: true,
      requestId: requestId,
      status: "Pending",
      message: "ডিপোজিট রিকোয়েস্ট জমা হয়েছে। অ্যাপ্রুভ হলে ব্যালেন্স যোগ হবে।"
    });
  } finally {
    lock.releaseLock();
  }
}

function handleCreateWithdraw(data) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const userId = String(data.userId || "").trim();
    const method = String(data.method || "").trim();
    const amount = Number(data.amount);
    const accountNumber = String(data.accountNumber || "").trim();

    if (!userId || !method || !accountNumber || isNaN(amount) || amount <= 0) {
      return jsonResponse({ success: false, message: "সব তথ্য সঠিকভাবে দিন।" });
    }

    const currentBal = getUserBalance(userId);
    if (currentBal < amount) {
      return jsonResponse({ success: false, message: "পর্যাপ্ত ব্যালেন্স নেই!" });
    }

    const newBalance = updateUserBalance_(userId, -amount);
    const sheet = getOrCreateSheet_(SHEET_WITHDRAWALS, [
      "RequestID",
      "UserID",
      "Method",
      "Amount",
      "AccountNumber",
      "Status",
      "Token",
      "CreatedAt",
      "ReviewedAt"
    ]);
    const requestId = "WTH_" + Utilities.getUuid().slice(0, 8).toUpperCase();
    const token = Utilities.getUuid().replace(/-/g, "");
    const now = new Date();

    sheet.appendRow([
      requestId,
      userId,
      method,
      amount,
      accountNumber,
      "Pending",
      token,
      now,
      ""
    ]);

    const webAppUrl = ScriptApp.getService().getUrl();
    const approveUrl =
      webAppUrl +
      "?action=approve_withdraw&requestId=" +
      encodeURIComponent(requestId) +
      "&token=" +
      encodeURIComponent(token);
    const rejectUrl =
      webAppUrl +
      "?action=reject_withdraw&requestId=" +
      encodeURIComponent(requestId) +
      "&token=" +
      encodeURIComponent(token);

    MailApp.sendEmail({
      to: getAdminEmail_(),
      subject: "[Withdrawal Pending] BDT " + amount + " (" + method + ")",
      htmlBody:
        '<div style="font-family:Arial,sans-serif;line-height:1.6;color:#222;">' +
        "<h2>নতুন উইথড্র রিকোয়েস্ট এসেছে</h2>" +
        "<p><strong>Request ID:</strong> " +
        escapeHtml_(requestId) +
        "</p>" +
        "<p><strong>User ID:</strong> " +
        escapeHtml_(userId) +
        "</p>" +
        "<p><strong>Payout Method:</strong> " +
        escapeHtml_(method) +
        "</p>" +
        "<p><strong>Amount:</strong> BDT " +
        amount +
        "</p>" +
        "<p><strong>Account Number:</strong> " +
        escapeHtml_(accountNumber) +
        "</p>" +
        "<p><strong>Date:</strong> " +
        now.toISOString() +
        "</p><br/>" +
        '<a href="' +
        approveUrl +
        '" style="display:inline-block;padding:12px 22px;background:#16a34a;color:#fff;text-decoration:none;border-radius:6px;font-weight:bold;margin-right:8px;">APPROVE WITHDRAWAL</a>' +
        '<a href="' +
        rejectUrl +
        '" style="display:inline-block;padding:12px 22px;background:#e11d48;color:#fff;text-decoration:none;border-radius:6px;font-weight:bold;">REJECT & REFUND</a>' +
        "</div>"
    });

    return jsonResponse({
      success: true,
      requestId: requestId,
      status: "Pending",
      newBalance: newBalance,
      message: "উইথড্র আবেদন জমা হয়েছে।"
    });
  } finally {
    lock.releaseLock();
  }
}

function handleApproveDeposit(requestId, token) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (!requestId || !token) return HtmlService.createHtmlOutput("<h3>Invalid approval link.</h3>");
    const sheet = getOrCreateSheet_(SHEET_DEPOSITS, [
      "RequestID",
      "UserID",
      "Method",
      "Amount",
      "TransactionID",
      "Status",
      "Token",
      "CreatedAt",
      "ReviewedAt"
    ]);
    const values = sheet.getDataRange().getValues();

    for (let i = 1; i < values.length; i++) {
      if (String(values[i][0]) === requestId) {
        if (!values[i][6] || String(values[i][6]) !== token) {
          return HtmlService.createHtmlOutput(
            "<h3>Security token mismatch or already used.</h3>"
          );
        }
        if (String(values[i][5]) !== "Pending") {
          return HtmlService.createHtmlOutput(
            "<h3>Already processed (" + escapeHtml_(values[i][5]) + ").</h3>"
          );
        }
        const amount = Number(values[i][3]);
        const userId = String(values[i][1]);
        sheet.getRange(i + 1, 6).setValue("Approved");
        sheet.getRange(i + 1, 7).setValue("");
        sheet.getRange(i + 1, 9).setValue(new Date());
        const newBalance = updateUserBalance_(userId, amount);

        return HtmlService.createHtmlOutput(
          '<div style="font-family:Arial,sans-serif;padding:20px;">' +
            '<h2 style="color:#16a34a;">Deposit Approved!</h2>' +
            "<p><strong>Request ID:</strong> " +
            escapeHtml_(requestId) +
            "</p>" +
            "<p><strong>User ID:</strong> " +
            escapeHtml_(userId) +
            "</p>" +
            "<p><strong>Added Amount:</strong> " +
            amount +
            "</p>" +
            "<p><strong>Updated Balance:</strong> " +
            newBalance +
            "</p>" +
            "</div>"
        );
      }
    }
    return HtmlService.createHtmlOutput("<h3>Deposit request not found.</h3>");
  } finally {
    lock.releaseLock();
  }
}

function handleRejectDeposit(requestId, token) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (!requestId || !token) return HtmlService.createHtmlOutput("<h3>Invalid rejection link.</h3>");
    const sheet = getOrCreateSheet_(SHEET_DEPOSITS, [
      "RequestID",
      "UserID",
      "Method",
      "Amount",
      "TransactionID",
      "Status",
      "Token",
      "CreatedAt",
      "ReviewedAt"
    ]);
    const values = sheet.getDataRange().getValues();

    for (let i = 1; i < values.length; i++) {
      if (String(values[i][0]) === requestId) {
        if (!values[i][6] || String(values[i][6]) !== token) {
          return HtmlService.createHtmlOutput(
            "<h3>Security token mismatch or already used.</h3>"
          );
        }
        if (String(values[i][5]) !== "Pending") {
          return HtmlService.createHtmlOutput(
            "<h3>Already processed (" + escapeHtml_(values[i][5]) + ").</h3>"
          );
        }
        sheet.getRange(i + 1, 6).setValue("Rejected");
        sheet.getRange(i + 1, 7).setValue("");
        sheet.getRange(i + 1, 9).setValue(new Date());
        return HtmlService.createHtmlOutput(
          '<h2 style="color:#e11d48;font-family:Arial,sans-serif;">Deposit Rejected.</h2>'
        );
      }
    }
    return HtmlService.createHtmlOutput("<h3>Deposit request not found.</h3>");
  } finally {
    lock.releaseLock();
  }
}

function handleApproveWithdraw(requestId, token) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (!requestId || !token) return HtmlService.createHtmlOutput("<h3>Invalid approval link.</h3>");
    const sheet = getOrCreateSheet_(SHEET_WITHDRAWALS, [
      "RequestID",
      "UserID",
      "Method",
      "Amount",
      "AccountNumber",
      "Status",
      "Token",
      "CreatedAt",
      "ReviewedAt"
    ]);
    const values = sheet.getDataRange().getValues();

    for (let i = 1; i < values.length; i++) {
      if (String(values[i][0]) === requestId) {
        if (!values[i][6] || String(values[i][6]) !== token) {
          return HtmlService.createHtmlOutput(
            "<h3>Security token mismatch or already used.</h3>"
          );
        }
        if (String(values[i][5]) !== "Pending") {
          return HtmlService.createHtmlOutput(
            "<h3>Already processed (" + escapeHtml_(values[i][5]) + ").</h3>"
          );
        }
        sheet.getRange(i + 1, 6).setValue("Completed");
        sheet.getRange(i + 1, 7).setValue("");
        sheet.getRange(i + 1, 9).setValue(new Date());
        return HtmlService.createHtmlOutput(
          '<h2 style="color:#16a34a;font-family:Arial,sans-serif;">Withdrawal Marked Completed!</h2>'
        );
      }
    }
    return HtmlService.createHtmlOutput("<h3>Withdrawal request not found.</h3>");
  } finally {
    lock.releaseLock();
  }
}

function handleRejectWithdraw(requestId, token) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (!requestId || !token) return HtmlService.createHtmlOutput("<h3>Invalid rejection link.</h3>");
    const sheet = getOrCreateSheet_(SHEET_WITHDRAWALS, [
      "RequestID",
      "UserID",
      "Method",
      "Amount",
      "AccountNumber",
      "Status",
      "Token",
      "CreatedAt",
      "ReviewedAt"
    ]);
    const values = sheet.getDataRange().getValues();

    for (let i = 1; i < values.length; i++) {
      if (String(values[i][0]) === requestId) {
        if (!values[i][6] || String(values[i][6]) !== token) {
          return HtmlService.createHtmlOutput(
            "<h3>Security token mismatch or already used.</h3>"
          );
        }
        if (String(values[i][5]) !== "Pending") {
          return HtmlService.createHtmlOutput(
            "<h3>Already processed (" + escapeHtml_(values[i][5]) + ").</h3>"
          );
        }
        const amount = Number(values[i][3]);
        const userId = String(values[i][1]);
        sheet.getRange(i + 1, 6).setValue("Rejected");
        sheet.getRange(i + 1, 7).setValue("");
        sheet.getRange(i + 1, 9).setValue(new Date());
        const newBalance = updateUserBalance_(userId, amount);
        return HtmlService.createHtmlOutput(
          '<h2 style="color:#e11d48;font-family:Arial,sans-serif;">Withdrawal Rejected & Refunded!</h2>' +
            "<p>Refunded BDT " +
            amount +
            " to " +
            escapeHtml_(userId) +
            ". Updated Balance: " +
            newBalance +
            "</p>"
        );
      }
    }
    return HtmlService.createHtmlOutput("<h3>Withdrawal request not found.</h3>");
  } finally {
    lock.releaseLock();
  }
}

function getUserBalance(userId) {
  const sheet = getOrCreateSheet_(SHEET_BALANCES, ["UserID", "Balance", "UpdatedAt"]);
  const values = sheet.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][0]) === userId) {
      return Number(values[i][1]) || 0;
    }
  }
  return 0;
}

function updateUserBalance_(userId, delta) {
  const sheet = getOrCreateSheet_(SHEET_BALANCES, ["UserID", "Balance", "UpdatedAt"]);
  const values = sheet.getDataRange().getValues();
  const now = new Date();
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][0]) === userId) {
      const currentBal = Number(values[i][1]) || 0;
      const updatedBal = Math.max(0, currentBal + Number(delta));
      sheet.getRange(i + 1, 2).setValue(updatedBal);
      sheet.getRange(i + 1, 3).setValue(now);
      return updatedBal;
    }
  }
  const initialBal = Math.max(0, Number(delta));
  sheet.appendRow([userId, initialBal, now]);
  return initialBal;
}

function escapeHtml_(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
