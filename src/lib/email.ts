import { Resend } from 'resend';
import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';

const DEFAULT_DESIGNATED_ADMIN_EMAIL = ['khanmd1056', 'gmail.com'].join('@');

export interface DepositEmailPayload {
  requestId: string;
  username: string;
  userId: string;
  userEmail: string;
  amount: number;
  paymentMethod: string;
  senderNumber: string;
  transactionId: string;
  screenshotUrl: string;
  createdAtIso: string;
  approveUrl: string;
  rejectUrl: string;
  expiresAtIso: string;
}

export interface WithdrawalEmailPayload {
  requestId: string;
  username: string;
  userId: string;
  userEmail: string;
  amount: number;
  paymentMethod: string;
  accountNumber: string;
  createdAtIso: string;
  approveUrl: string;
  rejectUrl: string;
  expiresAtIso: string;
}

export interface UserDecisionEmailPayload {
  userEmail: string;
  username: string;
  requestId: string;
  amount: number;
  paymentMethod: string;
  transactionId: string;
  decision: 'approved' | 'rejected';
  rejectionReason?: string;
  reviewedAtIso: string;
}

export interface UserWithdrawalDecisionEmailPayload {
  userEmail: string;
  username: string;
  requestId: string;
  amount: number;
  paymentMethod: string;
  accountNumber: string;
  decision: 'completed' | 'rejected';
  rejectionReason?: string;
  processedAtIso: string;
}

export interface EmailSendResult {
  sent: boolean;
  configured: boolean;
  provider: 'resend' | 'smtp' | 'apps_script' | 'none';
  emailId?: string;
  reason?: string;
}

export function getConfiguredAdminEmail(): string {
  const raw = (process.env.ADMIN_EMAIL || '').trim();
  const first = raw.split(',')[0]?.trim() || '';
  if (!first || first.toUpperCase().includes('YOUR_ADMIN_EMAIL') || !first.includes('@')) {
    return DEFAULT_DESIGNATED_ADMIN_EMAIL;
  }
  return first;
}

function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

function isResendConfigured(): boolean {
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  return Boolean(
    apiKey && apiKey !== 're_YOUR_RESEND_API_KEY' && !apiKey.includes('YOUR_RESEND')
  );
}

function isAppsScriptConfigured(): boolean {
  const url = (process.env.GAS_WEBHOOK_URL || '').trim();
  return Boolean(url && url.startsWith('https://script.google.com/'));
}

export function isEmailServiceConfigured(): boolean {
  return isResendConfigured() || isSmtpConfigured() || isAppsScriptConfigured();
}

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatReadableTimestamp(iso: string): string {
  try {
    const dt = new Date(iso);
    const dhaka = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Dhaka',
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).format(dt);
    return `${dhaka} (Asia/Dhaka)`;
  } catch {
    return iso;
  }
}

function resolveLocalScreenshotBuffer(
  screenshotUrl: string
): { filename: string; content: Buffer; contentType: string } | null {
  try {
    if (!screenshotUrl) return null;
    const match = screenshotUrl.match(/\/uploads\/screenshots\/([a-zA-Z0-9._-]+)$/);
    if (!match) return null;
    const filePath = path.resolve(process.cwd(), 'uploads', 'screenshots', match[1]);
    if (!fs.existsSync(filePath)) return null;
    const ext = path.extname(match[1]).toLowerCase();
    const contentType =
      ext === '.png'
        ? 'image/png'
        : ext === '.webp'
        ? 'image/webp'
        : ext === '.gif'
        ? 'image/gif'
        : 'image/jpeg';
    return {
      filename: match[1],
      content: fs.readFileSync(filePath),
      contentType,
    };
  } catch {
    return null;
  }
}

