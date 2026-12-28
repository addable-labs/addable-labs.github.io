// The Content Security Policy every page sends (security review S5,
// si-p64q; scripts/lib/csp.mjs): the library that writes it; every built
// page carries it, right after the charset, allowing by hash exactly the
// inline scripts the page and its game's frame run; a change to theme.js
// changes the hash at the next build, and the gates pass on it; and in a
// real Chrome no page logs a violation of its policy, in any of its frames:
// the theme switch still works, reveal.js still runs and every game still
// plays, on its own page and in the article. A copy of the build with two
// policies broken shows the Chrome check sees a violation when there is one.
// The pages gate's own cases are in pages.test.mjs. The Chrome cases skip
// when no Chrome is found, except under CHECK_REQUIRE_CHROME=1 (CI).

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import puppeteer from "puppeteer-core";
import { findChrome, launchChrome } from "../scripts/lib/chrome.mjs";
import { contentSecurityPolicy, cspHash, directiveSources, gameCode, gameFrame, gameFrameHtml, gamePageScript, sitePolicy, themeScript } from "../scripts/lib/csp.mjs";
import { gamePagePath, readGames } from "../scripts/lib/games.mjs";
import { parseHtml } from "../scripts/lib/html.mjs";
import { fileToUrl, walk } from "../scripts/lib/site.mjs";
import { start as serve } from "../scripts/lib/static-server.mjs";
import { buildSite, copyDir, copyProject, runGate, SRC, tempDir } from "./helpers.mjs";

const GAMES = readGames(SRC);
const GAME_BY_URL = new Map(GAMES.map((entry) => [gamePagePath(entry), entry]));
const ARTICLE = "cleaning-up-gaimer";

/** The policy a page's meta carries, or undefined. */
const policyOf = (doc) => doc.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute("content");

/** The hashes a directive of a policy names. */
const hashesIn = (policy, directive) => directiveSources(policy, directive).filter((source) => source.startsWith("'sha256-"));

/** Whether a script element is one a browser runs: no type, a JavaScript type or a module. */
const runs = (script) => /^(|text\/javascript|application\/javascript|module)$/i.test((script.getAttribute("type") ?? "").trim());

