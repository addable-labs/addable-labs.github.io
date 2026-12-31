import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { codeBlockProblems, fencedBlocks } from "../scripts/lib/code-blocks.mjs";

// The rule that holds an article's code blocks to their source (si-l6u7), on
// texts of its own; tests/content.test.mjs runs the gate on a build whose
// article lost the braces of a block.
describe("code blocks as in the source", () => {
  const SOURCE = [
    "---", // 1
    "title: An article", // 2
    "---", // 3
    "", // 4
    "1. A step:", // 5
    "", // 6
    "   ```sh", // 7
    "   if true; then", // 8
    "     echo '<b>'", // 9
    "   fi", // 10
    "   ```", // 11
    "", // 12
    "{% raw %}", // 13
    "~~~yaml", // 14
    "key: ${{ secrets.KEY }}", // 15
    "", // 16
    "```", // 17
    "~~~", // 18
    "{% endraw %}", // 19
    "", // 20
    "    An indented block is no fenced one.", // 21
    "",
  ].join("\n");
  const SH = "if true; then\n  echo '<b>'\nfi\n";
  const YAML = "key: ${{ secrets.KEY }}\n\n```\n";
  const problems = (shown, source = SOURCE) => codeBlockProblems(fencedBlocks(source), shown, "post.md");

  it("finds every fenced block, without its raw tags and its list's indentation, at its line in the file", () => {
    const want = [{ line: 8, text: SH }, { line: 15, text: YAML }];
    assert.deepEqual(fencedBlocks(SOURCE), want);
    assert.deepEqual(fencedBlocks(SOURCE.replaceAll("\n", "\r\n")), want);
  });

  it("takes a page that shows each block, whatever else it shows", () => {
    assert.deepEqual(problems([SH, YAML]), []);
    assert.deepEqual(problems(["An indented block is no fenced one.\n", SH, YAML]), []);
  });

  it("names the first line that differs, and the raw tags when the build took the braces", () => {
    assert.deepEqual(problems([SH, "key: $\n\n```\n"]), [
      'post.md:15: the code block reads "key: ${{ secrets.KEY }}" here, on the page it reads "key: $"; the build takes {{, {% and {# for its own: put {% raw %} and {% endraw %} around the block, each on a line of its own',
    ]);
    // A lost space alone is a difference, and no raw tag would mend it.
    assert.deepEqual(problems([SH.replace("  echo", " echo"), YAML]), [`post.md:9: the code block reads "  echo '<b>'" here, on the page it reads " echo '<b>'"`]);
  });

  it("names a block the page cuts short, runs on after or does not show at all", () => {
    assert.deepEqual(problems([SH.replace("fi\n", ""), YAML]), ['post.md:10: the code block reads "fi" here, on the page it has ended']);
    assert.deepEqual(problems([`${SH}\nexit\n`, YAML]), ['post.md:11: the code block has ended here, on the page it reads ""']);
    assert.deepEqual(problems([YAML]), ['post.md:8: the page does not show the code block that starts "if true; then"']);
  });

  it("wants a block of its own on the page for each of two equal ones", () => {
    const twice = "```\nsame\n```\n\nand\n\n```\nsame\n```\n";
    assert.deepEqual(problems(["same\n", "same\n"], twice), []);
    assert.deepEqual(problems(["same\n"], twice), ['post.md:8: the page does not show the code block that starts "same"']);
  });
});
