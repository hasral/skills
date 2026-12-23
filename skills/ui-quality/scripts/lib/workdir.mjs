// The project's .ui-quality folder: audits, recordings and gate state. It ignores itself in git.
import { mkdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, resolve, relative, isAbsolute } from "node:path";

export const WORK_DIR = ".ui-quality";

export async function ensureWorkDir(projectDir) {
  const dir = join(projectDir, WORK_DIR);
  await mkdir(dir, { recursive: true });
  const ignore = join(dir, ".gitignore");
  if (!existsSync(ignore)) {
    await writeFile(ignore, "# Written by ui-quality: audits, recordings and gate state stay out of git.\n*\n");
  }
  return dir;
}

// True when `path` sits inside <projectDir>/.ui-quality.
export function insideWorkDir(path, projectDir = process.cwd()) {
  const rel = relative(join(resolve(projectDir), WORK_DIR), resolve(path));
  return !rel.startsWith("..") && !isAbsolute(rel);
}
