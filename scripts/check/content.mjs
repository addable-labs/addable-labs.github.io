#!/usr/bin/env node
// Gate: content (AC-06 … AC-13 of the first build; re-targeted to the Signal
// landing model by the redesign, REQ-024 and AC-09 … AC-15).
// The load-bearing facts of the acceptance criteria, checked as queries over
// the built output:
//   - both landing pages: exactly one h1, inside the hero; the primary CTA
//     promotes the existing apps — a.button-primary in the hero links the
//     #apps section (founder feedback round 1, si-yp2x; before that it was a
//     mailto: with a subject); the secondary CTA honours site.fluentorUrl (the
//     URL of the page's language when set, otherwise an honest
//     register-interest mailto: with the hero.fluentorInterest label);
//     three service headings equal to
//     the strings; the apps grid renders every data entry in order with its
//     name and status label and exactly the links it calls for, in its
//     action row: its url, "Repository" to a public repository and "Website"
//     to the public page of a product whose repository is private (si-gyc4),
//     then "Article" to the article about the app when the entry names one
//     and the build lists it (si-3hpa) — an entry with neither unlinked;
//     the trust section carries the factory phrase, the founder's name,
//     "AI-native", the article link and the proof link and links nothing else
//     named "factory"; at least two latest-writing cards — the newest three
//     listed articles of the language, newest first (si-absd) — with
//     category chips and the draft chip where due, and the link to the blog
//     index
//   - the about pages have the mission and approach sections and the
//     founding month ("September 2026" / "september 2026"), the first
//     sentence of their lead names the founder (the founder's request of
//     2026-09-23) and outside the lead the founder's name appears nowhere in
//     their main content, not even without its accents or in capitals
//     (founder call 2026-09-22: no founder section)
//   - every page's footer: mailto:hello@addablelabs.se with the address as
//     text, the company line the law asks for — name, organisation number and
//     registered seat (si-98hh) — the language switch to the counterpart path
//     (footer and header), the appearance toggle and the link to the page
//     language's feed; a game page (si-y6pp), one of the paths
//     src/_data/games.json names (gamePagePaths in scripts/lib/games.mjs), is
//     the game and nothing else and is left out, with a line naming it
//   - every GitHub repository the built site names — in a page, a feed, the
//     sitemap or a text file — is one of the public repositories it may link
//     (PUBLIC_REPOS in scripts/lib/apps.mjs, an allow-list, si-vwu8)
//   - every page's link preview shows its own image (si-awlu): an article
//     page its article's, /blog/<slug>/<image>, described in its imageAlt,
//     and every other page, the game pages included, the site's default
//     image, described in the strings' site.imageAlt; every article card, in
//     whichever listing, shows its article's image with alt="", as the title
//     link beside it names the article, and every article page shows its
//     image right under its summary, described in its imageAlt, or, where
//     its front matter names a hero figure, that drawing in the image's
//     place, an inline SVG described in its imageAlt
//   - both seed articles exist in both languages, the seed articles are
//     300–600 English words of prose and every later article 300–1,500, the
//     Gaimer article alone 300–1,850 (the founder's call, 26 September 2026)
//     and parts 1, 2, 3, 4, 5, 6 and 7 of the series 300–1,600, 300–2,030, 300–2,320, 300–3,000, 300–3,820, 300–2,150 and 300–2,200 (his calls of
//     29–31 October 2026 and 3–5 November 2026, and the article's own length for parts 6 and 7;
//     the figures' captions and diagram labels are not prose and do not count,
//     si-55iu, and neither do tables' cells), a draft shows "Draft"/"Utkast" on its page, in the listings
//     and in the feeds of a local build and has no page at all in the
//     production build (si-mzf1), an article dated after today is built but
//     listed nowhere (si-gxyg), and every article page ends with the "More
//     from the blog" band listing other articles of its language, never
//     itself (founder feedback 2026-09-22)
//   - every code block of an article stands on its page as in its source,
//     character for character, without the source's {% raw %} tags and a
//     list's indentation (si-l6u7)
//   - each blog index lists exactly the listed articles of its language,
//     newest first (si-absd), and each category page, in both languages,
//     those of its category: none of another category and none of its own
//     missing (si-thf3)
//   - an English article without a Swedish file (D206, scripts/lib/
//     fallback.mjs) is one of the Swedish side's articles in every rule
//     above — its listings, its feed, its landing cards, its "more from the
//     blog" bands — at the Swedish page that shows it, and that page holds
//     the English article under the line "Den här artikeln finns bara på
//     engelska." linking the English page, in an article element marked
//     lang="en", with the English title; its card in every Swedish list
//     wears the "På engelska" chip and marks its title and description
//     lang="en", and no other card or page does either
// Optional arguments: <built-site dir> [<source dir>].

import { readFile } from "node:fs/promises";
import path from "node:path";
import { PUBLIC_REPOS, PUBLIC_URL_PREFIX, entryUrl, githubRepos, publicRepo } from "../lib/apps.mjs";
import { codeBlockProblems, fencedBlocks } from "../lib/code-blocks.mjs";
import { articlesShownIn, fallbackPages } from "../lib/fallback.mjs";
import { gamePagePaths } from "../lib/games.mjs";
import { attr, loadPage, text } from "../lib/html.mjs";
import { DEFAULT_IMAGE } from "../lib/images.mjs";
import { exists, internalPath, langPrefix, loadSite, loadStrings, newestFirst, reporter, resolveDirs, walk } from "../lib/site.mjs";

