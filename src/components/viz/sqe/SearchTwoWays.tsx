"use client";

import { useState } from "react";

const QUESTION = "Which pattern did I use to find groups of digits?";

/** A small, simplified memory built around a real case from the experiment (the DIGIT_GROUP step, q_0014). */
const MEMORIES = [
  { title: "Found the digit-group regex", code: 'DIGIT_GROUP = re.compile(r"(\\d)")', words: [] as string[] },
  { title: "Wrote notes about user groups", code: "groups: admins, editors, digits team", words: ["groups", "digits"] },
  { title: "Searched for a pattern in the docs", code: 'grep "pattern" README.md', words: ["pattern"] },
  { title: "Fixed a test about phone numbers", code: 'assert parse("010") == "010"', words: [] },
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
        <p className="bubble">{mode === "words" ? highlight(QUESTION, ["groups", "digits", "pattern"]) : QUESTION}</p>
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
            <strong>Wrong memory.</strong> Word matching grabs the note that shares &ldquo;groups&rdquo; and &ldquo;digits&rdquo;. The right memory says <code>DIGIT_GROUP</code>, which shares no plain word with the question.
          </>
        )}
        {mode === "meaning" && (
          <>
            <strong>Right memory.</strong> Meaning search understands that &ldquo;groups of digits&rdquo; and <code>DIGIT_GROUP</code> are about the same thing. In my tests it found the right memory 69 times out of 100, against 30 for word matching.
          </>
        )}
      </p>
      <p className="note">Simplified example based on a real question from the experiment. The real memory holds 5,000 steps.</p>
    </>
  );
}
