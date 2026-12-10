"use client";
import { useState } from "react";
import { Wordmark } from "@/components/identity";
import { MIN_PASSPHRASE } from "@/lib/vault";

type Props = {
  state: "setup" | "locked";
  recoveryKey: string | null;
  error: string;
  hasLegacy: boolean;
  onSetup: (passphrase: string) => Promise<boolean>;
  onFinish: () => void;
  onUnlock: (passphrase: string) => Promise<boolean>;
  onRecover: (recovery: string, passphrase: string) => Promise<boolean>;
};

export function VaultGate(p: Props) {
  const [pass, setPass] = useState(""),
    [again, setAgain] = useState(""),
    [recovery, setRecovery] = useState(""),
    [forgot, setForgot] = useState(false),
    [saved, setSaved] = useState(false),
    [copied, setCopied] = useState(false),
    [working, setWorking] = useState(false),
    [local, setLocal] = useState("");
  const problem = local || p.error;

  async function run(job: () => Promise<boolean>) {
    setWorking(true);
    setLocal("");
    try {
      await job();
    } finally {
      setWorking(false);
    }
  }

  function checkNew() {
    if (pass.length < MIN_PASSPHRASE) {
      setLocal(`Use at least ${MIN_PASSPHRASE} characters.`);
      return false;
    }
    if (pass !== again) {
      setLocal("The two passphrases do not match.");
      return false;
    }
    return true;
  }

  let body: React.ReactNode;
  if (p.state === "setup" && p.recoveryKey) {
    body = (
      <>
        <h1>Save your recovery key</h1>
        <p>
          If you forget your passphrase, this key is the only way back into
          your journal. It is shown once. Write it down or keep it in a
          password manager.
        </p>
        <code className="recoveryKey" aria-label="Recovery key">
          {p.recoveryKey}
        </code>
        <button
          type="button"
          className="action"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(p.recoveryKey!);
              setCopied(true);
            } catch {
              setLocal("Copy did not work. Select the key and copy it by hand.");
            }
          }}
        >
          {copied ? "Copied" : "Copy key"}
        </button>
        <label className="vaultCheck">
          <input
            type="checkbox"
            checked={saved}
            onChange={(e) => setSaved(e.target.checked)}
          />
          <span>I have saved this key somewhere safe.</span>
        </label>
        <button
          type="button"
          className="primary"
          disabled={!saved}
          onClick={p.onFinish}
        >
          Open my journal
        </button>
      </>
    );
  } else if (p.state === "setup") {
    body = (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (checkNew()) void run(() => p.onSetup(pass));
        }}
      >
        <h1>Lock your journal</h1>
        <p>
          Entries are locked with a passphrase on this device before they are
          saved. Nobody else can read them, including whoever runs this site.
          {p.hasLegacy && " Your existing entries will be locked now."}
        </p>
        <label className="field">
          <span>Passphrase</span>
          <input
            type="password"
            autoComplete="new-password"
            autoCapitalize="none"
            spellCheck={false}
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            aria-describedby="vaultRule"
          />
        </label>
        <label className="field">
          <span>Repeat passphrase</span>
          <input
            type="password"
            autoComplete="new-password"
            autoCapitalize="none"
            spellCheck={false}
            value={again}
            onChange={(e) => setAgain(e.target.value)}
          />
        </label>
        <p id="vaultRule" className="vaultNote">
          At least {MIN_PASSPHRASE} characters. A few ordinary words works well.
          Nobody can reset it for you, so the next screen gives you a recovery
          key.
        </p>
        <button className="primary" type="submit" disabled={working}>
          {working ? "Locking…" : "Lock journal"}
        </button>
      </form>
    );
  } else if (forgot) {
    body = (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (checkNew()) void run(() => p.onRecover(recovery, pass));
        }}
      >
        <h1>Use your recovery key</h1>
        <label className="field">
          <span>Recovery key</span>
          <input
            type="text"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            className="keyInput"
            value={recovery}
            onChange={(e) => setRecovery(e.target.value)}
          />
        </label>
        <label className="field">
          <span>New passphrase</span>
          <input
            type="password"
            autoComplete="new-password"
            autoCapitalize="none"
            spellCheck={false}
            value={pass}
            onChange={(e) => setPass(e.target.value)}
          />
        </label>
        <label className="field">
          <span>Repeat new passphrase</span>
          <input
            type="password"
            autoComplete="new-password"
            autoCapitalize="none"
            spellCheck={false}
            value={again}
            onChange={(e) => setAgain(e.target.value)}
          />
        </label>
        <button className="primary" type="submit" disabled={working}>
          {working ? "Unlocking…" : "Unlock and set passphrase"}
        </button>
        <button
          type="button"
          className="underLink"
          onClick={() => {
            setForgot(false);
            setLocal("");
          }}
        >
          Back
        </button>
      </form>
    );
  } else {
    body = (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void run(() => p.onUnlock(pass));
        }}
      >
        <h1>Journal locked</h1>
        <label className="field">
          <span>Passphrase</span>
          <input
            type="password"
            autoComplete="current-password"
            autoCapitalize="none"
            spellCheck={false}
            autoFocus
            value={pass}
            onChange={(e) => setPass(e.target.value)}
          />
        </label>
        <button className="primary" type="submit" disabled={working || !pass}>
          {working ? "Unlocking…" : "Unlock"}
        </button>
        <button
          type="button"
          className="underLink"
          onClick={() => {
            setForgot(true);
            setPass("");
            setLocal("");
          }}
        >
          Forgot passphrase
        </button>
      </form>
    );
  }

  return (
    <div className="frontDoor">
      <header className="masthead">
        <Wordmark home />
      </header>
      <main className="vaultPage">
        <section className="accountSheet vaultSheet">
          {body}
          {problem && (
            <p className="vaultError" role="alert">
              {problem}
            </p>
          )}
        </section>
      </main>
    </div>
  );
}