const { out, src } = resolveDirs();
const site = await loadSite(src);
const strings = await loadStrings(src, site);
// REQ-011 (AC-11): the apps grid is driven by the data file, so the gate
// reads the same entries the templates render.
const apps = JSON.parse(await readFile(path.join(src, "_data", "portfolio.json"), "utf8"));
// REQ-016: one category page per entry of the data file the build paginates.
const categories = JSON.parse(await readFile(path.join(src, "_data", "categories.json"), "utf8"));
const report = reporter("content");
const FOUNDER = "Péter Blénessy";
const MONTH = { en: "September 2026", sv: "september 2026" };
const FACTORY_PHRASE = { en: "agent-run software factory", sv: "agentdriven mjukvarufabrik" };
// Aktiebolagslagen 28 kap. 5 § (si-98hh): a limited company states its name,
// its organisation number and its registered seat on its website. The seat is
// the town; the street address is the founder's home and is never published.
const COMPANY = { en: "Addable Labs AB · Org.nr 559602-2615 · Registered office: Eslöv", sv: "Addable Labs AB · Org.nr 559602-2615 · Säte: Eslöv" };
// REQ-012 (AC-13): "AI-native" or its Swedish rendering ("AI-nativt").
const AI_NATIVE = { en: "AI-native", sv: "AI-nativ" };
// REQ-009 (AC-09): while site.fluentorUrl is null the secondary CTA is
// a register-interest mailto: whose subject says so in the page's language.
const INTEREST_SUBJECT = { en: /interest/i, sv: /intresse/i };
const ARTICLE_SLUG = "how-this-site-was-built-by-agents";
// REQ-006 (AC-11): the two seed articles are 300–600 English words. Later
// articles (the factory series, si-xcpc) get a floor against stubs and a
// ceiling for a readable post: 300–1,500. The founder lifted the ceiling
// for two articles only: the Gaimer article (26 September 2026, si-y2zu) may
// run to 1,850, so that it can tell the significant changes its merges
// figure counts, the app's icon among them, and parts 1 and 2 of the series on
// AI agents (29–30 October 2026, si-puxr and we-644a4; "the word count is no
// problems", "I am fine with a 5-10 minute read") to 1,600 and 2,030, the 1,595
// and 2,004 words of the texts he reviewed, and part 3 (we-2oziu, revised in
// we-i0irb, we-71idz, we-vy2hw and we-2l80w) to 2,320, the 2,308 words of its
// text, and part 4 (skills-for-repeatable-work, we-hmwn1, revised in we-t3iqq,
// we-ym21w and we-48y5j) to 3,000, the 2,965 it has;
// and part 5 (30 October 2026,
// we-oxckc; "up to 3,000 words is fine") to 2,050 and, once the founder's third
// review round (3 November 2026, we-o64ik) moved its studies into the security
// section and added the terms and steps he asked for, to 2,100, above its
// 2,098, and, once he had said (3 and 5 November 2026, we-ej62o) that a longer
// read is fine and that no topic should be left hanging, and the mayor had
// allowed up to 3,500 for the least number that fits (5 November 2026), when
// the Advanced section was written out, the three studies were set out in
// full and the comparison of command-line tool, API and MCP server was added,
// to 3,350, above its 3,334, and, once the fact checker's findings on it were applied
// (5 November 2026, we-m84i7), to 3,500, the most the mayor allowed then, above
// its 3,494, and, once the founder's rule of 5 November 2026 (a word limit is a
// guide, depth over surface, no topic left hanging) had the mayor lift that
// ceiling and the items left out for words were added (we-fyhmn), to 3,750,
// above its 3,746, and, once the founder's comments on review page version 13
// and the second fact check (5 November 2026, we-q3cjj) had the studies' terms
// explained and some claims narrowed, to 3,820, above its 3,810,
// and part 6 (where-the-agent-runs; 30 October 2026, we-1nih4, "up to 3,000
// words is fine"), cut after a fresh read to 2,128 words (31 October 2026,
// we-9v2mk), again for developers to 2,000 (we-rz9d0) and 2,010 after the
// founder's comments (we-103hu; the gate now counts 1,995, as it no longer
// takes the markup of a code block for words), to 2,150, above its measured
// count, the article's own length (15 November 2026, si-oil5),
// and part 7 (set-the-limits-in-advance; 31 October 2026, we-fq1ll, "up to
// 3,000 words is fine"), cut to 2,173 words after the pass for developers
// (we-rz9d0) and to 2,096 in the second round (we-ju8nq; the gate now counts
// 2,074, as it no longer takes the markup of a code block for words), to 2,100,
// above its measured count, the article's own length (15 November 2026,
// si-yakv), and to 2,200, above its 2,168, once the sentences the vendors'
// pages had made wrong were corrected (30 December 2026, si-fih5),
// and the deep dive on what fills an agent's context, outside the
// series, 3,000, after the founder's comments (29 December 2026: what happens to an idle
// session, a study of 2026 beside each marked one of 2025, a real example in place of a made-up
// one and what has changed since 2025); 2,520 earlier that day (agent
// and harness explained, not "tool"); 2,450, above its 2,446, earlier that day, we-pkiws, after the fourth fact check and
// the beginner's walk-through, which now measures before the first task; the founder said on
// 5 November 2026 that a word limit is a guide and no topic should be left hanging, and the
// mayor allowed up to 2,500; 2,360 earlier that day, we-1i25g, after the third fact check, the
// English re-read and the beginner's last stumbles; 2,243 earlier that day, we-gyx7g, after the second fact check, the English re-read and the
// beginner's walk-through; 2,186 earlier that day,
// we-8isv7, after the first fact check, the English read and the reader panel; 2,237
// on 22 November, we-ldb50, after the fact
// check and the Swedish editor's report added what they asked for; first 2,100, above
// 2,082, on 21 November, we-meawo; the founder asked for it "to clarity", not to a
// length), and its companion on memory that outlives a session, also outside the series,
// 3,000 like its companion (29 December 2026); 2,985, above its 2,982, earlier that day (we-nl2ou, which restructured the article
// after the fact check, the English read and the reader panel and made it shorter; 3,850,
// above 3,842, on 22 November, we-6p0jq; 3,800, above 3,759, on 21 November, we-7bswi;
// asked for the same way), and the long read on security when agents work on
// their own, outside the series, 3,700 (3,000 on 30 December 2026, we-yadnu, the founder's call for
// long reads; 3,400, above 3,387, on 31 December 2026, we-j89rp, after the fix round that added the
// first limit at GitHub, the trial's setup and the table of what each setup suits; 3,700 the same day, after a beginner's
// read: how to make the agent's key and how to check the rule); every other article keeps 1,500.
const SEED_ARTICLES = new Set([ARTICLE_SLUG, "lessons-from-building-niva"]);
const WORD_RANGE = { seed: [300, 600], other: [300, 1500] };
const WORD_CEILING = new Map([
  ["cleaning-up-gaimer", 1850],
  ["what-makes-a-chat-an-ai-agent", 1600],
  ["the-instruction-file", 2030],
  ["agents-with-a-scope-each", 2320],
  ["skills-for-repeatable-work", 3000],
  ["mcp-reaching-your-systems", 3820],
  ["where-the-agent-runs", 2150],
  ["set-the-limits-in-advance", 2200],
  ["what-fills-an-ai-agents-context", 3000],
  ["memory-that-outlives-an-ai-agents-session", 3000],
  ["security-when-ai-agents-work-on-their-own", 3700],
]);

