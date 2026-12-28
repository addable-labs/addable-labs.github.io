// The Content Security Policy every page sends (security review S5,
// si-p64q), shared by the build (eleventy.config.js), the pages gate and the
// tests. Articles are Markdown with raw HTML allowed, and agents write them
// from outside sources: a script hidden in one would pass every other check
// and run for visitors. The policy lets a page run its own files and the
// inline scripts it is known to need, by the hash of their text, and nothing
// else; the pages gate holds every built page to the same list.
//
// The site is static (GitHub Pages sends no header of ours), so the policy
// is a <meta http-equiv="Content-Security-Policy"> right after the charset
// (head.njk, game-pages.njk), before anything it governs. A policy in a meta
// cannot carry frame-ancestors or report-uri, and this one has neither.
//
// Every page but a game page runs one inline script, the theme switch
// (src/assets/js/theme.js, inlined by head.njk). A game page runs none of
// its own: its code is a JSON data block, which no browser runs, and its
// page script is a file. But that script writes the game into a sandboxed
// frame as srcdoc, and a srcdoc document takes a copy of the policy of the
// page around it: each script and style the frame's HTML holds inline has to
// be in the game page's policy too, and a script the frame loads from a
// data: URL (the "after" version's two) needs data: in it. `gameFrame` finds
// all of them by running the version's page script, game-page-<version>.js,
// against a stand-in for the few DOM objects it touches, and reading the
// srcdoc it writes. So the policy follows the files: a change to theme.js, to
// a page script or to a game's code changes the hashes at the next build, and
// none is ever typed by hand.

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { gameId, MEDIA_DIR } from "./games.mjs";
import { parseHtml } from "./html.mjs";

/** The theme switch every page but a game page inlines, under src/. */
export const THEME_SCRIPT = path.join("assets", "js", "theme.js");

/** The theme switch's text, as head.njk inlines it. */
export function themeScript(srcDir) {
  return readFileSync(path.join(srcDir, THEME_SCRIPT), "utf8");
}

/**
 * The hash source of an inline script's or style's text, as a policy names
 * it: 'sha256-<base64>'. The text is taken as the HTML parser hands it to the
 * browser, which turns every CR LF and lone CR into LF first.
 */
export function cspHash(text) {
  const normalised = String(text).replace(/\r\n?/g, "\n");
  return `'sha256-${createHash("sha256").update(normalised, "utf8").digest("base64")}'`;
}

const unique = (items) => [...new Set(items)];

/**
 * The policy: everything from the site's own origin ('self') and nothing
 * else; of inline scripts only those in `scripts`, by hash, and the script
 * sources in `scriptSources` (data: for a game frame that needs it); inline
 * styles only those in `styles`, by hash — a page without one gets no
 * style-src and falls back to default-src 'self'; no plugins, no <base> to
 * another origin, no form sent elsewhere.
 */
export function contentSecurityPolicy({ scripts = [], scriptSources = [], styles = [] } = {}) {
  const directives = [
    ["default-src", "'self'"],
    ["script-src", "'self'", ...unique(scripts.map(cspHash)), ...unique(scriptSources)],
    styles.length > 0 ? ["style-src", "'self'", ...unique(styles.map(cspHash))] : null,
    ["object-src", "'none'"],
    ["base-uri", "'self'"],
    ["form-action", "'self'"],
  ];
  return directives
    .filter(Boolean)
    .map((directive) => directive.join(" "))
    .join("; ");
}

/** The policy of every page but a game page: its one inline script is the theme switch. */
export function sitePolicy(theme) {
  return contentSecurityPolicy({ scripts: [theme] });
}

/** The sources of a directive of a policy, [] when the policy has none. */
export function directiveSources(policy, name) {
  for (const directive of String(policy).split(";")) {
    const [directiveName, ...sources] = directive.trim().split(/\s+/);
    if (directiveName?.toLowerCase() === name) return sources;
  }
  return [];
}

/**
 * The HTML a game page's script writes into its game's frame: the version's
 * page script (game-page-<version>.js) run against a stand-in for the DOM it
 * touches as it loads, for a window of `width` × `height` px. The stand-in
 * gives the script a page of that size with the game's code in it, lets it
 * make its sandbox and set the frame's srcdoc, and does nothing else: no
 * timer runs and no event comes. Throws when the script ends without setting
 * a srcdoc, or uses something the stand-in lacks.
 */
