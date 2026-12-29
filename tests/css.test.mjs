import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import { withoutComments } from "../scripts/lib/css.mjs";
import { buildSite, SRC, tempDir } from "./helpers.mjs";

describe("the stylesheets a visitor downloads carry no comments", () => {
  let tmp;
  let out;
  before(async () => {
    tmp = await tempDir("css-");
    out = buildSite(path.join(tmp.dir, "site"));
  });
  after(() => tmp?.cleanup());

  it("drops comments and keeps strings, rules and their order", () => {
    assert.equal(withoutComments('/* a "quote */\na { b: c; } /* it\'s */\n\n/* x\n y */\n.d::before { content: "/* kept */"; }\n'), 'a { b: c; }\n.d::before { content: "/* kept */"; }\n');
  });

  it("builds every stylesheet from its source, comments aside", async () => {
    const names = (await readdir(path.join(SRC, "assets", "css"))).filter((name) => name.endsWith(".css"));
    assert.ok(names.includes("base.css"));
    for (const name of names) {
      const built = await readFile(path.join(out, "assets", "css", name), "utf8");
      const source = await readFile(path.join(SRC, "assets", "css", name), "utf8");
      assert.equal(built, withoutComments(source), name);
      assert.ok(!built.includes("/*"), name);
      // Every rule and declaration of the source is still there.
      const count = (css, char) => css.replace(/\/\*[\s\S]*?\*\//g, "").split(char).length;
      for (const char of ["{", "}", ";"]) assert.equal(count(built, char), count(source, char), `${name}: ${char}`);
    }
  });
});