async function page(relPath) {
  const file = path.join(out, relPath);
  if (!(await exists(file))) {
    report.fail(`${relPath} is missing`);
    return null;
  }
  return loadPage(file, out, site);
}

/** The subject of a mailto: href, decoded; "" when absent. */
function mailtoSubject(href) {
  try {
    return new URL(href).searchParams.get("subject") ?? "";
  } catch {
    return "";
  }
}

/**
 * The first sentence of a text: up to and including the first ".", "!" or
 * "?" that whitespace follows, or the whole text when none does.
 */
function firstSentence(value) {
  return value.split(/(?<=[.!?])\s/, 1)[0];
}

/**
 * A text with its accents and case folded away (NFD, combining marks dropped,
 * lower case), so "Peter Blenessy" and "PÉTER BLÉNESSY" read as the founder's
 * name.
 */
function folded(value) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

// Landing pages
for (const lang of site.languages.codes) {
  const prefix = langPrefix(lang, site);
  const rel = `${prefix.replace(/^\//, "")}${prefix ? "/" : ""}index.html`;
  const landing = await page(rel);
  if (!landing) continue;
  const doc = landing.doc;
  const hero = doc.querySelector(".hero");

  // REQ-009 (AC-09): the hero contains the page's only h1.
  report.check(doc.querySelectorAll("h1").length === 1 && hero?.querySelectorAll("h1").length === 1, `${rel}: exactly one h1, inside .hero`);
  // REQ-009 (AC-09) as amended by founder feedback round 1
  // (si-yp2x): the primary CTA promotes what exists — it is the hero's
  // a.button-primary, labelled hero.ctaPrimary, and links the apps section
  // (#apps, an id on the same page). Email stays the secondary CTA's and the
  // contact band's job.
  const primary = hero?.querySelector("a.button-primary");
  const primaryHref = attr(primary, "href") ?? "";
  // The button's text is the label plus the decorative, aria-hidden arrow.
  const primaryLabel = text(primary).replace(/→$/, "").trim();
  report.check(primary !== null && primary !== undefined && primaryHref === "#apps" && doc.querySelector("#apps") !== null && primaryLabel === strings[lang].hero.ctaPrimary, `${rel}: primary CTA is "${strings[lang].hero.ctaPrimary}" linking #apps`);
  // REQ-009 (AC-09): the secondary CTA honours site.fluentorUrl, the page of
  // the page's language (si-wpwe).
  const secondary = hero?.querySelector("a.button-secondary");
  const secondaryHref = attr(secondary, "href") ?? "";
  if (site.fluentorUrl) {
    report.check(secondary && secondaryHref === site.fluentorUrl[lang] && text(secondary) === strings[lang].hero.fluentorLink, `${rel}: secondary CTA links site.fluentorUrl.${lang} (${site.fluentorUrl[lang]}) as "${strings[lang].hero.fluentorLink}"`);
  } else {
    const honest = secondary && secondaryHref.startsWith("mailto:hello@addablelabs.se?subject=") && INTEREST_SUBJECT[lang].test(mailtoSubject(secondaryHref)) && text(secondary) === strings[lang].hero.fluentorInterest;
    report.check(honest, `${rel}: secondary CTA is a register-interest mailto: labelled "${strings[lang].hero.fluentorInterest}" while site.fluentorUrl is null`);
  }

  // REQ-010 (AC-10): three service headings equal to the strings.
  const serviceHeadings = doc.querySelectorAll(".service h2, .service h3").map(text);
  report.check(serviceHeadings.length === 3, `${rel}: three service headings (${serviceHeadings.length})`);
  for (const key of ["ai-apps", "ai-adoption", "experiments"]) {
    const title = strings[lang].themes[key].title;
    report.check(serviceHeadings.includes(title), `${rel}: service heading "${title}"`);
  }

  // REQ-011 (AC-11): one card per data entry, in data order, with the
  // strings name and status label, and exactly the links
  // its entry calls for, each an a.app-action in the card's action row
  // (.app-actions): first its url — labelled "Repository" when it is the
  // repository on github.com and "Website" when it is the public page of a
  // product whose repository is private (si-gyc4), so no card calls a
  // private repository open — then, beside it, the article about the app
  // when the entry names one and this build lists it (founder request
  // 2026-09-23, si-3hpa), labelled "Article" and linking the article in the
  // page's language. A draft in the production build and an article dated
  // after today are listed nowhere, and no card links them either. An entry
  // with no url and no listed article links nothing.
  const articles = await articlesShownIn(src, site, lang);
  const entries = doc.querySelectorAll(".portfolio-entry");
  report.check(entries.length === apps.length, `${rel}: apps grid renders one entry per data entry (${entries.length} of ${apps.length})`);
  apps.forEach((app, index) => {
    const entry = entries[index];
    const copy = strings[lang].portfolio[app.key];
    const name = text(entry?.querySelector(".portfolio-name"));
    report.check(entry !== undefined && name === copy?.name, `${rel}: entry ${index + 1} is "${copy?.name}" (${name || "missing"})`);
    report.check(entry !== undefined && text(entry).includes(strings[lang].portfolioStatus[app.status] ?? "\u0000"), `${rel}: ${copy?.name} entry states its status "${strings[lang].portfolioStatus[app.status]}"`);
    const links = entry?.querySelectorAll("a[href]") ?? [];
    // The links the entry calls for, in the order of its action row. Each
    // link's text is its label and then its decorative, aria-hidden arrow:
    // ↗ for a link that leaves the site, → for one that stays on it.
    const wanted = [];
    const url = entryUrl(app, lang);
    if (url !== null) {
      const repository = url.startsWith(PUBLIC_URL_PREFIX);
      wanted.push({ what: repository ? "its repository" : "its public page", href: url, label: strings[lang].portfolio[repository ? "repoLink" : "siteLink"], arrow: "↗" });
    }
    if (app.article !== undefined) {
      const article = articles.find((item) => item.slug === app.article);
      if (!article) {
        report.fail(`${rel}: ${copy?.name} entry names the article "${app.article}", which is not a ${lang} article`);
      } else if (article.listed) {
        wanted.push({ what: "its article", href: article.path, label: strings[lang].portfolio.articleLink, arrow: "→" });
      } else {
        report.check(!links.some((link) => attr(link, "href") === article.path), `${rel}: ${copy?.name} entry does not link its article ${article.path} ${because(article)}`);
      }
    }
    const row = entry?.querySelector(".app-actions")?.querySelectorAll("a[href]") ?? [];
    wanted.forEach((link, position) => {
      const found = row[position];
      const label = text(found).endsWith(link.arrow) ? text(found).slice(0, -link.arrow.length).trim() : undefined;
      report.check(found !== undefined && attr(found, "href") === link.href && (attr(found, "class") ?? "").split(/\s+/).includes("app-action") && label === link.label, `${rel}: ${copy?.name} entry links ${link.what} (${link.href}) through a.app-action labelled "${link.label} ${link.arrow}", ${position === 0 ? "first" : "second"} in its action row`);
    });
    const count = ["no link", "one link", "two links"][wanted.length];
    report.check(entry !== undefined && links.length === wanted.length, wanted.length === 0 ? `${rel}: ${copy?.name} entry has no link (private repository)` : `${rel}: ${copy?.name} entry has ${count}, ${wanted.map((link) => link.what).join(" and ")}, and no other`);
  });

  // REQ-012 (AC-13): the trust section.
  const trust = doc.querySelector(".trust");
  const trustText = text(trust);
  const articlePath = `${prefix}/blog/${ARTICLE_SLUG}/`;
  report.check(trust !== null && trustText.includes(FACTORY_PHRASE[lang]), `${rel}: trust section mentions "${FACTORY_PHRASE[lang]}"`);
  report.check(trust !== null && trustText.includes(FOUNDER), `${rel}: trust section names ${FOUNDER}`);
  report.check(trust !== null && trustText.includes(AI_NATIVE[lang]), `${rel}: trust section says "${AI_NATIVE[lang]}"`);
  const trustLinks = trust?.querySelectorAll("a[href]") ?? [];
  report.check(trustLinks.some((a) => attr(a, "href") === articlePath), `${rel}: trust section links ${articlePath}`);
  report.check(trustLinks.some((a) => attr(a, "href") === "#apps" || (attr(a, "href") ?? "").startsWith("https://github.com/addable-labs/ashlands")), `${rel}: trust section links #apps or the Ashlands repository as proof`);
  const factoryLinks = trustLinks.filter((a) => attr(a, "href") !== articlePath && /factory/i.test(`${text(a)} ${attr(a, "href")}`));
  report.check(trust !== null && factoryLinks.length === 0, `${rel}: trust section has no other link named "factory"`);
  const note = doc.querySelector(".factory-note");
  report.check(note !== null && note.querySelectorAll("a[href]").every((a) => attr(a, "href") === articlePath), `${rel}: factory note links nothing but the article`);

  // REQ-013 (AC-14): at least two latest-writing cards with a category chip
  // each, the draft chip where the article is a draft, and the blog link.
  const posts = doc.querySelectorAll("main .post");
  report.check(posts.length >= 2, `${rel}: latest-writing section lists at least two articles (${posts.length})`);
  for (const post of posts) {
    const href = attr(post.querySelector(".post-title a"), "href");
    const chip = post.querySelector("a.chip-cat");
    report.check(chip !== null && (attr(chip, "href") ?? "").startsWith(`${prefix}/blog/`), `${rel}: post ${href} carries a category chip link`);
    const article = articles.find((item) => item.path === href);
    const hasDraftChip = post.querySelector(".chip-draft") !== null;
    report.check(article !== undefined && hasDraftChip === article.draft, `${rel}: post ${href} ${article?.draft ? "carries" : "omits"} the draft chip`);
  }
  // REQ-013 (si-absd): the cards are the newest three listed articles of the
  // language, newest first: the first three of the list the blog index is
  // held to below. So the newest article takes the first card, and no
  // article of another language, none dated after today and no draft of the
  // production build takes one. One line names what the section gets wrong.
  const newest = listedNewestFirst(articles).slice(0, 3);
  const shown = doc.querySelectorAll("main .post .post-title a").map((a) => attr(a, "href"));
  const writingProblems = listingProblems(shown, newest, (href) => {
    const article = articles.find((item) => item.path === href);
    if (!article) return `${href} (not a ${lang} article)`;
    return article.listed ? `${href} (not one of the newest three)` : `${href} ${because(article)}`;
  });
  const unlisted = articles.filter((article) => !article.listed).map((article) => `${article.path} ${because(article)}`);
  report.check(writingProblems.length === 0, `${rel}: latest-writing section lists the newest three listed ${lang} articles, newest first (${newest.join(", ") || "none"})${unlisted.length > 0 ? `, not ${unlisted.join(", ")}` : ""}${writingProblems.length > 0 ? ` — ${writingProblems.join("; ")}` : ""}`);
  report.check(doc.querySelectorAll(`main a[href="${prefix}/blog/"]`).length >= 1, `${rel}: links the blog index ${prefix}/blog/`);
  report.check(doc.querySelectorAll('main a[href^="mailto:hello@addablelabs.se"]').length >= 1, `${rel}: mailto:hello@addablelabs.se in the page body`);
}

