import { execFileSync } from "child_process";
import fs from "fs";
import path from "path";

/**
 * Last edit of a source file. Git commit time wins when the file has history.
 * Untracked files use the filesystem mtime. `fallbackIso` is only used when
 * both are missing, and it is per file rather than one sitemap-wide date.
 */
export function lastEdited(relativeFile: string, fallbackIso: string): Date {
  try {
    const iso = execFileSync(
      "git",
      ["log", "-1", "--format=%cI", "--", relativeFile],
      {
        cwd: process.cwd(),
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      }
    ).trim();
    if (iso) {
      const parsed = new Date(iso);
      if (!Number.isNaN(parsed.getTime())) return parsed;
    }
  } catch {
    // New file, or a build environment without git history.
  }

  try {
    return fs.statSync(path.join(process.cwd(), relativeFile)).mtime;
  } catch {
    return new Date(fallbackIso);
  }
}
