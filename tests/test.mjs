import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { JSDOM, VirtualConsole } from "jsdom";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(join(root, "index.html"), "utf8");

function boot() {
  const errors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on("jsdomError", (e) => errors.push(e.message));
  const dom = new JSDOM(html, {
    url: "https://example.test/",
    runScripts: "dangerously",
    virtualConsole,
    beforeParse(window) {
      window.fetch = () => Promise.reject(new Error("offline"));
      window.TextEncoder = TextEncoder;
      window.setInterval = () => 0;
      window.clearInterval = () => {};
      if (!window.crypto) window.crypto = {};
      window.crypto.subtle = {
        digest: async (_alg, data) => createHash("sha256").update(Buffer.from(data)).digest()
      };
      window.crypto.getRandomValues = (arr) => {
        for (let i = 0; i < arr.length; i += 1) arr[i] = Math.floor(Math.random() * 256);
        return arr;
      };
    }
  });
  return { dom, window: dom.window, document: dom.window.document, errors };
}

test("the deliverable is a single self-contained file", () => {
  const dom = new JSDOM(html);
  const doc = dom.window.document;
  assert.equal(doc.querySelectorAll("script[src]").length, 0, "no external script allowed");
  assert.equal(doc.querySelectorAll("link[rel='stylesheet']").length, 0, "no external stylesheet allowed");
  assert.equal(doc.documentElement.lang, "fr");
  assert.ok(doc.querySelector('meta[name="viewport"]'));
  assert.ok(doc.title.length > 10);
  assert.ok(html.length > 50000);
});

test("the content security policy stays restrictive", () => {
  const dom = new JSDOM(html);
  const meta = dom.window.document.querySelector('meta[http-equiv="Content-Security-Policy"]');
  assert.ok(meta, "CSP meta tag is required: GitHub Pages cannot set headers");
  const csp = meta.getAttribute("content");
  assert.match(csp, /default-src 'none'/);
  assert.match(csp, /base-uri 'none'/);
  assert.match(csp, /form-action 'none'/);
  assert.ok(!/script-src[^;]*https?:/.test(csp), "scripts must never load from a remote origin");
});

test("no markup carries inline event handlers", () => {
  const dom = new JSDOM(html);
  const offenders = [...dom.window.document.querySelectorAll("*")].filter((node) =>
    [...node.attributes].some((attr) => /^on/i.test(attr.name))
  );
  assert.deepEqual(offenders.map((n) => n.tagName), [], "inline handlers are blocked by the CSP anyway");
});

test("element identifiers are unique", () => {
  const dom = new JSDOM(html);
  const ids = [...dom.window.document.querySelectorAll("[id]")].map((n) => n.id);
  const seen = new Set();
  const duplicates = [];
  ids.forEach((id) => {
    if (seen.has(id)) duplicates.push(id);
    seen.add(id);
  });
  assert.deepEqual(duplicates, []);
  assert.ok(ids.length > 100);
});

test("the wallet stays read-only: no signing or spending capability exists", () => {
  const forbidden = [
    "eth_sendTransaction",
    "eth_sign",
    "personal_sign",
    "sendTransaction",
    "signTransaction",
    "signMessage",
    "xprv",
    "tprv",
    "nsec",
    "privateKey",
    "mnemonic",
    "seedPhrase"
  ];
  for (const needle of forbidden) {
    assert.ok(!html.includes(needle), `forbidden capability in the source: ${needle}`);
  }
  assert.match(html, /lecture seule/i);
  assert.match(html, /aucune clé privée/i);
});

test("remote calls stay inside the declared CSP origins", () => {
  const dom = new JSDOM(html);
  const meta = dom.window.document.querySelector('meta[http-equiv="Content-Security-Policy"]');
  const connect = /connect-src([^;]*)/.exec(meta.getAttribute("content"))[1];
  const allowed = new Set(
    connect
      .trim()
      .split(/\s+/)
      .filter((t) => /^https:\/\//.test(t))
      .map((t) => new URL(t).host)
  );
  assert.ok(allowed.size >= 4);
  for (const match of html.matchAll(/fetch\(\s*['"](https?:\/\/[^'"]+)/g)) {
    const host = new URL(match[1]).host;
    assert.ok(allowed.has(host), `fetch target outside the CSP allowlist: ${host}`);
  }
});

test("state is kept in the browser only, never posted to a server", () => {
  assert.match(html, /localStorage\.setItem/);
  for (const match of html.matchAll(/fetch\([^)]{0,120}\)/g)) {
    assert.ok(!/method:\s*['"]POST['"]/i.test(match[0]), "no POST request may leave the browser");
  }
});

test("the page boots without script errors and renders its sections", async () => {
  const { document, errors } = boot();
  await new Promise((r) => setTimeout(r, 400));
  assert.deepEqual(errors, [], "the page must boot without errors");
  assert.ok(document.querySelectorAll("h2").length >= 20, "sections must render");
  assert.ok(document.querySelectorAll("nav.tabs button").length >= 8, "navigation must render");
  assert.ok(document.body.textContent.length > 50000, "content must be populated");
  assert.match(document.body.textContent, /[Ww]allet/);
});