// About pages
for (const lang of site.languages.codes) {
  const prefix = langPrefix(lang, site);
  const rel = `${prefix.replace(/^\//, "")}${prefix ? "/" : ""}about/index.html`;
  const about = await page(rel);
  if (!about) continue;
  const main = text(about.doc.querySelector("main"));
  const lead = text(about.doc.querySelector("main .page-hero .lead"));
  const opening = firstSentence(lead);
  const h2s = about.doc.querySelectorAll("main h2").map(text);
  // Founder call 2026-09-22: a mission section and no founder section. The
  // lead's first sentence must name the founder (the founder's request of
  // 2026-09-23), as the landing page's trust section must (REQ-012): the name
  // only in a later sentence of the lead fails. Outside the lead the name
  // appears nowhere in the page's main content, with or without its accents
  // and in any case: "Peter Blenessy" names the founder too.
  report.check(h2s.includes(strings[lang].about.missionHeading), `${rel}: mission section present`);
  report.check(opening.includes(FOUNDER), `${rel}: lead's first sentence names ${FOUNDER}${opening.includes(FOUNDER) ? "" : ` — it reads "${opening}"`}`);
  report.check(!folded(main.replace(lead, "")).includes(folded(FOUNDER)), `${rel}: no founder section (outside the lead, the main content does not name ${FOUNDER}, ignoring accents and case)`);
  // REQ-012: the founding month moved from the landing page to the about page.
  report.check(main.includes(MONTH[lang]), `${rel}: contains "${MONTH[lang]}"`);
  report.check(h2s.includes(strings[lang].about.approachHeading), `${rel}: approach section present`);
  report.check(about.doc.querySelectorAll('main a[href^="mailto:hello@addablelabs.se"]').length >= 1, `${rel}: mailto:hello@addablelabs.se in the page body`);
}

