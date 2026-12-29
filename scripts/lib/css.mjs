// The stylesheets as the site serves them: without their comments. The sources
// in src/assets/css/ are commented at length for whoever edits them, about a
// third of base.css, and every page's size budget (`pnpm check:pages`) counts
// what a visitor downloads. eleventy.config.js runs this on the built files.
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

/** `css` without comments and the empty lines they leave; strings are kept as they are. */
export function withoutComments(css) {
  return css
    .replace(/("(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*')|\/\*[\s\S]*?\*\//g, (_, string) => string ?? "")
    .replace(/[ \t]+$/gm, "")
    .replace(/\n{2,}/g, "\n")
    .replace(/^\n/, "");
}

/** Rewrites the stylesheets in `outDir` that are there (a local server serves the sources instead). */
export async function stripStylesheets(outDir, files = ["fonts.css", "tokens.css", "base.css"]) {
  for (const name of files) {
    const file = path.join(outDir, "assets", "css", name);
    const css = await readFile(file, "utf8").catch((error) => {
      if (error.code === "ENOENT") return null;
      throw error;
    });
    if (css !== null) await writeFile(file, withoutComments(css));
  }
}
