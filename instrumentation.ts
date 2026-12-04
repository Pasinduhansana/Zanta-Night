export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { startAdminReportScheduler } = await import("./lib/admin-report");
    startAdminReportScheduler();
  }
}
