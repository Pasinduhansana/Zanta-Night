import nodemailer from "nodemailer";
import { EVENT } from "@/lib/event-config";
import { smtpConfigured } from "@/lib/mailer";
import type { BookingPublic } from "@/lib/validation";

export const ADMIN_EMAIL =
  process.env.ADMIN_EMAIL?.trim() || "gallagepasinduhansana@gmail.com";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "\u0026")
    .replace(/</g, "\u003c")
    .replace(/>/g, "\u003e")
    .replace(/"/g, "\u0022");
}

export function createTransport(): ReturnType<typeof nodemailer.createTransport> {
  const port = Number(process.env.SMTP_PORT || 587);
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    tls: {
      rejectUnauthorized:
        process.env.NODE_ENV === "production" || process.env.SMTP_ALLOW_SELF_SIGNED !== "true",
    },
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

function colomboTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Colombo",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

const notifiedRefs = ((globalThis as typeof globalThis & { __zantaAdminNotices?: Set<string> })
  .__zantaAdminNotices ??= new Set<string>());

/**
 * Instant admin notification for a newly created booking.
 * Fire-and-forget: never throws, never blocks the booking flow,
 * and never sends the same reference twice per process.
 */
export async function notifyAdminOfBooking(booking: BookingPublic): Promise<void> {
  try {
    if (!smtpConfigured()) return;
    if (notifiedRefs.has(booking.reference)) return;

    const eventLine = `${EVENT.date.shortLabel} · ${EVENT.time.label} · ${EVENT.venue.statusLabel}`;
    const html = `
<!doctype html>
<html>
  <body style="margin:0;padding:24px 12px;background:#0a0a0b;font-family:Arial,Helvetica,sans-serif;color:#f7f8f2">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto">
      <tr><td style="padding:8px 4px 20px">
        <div style="font:400 28px/1 Arial,sans-serif;letter-spacing:4px;text-transform:uppercase">
          ZANTA <span style="color:#b6ff00">NIGHT</span>
        </div>
        <div style="font:700 13px/1.5 Arial,sans-serif;letter-spacing:3px;text-transform:uppercase;color:#b6ff00;margin-top:10px">
          New booking received
        </div>
      </td></tr>
      <tr><td style="padding:0 4px 12px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #26262a;background:#161618;border-radius:6px">
          <tr><td style="padding:14px 16px;border-bottom:1px solid #26262a">
            <div style="font:400 10px/1 Arial,sans-serif;letter-spacing:2px;color:#c8d2ce;text-transform:uppercase">Reference</div>
            <div style="font:700 18px/1.4 ui-monospace,Menlo,monospace;color:#b6ff00">${escapeHtml(booking.reference)}</div>
          </td></tr>
          <tr><td style="padding:14px 16px;border-bottom:1px solid #26262a">
            <div style="font:400 10px/1 Arial,sans-serif;letter-spacing:2px;color:#c8d2ce;text-transform:uppercase">Guest</div>
            <div style="font:700 15px/1.5 Arial,sans-serif">${escapeHtml(booking.fullName)}</div>
            <div style="font:400 13px/1.6 Arial,sans-serif;color:#c8d2ce">${escapeHtml(booking.email)} · ${escapeHtml(booking.phone)}</div>
          </td></tr>
          <tr><td style="padding:14px 16px;border-bottom:1px solid #26262a">
            <div style="font:400 10px/1 Arial,sans-serif;letter-spacing:2px;color:#c8d2ce;text-transform:uppercase">Tickets</div>
            <div style="font:700 15px/1.5 Arial,sans-serif">${booking.quantity} × ${escapeHtml(booking.ticketCategory)}</div>
            <div style="font:400 13px/1.6 Arial,sans-serif;color:#c8d2ce">
              Unit ${escapeHtml(EVENT.ticket.currency)} ${booking.unitPrice} ·
              Total <span style="color:#b6ff00">${escapeHtml(EVENT.ticket.currency)} ${booking.total}</span>
            </div>
          </td></tr>
          <tr><td style="padding:14px 16px;border-bottom:1px solid #26262a">
            <div style="font:400 10px/1 Arial,sans-serif;letter-spacing:2px;color:#c8d2ce;text-transform:uppercase">Status</div>
            <div style="font:700 15px/1.5 Arial,sans-serif;text-transform:uppercase">${escapeHtml(booking.status)}</div>
          </td></tr>
          <tr><td style="padding:14px 16px">
            <div style="font:400 10px/1 Arial,sans-serif;letter-spacing:2px;color:#c8d2ce;text-transform:uppercase">Booked at (SL time)</div>
            <div style="font:700 15px/1.5 Arial,sans-serif">${escapeHtml(colomboTime(booking.createdAt))}</div>
          </td></tr>
        </table>
      </td></tr>
      <tr><td style="padding:8px 4px 0;border-top:1px solid #26262a">
        <div style="font:400 11px/1.8 Arial,sans-serif;color:#c8d2ce">
          ${escapeHtml(eventLine)} · payment window ${EVENT.payment.windowHours}h
        </div>
      </td></tr>
    </table>
  </body>
</html>`;

    await createTransport().sendMail({
      from: process.env.MAIL_FROM?.trim() || `ZANTA NIGHT <${process.env.SMTP_USER}>`,
      replyTo: process.env.SMTP_USER,
      to: ADMIN_EMAIL,
      subject: `New booking ${booking.reference} — ${booking.quantity} × ${booking.ticketCategory} (${EVENT.ticket.currency} ${booking.total})`,
      html,
    });

    notifiedRefs.add(booking.reference);
  } catch (err) {
    console.warn(
      "[zanta] admin booking notification failed:",
      err instanceof Error ? err.message : err,
    );
  }
}
