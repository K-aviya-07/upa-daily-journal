import test from "node:test";
import assert from "node:assert/strict";
import { createVault, unlock, unlockWithRecovery, rewrapPassphrase, isEnvelope } from "../lib/vault.ts";

const journal = { tasks: [{ title: "Run 5 km" }], note: "naïve café ✓" };

test("round trip with passphrase", async () => {
  const { envelope, recoveryKey } = await createVault("correct horse battery", journal);
  assert.ok(isEnvelope(envelope));
  assert.match(recoveryKey, /^([0-9A-Z]{4}-){12}[0-9A-Z]{1,4}$/);
  assert.ok(!JSON.stringify(envelope).includes("Run 5 km"), "plaintext must not appear");
  const opened = await unlock(envelope, "correct horse battery");
  assert.deepEqual(opened.journal, journal);
});

test("wrong passphrase fails", async () => {
  const { envelope } = await createVault("correct horse battery", journal);
  await assert.rejects(() => unlock(envelope, "wrong passphrase!!"));
});

test("recovery key unlocks, and wrong one does not", async () => {
  const { envelope, recoveryKey } = await createVault("correct horse battery", journal);
  const opened = await unlockWithRecovery(envelope, recoveryKey.toLowerCase());
  assert.deepEqual(opened.journal, journal);
  await assert.rejects(() => unlockWithRecovery(envelope, "0000-".repeat(12) + "0000"));
});

test("each save uses a fresh IV and re-opens", async () => {
  const { envelope, vault } = await createVault("correct horse battery", journal);
  const next = await vault.seal({ ...journal, extra: 1 });
  assert.notEqual(next.iv, envelope.iv);
  assert.deepEqual((await unlock(next, "correct horse battery")).journal.extra, 1);
});

test("tampering is detected", async () => {
  const { envelope } = await createVault("correct horse battery", journal);
  const bad = { ...envelope, ct: envelope.ct.slice(0, -4) + (envelope.ct.endsWith("AAAA") ? "BBBB" : "AAAA") };
  await assert.rejects(() => unlock(bad, "correct horse battery"));
});

test("recovery can set a new passphrase, old one stops working", async () => {
  const { envelope, recoveryKey } = await createVault("correct horse battery", journal);
  const r = await rewrapPassphrase(envelope, recoveryKey, "brand new passphrase", journal);
  await assert.rejects(() => unlock(r.envelope, "correct horse battery"));
  assert.deepEqual((await unlock(r.envelope, "brand new passphrase")).journal, journal);
  assert.deepEqual((await unlockWithRecovery(r.envelope, recoveryKey)).journal, journal);
});
