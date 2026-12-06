# Claude Code Toolkit

Two tools from my own [Claude Code](https://claude.com/claude-code) setup:

- **[master-prompt](#master-prompt)**: turn any idea into the best possible prompt before Claude builds it.
- **[context-size-warn](#context-size-warn)**: a warning before a long chat starts quietly eating your usage.

## master-prompt

### The problem

You ask for something in one line. The model fills every gap with a "reasonable default", and you get generic work you then spend time correcting.

### How it works

Say **"master prompt this"**. Then:

1. A **forked side agent** starts. It sees the whole chat, so it knows what's already been decided, corrected and rejected.
2. It **digs**: your memory files, `CLAUDE.md`, skills and the actual files the task will touch, so the prompt quotes your real specs with sources.
3. It writes **one prompt** and hands back only that. None of its digging clutters your main chat.
4. Anything it couldn't confirm comes back as a **question, never a made-up value**. You answer, then the main chat builds from the prompt.

### Borrowed from frontier-model testing

The recipe comes from how people stress-test new frontier models: AI Search's model-test prompts, how benchmark labs prompt and grade (ARC-AGI-3, METR, HLE), and Anthropic's own prompting guides. What carried over:

- **Hard numbers, not adjectives.** "1080×1920, 30 fps, 45-60 s", not "short vertical video".
- **A named quality bar.** "Like a AAA game" moves the output; "make it good" does nothing.
- **A reason with every rule**, instead of CAPS. Shouting makes new models over-apply rules.
- **A check loop.** After each attempt, a separate critic with fresh context scores it 0-10 against set criteria. Below the pass mark, the builder gets the ranked issues and revises. Fresh critics beat self-review.
- **A done condition a tool can prove**, and progress claims audited against real tool results.

Every prompt it writes has the same shape:

```
GOAL / CONTEXT / SPEC / BAR / RULES / CONSTRAINTS / INPUTS /
STEPS / CHECK LOOP / DONE / BUILDER DECIDES / EFFORT
```

The full recipe is in [`skills/master-prompt/references/prompt-recipe.md`](skills/master-prompt/references/prompt-recipe.md).

### Install

```bash
cp -R skills/master-prompt ~/.claude/skills/
```

Then in any Claude Code chat: "master prompt this".

## context-size-warn

Long chats get expensive: every message re-reads the whole conversation. This hook checks how big the current chat is each time you send a message, and:

- at **450k tokens**: "⚠️ Start wrapping up" (and tells Claude to offer a handoff note)
- at **500k tokens**: "🚨 Start a new chat now"

It's a local script: no API calls, costs nothing, and never blocks a prompt.

### Install

```bash
mkdir -p ~/.claude/hooks && cp hooks/context-size-warn.js ~/.claude/hooks/
```

Add to `~/.claude/settings.json`:

```json
{
  "hooks": {
    "UserPromptSubmit": [
      { "hooks": [{ "type": "command", "command": "node ~/.claude/hooks/context-size-warn.js" }] }
    ]
  }
}
```

Different limits? Set `CONTEXT_WARN_AT` and `CONTEXT_LOUD_AT` (in tokens) in your environment.

---

Built with Claude Code. MIT licensed.