// Every page: footer contact, the company line, language switch, toggle, feed
// link. A game page has none of them: it is the game and nothing else.
const GAME_PAGES = gamePagePaths(src);
// The articles in English only (D206): the Swedish page that shows each, and
// where the language switch leads from it and from the English page, which
// claim no hreflang alternate to read that from.
const FALLBACKS = new Map((await fallbackPages(src, site)).filter((entry) => !entry.omitted).map((entry) => [entry.path, entry]));
const SWITCH_TO = new Map([...FALLBACKS.values()].flatMap((entry) => [[entry.path, entry.original], [entry.original, entry.path]]));
const pages = [];
const everyPage = [];
for (const file of await walk(out, ".html")) {
  const p = await loadPage(file, out, site);
  everyPage.push(p);
  if (GAME_PAGES.has(p.url)) report.ok(`${p.relPath}: a game page, the game and nothing else: no footer, language switch, toggle or feed link to check`);
  else pages.push(p);
}
let footerProblems = 0;
let companyProblems = 0;
let controlProblems = 0;
for (const p of pages) {
  const footer = p.doc.querySelector("footer");
  // REQ-014 (AC-15): the address is the visible text of the footer's mailto: link.
  const mailto = footer?.querySelectorAll('a[href^="mailto:hello@addablelabs.se"]') ?? [];
  if (!footer || !mailto.some((a) => text(a) === site.email)) {
    footerProblems += 1;
    report.fail(`${p.relPath}: footer lacks the mailto:hello@addablelabs.se link with the address as text`);
  }
  // The company line the law asks for, in the page's language. Read from the
  // rendered text, so the facts are checked as a visitor sees them however
  // the partial marks them up.
  const company = COMPANY[p.lang];
  if (!text(footer).includes(company)) {
    companyProblems += 1;
    report.fail(`${p.relPath}: footer lacks the company line "${company}"`);
  }
  // REQ-014 (AC-15): the language switches point at the counterpart page —
  // the other language's hreflang alternate in the head — in the footer
  // (a.lang-switch-footer) and still in the header (a.lang-switch); pages
  // without a counterpart (404) have no alternates and no switch. An English
  // article without a Swedish file and the Swedish page that shows it claim
  // no alternate and switch to each other (D206).
  const other = site.languages.codes.find((code) => code !== p.lang);
  const counterpart = internalPath(attr(p.doc.querySelector(`head link[rel="alternate"][hreflang="${other}"]`), "href"), site) ?? SWITCH_TO.get(p.url);
  if (counterpart) {
    for (const [where, selector] of [["footer", "footer a.lang-switch-footer"], ["header", "header a.lang-switch"]]) {
      if (attr(p.doc.querySelector(selector), "href") !== counterpart) {
        controlProblems += 1;
        report.fail(`${p.relPath}: ${where} language switch does not point at ${counterpart}`);
      }
    }
  }
  // REQ-007, REQ-014 (AC-15): the appearance toggle is a real button on every page.
  if (p.doc.querySelectorAll("button[data-theme-toggle]").length === 0) {
    controlProblems += 1;
    report.fail(`${p.relPath}: no button[data-theme-toggle]`);
  }
  // REQ-014 (AC-15): a visible link to the page language's feed.
  const feedPath = `${langPrefix(p.lang, site)}/feed.xml`;
  if (p.doc.querySelectorAll(`a[href="${feedPath}"]`).length === 0) {
    controlProblems += 1;
    report.fail(`${p.relPath}: no link to ${feedPath}`);
  }
}
report.check(footerProblems === 0, `every page's footer links mailto:hello@addablelabs.se with the address as text (${pages.length} pages)`);
report.check(companyProblems === 0, `every page's footer states "${COMPANY[site.languages.default]}" in the page's language (${pages.length} pages)`);
report.check(controlProblems === 0, "every page carries the language switch to its counterpart, the appearance toggle and the feed link");

