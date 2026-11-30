import { readFile } from "node:fs/promises";

export async function loadLocalEnv() {
  for (const filename of [".env.local", ".env"]) {
    let contents;
    try {
      contents = await readFile(new URL(`../${filename}`, import.meta.url), "utf8");
    } catch (error) {
      if (error instanceof Error && "code" in error && error.code === "ENOENT") continue;
      throw error;
    }

    for (const line of contents.split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
      if (!match || process.env[match[1]] !== undefined) continue;
      const value = match[2].replace(/^(['"])(.*)\1$/, "$2");
      process.env[match[1]] = value;
    }
  }
}
