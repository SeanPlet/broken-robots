import { useEffect, useRef, useState } from "react";
import { studio } from "./studio.ts";

/**
 * How long an email link waits for an email app to take the visitor away
 * before deciding that none opened.
 */
const appWait = 1200;

/** Short, so that on a phone the usual ones fit the one line kept for them. */
const notes = {
  idle: "",
  opening: "Opening your email app…",
  noApp: "No email app? Address copied.",
  noAppNoCopy: `No email app? Write to ${studio.email}.`,
  copied: "Email address copied.",
  failed: "Could not copy the address. Select it above instead.",
} as const;

export type EmailNote = keyof typeof notes;

/** Puts the studio's address on the clipboard, and says whether it worked. */
async function copyAddress() {
  try {
    await navigator.clipboard.writeText(studio.email);
    return true;
  } catch {
    return false;
  }
}

/**
 * Writing to the studio, the same from every button that offers it.
 *
 * A link to the address opens the visitor's email app. On a computer with no
 * email app, or one that hands such links to a browser with no email set up,
 * the link does nothing at all, and a page cannot see that happen. What it
 * can see is the visitor staying put: if the page keeps its focus for a
 * moment after the click, no app took over, so the address goes on the
 * clipboard and the note beside the link says so.
 */
export function useEmail() {
  const [note, setNote] = useState<EmailNote>("idle");
  const stopWaiting = useRef<(() => void) | null>(null);

  // What a copy did fades after a moment; what to do without an app stays.
  useEffect(() => {
    if (note !== "copied" && note !== "failed") return;
    const timer = window.setTimeout(() => setNote("idle"), 3000);
    return () => window.clearTimeout(timer);
  }, [note]);

  useEffect(() => () => stopWaiting.current?.(), []);

  /** For a button that copies the address. */
  async function copy() {
    stopWaiting.current?.();
    setNote((await copyAddress()) ? "copied" : "failed");
  }

  /** For a link to the address: the link opens the app, this watches. */
  function send() {
    stopWaiting.current?.();
    setNote("opening");
    const left = () => {
      stop();
      setNote("idle");
    };
    const timer = window.setTimeout(() => {
      stop();
      void copyAddress().then((done) =>
        setNote(done ? "noApp" : "noAppNoCopy"),
      );
    }, appWait);
    function stop() {
      window.clearTimeout(timer);
      window.removeEventListener("blur", left);
      document.removeEventListener("visibilitychange", left);
      stopWaiting.current = null;
    }
    window.addEventListener("blur", left);
    document.addEventListener("visibilitychange", left);
    stopWaiting.current = stop;
  }

  const copyLabel =
    note === "copied" || note === "noApp"
      ? "Copied"
      : note === "failed"
        ? "Could not copy"
        : "Copy address";

  return { note, message: notes[note], copyLabel, copy, send };
}
