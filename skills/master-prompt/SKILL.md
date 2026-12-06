---
name: master-prompt
description: Use when the user says "master prompt this", "master prompt this task", "master prompt it", "master-prompt", or asks for "the perfect prompt" / "the insane prompt" for the task in hand before building it. A forked side agent (sees the whole chat, its digging stays out of the main chat) researches the task and writes one best-possible prompt; the main chat shows it, asks about any missing values, then builds from it.
---

# Master prompt

The flow: **fork → dig → write the prompt → hand back only the prompt → show it → ask only real gaps → build.**
The point is a better spec without muddying the main chat: all the file reading and drafting happens in the fork, and the main chat only ever receives the finished prompt.

## Main chat, step 1: fork the prompt-writer

1. Name the task in one line. It is the text after "master prompt" if there is any, otherwise the task the conversation is currently about. If you truly can't tell which task, ask in one line before forking.
2. Say one sentence: "Forking a prompt-writer for <task>; it'll come back with the prompt."
3. Call the Agent tool with `subagent_type: "fork"` (it inherits this whole conversation) and this prompt, with `<task>` filled in:

   > You are the master-prompt writer. Task to write a prompt for: <task>.
   > Follow `~/.claude/skills/master-prompt/references/prompt-recipe.md` exactly. Read it first.
   > Do not build or change anything; your only output is the report format at the end of the recipe.

4. Do no work on the task while the fork runs. When its report arrives, go to step 2.

## Main chat, step 2: show, check gaps, build

1. Print the prompt from the report verbatim in a fenced block, under the heading **Master prompt**. If the report recommends a higher effort level than this session's, say so in one line and keep going.
2. **GAPS:** if the report lists any, ask them all at once with AskUserQuestion, then fold the answers into the prompt. A gap is a value the user never stated (the rule: never invent values). Do not ask about anything the report already resolved.
3. **Build:** carry out the prompt as the spec for this task, in this same chat. Anything the user says later overrides the prompt.
4. If the report comes back without a usable prompt, say so in one line and offer to retry. Do not write a prompt yourself in the main chat; that is exactly the clutter this skill exists to avoid.

## Why it works this way

- **The fork inherits the chat**, so the prompt carries the real context (what's been decided, corrected and rejected) without the user restating it.
- **The fork digs** (memory files, CLAUDE.md, skills, repo files) so the prompt quotes the user's actual specs and standing rules, with sources. None of that reading lands in the main chat.
- **Gaps come back as questions, never as filled-in values.** That keeps the "never invent values" rule intact: the user, not the model, decides anything unstated.