// REQ-011 (si-vwu8): every GitHub repository the built site names — a link or
// text, in a page, a feed, the sitemap or a text file such as the font
// licence — is one of the public repositories it may link. An allow-list, not
// a list of private repositories to keep out: it refuses a repository nobody
// thought of, and it names only public things. A failure names both fixes
// (si-bifa): a public repository goes on PUBLIC_REPOS, and a page of
// GitHub's own that githubRepos() reads as a repository is held out by its
// host (NON_REPOSITORY_HOSTS) or by the first segment of its path on
// github.com (RESERVED_NAMES).
const named = new Set(); // the PUBLIC_REPOS entries the site names
let repoProblems = 0;
for (const extension of [".html", ".xml", ".txt"]) {
  for (const file of await walk(out, extension)) {
    const rel = path.relative(out, file).split(path.sep).join("/");
    for (const repo of new Set(githubRepos(await readFile(file, "utf8")))) {
      const allowed = publicRepo(repo);
      if (allowed) {
        named.add(allowed);
      } else {
        repoProblems += 1;
        report.fail(`${rel}: names github.com/${repo}, which is not one of the public repositories the site may link (PUBLIC_REPOS in scripts/lib/apps.mjs); if the address is a page of GitHub's own that names no repository, hold it out there by its host (NON_REPOSITORY_HOSTS) or by the first segment of its path on github.com (RESERVED_NAMES)`);
      }
    }
  }
}
report.check(repoProblems === 0, `every GitHub repository the site names is one of the public repositories it may link: ${PUBLIC_REPOS.filter((repo) => named.has(repo)).join(", ") || "none named"}`);

// The article images (si-awlu). A page's link preview shows its own image:
// an article page its article's, from the article's media directory and
// described in its language, and every other page — the landing, about,
// blog and category pages, the 404 page and the game pages — the site's
// default one. A card shows its article's image and nothing else, with
// alt="", since the title link beside it already names the article.
const articleByPath = new Map();
for (const lang of site.languages.codes) {
  for (const article of await articlesShownIn(src, site, lang)) articleByPath.set(article.path, article);
}
const origin = site.url.replace(/\/$/, "");
/** Every URL an img or a picture's source may show, once each: its src and each of its srcset's candidates. */
const imageUrls = (...elements) => [...new Set(elements.flatMap((element) => [attr(element, "src"), ...(attr(element, "srcset") ?? "").split(",").map((candidate) => candidate.trim().split(/\s+/)[0])]).filter(Boolean))];
let previewProblems = 0;
let cardProblems = 0;
let cards = 0;
let languageProblems = 0;
let fallbackCards = 0;
for (const p of everyPage) {
  const article = articleByPath.get(p.url);
  const want = article ? { url: `${origin}/blog/${article.slug}/${article.image}`, alt: article.imageAlt, what: "its article's image" } : { url: `${origin}${DEFAULT_IMAGE}`, alt: strings[p.lang].site.imageAlt, what: "the site's default image" };
  const image = attr(p.doc.querySelector('meta[property="og:image"]'), "content");
  const alt = attr(p.doc.querySelector('meta[property="og:image:alt"]'), "content");
  if (image !== want.url || alt !== want.alt) {
    previewProblems += 1;
    report.fail(`${p.relPath}: its link preview shows ${image ?? "no image"}, described as ${JSON.stringify(alt ?? null)}, not ${want.what}, ${want.url}, described as ${JSON.stringify(want.alt)}`);
  }
  for (const card of p.doc.querySelectorAll(".post")) {
    cards += 1;
    const href = attr(card.querySelector(".post-title a"), "href");
    const own = articleByPath.get(href);
    const images = card.querySelectorAll("img");
    const urls = images.length === 1 ? imageUrls(...card.querySelectorAll("picture source"), images[0]) : [];
    if (!own || images.length !== 1 || attr(images[0], "alt") !== "" || urls.length === 0 || !urls.every((url) => url.startsWith(`/blog/${own.slug}/`))) {
      cardProblems += 1;
      const shown = images.length === 1 ? `${urls.join(", ") || "an image without a source"} with alt=${JSON.stringify(attr(images[0], "alt") ?? null)}` : `${images.length} images`;
      report.fail(`${p.relPath}: the card for ${href} shows ${shown}, not its article's image alone with alt=""`);
    }
    // D206: the card of an English article on the Swedish side wears the
    // "På engelska" chip and marks its title and description English; no
    // other card does either.
    const inEnglish = own?.fallback === true;
    if (inEnglish) fallbackCards += 1;
    const chips = card.querySelectorAll(".chip-lang").map(text);
    const marked = [".post-title", ".post-text"].map((selector) => attr(card.querySelector(selector), "lang") ?? null);
    const wantMark = inEnglish ? site.languages.default : null;
    if ((inEnglish ? chips.length !== 1 || chips[0] !== strings[p.lang].article.inEnglishLabel : chips.length !== 0) || marked.some((value) => value !== wantMark)) {
      languageProblems += 1;
      report.fail(`${p.relPath}: the card for ${href} ${inEnglish ? `shows an article in English: it wears the chip "${strings[p.lang].article.inEnglishLabel}" and marks its title and description lang="${wantMark}"` : "shows an article in the page's language: it wears no language chip and marks no lang"}, not chips ${JSON.stringify(chips)} and lang ${JSON.stringify(marked)}`);
    }
  }
  // D206: the line that says an article is only in English, on the Swedish
  // page that shows it and on no other page.
  if (!FALLBACKS.has(p.url) && p.doc.querySelector(".article-lang-note") !== null) {
    languageProblems += 1;
    report.fail(`${p.relPath}: carries the line for an article in English only, but it shows no English article on the other side`);
  }
}
report.check(previewProblems === 0, `every page's link preview shows its own image: an article page its article's, every other page ${DEFAULT_IMAGE} (${everyPage.length} pages)`);
report.check(cardProblems === 0, `every article card shows its article's image with alt="" (${cards} cards)`);
report.check(languageProblems === 0, `every card of an English article on the Swedish side wears "${strings.sv?.article.inEnglishLabel}" and marks its English text (${fallbackCards} of ${cards} cards), and no other card or page claims to show an article in English`);

/**
 * Why the built site owes this article nothing: it is a draft and this is the
 * production build, which leaves drafts out altogether (si-mzf1), or it is
 * dated after today and so is built but unlisted (si-gxyg). Used in the
 * message the gate prints, so a passing run says out loud which article it
 * expected to be absent and why.
 */
