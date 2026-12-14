import { readFile } from "node:fs/promises";
import { join } from "node:path";

export interface LegacyTemplate {
  bodyClass: string;
  html: string;
  scripts: string[];
}

const routeRewrites: Array<[RegExp, string]> = [
  [/index\.html(?=[?#"'])/g, "/"],
  [/providers\.html(?=[?#"'])/g, "/providers"],
  [/profile\.html(?=[?#"'])/g, "/profile"],
  [/booking\.html(?=[?#"'])/g, "/booking"],
  [/my-bookings\.html(?=[?#"'])/g, "/my-bookings"],
  [/brand-mark\.svg(?=[?#"'])/g, "/brand-mark.svg"],
];

export async function readLegacyTemplate(
  fileName: string,
): Promise<LegacyTemplate> {
  const source = await readFile(join(process.cwd(), fileName), "utf8");
  const bodyMatch = source.match(/<body\b([^>]*)>([\s\S]*?)<\/body>/i);
  if (!bodyMatch) {
    throw new Error(`Could not find a body element in ${fileName}.`);
  }

  const bodyClass =
    bodyMatch[1].match(/\bclass=["']([^"']*)["']/i)?.[1] ?? "";
  const scripts = Array.from(
    bodyMatch[2].matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi),
    (match) => match[1].trim(),
  ).filter(Boolean);

  let html = bodyMatch[2].replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  for (const [pattern, replacement] of routeRewrites) {
    html = html.replace(pattern, replacement);
  }
  html = html.replace(
    '<div class="navbar-actions">',
    '<div class="navbar-actions"><a class="account-link" href="/auth">Login / Sign up</a>',
  );
  html = html.replace(
    '<div class="mobile-menu-panel">',
    '<div class="mobile-menu-panel"><a href="/auth">Login / Sign up</a>',
  );

  return { bodyClass, html, scripts };
}
