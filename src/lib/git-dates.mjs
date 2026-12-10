// @ts-check
import { execFileSync } from "node:child_process";

/**
 * When each file was last changed, from the git history. The sitemap uses it
 * so a page's <lastmod> is the date its content last changed, not the date of
 * the latest deploy. Needs the full history (fetch-depth: 0 in the workflow).
 * @type {Map<string, string>}
 */
const changed = new Map();
try {
  const log = execFileSync("git", ["log", "--format=@%cI", "--name-only", "--no-renames"], {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  let date = "";
  for (const line of log.split("\n")) {
    if (line.startsWith("@")) date = line.slice(1);
    else if (line && !changed.has(line)) changed.set(line, date);
  }
} catch {
  // Not a git checkout: leave <lastmod> out rather than guess.
}

/**
 * The latest change to any of these files or folders (paths from the repo root).
 * @param {string[]} paths
 * @returns {string | undefined}
 */
export function lastChanged(paths) {
  let latest;
  for (const [file, date] of changed) {
    if (paths.some((p) => file === p || file.startsWith(p.endsWith("/") ? p : `${p}/`))) {
      if (!latest || date > latest) latest = date;
    }
  }
  return latest;
}
