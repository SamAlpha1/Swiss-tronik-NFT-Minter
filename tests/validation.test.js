import test from "node:test";
import assert from "node:assert/strict";
import { validateTokenUri } from "../scripts/validation.js";

test("accepts HTTPS and IPFS metadata URIs", () => {
  assert.equal(validateTokenUri("https://metadata.example/token/1.json"), "https://metadata.example/token/1.json");
  assert.equal(validateTokenUri("ipfs://bafybeigdyrzt/token.json"), "ipfs://bafybeigdyrzt/token.json");
  assert.equal(validateTokenUri("  https://metadata.example/1.json  "), "https://metadata.example/1.json");
});

test("rejects empty, relative, and unsupported metadata URIs", () => {
  for (const value of [undefined, "", "   ", "metadata.json", "javascript:alert(1)", "file:///etc/passwd", "data:text/html,hello"]) {
    assert.throws(() => validateTokenUri(value), /TOKEN_URI/);
  }
});

test("rejects credentials, fragments, and whitespace", () => {
  for (const value of [
    "https://user:secret@metadata.example/1.json",
    "https://metadata.example/1.json#fragment",
    "https://bad host/1.json",
  ]) {
    assert.throws(() => validateTokenUri(value), /TOKEN_URI/);
  }
});
