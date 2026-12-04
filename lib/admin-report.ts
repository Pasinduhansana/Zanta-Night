import { connectDB } from "@/lib/booking-service";
import { EVENT } from "@/lib/event-config";
import { smtpConfigured } from "@/lib/mailer";
import { ADMIN_EMAIL, createTransport } from "@/lib/admin-notify";
import { Booking } from "@/lib/models/Booking";
import { Ticket } from "@/lib/models/Ticket";

/* ------------------------------------------------ Asia/Colombo day helpers */

const OFFSET = "+05:30"; // Sri Lanka standard time, no DST
const dayKeyFormat = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Colombo" });

export function colomboDayKey(d: Date): string {
  return dayKeyFormat.format(d); // YYYY-MM-DD
}

function dayStart(key: string): Date {
  return new Date(Date.parse(`${key}T00:00:00${OFFSET}`));
}

function dayEnd(key: string): Date {
  return new Date(dayStart(key).getTime() + 24 * 60 * 60 * 1000);
}

/** Next 23:00 Asia/Colombo strictly after `now` (or today's 23:00 if still ahead). */
function nextRunAt(now: Date): { at: Date; dayKey: string } {
  const today = colomboDayKey(now);
  const todayAt = new Date(dayStart(today).getTime() + 23 * 60 * 60 * 1000);
  if (todayAt.getTime() > now.getTime()) return { at: todayAt, dayKey: today };
  const tomorrow = colomboDayKey(new Date(now.getTime() + 24 * 60 * 60 * 1000));
  return { at: new Date(dayStart(tomorrow).getTime() + 23 * 60 * 60 * 1000), dayKey: tomorrow };
}