function because(article) {
  return article.omitted ? "(a draft, and this is the production build)" : `before ${article.date}`;
}

/**
 * What a listing gets wrong when it must show the article paths `want`, in
 * that order, and shows `got`: each path it shows but should not (worded by
 * `describe`), each it misses, each it shows twice and, when it shows exactly
 * the right ones, the order it shows them in. Empty when `got` is `want`.
 */
function listingProblems(got, want, describe) {
  const extra = [...new Set(got.filter((href) => !want.includes(href)))];
  const missing = want.filter((href) => !got.includes(href));
  const twice = [...new Set(got.filter((href, index) => got.indexOf(href) !== index))];
  const problems = [];
  if (extra.length > 0) problems.push(`extra: ${extra.map(describe).join(", ")}`);
  if (missing.length > 0) problems.push(`missing: ${missing.join(", ")}`);
  if (twice.length > 0) problems.push(`listed twice: ${twice.join(", ")}`);
  if (problems.length === 0 && got.some((href, index) => href !== want[index])) problems.push(`in another order: ${got.join(", ")}`);
  return problems;
}

/**
 * The paths of the listed ones of `articles`, newest first: what a listing of
 * them must show, in its order (`newestFirst`, the build's own comparison).
 */
function listedNewestFirst(articles) {
  return newestFirst(articles.filter((article) => article.listed)).map((article) => article.path);
}

