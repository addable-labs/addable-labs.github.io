// The code blocks of an article, on its page as in its source (si-l6u7).
//
// Nunjucks renders an article before Markdown does and takes {{ … }}, {% … %}
// and {# … #} as its own, inside a code block too. The build says nothing when
// it prints an unknown variable as an empty string: from 15 November to
// 31 December 2026 part 6 of the series told its readers to write
// `anthropic_api_key: $` where the article had `${{ secrets.… }}`. Lines with
// {% raw %} and {% endraw %} around such a block keep it as typed. The content
// gate compares every block of every article with its page, so a block that
// lost something fails the check whatever took it.

import { createRequire } from "node:module";

// The Markdown parser the build renders the articles with, Eleventy's own
// dependency: it finds the blocks and takes off a list's indentation as the
// build does, whatever fence they stand in.
const MarkdownIt = createRequire(import.meta.resolve("@11ty/eleventy"))("markdown-it");
const markdown = new MarkdownIt({ html: true });

// Nunjucks's raw tags. The build leaves nothing in a tag's place, so a line
// with a tag alone becomes an empty one; the lines keep their numbers.
const RAW_TAG = /\{%\s*(?:end)?raw\s*%\}/g;

// What Nunjucks reads as its own.
const NUNJUCKS = /\{[{%#]/;

/**
 * The fenced code blocks of an article's source, in its order: { line, text },
 * the text as the page must show it, without the raw tags and a list's
 * indentation, and the number in the file of the line the text starts on.
 */
export function fencedBlocks(source) {
  return markdown
    .parse(source.replace(RAW_TAG, ""), {})
    .filter((token) => token.type === "fence")
    .map((token) => ({ line: token.map[0] + 2, text: token.content }));
}

/** A code block's text as its lines, the line end that closes it left out. */
const linesOf = (text) => text.replace(/\n$/, "").split("\n");

/**
 * What the page of an article gets wrong in its code blocks: `blocks` are the
 * `fencedBlocks` of its source, `shown` the texts of the page's <pre>
 * elements and `file` the source's name in the messages. Each block must be
 * the text of a <pre> of its own, character for character. One message per
 * block that is not, naming the first line that differs: the blocks without
 * an equal are compared, in order, with the <pre> elements left over.
 */
export function codeBlockProblems(blocks, shown, file) {
  const left = shown.map(linesOf);
  const lost = blocks.filter(({ text }) => {
    const equal = left.findIndex((lines) => lines.join("\n") === linesOf(text).join("\n"));
    if (equal !== -1) left.splice(equal, 1);
    return equal === -1;
  });
  return lost.map(({ line, text }, index) => {
    const typed = linesOf(text);
    const page = left[index];
    if (page === undefined) return `${file}:${line}: the page does not show the code block that starts ${JSON.stringify(typed[0])}`;
    let at = 0;
    while (typed[at] === page[at]) at += 1;
    const says = (lines) => (at < lines.length ? `reads ${JSON.stringify(lines[at])}` : "has ended");
    const fix = NUNJUCKS.test(typed[at]) ? "; the build takes {{, {% and {# for its own: put {% raw %} and {% endraw %} around the block, each on a line of its own" : "";
    return `${file}:${line + at}: the code block ${says(typed)} here, on the page it ${says(page)}${fix}`;
  });
}