function colomboTime(d: Date | string | null | undefined): string {
  if (!d) return "—";
  try {
    return new Intl.DateTimeFormat("en-GB", {
      dateStyle: "short",
      timeStyle: "short",
      timeZone: "Asia/Colombo",
    }).format(new Date(d));
  } catch {
    return String(d);
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "\u0026")
    .replace(/</g, "\u003c")
    .replace(/>/g, "\u003e")
    .replace(/"/g, "\u0022");
}

function csvCell(value: unknown): string {
  return `"${String(value ?? "").replace(/"/g, "\u0022\u0022")}"`;
}

/* -------------------------------------------------------------- day queries */

type BookingRow = {
  reference: string;
  fullName: string;
  email: string;
  phone: string;
  quantity: number;
  unitPrice: number;
  total: number;
  ticketCategory: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  verifiedAt?: Date | null;
  checkedInAt?: Date | null;
  rejectReason?: string | null;
};

type TicketRow = {
  ticketId: string;
  bookingRef: string;
  guestName: string;
  guestEmail: string;
  seatIndex: number;
  status: string;
  issuedAt: Date;
  usedAt?: Date | null;
  scans?: { at: Date; method: string }[];
};

async function fetchDay(dayKey: string) {
  const start = dayStart(dayKey);
  const end = dayEnd(dayKey);
  const conn = await connectDB();
  if (!conn) return null;

  const bookings = (await Booking.find({
    $or: [{ createdAt: { $gte: start, $lt: end } }, { updatedAt: { $gte: start, $lt: end } }],
  })
    .sort({ createdAt: 1 })
    .lean()) as unknown as BookingRow[];

  const tickets = (await Ticket.find({
    $or: [{ createdAt: { $gte: start, $lt: end } }, { updatedAt: { $gte: start, $lt: end } }],
  })
    .sort({ issuedAt: 1 })
    .lean()) as unknown as TicketRow[];

  return { bookings, tickets, start, end };
}

/* ------------------------------------------------------------ report email */

const sentDays = ((globalThis as typeof globalThis & { __zantaReportSent?: Set<string> })
  .__zantaReportSent ??= new Set<string>());

/**
 * Sends the admin daily ticket report for one Sri Lanka calendar day.
 * Guarded against duplicates, never throws.
 */
export async function sendDailyAdminReport(dayKey = colomboDayKey(new Date())): Promise<boolean> {
  try {
    if (sentDays.has(dayKey)) return false;
    if (!smtpConfigured()) {
      console.warn("[zanta] SMTP not configured — daily admin report skipped.");
      return false;
    }

    const day = await fetchDay(dayKey);
    if (!day) {
      console.warn("[zanta] MongoDB unavailable — daily admin report skipped.");
      return false;
    }

    const createdToday = day.bookings.filter((b) => b.createdAt >= day.start && b.createdAt < day.end);
    const issuedToday = day.tickets.filter((t) => t.issuedAt >= day.start && t.issuedAt < day.end);
    const usedToday = day.tickets.filter(
      (t) => t.status === "used" && t.usedAt && t.usedAt >= day.start && t.usedAt < day.end,
    );
    const revenue = createdToday.reduce((sum, b) => sum + Number(b.total || 0), 0);

    const statusCounts = new Map<string, number>();
    for (const b of day.bookings) statusCounts.set(b.status, (statusCounts.get(b.status) ?? 0) + 1);

    const statCells = [...statusCounts.entries()]
      .map(
        ([status, count]) =>
          `<td align="center" style="padding:8px 10px;border:1px solid #26262a">
             <div style="font:400 9px/1 Arial,sans-serif;letter-spacing:1.5px;color:#c8d2ce;text-transform:uppercase">${escapeHtml(status)}</div>
             <div style="font:700 16px/1.4 Arial,sans-serif;color:#b6ff00">${count}</div>
           </td>`,
      )
      .join("");

    const bookingRows = day.bookings
      .map(
        (b) => `<tr>
          <td style="padding:7px 10px;border:1px solid #26262a;font:700 12px/1.4 ui-monospace,Menlo,monospace;color:#b6ff00">${escapeHtml(b.reference)}</td>
          <td style="padding:7px 10px;border:1px solid #26262a;font:400 12px/1.4 Arial,sans-serif">${escapeHtml(b.fullName)}<br/><span style="color:#c8d2ce;font-size:11px">${escapeHtml(b.email)} · ${escapeHtml(b.phone)}</span></td>
          <td align="center" style="padding:7px 10px;border:1px solid #26262a;font:400 12px/1.4 Arial,sans-serif">${b.quantity} × ${escapeHtml(b.ticketCategory)}</td>
          <td align="right" style="padding:7px 10px;border:1px solid #26262a;font:700 12px/1.4 Arial,sans-serif">${EVENT.ticket.currency} ${b.total}</td>
          <td align="center" style="padding:7px 10px;border:1px solid #26262a;font:700 11px/1.4 Arial,sans-serif;text-transform:uppercase;color:#f7f8f2">${escapeHtml(b.status)}</td>
          <td align="center" style="padding:7px 10px;border:1px solid #26262a;font:400 11px/1.4 Arial,sans-serif;color:#c8d2ce">${colomboTime(b.createdAt)}<br/>upd ${colomboTime(b.updatedAt)}</td>
        </tr>`,
      )
      .join("");

    const ticketRows = day.tickets
      .map(
        (t) => `<tr>
          <td style="padding:7px 10px;border:1px solid #26262a;font:700 12px/1.4 ui-monospace,Menlo,monospace">${escapeHtml(t.ticketId)}</td>
          <td style="padding:7px 10px;border:1px solid #26262a;font:700 12px/1.4 ui-monospace,Menlo,monospace;color:#b6ff00">${escapeHtml(t.bookingRef)}</td>
          <td style="padding:7px 10px;border:1px solid #26262a;font:400 12px/1.4 Arial,sans-serif">${escapeHtml(t.guestName)}</td>
          <td align="center" style="padding:7px 10px;border:1px solid #26262a;font:400 12px/1.4 Arial,sans-serif">${t.seatIndex}</td>
          <td align="center" style="padding:7px 10px;border:1px solid #26262a;font:700 11px/1.4 Arial,sans-serif;text-transform:uppercase;color:${t.status === "used" ? "#b6ff00" : "#f7f8f2"}">${escapeHtml(t.status)}</td>
          <td align="center" style="padding:7px 10px;border:1px solid #26262a;font:400 11px/1.4 Arial,sans-serif;color:#c8d2ce">${colomboTime(t.issuedAt)}</td>
        </tr>`,
      )
      .join("");

    const emptyRow = (cols: number) =>
      `<tr><td colspan="${cols}" align="center" style="padding:12px;border:1px solid #26262a;font:400 12px/1.4 Arial,sans-serif;color:#c8d2ce">No records</td></tr>`;

    const html = `
<!doctype html>
<html>
  <body style="margin:0;padding:24px 12px;background:#0a0a0b;font-family:Arial,Helvetica,sans-serif;color:#f7f8f2">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:760px;margin:0 auto">
      <tr><td style="padding:8px 4px 18px">
        <div style="font:400 28px/1 Arial,sans-serif;letter-spacing:4px;text-transform:uppercase">
          ZANTA <span style="color:#b6ff00">NIGHT</span>
        </div>
        <div style="font:700 13px/1.5 Arial,sans-serif;letter-spacing:3px;text-transform:uppercase;color:#b6ff00;margin-top:10px">
          Daily ticket report — ${dayKey} (Sri Lanka time)
        </div>
      </td></tr>
      <tr><td style="padding:0 4px 10px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #26262a;background:#161618;border-radius:6px">
          <tr>
            <td align="center" style="padding:10px 12px;border-bottom:1px solid #26262a">
              <div style="font:400 9px/1 Arial,sans-serif;letter-spacing:1.5px;color:#c8d2ce;text-transform:uppercase">Bookings created</div>
              <div style="font:700 18px/1.4 Arial,sans-serif;color:#b6ff00">${createdToday.length}</div>
            </td>
            <td align="center" style="padding:10px 12px;border-bottom:1px solid #26262a">
              <div style="font:400 9px/1 Arial,sans-serif;letter-spacing:1.5px;color:#c8d2ce;text-transform:uppercase">Bookings touched</div>
              <div style="font:700 18px/1.4 Arial,sans-serif;color:#b6ff00">${day.bookings.length}</div>
            </td>
            <td align="center" style="padding:10px 12px;border-bottom:1px solid #26262a">
              <div style="font:400 9px/1 Arial,sans-serif;letter-spacing:1.5px;color:#c8d2ce;text-transform:uppercase">Tickets issued</div>
              <div style="font:700 18px/1.4 Arial,sans-serif;color:#b6ff00">${issuedToday.length}</div>
            </td>
            <td align="center" style="padding:10px 12px;border-bottom:1px solid #26262a">
              <div style="font:400 9px/1 Arial,sans-serif;letter-spacing:1.5px;color:#c8d2ce;text-transform:uppercase">Tickets used</div>
              <div style="font:700 18px/1.4 Arial,sans-serif;color:#b6ff00">${usedToday.length}</div>
            </td>
            <td align="center" style="padding:10px 12px;border-bottom:1px solid #26262a">
              <div style="font:400 9px/1 Arial,sans-serif;letter-spacing:1.5px;color:#c8d2ce;text-transform:uppercase">Revenue (new)</div>
              <div style="font:700 18px/1.4 Arial,sans-serif;color:#b6ff00">${EVENT.ticket.currency} ${revenue}</div>
            </td>
          </tr>
          <tr><td colspan="5" style="padding:10px 12px">${statCells || "<span style='color:#c8d2ce;font-size:12px'>No bookings yet</span>"}</td></tr>
        </table>
      </td></tr>

      <tr><td style="padding:6px 4px;font:700 11px/1.5 Arial,sans-serif;letter-spacing:2px;text-transform:uppercase;color:#b6ff00">
        Bookings created or updated today (${day.bookings.length})
      </td></tr>
      <tr><td style="padding:0 4px 14px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;background:#161618;border:1px solid #26262a;border-radius:6px">
          <tr style="background:#1c1c1e">
            <th align="left" style="padding:7px 10px;border:1px solid #26262a;font:700 9px/1.4 Arial,sans-serif;letter-spacing:1.5px;text-transform:uppercase;color:#c8d2ce">Ref</th>
            <th align="left" style="padding:7px 10px;border:1px solid #26262a;font:700 9px/1.4 Arial,sans-serif;letter-spacing:1.5px;text-transform:uppercase;color:#c8d2ce">Guest</th>
            <th align="center" style="padding:7px 10px;border:1px solid #26262a;font:700 9px/1.4 Arial,sans-serif;letter-spacing:1.5px;text-transform:uppercase;color:#c8d2ce">Tickets</th>
            <th align="right" style="padding:7px 10px;border:1px solid #26262a;font:700 9px/1.4 Arial,sans-serif;letter-spacing:1.5px;text-transform:uppercase;color:#c8d2ce">Total</th>
            <th align="center" style="padding:7px 10px;border:1px solid #26262a;font:700 9px/1.4 Arial,sans-serif;letter-spacing:1.5px;text-transform:uppercase;color:#c8d2ce">Status</th>
            <th align="center" style="padding:7px 10px;border:1px solid #26262a;font:700 9px/1.4 Arial,sans-serif;letter-spacing:1.5px;text-transform:uppercase;color:#c8d2ce">Times (SL)</th>
          </tr>
          ${bookingRows || emptyRow(6)}
        </table>
      </td></tr>

      <tr><td style="padding:6px 4px;font:700 11px/1.5 Arial,sans-serif;letter-spacing:2px;text-transform:uppercase;color:#b6ff00">
        Tickets issued or updated today (${day.tickets.length})
      </td></tr>
      <tr><td style="padding:0 4px 14px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;background:#161618;border:1px solid #26262a;border-radius:6px">
          <tr style="background:#1c1c1e">
            <th align="left" style="padding:7px 10px;border:1px solid #26262a;font:700 9px/1.4 Arial,sans-serif;letter-spacing:1.5px;text-transform:uppercase;color:#c8d2ce">Ticket</th>
            <th align="left" style="padding:7px 10px;border:1px solid #26262a;font:700 9px/1.4 Arial,sans-serif;letter-spacing:1.5px;text-transform:uppercase;color:#c8d2ce">Ref</th>
            <th align="left" style="padding:7px 10px;border:1px solid #26262a;font:700 9px/1.4 Arial,sans-serif;letter-spacing:1.5px;text-transform:uppercase;color:#c8d2ce">Guest</th>
            <th align="center" style="padding:7px 10px;border:1px solid #26262a;font:700 9px/1.4 Arial,sans-serif;letter-spacing:1.5px;text-transform:uppercase;color:#c8d2ce">Seat</th>
            <th align="center" style="padding:7px 10px;border:1px solid #26262a;font:700 9px/1.4 Arial,sans-serif;letter-spacing:1.5px;text-transform:uppercase;color:#c8d2ce">Status</th>
            <th align="center" style="padding:7px 10px;border:1px solid #26262a;font:700 9px/1.4 Arial,sans-serif;letter-spacing:1.5px;text-transform:uppercase;color:#c8d2ce">Issued (SL)</th>
          </tr>
          ${ticketRows || emptyRow(6)}
        </table>
      </td></tr>

      <tr><td style="padding:8px 4px 0;border-top:1px solid #26262a">
        <div style="font:400 11px/1.8 Arial,sans-serif;color:#c8d2ce">
          Report period: 00:00–23:59 Asia/Colombo on ${dayKey}. CSV exports of the bookings and tickets are attached.
        </div>
      </td></tr>
    </table>
  </body>
</html>`;

    const bookingsCsv = [
      ["reference", "fullName", "email", "phone", "quantity", "ticketCategory", "unitPrice", "total", "status", "createdAtSL", "updatedAtSL", "verifiedAtSL", "checkedInAtSL", "rejectReason"]
        .map(csvCell)
        .join(","),
      ...day.bookings.map((b) =>
        [
          b.reference, b.fullName, b.email, b.phone, b.quantity, b.ticketCategory,
          b.unitPrice, b.total, b.status, colomboTime(b.createdAt), colomboTime(b.updatedAt),
          colomboTime(b.verifiedAt), colomboTime(b.checkedInAt), b.rejectReason ?? "",
        ]
          .map(csvCell)
          .join(","),
      ),
    ].join("\r\n");

    const ticketsCsv = [
      ["ticketId", "bookingRef", "guestName", "guestEmail", "seatIndex", "status", "issuedAtSL", "usedAtSL", "scans"]
        .map(csvCell)
        .join(","),
      ...day.tickets.map((t) =>
        [
          t.ticketId, t.bookingRef, t.guestName, t.guestEmail, t.seatIndex, t.status,
          colomboTime(t.issuedAt), colomboTime(t.usedAt), (t.scans ?? []).length,
        ]
          .map(csvCell)
          .join(","),
      ),
    ].join("\r\n");

    await createTransport().sendMail({
      from: process.env.MAIL_FROM?.trim() || `ZANTA NIGHT <${process.env.SMTP_USER}>`,
      replyTo: process.env.SMTP_USER,
      to: ADMIN_EMAIL,
      subject: `ZANTA NIGHT daily ticket report — ${dayKey}`,
      html,
      attachments: [
        { filename: `bookings-${dayKey}.csv`, content: bookingsCsv, contentType: "text/csv" },
        { filename: `tickets-${dayKey}.csv`, content: ticketsCsv, contentType: "text/csv" },
      ],
    });

    sentDays.add(dayKey);
    console.log(`[zanta] daily admin report sent for ${dayKey}.`);
    return true;
  } catch (err) {
    console.warn(
      "[zanta] daily admin report failed:",
      err instanceof Error ? err.message : err,
    );
    return false;
  }
}

/* --------------------------------------------------------------- scheduler */

/**
 * Runs the daily report at 23:00 Asia/Colombo. Survives restarts via a
 * catch-up send when the server boots after 23:00 for the current day.
 * Duplicate protection: in-process sent-day set + single scheduled timer.
 */
export function startAdminReportScheduler(): void {
  const g = globalThis as typeof globalThis & { __zantaReportScheduler?: boolean };
  if (g.__zantaReportScheduler) return;
  g.__zantaReportScheduler = true;

  const schedule = () => {
    try {
      const now = new Date();
      const { at } = nextRunAt(now);
      const delay = Math.max(at.getTime() - now.getTime(), 1000);

      setTimeout(() => {
        void sendDailyAdminReport(colomboDayKey(new Date()));
        schedule();
      }, delay);

      // Catch-up: if we booted after today's 23:00 without a report, send now.
      const today = colomboDayKey(now);
      const todayAt = new Date(dayStart(today).getTime() + 23 * 60 * 60 * 1000);
      if (now.getTime() >= todayAt.getTime()) {
        void sendDailyAdminReport(today);
      }
    } catch {
      setTimeout(schedule, 60 * 1000);
    }
  };

  schedule();
  console.log("[zanta] admin daily report scheduler started (23:00 Asia/Colombo).");
}