async function dispatchEmail(params: {
  to: string[];
  subject: string;
  html: string;
  text: string;
  attachments?: Array<{
    filename: string;
    content: Buffer;
    contentType?: string;
    contentId?: string;
  }>;
}): Promise<EmailSendResult> {
  const fromEmail = (
    process.env.RESEND_FROM_EMAIL ||
    process.env.SMTP_FROM ||
    'Babu22 Security <onboarding@resend.dev>'
  ).trim();

  if (isResendConfigured()) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY!.trim());
      const { data, error } = await resend.emails.send({
        from: fromEmail,
        to: params.to,
        subject: params.subject,
        html: params.html,
        text: params.text,
        attachments: params.attachments?.map((att) => ({
          filename: att.filename,
          content: att.content,
          contentId: att.contentId,
        })),
      });

      if (error) {
        return {
          sent: false,
          configured: true,
          provider: 'resend',
          reason: error.message || 'Email delivery failed.',
        };
      }

      return {
        sent: true,
        configured: true,
        provider: 'resend',
        emailId: data?.id,
      };
    } catch (err: any) {
      return {
        sent: false,
        configured: true,
        provider: 'resend',
        reason: err?.message || 'Unexpected Resend delivery error.',
      };
    }
  }

  if (isSmtpConfigured()) {
    try {
      const port = Number(process.env.SMTP_PORT || 587);
      const secure = process.env.SMTP_SECURE === 'true' || port === 465;

      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST!.trim(),
        port,
        secure,
        auth: {
          user: process.env.SMTP_USER!.trim(),
          pass: process.env.SMTP_PASS!.trim(),
        },
      });

      const info = await transporter.sendMail({
        from: fromEmail,
        to: params.to.join(', '),
        subject: params.subject,
        html: params.html,
        text: params.text,
        attachments: params.attachments?.map((att) => ({
          filename: att.filename,
          content: att.content,
          contentType: att.contentType,
          cid: att.contentId,
        })),
      });

      return {
        sent: true,
        configured: true,
        provider: 'smtp',
        emailId: info.messageId,
      };
    } catch (err: any) {
      return {
        sent: false,
        configured: true,
        provider: 'smtp',
        reason: err?.message || 'Unexpected SMTP delivery error.',
      };
    }
  }

  if (isAppsScriptConfigured()) {
    try {
      const webhookUrl = process.env.GAS_WEBHOOK_URL!.trim();
      const webhookSecret = (process.env.GAS_WEBHOOK_SECRET || '').trim();
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'send_email',
          secret: webhookSecret,
          to: params.to,
          subject: params.subject,
          htmlBody: params.html,
          textBody: params.text,
        }),
      });

      const rawText = await res.text();
      if (
        res.url.includes('accounts.google.com') ||
        rawText.includes('accounts.google.com/v3/signin')
      ) {
        return {
          sent: false,
          configured: true,
          provider: 'apps_script',
          reason:
            'Apps Script Web App requires "Who has access: Anyone" in deployment settings.',
        };
      }

      let parsed: any = null;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = null;
      }

      if (!res.ok || !parsed || parsed.success !== true) {
        return {
          sent: false,
          configured: true,
          provider: 'apps_script',
          reason:
            parsed?.message ||
            `Apps Script relay did not confirm delivery (HTTP ${res.status}).`,
        };
      }

      return {
        sent: true,
        configured: true,
        provider: 'apps_script',
        emailId: parsed.emailId || `gas_${Date.now()}`,
      };
    } catch (err: any) {
      return {
        sent: false,
        configured: true,
        provider: 'apps_script',
        reason: err?.message || 'Unexpected Google Apps Script relay error.',
      };
    }
  }

  return {
    sent: false,
    configured: false,
    provider: 'none',
    reason: 'Email delivery service awaiting server secret configuration.',
  };
}

