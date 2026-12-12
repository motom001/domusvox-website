import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { build } from "../src/build.mjs";

const out = mkdtempSync(join(tmpdir(), "domusvox-website-"));
const pages = build(out);
const html = Object.fromEntries(pages.map((p) => [p, readFileSync(join(out, p), "utf8")]));

test("builds the start page and the demo overview in English and German", () => {
  for (const p of [
    "/index.html",
    "/demo/index.html",
    "/de/index.html",
    "/de/demo/index.html",
    "/404.html",
  ]) {
    assert.ok(pages.includes(p), p);
  }
  assert.equal(readFileSync(join(out, "CNAME"), "utf8").trim(), "www.domusvox.de");
});

test("every page has its language, a title, one h1 and the sticky header", () => {
  for (const [p, page] of Object.entries(html)) {
    assert.match(page, /<html lang="(en|de)">/, p);
    assert.match(page, /<title>[^<]+<\/title>/, p);
    assert.equal(page.match(/<h1/g)?.length, 1, `${p}: one h1`);
    assert.match(page, /class="ba-site-header/, p);
    assert.doesNotMatch(page, /undefined|\[object Object\]|\$\{/, p);
  }
});

test("German pages are German", () => {
  assert.match(html["/de/index.html"], /<html lang="de">/);
  assert.match(html["/de/index.html"], /Häuser sprechen Menschensprache\./);
  assert.match(html["/de/demo/index.html"], /Das Musterhaus zum Ausprobieren/);
});

test("every picture has an alt text and every local file exists", () => {
  for (const [p, page] of Object.entries(html)) {
    for (const tag of page.match(/<img [^>]*>/g) ?? []) assert.match(tag, /alt="/, `${p}: ${tag}`);
    for (const [, ref] of page.matchAll(/(?:src|href)="(\/[^"#]*)/g)) {
      const file = ref.endsWith("/") ? join(out, ref, "index.html") : join(out, ref);
      assert.ok(existsSync(file), `${p}: ${ref}`);
    }
  }
});

const LEGAL = ["/impressum/index.html", "/datenschutz/index.html"];

test("only the made-up demo house: no addresses or tokens in the pages", () => {
  for (const [p, page] of Object.entries(html)) {
    assert.doesNotMatch(page, /token=|apikey/i, p);
    // The operator's details stand only in the Impressum and the privacy notice, which the law requires.
    if (LEGAL.includes(p)) continue;
    assert.doesNotMatch(page, /@[a-z0-9-]+\.(de|com|app)\b|Pirnaer|Heidenau|Meißner/i, p);
  }
});

test("Impressum and privacy notice exist, are linked from every page and use domusvox.de addresses", () => {
  for (const p of LEGAL) assert.ok(pages.includes(p), p);
  for (const [p, page] of Object.entries(html)) {
    assert.match(page, /href="\/impressum\/"/, p);
    assert.match(page, /href="\/datenschutz\/"/, p);
  }
  for (const p of LEGAL) {
    for (const [, domain] of html[p].matchAll(/mailto:[^@"]+@([^"]+)"/g))
      assert.equal(domain, "domusvox.de", p);
    assert.match(html[p], /§ 5 Digitale-Dienste-Gesetz|Art\. 6 Abs\. 1/, p);
  }
});

test("the comparison lists every feature in both languages, the start page a short version", () => {
  for (const [p, lang] of [
    ["/compare/index.html", "en"],
    ["/de/compare/index.html", "de"],
  ]) {
    assert.ok(pages.includes(p), p);
    assert.equal(html[p].match(/<th scope="row">/g)?.length, 33, `${p}: 33 features`);
    assert.equal(html[p].match(/<th scope="rowgroup"/g)?.length, 6, `${p}: 6 groups`);
    assert.match(html[p], new RegExp(`<html lang="${lang}">`));
  }
  assert.equal(html["/index.html"].match(/<th scope="row">/g)?.length, 6);
  assert.match(html["/de/index.html"], /href="\/de\/compare\/"/);
});
