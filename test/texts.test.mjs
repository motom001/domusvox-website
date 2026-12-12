import assert from "node:assert/strict";
import { test } from "node:test";
import { texts } from "../src/texts.mjs";

/** The shape of a value: the same keys, the same lengths of lists, the same kinds. */
function shape(value) {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((k) => [k, shape(value[k])]),
    );
  }
  return typeof value;
}

test("German has every text that English has, and the other way round", () => {
  assert.deepEqual(shape(texts.de), shape(texts.en));
});

test("no text is empty", () => {
  const walk = (v, path) => {
    if (typeof v === "string") assert.ok(v.trim().length > 0, `empty text at ${path}`);
    else if (v && typeof v === "object")
      for (const [k, x] of Object.entries(v)) walk(x, `${path}.${k}`);
  };
  walk(texts, "texts");
});