export async function sendAdminDepositNotification(
  payload: DepositEmailPayload
): Promise<EmailSendResult> {
  const adminEmail = getConfiguredAdminEmail();
  const formattedDateTime = formatReadableTimestamp(payload.createdAtIso);
  const localAttachment = resolveLocalScreenshotBuffer(payload.screenshotUrl);
  const useInlineCid = Boolean(
    localAttachment && (isResendConfigured() || isSmtpConfigured())
  );
  const imgSrc = useInlineCid ? 'cid:payment-screenshot' : payload.screenshotUrl;

  const attachments =
    useInlineCid && localAttachment
      ? [
          {
            filename: localAttachment.filename,
            content: localAttachment.content,
            contentType: localAttachment.contentType,
            contentId: 'payment-screenshot',
          },
        ]
      : undefined;

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; max-width: 640px; margin: 0 auto; background: #090d16; color: #f8fafc; padding: 28px; border-radius: 18px; border: 1px solid #1e293b;">
      <div style="border-bottom: 1px solid #1e293b; padding-bottom: 16px; margin-bottom: 20px;">
        <span style="display: inline-block; background: #451a03; color: #fbbf24; border: 1px solid #d97706; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; padding: 4px 10px; border-radius: 6px;">
          Deposit · Email-Only Approval
        </span>
        <h2 style="color: #ffffff; margin: 12px 0 4px; font-size: 20px;">Deposit Request Pending Verification</h2>
        <p style="color: #94a3b8; font-size: 13px; margin: 0;">
          Verify the payment details and screenshot below. User balance remains unchanged until approved.
        </p>
      </div>

      <div style="background: #020617; border: 1px solid #1e293b; border-radius: 14px; padding: 16px; margin-bottom: 20px; text-align: center;">
        <div style="font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.08em;">Requested Deposit Amount</div>
        <div style="font-size: 30px; font-weight: 900; color: #34d399; font-family: monospace; margin-top: 4px;">
          BDT ${Number(payload.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
        </div>
      </div>

      <table style="width: 100%; border-collapse: collapse; margin: 16px 0; background: #0f172a; border-radius: 12px; overflow: hidden; border: 1px solid #1e293b;">
        <tr><td style="padding: 10px 14px; color: #94a3b8; font-size: 13px; border-bottom: 1px solid #1e293b;">Deposit Request ID</td><td style="padding: 10px 14px; font-family: monospace; font-size: 13px; color: #fbbf24; font-weight: 700; border-bottom: 1px solid #1e293b;">${escapeHtml(payload.requestId)}</td></tr>
        <tr><td style="padding: 10px 14px; color: #94a3b8; font-size: 13px; border-bottom: 1px solid #1e293b;">Username</td><td style="padding: 10px 14px; font-size: 13px; color: #f8fafc; font-weight: 600; border-bottom: 1px solid #1e293b;">${escapeHtml(payload.username)}</td></tr>
        <tr><td style="padding: 10px 14px; color: #94a3b8; font-size: 13px; border-bottom: 1px solid #1e293b;">User UID</td><td style="padding: 10px 14px; font-family: monospace; font-size: 12px; color: #cbd5e1; border-bottom: 1px solid #1e293b;">${escapeHtml(payload.userId)}</td></tr>
        <tr><td style="padding: 10px 14px; color: #94a3b8; font-size: 13px; border-bottom: 1px solid #1e293b;">Amount</td><td style="padding: 10px 14px; font-family: monospace; font-size: 14px; font-weight: 700; color: #34d399; border-bottom: 1px solid #1e293b;">BDT ${Number(payload.amount).toLocaleString('en-US')}</td></tr>
        <tr><td style="padding: 10px 14px; color: #94a3b8; font-size: 13px; border-bottom: 1px solid #1e293b;">Payment Method</td><td style="padding: 10px 14px; text-transform: uppercase; font-size: 13px; font-weight: 700; color: #38bdf8; border-bottom: 1px solid #1e293b;">${escapeHtml(payload.paymentMethod)}</td></tr>
        <tr><td style="padding: 10px 14px; color: #94a3b8; font-size: 13px; border-bottom: 1px solid #1e293b;">Sender Number</td><td style="padding: 10px 14px; font-family: monospace; font-size: 13px; color: #f8fafc; border-bottom: 1px solid #1e293b;">${escapeHtml(payload.senderNumber)}</td></tr>
        <tr><td style="padding: 10px 14px; color: #94a3b8; font-size: 13px; border-bottom: 1px solid #1e293b;">Transaction ID</td><td style="padding: 10px 14px; font-family: monospace; font-size: 14px; font-weight: 700; color: #fbbf24; border-bottom: 1px solid #1e293b;">${escapeHtml(payload.transactionId)}</td></tr>
        <tr><td style="padding: 10px 14px; color: #94a3b8; font-size: 13px;">Request Date &amp; Time</td><td style="padding: 10px 14px; font-size: 13px; color: #e2e8f0;">${escapeHtml(formattedDateTime)}</td></tr>
      </table>

      ${
        payload.screenshotUrl
          ? `
        <div style="margin: 20px 0; background: #0f172a; border: 1px solid #1e293b; border-radius: 12px; padding: 14px;">
          <div style="font-size: 12px; font-weight: 700; color: #cbd5e1; margin-bottom: 10px;">Payment Screenshot</div>
          <a href="${escapeHtml(payload.screenshotUrl)}" target="_blank" rel="noopener noreferrer">
            <img src="${escapeHtml(imgSrc)}" alt="Payment Screenshot" style="max-width: 100%; max-height: 360px; border-radius: 8px; border: 1px solid #334155; display: block; margin: 0 auto;" />
          </a>
          <div style="text-align: center; margin-top: 8px;">
            <a href="${escapeHtml(payload.screenshotUrl)}" style="color: #38bdf8; font-size: 12px; text-decoration: underline;">Open Full Screenshot</a>
          </div>
        </div>
      `
          : ''
      }

      <table style="width: 100%; border-collapse: separate; border-spacing: 10px 0; margin: 24px 0 16px;">
        <tr>
          <td style="width: 50%; text-align: center;">
            <a href="${escapeHtml(payload.approveUrl)}" style="display: block; background: #10b981; color: #022c22; font-weight: 900; text-decoration: none; padding: 14px 18px; border-radius: 10px; font-size: 14px; letter-spacing: 0.03em;">
              APPROVE DEPOSIT
            </a>
          </td>
          <td style="width: 50%; text-align: center;">
            <a href="${escapeHtml(payload.rejectUrl)}" style="display: block; background: #e11d48; color: #ffffff; font-weight: 900; text-decoration: none; padding: 14px 18px; border-radius: 10px; font-size: 14px; letter-spacing: 0.03em;">
              REJECT DEPOSIT
            </a>
          </td>
        </tr>
      </table>

      <div style="background: #020617; border: 1px solid #1e293b; border-radius: 10px; padding: 12px; color: #94a3b8; font-size: 12px; line-height: 1.5;">
        <strong style="color: #fbbf24;">Security Notice:</strong> Clicking these buttons opens a standalone confirmation page requiring Google Sign-In with the authorized admin account. Single-use tokens expire in <strong>30 minutes</strong> (${escapeHtml(formatReadableTimestamp(payload.expiresAtIso))}).
      </div>
    </div>
  `;

  const text = [
    'Deposit Request Pending Verification',
    `Deposit Request ID: ${payload.requestId}`,
    `Username: ${payload.username}`,
    `User UID: ${payload.userId}`,
    `Amount: BDT ${payload.amount}`,
    `Payment Method: ${payload.paymentMethod.toUpperCase()}`,
    `Sender Number: ${payload.senderNumber}`,
    `Transaction ID: ${payload.transactionId}`,
    `Payment Screenshot: ${payload.screenshotUrl || 'N/A'}`,
    `Request Date & Time: ${formattedDateTime}`,
    '',
    `APPROVE DEPOSIT: ${payload.approveUrl}`,
    `REJECT DEPOSIT: ${payload.rejectUrl}`,
  ].join('\n');

  return dispatchEmail({
    to: [adminEmail],
    subject: `[Deposit Pending] BDT ${payload.amount} · ${payload.paymentMethod.toUpperCase()} (${payload.transactionId})`,
    html,
    text,
    attachments,
  });
}

export async function sendAdminWithdrawalNotification(
  payload: WithdrawalEmailPayload
): Promise<EmailSendResult> {
  const adminEmail = getConfiguredAdminEmail();
  const formattedDateTime = formatReadableTimestamp(payload.createdAtIso);

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; max-width: 640px; margin: 0 auto; background: #090d16; color: #f8fafc; padding: 28px; border-radius: 18px; border: 1px solid #1e293b;">
      <div style="border-bottom: 1px solid #1e293b; padding-bottom: 16px; margin-bottom: 20px;">
        <span style="display: inline-block; background: #064e3b; color: #34d399; border: 1px solid #10b981; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; padding: 4px 10px; border-radius: 6px;">
          Withdrawal · Email-Only Approval
        </span>
        <h2 style="color: #ffffff; margin: 12px 0 4px; font-size: 20px;">Withdrawal Payout Request Pending</h2>
        <p style="color: #94a3b8; font-size: 13px; margin: 0;">
          Requested amount has been reserved from user balance. Approve after sending payout, or reject to refund user balance.
        </p>
      </div>

      <div style="background: #020617; border: 1px solid #1e293b; border-radius: 14px; padding: 16px; margin-bottom: 20px; text-align: center;">
        <div style="font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.08em;">Requested Payout Amount</div>
        <div style="font-size: 30px; font-weight: 900; color: #fbbf24; font-family: monospace; margin-top: 4px;">
          BDT ${Number(payload.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
        </div>
      </div>

      <table style="width: 100%; border-collapse: collapse; margin: 16px 0; background: #0f172a; border-radius: 12px; overflow: hidden; border: 1px solid #1e293b;">
        <tr><td style="padding: 10px 14px; color: #94a3b8; font-size: 13px; border-bottom: 1px solid #1e293b;">Withdrawal Request ID</td><td style="padding: 10px 14px; font-family: monospace; font-size: 13px; color: #fbbf24; font-weight: 700; border-bottom: 1px solid #1e293b;">${escapeHtml(payload.requestId)}</td></tr>
        <tr><td style="padding: 10px 14px; color: #94a3b8; font-size: 13px; border-bottom: 1px solid #1e293b;">Username</td><td style="padding: 10px 14px; font-size: 13px; color: #f8fafc; font-weight: 600; border-bottom: 1px solid #1e293b;">${escapeHtml(payload.username)}</td></tr>
        <tr><td style="padding: 10px 14px; color: #94a3b8; font-size: 13px; border-bottom: 1px solid #1e293b;">User UID</td><td style="padding: 10px 14px; font-family: monospace; font-size: 12px; color: #cbd5e1; border-bottom: 1px solid #1e293b;">${escapeHtml(payload.userId)}</td></tr>
        <tr><td style="padding: 10px 14px; color: #94a3b8; font-size: 13px; border-bottom: 1px solid #1e293b;">Payout Method</td><td style="padding: 10px 14px; text-transform: uppercase; font-size: 13px; font-weight: 700; color: #38bdf8; border-bottom: 1px solid #1e293b;">${escapeHtml(payload.paymentMethod)}</td></tr>
        <tr><td style="padding: 10px 14px; color: #94a3b8; font-size: 13px; border-bottom: 1px solid #1e293b;">Recipient Account Number</td><td style="padding: 10px 14px; font-family: monospace; font-size: 14px; font-weight: 700; color: #ffffff; border-bottom: 1px solid #1e293b;">${escapeHtml(payload.accountNumber)}</td></tr>
        <tr><td style="padding: 10px 14px; color: #94a3b8; font-size: 13px;">Request Date &amp; Time</td><td style="padding: 10px 14px; font-size: 13px; color: #e2e8f0;">${escapeHtml(formattedDateTime)}</td></tr>
      </table>

      <table style="width: 100%; border-collapse: separate; border-spacing: 10px 0; margin: 24px 0 16px;">
        <tr>
          <td style="width: 50%; text-align: center;">
            <a href="${escapeHtml(payload.approveUrl)}" style="display: block; background: #10b981; color: #022c22; font-weight: 900; text-decoration: none; padding: 14px 18px; border-radius: 10px; font-size: 14px; letter-spacing: 0.03em;">
              APPROVE WITHDRAWAL
            </a>
          </td>
          <td style="width: 50%; text-align: center;">
            <a href="${escapeHtml(payload.rejectUrl)}" style="display: block; background: #e11d48; color: #ffffff; font-weight: 900; text-decoration: none; padding: 14px 18px; border-radius: 10px; font-size: 14px; letter-spacing: 0.03em;">
              REJECT &amp; REFUND
            </a>
          </td>
        </tr>
      </table>

      <div style="background: #020617; border: 1px solid #1e293b; border-radius: 10px; padding: 12px; color: #94a3b8; font-size: 12px; line-height: 1.5;">
        <strong style="color: #fbbf24;">Security Notice:</strong> Clicking these buttons opens a standalone confirmation page requiring Google Sign-In with the authorized admin account. Single-use tokens expire in <strong>30 minutes</strong> (${escapeHtml(formatReadableTimestamp(payload.expiresAtIso))}).
      </div>
    </div>
  `;

  const text = [
    'Withdrawal Payout Request Pending',
    `Withdrawal Request ID: ${payload.requestId}`,
    `Username: ${payload.username}`,
    `User UID: ${payload.userId}`,
    `Amount: BDT ${payload.amount}`,
    `Method: ${payload.paymentMethod.toUpperCase()}`,
    `Recipient Account: ${payload.accountNumber}`,
    `Request Date & Time: ${formattedDateTime}`,
    '',
    `APPROVE WITHDRAWAL: ${payload.approveUrl}`,
    `REJECT & REFUND: ${payload.rejectUrl}`,
  ].join('\n');

  return dispatchEmail({
    to: [adminEmail],
    subject: `[Withdrawal Pending] BDT ${payload.amount} · ${payload.paymentMethod.toUpperCase()} (${payload.accountNumber})`,
    html,
    text,
  });
}

export async function sendUserDepositDecisionEmail(
  payload: UserDecisionEmailPayload
): Promise<EmailSendResult> {
  const recipient = (payload.userEmail || '').trim().toLowerCase();
  if (
    !recipient ||
    !recipient.includes('@') ||
    recipient.endsWith('@babu22.local') ||
    recipient.endsWith('@babu22.vip')
  ) {
    return {
      sent: false,
      configured: isEmailServiceConfigured(),
      provider: 'none',
      reason: 'User does not have a real deliverable email address.',
    };
  }

  const isApproved = payload.decision === 'approved';
  const formattedTime = formatReadableTimestamp(payload.reviewedAtIso);

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; max-width: 580px; margin: 0 auto; background: #090d16; color: #f8fafc; padding: 26px; border-radius: 16px; border: 1px solid #1e293b;">
      <h2 style="color: ${isApproved ? '#34d399' : '#fb7185'}; margin-top: 0;">
        ${isApproved ? 'Deposit Approved & Credited' : 'Deposit Request Rejected'}
      </h2>
      <p style="color: #cbd5e1; font-size: 14px; line-height: 1.5;">
        Hello ${escapeHtml(payload.username)},<br/>
        ${
          isApproved
            ? `Your deposit of <strong>BDT ${Number(payload.amount).toLocaleString('en-US')}</strong> via <strong>${escapeHtml(payload.paymentMethod.toUpperCase())}</strong> has been approved and credited to your wallet.`
            : `Your deposit request of <strong>BDT ${Number(payload.amount).toLocaleString('en-US')}</strong> via <strong>${escapeHtml(payload.paymentMethod.toUpperCase())}</strong> could not be approved.`
        }
      </p>
      <table style="width: 100%; border-collapse: collapse; margin: 16px 0; background: #0f172a; border-radius: 10px; overflow: hidden;">
        <tr><td style="padding: 9px 12px; color: #94a3b8; border-bottom: 1px solid #1e293b;">Request ID</td><td style="padding: 9px 12px; font-family: monospace; color: #f8fafc; border-bottom: 1px solid #1e293b;">${escapeHtml(payload.requestId)}</td></tr>
        <tr><td style="padding: 9px 12px; color: #94a3b8; border-bottom: 1px solid #1e293b;">Amount</td><td style="padding: 9px 12px; font-family: monospace; font-weight: 700; color: ${isApproved ? '#34d399' : '#cbd5e1'}; border-bottom: 1px solid #1e293b;">BDT ${Number(payload.amount).toLocaleString('en-US')}</td></tr>
        <tr><td style="padding: 9px 12px; color: #94a3b8; border-bottom: 1px solid #1e293b;">Payment Method</td><td style="padding: 9px 12px; text-transform: uppercase; color: #38bdf8; border-bottom: 1px solid #1e293b;">${escapeHtml(payload.paymentMethod)}</td></tr>
        <tr><td style="padding: 9px 12px; color: #94a3b8; border-bottom: 1px solid #1e293b;">Transaction ID</td><td style="padding: 9px 12px; font-family: monospace; color: #fbbf24; border-bottom: 1px solid #1e293b;">${escapeHtml(payload.transactionId)}</td></tr>
        <tr><td style="padding: 9px 12px; color: #94a3b8;">Processed At</td><td style="padding: 9px 12px; color: #cbd5e1;">${escapeHtml(formattedTime)}</td></tr>
      </table>
    </div>
  `;

  return dispatchEmail({
    to: [recipient],
    subject: isApproved
      ? `[Approved] BDT ${payload.amount} credited to your Babu22 wallet (${payload.requestId})`
      : `[Rejected] Deposit request ${payload.requestId} update`,
    html,
    text: isApproved
      ? `Deposit Approved: BDT ${payload.amount} (${payload.requestId})`
      : `Deposit Rejected: BDT ${payload.amount} (${payload.requestId})`,
  });
}

export async function sendUserWithdrawalDecisionEmail(
  payload: UserWithdrawalDecisionEmailPayload
): Promise<EmailSendResult> {
  const recipient = (payload.userEmail || '').trim().toLowerCase();
  if (
    !recipient ||
    !recipient.includes('@') ||
    recipient.endsWith('@babu22.local') ||
    recipient.endsWith('@babu22.vip')
  ) {
    return {
      sent: false,
      configured: isEmailServiceConfigured(),
      provider: 'none',
      reason: 'User does not have a real deliverable email address.',
    };
  }

  const isCompleted = payload.decision === 'completed';
  const formattedTime = formatReadableTimestamp(payload.processedAtIso);

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; max-width: 580px; margin: 0 auto; background: #090d16; color: #f8fafc; padding: 26px; border-radius: 16px; border: 1px solid #1e293b;">
      <h2 style="color: ${isCompleted ? '#34d399' : '#fbbf24'}; margin-top: 0;">
        ${isCompleted ? 'Withdrawal Approved & Sent' : 'Withdrawal Rejected & Refunded'}
      </h2>
      <p style="color: #cbd5e1; font-size: 14px; line-height: 1.5;">
        Hello ${escapeHtml(payload.username)},<br/>
        ${
          isCompleted
            ? `Your withdrawal of <strong>BDT ${Number(payload.amount).toLocaleString('en-US')}</strong> to ${escapeHtml(payload.paymentMethod.toUpperCase())} (${escapeHtml(payload.accountNumber)}) has been approved and processed.`
            : `Your withdrawal request of <strong>BDT ${Number(payload.amount).toLocaleString('en-US')}</strong> was rejected and the full amount has been refunded to your wallet.`
        }
      </p>
      <p style="color: #94a3b8; font-size: 12px;">Request ID: ${escapeHtml(payload.requestId)} · Processed At: ${escapeHtml(formattedTime)}</p>
    </div>
  `;

  return dispatchEmail({
    to: [recipient],
    subject: isCompleted
      ? `[Withdrawal Sent] BDT ${payload.amount} (${payload.requestId})`
      : `[Withdrawal Refunded] BDT ${payload.amount} returned to wallet (${payload.requestId})`,
    html,
    text: isCompleted
      ? `Withdrawal Sent: BDT ${payload.amount} (${payload.requestId})`
      : `Withdrawal Rejected & Refunded: BDT ${payload.amount} (${payload.requestId})`,
  });
}
