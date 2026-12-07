"use client";

import { useState } from "react";

const QUESTION = "What happened in the test that checks an empty module name?";

/**
 * A small, simplified memory built around a real case from the experiment (seed 42, q_0168): meaning search
 * ranked the right step first, word search did not have it in its top 10. The other three cards are invented.
 */
const MEMORIES = [
  { title: "Ran the test for an empty module name", code: "test_raises_exception_for_empty_modname PASSED", words: [] as string[] },
  { title: "Renamed a module in the setup file", code: "module name: test-helpers", words: ["module", "name", "test"] },
  { title: "Checked what happened to a user record", code: "User.objects.get(name=\"\")  # empty", words: ["name", "empty"] },
  { title: "Read the logging config", code: "logging.basicConfig(level=INFO)", words: [] },
];
const PICK = { words: 1, meaning: 0 } as const;
type Mode = keyof typeof PICK;

/** Wraps the words a keyword search would match, so readers see why the wrong card wins. */
function highlight(text: string, words: readonly string[]) {
  if (!words.length) return text;
  const parts = text.split(new RegExp(`(${words.join("|")})`, "i"));
  return parts.map((part, i) => (words.some((w) => w.toLowerCase() === part.toLowerCase()) ? <mark key={i}>{part}</mark> : part));
}

/** Figure 1: the same question searched by matching words and by matching meaning. */
export function SearchTwoWays() {
  const [mode, setMode] = useState<Mode | null>(null);

  return (
    <>
      <div className="ask">
        <span className="who" aria-hidden="true">?</span>
        <p className="bubble">{mode === "words" ? highlight(QUESTION, ["test", "module", "name", "empty"]) : QUESTION}</p>
      </div>
      <ul className="mems">
        {MEMORIES.map((m, i) => {
          const picked = mode !== null && PICK[mode] === i;
          return (
            <li key={m.title} className={`${picked ? "pick" : ""} ${mode && !picked ? "dim" : ""}`}>
              {picked && <span className="badge">picked</span>}
              <b>{m.title}</b>
              <code>{mode === "words" ? highlight(m.code, m.words) : m.code}</code>
            </li>
          );
        })}
      </ul>
      <div className="seg" role="group" aria-label="Search method">
        <button type="button" aria-pressed={mode === "words"} onClick={() => setMode("words")}>Match the words</button>
        <button type="button" aria-pressed={mode === "meaning"} onClick={() => setMode("meaning")}>Match the meaning</button>
      </div>
      <p className="verdict" aria-live="polite">
        {mode === null && "The right memory is the first one. Which search finds it? Tap a button."}
        {mode === "words" && (
          <>
            <strong>Wrong memory.</strong> Word matching grabs the note that shares &ldquo;module&rdquo;, &ldquo;name&rdquo; and &ldquo;test&rdquo;. The right memory says <code>empty_modname</code>, one long word that the question never uses.
          </>
        )}
        {mode === "meaning" && (
          <>
            <strong>Right memory.</strong> Meaning search understands that &ldquo;empty module name&rdquo; and <code>empty_modname</code> are about the same thing. In my tests it found the right memory in its top five 69 times out of 100, against 30 for word matching.
          </>
        )}
      </p>
      <p className="note">Simplified from a real search in the experiment: meaning search ranked this memory first, word matching did not have it in its top 10. The real memory holds 5,000 steps.</p>
    </>
  );
}