export function gameFrameHtml(pageScript, code, { width = 640, height = 480 } = {}) {
  let srcdoc = null;
  const noop = () => {};
  class HTMLIFrameElement {}
  Object.defineProperty(HTMLIFrameElement.prototype, "srcdoc", {
    configurable: true,
    get() {
      return srcdoc ?? "";
    },
    set(html) {
      srcdoc = String(html);
    },
  });
  const element = (tag) => {
    const node = tag === "iframe" ? new HTMLIFrameElement() : {};
    const children = [];
    return Object.assign(node, {
      tagName: tag.toUpperCase(),
      style: {},
      textContent: "",
      parentNode: null,
      contentWindow: { postMessage: noop },
      setAttribute: noop,
      addEventListener: noop,
      removeEventListener: noop,
      focus: noop,
      blur: noop,
      getBoundingClientRect: () => ({ x: 0, y: 0, top: 0, left: 0, width, height, right: width, bottom: height }),
      appendChild(child) {
        child.parentNode = node;
        children.push(child);
        return child;
      },
      removeChild(child) {
        children.splice(children.indexOf(child), 1);
        child.parentNode = null;
        return child;
      },
      querySelector: (selector) => children.find((child) => child.tagName === selector.toUpperCase()) ?? null,
    });
  };
  const container = element("main");
  container.appendChild(Object.assign(element("h1"), { textContent: "Game" }));
  const nodes = { game: container, "game-code": { textContent: JSON.stringify(code) } };
  const document = {
    hidden: false,
    activeElement: null,
    getElementById: (id) => nodes[id] ?? null,
    createElement: element,
    hasFocus: () => false,
    addEventListener: noop,
    removeEventListener: noop,
  };
  const context = {
    document,
    HTMLIFrameElement,
    ResizeObserver: class {
      observe() {}
      disconnect() {}
    },
    KeyboardEvent: class {},
    TextEncoder,
    btoa,
    console: { log: noop, error: noop, warn: noop },
    setTimeout: noop,
    clearTimeout: noop,
    setInterval: noop,
    clearInterval: noop,
    addEventListener: noop,
    removeEventListener: noop,
    focus: noop,
  };
  context.window = context;
  vm.runInNewContext(pageScript, context, { timeout: 5000 });
  if (srcdoc === null) throw new Error("the page script set no srcdoc for the game's frame");
  return srcdoc;
}

/**
 * What a game's frame runs, for the game page's policy: { scripts, styles,
 * scriptSources } — the text of each inline script and style in the frame's
 * HTML, and ["data:"] when it loads scripts from data: URLs. A script from
 * any other URL throws, so the policy never widens to a whole scheme, such as
 * https:, without a change here. The frame's HTML is the same at any window
 * size, or the policy could not hold it: a frame whose scripts or styles
 * change with the size throws.
 */
export function gameFrame(pageScript, code) {
  const read = (size) => {
    const doc = parseHtml(gameFrameHtml(pageScript, code, size));
    const scripts = doc.querySelectorAll("script");
    const urls = scripts.map((script) => script.getAttribute("src")).filter((src) => src !== undefined);
    for (const url of urls) {
      if (!/^\s*data:/i.test(url)) throw new Error(`the game's frame loads a script from ${JSON.stringify(url.slice(0, 60))}: a frame's scripts may be inline or data: URLs only`);
    }
    return {
      scripts: scripts.filter((script) => script.getAttribute("src") === undefined).map((script) => script.rawText),
      styles: doc.querySelectorAll("style").map((style) => style.rawText),
      scriptSources: urls.length > 0 ? ["data:"] : [],
    };
  };
  const frame = read({ width: 640, height: 480 });
  const other = read({ width: 1280, height: 720 });
  if (JSON.stringify(frame) !== JSON.stringify(other)) throw new Error("the game's frame holds other scripts or styles at another window size");
  return frame;
}

/** The script of a game page's version, as src/media/<article>/ holds it. */
export function gamePageScript(srcDir, entry) {
  return readFileSync(path.join(srcDir, MEDIA_DIR, entry.article, `game-page-${entry.version}.js`), "utf8");
}

/** A game's code, as src/media/<article>/<game>-<version>/game.js holds it. */
export function gameCode(srcDir, entry) {
  return readFileSync(path.join(srcDir, MEDIA_DIR, entry.article, gameId(entry), "game.js"), "utf8");
}

/**
 * The policy of the game page of `entry` (an entry of src/_data/games.json),
 * whose own inline styles are `pageStyles`: no inline script of its own, and
 * everything its game's frame runs (`gameFrame`).
 */
export function gamePagePolicy(srcDir, entry, pageStyles = []) {
  const frame = gameFrame(gamePageScript(srcDir, entry), entry.code ?? gameCode(srcDir, entry));
  return contentSecurityPolicy({ scripts: frame.scripts, scriptSources: frame.scriptSources, styles: [...pageStyles, ...frame.styles] });
}
