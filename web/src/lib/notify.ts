import "server-only";

/**
 * Forwards reservations and contact messages to the hotel team.
 * Set NOTIFY_WEBHOOK_URL to any endpoint that accepts JSON (Zapier, Make, n8n, Slack
 * incoming webhook, a small email function...). Without it, messages are logged only.
 */
export async function notify(kind: "reservation" | "contact", payload: unknown) {
  const url = process.env.NOTIFY_WEBHOOK_URL;
  if (!url) {
    console.info(`[notify:${kind}]`, JSON.stringify(payload));
    return;
  }
  try {
    await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind, payload, source: "iosvillage-web" }),
    });
  } catch (e) {
    console.error(`[notify:${kind}] failed`, e);
  }
}
