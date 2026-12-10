import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const DIR = ".data/test-outbox";
type Sent = { to: string; subject: string; text: string; html: string };

/** Waits for the newest email sent to `to` (emails may be sent in the background). */
export async function lastEmailTo(to: string, timeoutMs = 5_000): Promise<Sent & { url: string }> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const files = (await readdir(DIR).catch(() => [])).sort().reverse();
    for (const f of files) {
      const mail = JSON.parse(await readFile(join(DIR, f), "utf8")) as Sent;
      if (mail.to === to) {
        const url = mail.text.match(/https?:\/\/\S+/)?.[0];
        if (!url) throw new Error(`No link in email "${mail.subject}"`);
        return { ...mail, url };
      }
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`No email to ${to} within ${timeoutMs}ms`);
}
