# Prompt recipe (the fork follows this)

Built 15 Nov 2026 from: AI Search's Fable 5.2 test prompts, how benchmark labs prompt and grade models (ARC-AGI-3, METR, HLE), and Anthropic's official prompting guides for Fable 5 / Opus 5.

## 1. Dig (before writing a word)

- Re-read Dilan's messages about this task in this conversation. Every number, name and rule he stated is binding; his corrections beat earlier versions.
- Read the memory index (`MEMORY.md` in the project memory folder) and **open the full file** of every memory that touches the task (index lines are not the rule). The newest memory wins.
- Read the project `CLAUDE.md` sections that apply and any skill or README that owns this kind of work (e.g. interview edits → `scripts/interview-edit/README.md` + the zing-interview-edit skill). A standing pipeline is part of the spec.
- Open the actual files the task will touch, so the prompt names real paths, components, ports and commands.
- Facts in dated docs more than ~30 days old are history, not current: flag them, don't build on them.

## 2. Separate what's known from what isn't

- **KNOWN:** each value with its source (Dilan's message, or `file:line`).
- **GAPS:** each value the build needs that nobody stated (a duration, a count, a colour, a target, a pass mark). **Never fill a gap with a "reasonable default".** If a gap is something the builder can decide and log for veto without real harm (an internal name, a file layout), put it under "builder decides" instead.

## 3. Write the prompt with these parts (skip a part only when it truly doesn't apply)

```
GOAL: <outcome> for <who>, so they <what it enables>. <why it matters now>.
CONTEXT: <decisions already made in the chat, what was tried/rejected and why>.
SPEC: <every hard number and fixed value: sizes, lengths, fps, counts, copy, colours, paths>.
BAR: should look/read/feel like <named reference class or a real example>.
RULES: <standing rules that apply, each with a one-clause reason>.
CONSTRAINTS: <what's banned: shortcuts, libraries, hard-coding, editing tests, scope creep>.
INPUTS: <files, docs, links, tools, skills to use, with exact paths>.
STEPS: <only where order genuinely matters; otherwise leave the method to the builder>.
CHECK LOOP: <see section 4, when the result is judged by look, sound or feel>.
DONE = <a condition a tool can prove>. Report only what a tool result from this session proves.
BUILDER DECIDES: <minor open choices>; log each in the report for Dilan's veto.
EFFORT: <low | medium | high | xhigh> and why.
```

How to write it:
- **Hard numbers, not adjectives** ("1080×1920, 30 fps, 45–60 s", not "short vertical video").
- **Name the quality bar** as a category or real example ("like a Career Ladder episode", "AAA game", "a professional animated film"). "Make it good" does nothing.
- **Give a reason with each rule.** Tell Claude why ("no em-dashes: they read as AI to founders") rather than shouting it; CAPS and "CRITICAL/MUST" make new models over-apply rules.
- **Ask for action, not suggestions** ("change X", not "could you suggest").
- **Set the goal and the bar, not the method,** unless Dilan specified the method. Over-scripting caps quality.
- **Add a constraint that forces craft** when the easy path would be generic (AI Search: "pure JS, from scratch, no three.js").
- **Scope:** "deliver what was asked, at the scope intended": no extra features, refactors or abstractions.
- **Honesty:** "audit each progress claim against a tool result from this session". Anthropic says this nearly eliminated fabricated status reports.
- **Don't add** "include a final verification step" (Opus 5 already verifies) or "only report high-severity issues" (it under-reports; filter after).
- Keep it as long as the task needs and no longer. Every line must change what the builder does.

## 4. The check loop (AI Search's key move; Anthropic agrees)

Use it when "is it good?" is judged by look, sound or feel (video, design, animation, copy, games, layouts). Skip it for pure lookups or mechanical edits.
If the owning skill's brief defines a CHECK LOOP (e.g. zing-dlog-grade `references/REAL-LIFE-CLIP-PROMPT.md`), use it instead of this section's default.

```
After each complete attempt, a SEPARATE critic subagent with fresh context
<checks it how: screenshots at N viewpoints/sizes, watches frames at t=…, plays it, reads it cold as <reader>>
and scores it 0–10 against: <criteria>. Anchors: 9 = <ship-today example>, 7 = <decent>, 5 = <amateur>.
Pass = <one number, on that same 0–10 scale> AND zero errors.
Below pass: the builder gets the critic's ranked issue list and revises. Max <N> rounds,
then stop and report the best attempt with the remaining issues.
```

- One scale only. (AI Search's own prompt said "8.5 is AAA… pass is over 0.85" and mixed two scales. Don't.)
- If Dilan didn't give the pass mark or round count, those are GAPS.
- Fresh-context critics beat self-review (Anthropic, Fable 5 guide).

## 5. Report format (the fork's ONLY output)

```
## Master prompt
<the full prompt, ready to paste>

## Gaps (ask Dilan before building)
- <question>, why it matters   (or "None")

## Sources used
- <file or message>, <what it supplied>   (max 8 lines)
```

No preamble, no summary of your digging, no build work.