// Articles: existence, word count, the draft label, and the two ways an
// article stays off the listings
for (const lang of site.languages.codes) {
  const articles = await articlesShownIn(src, site, lang);
  report.check(articles.length >= 2, `${lang}: at least two articles in the source tree (${articles.length})`);
  const prefix = langPrefix(lang, site);
  const listing = await page(`${prefix.replace(/^\//, "")}${prefix ? "/" : ""}blog/index.html`);
  const feedFile = path.join(out, prefix.replace(/^\//, ""), "feed.xml");
  const feed = (await exists(feedFile)) ? await readFile(feedFile, "utf8") : "";
  // The article each feed item is for: the <link> that follows its <item>.
  const feedItems = [...feed.matchAll(/<item>[\s\S]*?<link>([^<]*)<\/link>/g)].map(([, url]) => url);
  const draftLabel = strings[lang].article.draftLabel;
  for (const article of articles) {
    const rel = `${article.path.replace(/^\//, "")}index.html`;
    if (article.omitted) {
      // The production build carries no draft at all: not merely unlisted —
      // there is no page at its URL, and nothing anywhere points at one
      // (si-mzf1). Assert that rather than skipping the article, or the gate
      // would fall silent on exactly the thing it is here to prove. The blog
      // index's line below names it as left out, and refuses a card for it.
      report.check(!(await exists(path.join(out, rel))), `${rel} is not built ${because(article)}`);
      report.check(!feed.includes(article.url), `${lang} feed has no item for ${article.slug} ${because(article)}`);
      continue;
    }
    const built = await page(rel);
    if (!built) continue;
    // An English article on the Swedish side (D206): the page shows it in
    // English, its title and its text in an article element marked so,
    // under one line in the page's language that says it is only in English
    // and links the English page.
    if (article.fallback) {
      const line = built.doc.querySelector("main .article-lang-note");
      const note = line?.querySelector("a[href]");
      const noteText = text(note).replace(/→$/, "").trim();
      const shown = built.doc.querySelector("main article.article");
      const above = line !== null && shown !== null && line.nextElementSibling === shown;
      const heading = text(shown?.querySelector("h1"));
      const want = strings[lang].article.onlyInEnglish;
      report.check(above && attr(note, "href") === article.original && noteText === want && attr(shown, "lang") === site.languages.default && heading === article.title, `${rel}: shows ${article.original} in English: the line "${want}" right above it links ${article.original}, the article is marked lang="${site.languages.default}" and its title is "${article.title}"${above ? "" : " (no such line right above the article)"}`);
    }
    // Its image right under its summary (si-awlu), described in its own
    // language, from its own media directory, and not lazy: it may be the
    // largest thing on the first screen. An article whose front matter names
    // a hero figure shows that drawing in the image's place instead: one
    // inline SVG and no image in its header, described as its imageAlt.
    if (article.heroFigure) {
      const hero = built.doc.querySelectorAll(".article-header img, .article-header svg");
      const underSummary = built.doc.querySelector(".article-header .article-summary + svg.article-image") === hero[0];
      report.check(hero.length === 1 && underSummary && attr(hero[0], "role") === "img" && attr(hero[0], "aria-label") === article.imageAlt, `${rel}: shows its hero figure, ${article.heroFigure}, in its image's place under its summary, described as its imageAlt${hero.length === 1 ? "" : ` (${hero.length} images and drawings in its header)`}`);
    } else {
      const hero = built.doc.querySelectorAll(".article-header img");
      const heroUrls = hero.length === 1 ? imageUrls(hero[0]) : [];
      const underSummary = built.doc.querySelector(".article-header .article-summary + img.article-image") === hero[0];
      report.check(hero.length === 1 && underSummary && attr(hero[0], "alt") === article.imageAlt && attr(hero[0], "loading") !== "lazy" && heroUrls.length > 0 && heroUrls.every((url) => url.startsWith(`/blog/${article.slug}/`)), `${rel}: shows its image, /blog/${article.slug}/, under its summary, described as its imageAlt and loaded at once${hero.length === 1 ? "" : ` (${hero.length} images in its header)`}`);
    }
    // Its code blocks as its source has them (si-l6u7): the build renders an
    // article with Nunjucks before Markdown, which takes the braces of a
    // GitHub Actions secret in a code block for its own and prints nothing.
    // An English article on the Swedish side is held to its English source.
    const source = path.relative(path.dirname(src), article.file).split(path.sep).join("/");
    const blocks = fencedBlocks(await readFile(article.file, "utf8"));
    const blockProblems = codeBlockProblems(blocks, built.doc.querySelectorAll(".article-body pre").map((pre) => pre.textContent), source);
    for (const problem of blockProblems) report.fail(`${rel}: ${problem}`);
    if (blockProblems.length === 0) report.ok(`${rel}: shows every code block of ${source} as it stands there (${blocks.length})`);
    if (lang === site.languages.default) {
      // The prose only: a figure's caption and the labels inside its SVG
      // panels are removed before counting (founder feedback 2026-09-21,
      // si-55iu), so an illustrated article is measured like a plain one.
      // A table goes too: its cells are data, not prose, and the context
      // study's tables (2026-09-24) would otherwise spend its words.
      const body = built.doc.querySelector(".article-body");
      for (const element of body?.querySelectorAll("figure, table") ?? []) element.remove();
      const words = text(body).split(/\s+/).filter(Boolean).length;
      const [min, max] = SEED_ARTICLES.has(article.slug) ? WORD_RANGE.seed : [WORD_RANGE.other[0], WORD_CEILING.get(article.slug) ?? WORD_RANGE.other[1]];
      report.check(words >= min && words <= max, `${rel}: ${words} words (${min}–${max})`);
    }
    // The ending band (founder feedback 2026-09-22): the other articles of
    // the page's language as .post cards — at least one, never the page
    // itself, every one an article of this language — and the blog link.
    const more = built.doc.querySelector(".article-more");
    const moreLinks = (more?.querySelectorAll(".post .post-title a") ?? []).map((a) => attr(a, "href"));
    const others = articles.filter((other) => other.path !== article.path).map((other) => other.path);
    report.check(more !== null && moreLinks.length >= 1 && moreLinks.every((href) => others.includes(href)), `${rel}: "more from the blog" lists other ${lang} articles (${moreLinks.length ? moreLinks.join(", ") : "none"})`);
    report.check(more !== null && (more.querySelectorAll("a[href]") ?? []).some((a) => attr(a, "href") === `${prefix}/blog/`), `${rel}: "more from the blog" links the ${lang} blog index`);
    if (listing && !article.scheduled) {
      // REQ-013, REQ-016: the listings are .post cards whose title link is the
      // article and whose draft label is the .chip-draft chip. A draft that
      // reaches here is a draft in a local build, where it is listed and wears
      // its label like any other article (si-mzf1). Which articles the index
      // lists is the index line's to check, below: it names each one missing
      // and each card for an article dated after today, which is built, as
      // the page above, but listed nowhere until that day (si-gxyg).
      const entry = listing.doc.querySelectorAll(".post").find((item) => attr(item.querySelector(".post-title a"), "href") === article.path);
      if (entry) report.check((text(entry.querySelector(".chip-draft")) === draftLabel) === article.draft, `${lang} blog index entry for ${article.slug} ${article.draft ? "carries" : "omits"} "${draftLabel}"`);
    }
    if (article.scheduled) {
      // No item for it. A listed article may still link it in its content:
      // it is unlisted, not secret, and its page is built (si-gyc4).
      report.check(!feedItems.includes(article.url), `${lang} feed has no item for ${article.slug} before ${article.date}`);
      continue;
    }
    const itemTitle = new RegExp(`<title>${article.draft ? `${draftLabel}: ` : ""}[^<]*</title>[\\s\\S]*?<link>${article.url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}</link>`);
    report.check(itemTitle.test(feed), `${lang} feed item for ${article.slug} ${article.draft ? `carries "${draftLabel}"` : "present"}`);
  }

  // The blog index (REQ-013, REQ-016; si-absd): exactly the listed articles
  // of the language, newest first — the list each category page shows its
  // share of and the landing page its first three. One line names every
  // article the index misses, every card it should not show and any other
  // order, and it is the only line that does: a line per article as well
  // gave one missing card two FAIL lines (si-eieu). The build fills the index
  // from posts_<lang> (eleventy.config.js); this works the list out from the
  // source tree.
  if (listing) {
    const want = listedNewestFirst(articles);
    const got = listing.doc.querySelectorAll(".post .post-title a").map((a) => attr(a, "href"));
    const problems = listingProblems(got, want, (href) => {
      const article = articles.find((item) => item.path === href);
      return article ? `${href} ${because(article)}` : `${href} (not a ${lang} article)`;
    });
    const unlisted = articles.filter((article) => !article.listed).map((article) => `${article.path} ${because(article)}`);
    report.check(problems.length === 0, `${listing.relPath}: lists exactly the listed ${lang} articles, newest first (${want.join(", ") || "none"})${unlisted.length > 0 ? `, not ${unlisted.join(", ")}` : ""}${problems.length > 0 ? ` — ${problems.join("; ")}` : ""}`);
  }

  // Category pages (REQ-013, REQ-016; si-thf3): each lists exactly the listed
  // articles of its category, newest first in the order of every listing —
  // not one of another category, not one of its own that is dated after
  // today or is a draft in the production build, and none of the others
  // missing. The build fills the page from a collection filtered on the
  // article's `category` (eleventy.config.js); this works the list out from
  // the source tree, and one line per page names what the page gets wrong.
  for (const { key } of categories) {
    const rel = `${prefix.replace(/^\//, "")}${prefix ? "/" : ""}blog/${key}/index.html`;
    const categoryPage = await page(rel);
    if (!categoryPage) continue;
    const own = articles.filter((article) => article.category === key);
    const want = listedNewestFirst(own);
    const got = categoryPage.doc.querySelectorAll(".post .post-title a").map((a) => attr(a, "href"));
    const problems = listingProblems(got, want, (href) => {
      const article = articles.find((item) => item.path === href);
      if (!article) return `${href} (not a ${lang} article)`;
      return article.category === key ? `${href} ${because(article)}` : `${href} (category ${article.category})`;
    });
    const unlisted = own.filter((article) => !article.listed).map((article) => `${article.path} ${because(article)}`);
    report.check(problems.length === 0, `${rel}: lists exactly the listed ${lang} articles of ${key}, newest first (${want.join(", ") || "none"})${unlisted.length > 0 ? `, not ${unlisted.join(", ")}` : ""}${problems.length > 0 ? ` — ${problems.join("; ")}` : ""}`);
  }
}

report.finish();