describe("the policy library (scripts/lib/csp.mjs)", () => {
  it("hashes a text as the policy names it, after the parser's CR LF and CR to LF", () => {
    const sha = (text) => `'sha256-${createHash("sha256").update(text).digest("base64")}'`;
    assert.equal(cspHash("alert(1)"), "'sha256-bhHHL3z2vDgxUt0W3dWQOrprscmda2Y5pLsLg4GF+pI='");
    assert.equal(cspHash("alert(1)"), sha("alert(1)"));
    assert.equal(cspHash("a\r\nb\rc\n"), sha("a\nb\nc\n"));
    assert.equal(cspHash("ö"), sha(Buffer.from("ö", "utf8")));
  });

  it("allows the site's own origin, the inline scripts and styles it names by hash, and no plugin, base or form elsewhere", () => {
    assert.equal(contentSecurityPolicy(), "default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'");
    assert.equal(
      contentSecurityPolicy({ scripts: ["a", "b", "a"], scriptSources: ["data:"], styles: ["p {}"] }),
      `default-src 'self'; script-src 'self' ${cspHash("a")} ${cspHash("b")} data:; style-src 'self' ${cspHash("p {}")}; object-src 'none'; base-uri 'self'; form-action 'self'`,
    );
    const theme = themeScript(SRC);
    assert.equal(sitePolicy(theme), `default-src 'self'; script-src 'self' ${cspHash(theme)}; object-src 'none'; base-uri 'self'; form-action 'self'`);
    assert.deepEqual(directiveSources(sitePolicy(theme), "script-src"), ["'self'", cspHash(theme)]);
    assert.deepEqual(directiveSources(sitePolicy(theme), "style-src"), []);
  });

  it("reads the scripts, styles and data: scripts of the frame a page script writes, at any window size, and refuses a frame that changes with it, none, or a script from elsewhere", () => {
    const toy = (body) => `var frame = document.createElement("iframe"); document.getElementById("game").appendChild(frame); ${body}`;
    const writes = toy(`frame.srcdoc = "<style>p {}</style><script>" + JSON.parse(document.getElementById("game-code").textContent) + "</script><script src=\\"data:text/javascript,1\\"></script>";`);
    assert.deepEqual(gameFrame(writes, "go()"), { scripts: ["go()"], styles: ["p {}"], scriptSources: ["data:"] });
    const sized = toy(`frame.srcdoc = "<script>var w = " + document.getElementById("game").getBoundingClientRect().width + "</script>";`);
    assert.equal(gameFrameHtml(sized, ""), "<script>var w = 640</script>");
    assert.throws(() => gameFrame(sized, ""), /^Error: the game's frame holds other scripts or styles at another window size$/);
    assert.throws(() => gameFrame(toy(""), ""), /^Error: the page script set no srcdoc for the game's frame$/);
    assert.throws(() => gameFrame(toy(`frame.srcdoc = "<script src=\\"https://example.com/x.js\\"></script>";`), ""), /^Error: the game's frame loads a script from "https:\/\/example\.com\/x\.js": a frame's scripts may be inline or data: URLs only$/);
  });

  it("finds what each real game's frame runs: the site's key script, then the game in an inline script before the cleanup and in data: scripts after it, and one style", () => {
    assert.equal(GAMES.length, 6);
    for (const entry of GAMES) {
      const code = gameCode(SRC, entry);
      const frame = gameFrame(gamePageScript(SRC, entry), code);
      const name = `${entry.game}-${entry.version}`;
      assert.match(frame.scripts[0], /^addEventListener\("keydown", function stopScrollKeys/, `${name}: the site's key script comes first`);
      assert.equal(frame.styles.length, 1, name);
      if (entry.version === "before") {
        assert.equal(frame.scripts.length, 2, name);
        assert.ok(frame.scripts[1].includes(code), `${name}: the game's code, inline`);
        assert.deepEqual(frame.scriptSources, [], name);
      } else {
        assert.equal(frame.scripts.length, 1, name);
        assert.deepEqual(frame.scriptSources, ["data:"], `${name}: the harness and the game load from data: URLs`);
      }
    }
  });
});

describe("every built page carries its policy (S5)", () => {
  let tmp;
  let out;
  let files;
  before(async () => {
    tmp = await tempDir("csp-pages-");
    out = buildSite(path.join(tmp.dir, "site"));
    files = await walk(out, ".html");
  });
  after(() => tmp.cleanup());

  it("in one meta right after the charset, allowing by hash exactly the inline scripts the page runs, and its game's frame on a game page", async () => {
    const theme = themeScript(SRC);
    assert.ok(files.length > GAMES.length);
    let gamePages = 0;
    for (const file of files) {
      const rel = path.relative(out, file);
      const doc = parseHtml(await readFile(file, "utf8"));
      const head = doc.querySelector("head").childNodes.filter((node) => node.nodeType === 1);
      assert.equal(head[0].getAttribute("charset"), "utf-8", rel);
      assert.equal(head[1].getAttribute("http-equiv"), "Content-Security-Policy", `${rel}: the policy comes right after the charset`);
      assert.equal(doc.querySelectorAll("meta[http-equiv]").length, 1, rel);
      const policy = policyOf(doc);
      for (const directive of ["default-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'"]) assert.ok(policy.split("; ").includes(directive), `${rel}: ${directive}`);
      assert.doesNotMatch(policy, /unsafe-|frame-ancestors|report-uri|\*/, rel);
      const inline = doc.querySelectorAll("script").filter((script) => script.getAttribute("src") === undefined);
      const run = inline.filter(runs).map((script) => cspHash(script.rawText));
      const entry = GAME_BY_URL.get(fileToUrl(rel));
      if (entry) {
        gamePages++;
        // A game page runs no inline script of its own: its game's code is
        // data. Its policy names what the game's frame runs.
        assert.deepEqual(run, [], `${rel}: no inline script that runs`);
        assert.deepEqual(inline.map((script) => script.getAttribute("type")), ["application/json"], rel);
        const frame = gameFrame(gamePageScript(SRC, entry), gameCode(SRC, entry));
        assert.deepEqual(hashesIn(policy, "script-src"), frame.scripts.map(cspHash), rel);
        assert.deepEqual(directiveSources(policy, "script-src").filter((source) => !source.startsWith("'")), frame.scriptSources, rel);
        const styles = doc.querySelectorAll("style").map((style) => cspHash(style.rawText));
        assert.deepEqual(hashesIn(policy, "style-src"), [...styles, ...frame.styles.map(cspHash)], rel);
      } else {
        assert.deepEqual(run, [cspHash(theme)], `${rel}: the theme script is the one inline script`);
        assert.deepEqual(hashesIn(policy, "script-src"), run, `${rel}: the policy's hash is that of the page's own inline script`);
        assert.equal(policy, sitePolicy(theme), rel);
        assert.equal(doc.querySelectorAll("style").length, 0, `${rel}: no inline style, and no style-src`);
      }
    }
    assert.equal(gamePages, GAMES.length, "this development build builds every game page");
  });

  it("follows a change to theme.js at the next build, and the pages gate passes on it", async () => {
    const project = await copyProject(path.join(tmp.dir, "project"));
    const file = path.join(project, "src", "assets", "js", "theme.js");
    const before = await readFile(file, "utf8");
    const changed = `${before}// A line the policy must follow.\n`;
    await writeFile(file, changed);
    const site = buildSite(path.join(tmp.dir, "changed"), {}, project);
    const home = parseHtml(await readFile(path.join(site, "index.html"), "utf8"));
    assert.equal(policyOf(home), sitePolicy(changed));
    assert.notEqual(policyOf(home), sitePolicy(before));
    const gate = runGate("pages", site, path.join(project, "src"));
    assert.equal(gate.status, 0, gate.output);
    // The real sources' policy no longer fits that build.
    const stale = runGate("pages", site);
    assert.equal(stale.status, 1);
    assert.match(stale.output, /^FAIL {2}index\.html: inline <script> not allowed \('sha256-/m);
  });
});

const CHROME = await findChrome();
const noChrome = CHROME === null && process.env.CHECK_REQUIRE_CHROME !== "1" ? "no Chrome found" : false;

describe("no page breaks its policy in Chrome: the theme switch, reveal.js and every game still work (S5)", { skip: noChrome }, () => {
  let tmp;
  let out;
  let server;
  let chrome;
  let browser;
  // Stopped by a signal, this file never reaches `after`, and Chrome, in a
  // process group of its own, would outlive it: kill it, and remove the
  // build, first.
  const onSignal = (signal) =>
    Promise.resolve(chrome?.kill())
      .then(() => tmp?.cleanup())
      .finally(() => process.exit(signal === "SIGINT" ? 130 : 143));
  before(async () => {
    assert.ok(CHROME, "CHECK_REQUIRE_CHROME=1 and no Chrome was found");
    tmp = await tempDir("csp-chrome-");
    out = buildSite(path.join(tmp.dir, "site"));
    server = await serve(out);
    process.on("SIGINT", onSignal);
    process.on("SIGTERM", onSignal);
    chrome = await launchChrome({ chromePath: CHROME });
    browser = await puppeteer.connect({ browserURL: `http://127.0.0.1:${chrome.port}` });
  });
  after(async () => {
    await browser?.disconnect();
    await chrome?.kill();
    process.off("SIGINT", onSignal);
    process.off("SIGTERM", onSignal);
    await server?.close();
    await tmp?.cleanup();
  });

  /**
   * Whether `check` comes true within `ms`, asked every 50 ms. An error, as
   * from a frame not there yet or going away, counts as not yet.
   */
  async function until(check, ms) {
    const end = Date.now() + ms;
    for (;;) {
      if (await Promise.resolve().then(check).catch(() => false)) return true;
      if (Date.now() > end) return false;
      await delay(50);
    }
  }

  /**
   * Every violation of a policy that the open tab's frames have logged so
   * far. Chrome logs one in the console of the frame it happens in, and runs
   * a sandboxed frame, as a game's are, in a process of its own: so this
   * reads the console of the tab's own target and of every frame target
   * there is (one tab is open at a time). Log.enable hands over the entries
   * logged before it, so none is missed for coming early.
   */
  async function violations(page) {
    const found = [];
    for (const target of [page.target(), ...browser.targets().filter((target) => target.type() === "other")]) {
      let session;
      try {
        session = await target.createCDPSession();
      } catch {
        continue; // a frame gone meanwhile
      }
      session.on("Log.entryAdded", ({ entry }) => {
        if (/Content.Security.Policy/i.test(entry.text)) found.push(`${target.url() || "(frame)"}: ${entry.text}`);
      });
      await session.send("Log.enable");
      await session.detach().catch(() => {});
    }
    return found;
  }

  /** The frame `page`'s game runs in, inside `parent` (the tab, or the game page's frame in the article). */
  const gameFrameIn = (parent) => parent.childFrames()[0];

  /** Whether the game in `frame` has started: its harness ran and it has drawn. */
  const gameRuns = (frame) =>
    frame.evaluate(() => {
      const canvas = document.getElementById("game-canvas");
      if (typeof __gaimer_sendMessage !== "function" || !canvas) return false;
      const data = canvas.getContext("2d")?.getImageData(0, 0, canvas.width, canvas.height).data ?? [];
      for (let i = 0; i < data.length; i += 4) if (data[i] + data[i + 1] + data[i + 2] > 120) return true;
      return false;
    });

  it("loads every page but a game page with no violation, the theme script and reveal.js running and the theme switch working both ways", async () => {
    const files = (await walk(out, ".html")).filter((file) => !GAME_BY_URL.has(fileToUrl(path.relative(out, file))));
    assert.ok(files.length > 40);
    for (const file of files) {
      const url = fileToUrl(path.relative(out, file));
      const page = await browser.newPage();
      try {
        await page.setViewport({ width: 1280, height: 900 });
        await page.goto(`${server.url}${url}`, { waitUntil: "load" });
        // reveal.js shows an element once it is in view
        await page.evaluate(() => document.querySelector(".reveal").scrollIntoView({ block: "center", behavior: "instant" }));
        assert.ok(await until(() => page.evaluate(() => document.querySelector(".reveal").classList.contains("is-visible")), 5000), `${url}: reveal.js shows what is in view`);
        const state = () => page.evaluate(() => [document.documentElement.dataset.theme, document.documentElement.classList.contains("js"), document.querySelector("[data-theme-toggle]").getAttribute("aria-pressed"), document.querySelector("meta[name=theme-color]").content]);
        assert.deepEqual(await state(), ["dark", true, "true", "#0B0E10"], `${url}: the theme script ran`);
        await page.evaluate(() => document.querySelector("[data-theme-toggle]").click());
        assert.deepEqual(await state(), ["light", true, "false", "#F7F8F6"], `${url}: the switch turns the theme light`);
        await page.evaluate(() => document.querySelector("[data-theme-toggle]").click());
        assert.deepEqual(await state(), ["dark", true, "true", "#0B0E10"], `${url}: and dark again`);
        assert.deepEqual(await violations(page), [], url);
      } finally {
        await page.close();
      }
    }
  });

  it("plays every game on its page with no violation in any frame, and the page's policy names every inline script and style the frame really holds", async () => {
    for (const [url, entry] of GAME_BY_URL) {
      const page = await browser.newPage();
      try {
        await page.setViewport({ width: 1280, height: 900 });
        await page.goto(`${server.url}${url}`, { waitUntil: "load" });
        assert.ok(await until(() => gameRuns(gameFrameIn(page.mainFrame())), 15000), `${url}: the game runs`);
        // The frame's HTML as Chrome holds it, against the page's policy
        const policy = await page.evaluate(() => document.querySelector('meta[http-equiv="Content-Security-Policy"]').content);
        const frame = parseHtml(await page.evaluate(() => document.querySelector("#game iframe").srcdoc));
        const scripts = frame.querySelectorAll("script");
        for (const script of scripts.filter((script) => script.getAttribute("src") === undefined)) assert.ok(hashesIn(policy, "script-src").includes(cspHash(script.rawText)), `${url}: an inline script of the frame is in the policy`);
        for (const script of scripts.filter((script) => script.getAttribute("src") !== undefined)) assert.ok(directiveSources(policy, "script-src").includes(/^[a-z]+:/.exec(script.getAttribute("src"))[0]), `${url}: the scheme of a script the frame loads is in the policy`);
        for (const style of frame.querySelectorAll("style")) assert.ok(hashesIn(policy, "style-src").includes(cspHash(style.rawText)), `${url}: the frame's style is in the policy`);
        assert.equal(scripts.length, entry.version === "before" ? 2 : 3, url);
        assert.deepEqual(await violations(page), [], url);
      } finally {
        await page.close();
      }
    }
  });

  it("plays every game in the article, in the frame of its page, with no violation in any frame", async () => {
    const page = await browser.newPage();
    try {
      await page.setViewport({ width: 1280, height: 900 });
      await page.goto(`${server.url}/blog/${ARTICLE}/`, { waitUntil: "load" });
      for (const url of GAME_BY_URL.keys()) {
        // In view, as a reader plays it: Chrome draws no frame of a game out of view
        await page.evaluate((url) => {
          const button = document.querySelector(`.game-play[data-game-page="${url}"]`);
          button.closest(".game").scrollIntoView({ block: "start", behavior: "instant" });
          button.click();
        }, url);
        const pageFrame = () => page.frames().find((frame) => frame.url() === `${server.url}${url}`);
        assert.ok(await until(() => gameRuns(gameFrameIn(pageFrame())), 15000), `${url}: the game runs in the article`);
        // Before Play on the next game takes this one's frames away
        assert.deepEqual(await violations(page), [], `/blog/${ARTICLE}/, ${url}`);
      }
    } finally {
      await page.close();
    }
  });

  it("sees a violation where a policy leaves out what a page runs: the theme script under another hash, a game's data: scripts, on its page and in the article", async () => {
    const copy = await copyDir(out, path.join(tmp.dir, "broken"));
    const theme = themeScript(SRC);
    const edits = {
      "about/index.html": (html) => html.replace(cspHash(theme), cspHash(`${theme} `)),
      [`blog/${ARTICLE}/tetris-after/index.html`]: (html) => html.replace(" data:;", ";"),
    };
    for (const [rel, edit] of Object.entries(edits)) {
      const file = path.join(copy, rel);
      const html = await readFile(file, "utf8");
      assert.notEqual(edit(html), html, rel);
      await writeFile(file, edit(html));
    }
    const broken = await serve(copy);
    try {
      const about = await browser.newPage();
      try {
        await about.goto(`${broken.url}/about/`, { waitUntil: "load" });
        assert.equal(await about.evaluate(() => document.documentElement.classList.contains("js")), false, "the theme script did not run");
        const found = await violations(about);
        assert.ok(found.some((line) => /inline script/i.test(line)), found.join("\n") || "no violation seen");
      } finally {
        await about.close();
      }
      const game = await browser.newPage();
      try {
        await game.goto(`${broken.url}/blog/${ARTICLE}/tetris-after/`, { waitUntil: "load" });
        let found = [];
        assert.ok(await until(async () => (found = await violations(game)).some((line) => line.includes("data:text/javascript")), 15000), found.join("\n") || "no violation seen");
        assert.equal(await gameRuns(gameFrameIn(game.mainFrame())).catch(() => false), false, "the game did not start");
      } finally {
        await game.close();
      }
      // And in the article, where the game's frame is in the frame of its page
      const article = await browser.newPage();
      try {
        await article.goto(`${broken.url}/blog/${ARTICLE}/`, { waitUntil: "load" });
        await article.evaluate((url) => {
          const button = document.querySelector(`.game-play[data-game-page="${url}"]`);
          button.closest(".game").scrollIntoView({ block: "start", behavior: "instant" });
          button.click();
        }, `/blog/${ARTICLE}/tetris-after/`);
        let found = [];
        assert.ok(await until(async () => (found = await violations(article)).some((line) => line.includes("data:text/javascript")), 15000), found.join("\n") || "no violation seen");
      } finally {
        await article.close();
      }
    } finally {
      await broken.close();
    }
  });
});
