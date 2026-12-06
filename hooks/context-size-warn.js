#!/usr/bin/env node
// UserPromptSubmit hook: warns you (and tells Claude) when the current chat's
// context gets big, so you hand off to a fresh chat before re-reading costs pile up.
// Defaults: first warning at 450k tokens, louder warning at 500k (tuned for a 1M context).
// Override with CONTEXT_WARN_AT / CONTEXT_LOUD_AT environment variables.
// Local script only — no Claude/API calls, so it costs no usage.
const fs = require('fs');

const WARN_AT = Number(process.env.CONTEXT_WARN_AT) || 450_000;
const LOUD_AT = Number(process.env.CONTEXT_LOUD_AT) || 500_000;

// Read the last chunk of the transcript only (files can be tens of MB).
function lastContextSize(transcriptPath) {
  const fd = fs.openSync(transcriptPath, 'r');
  try {
    const size = fs.fstatSync(fd).size;
    const len = Math.min(size, 2_000_000);
    const buf = Buffer.alloc(len);
    fs.readSync(fd, buf, 0, len, size - len);
    const lines = buf.toString('utf8').split('\n').reverse();
    for (const line of lines) {
      if (!line.includes('"usage"')) continue;
      try {
        const j = JSON.parse(line);
        const u = j.message?.usage;
        // Subagent sidechains have their own context; only count the main chat.
        if (j.type !== 'assistant' || !u || j.isSidechain) continue;
        return (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
      } catch { /* partial first line of the chunk */ }
    }
  } finally {
    fs.closeSync(fd);
  }
  return 0;
}

async function main() {
  let raw = '';
  for await (const chunk of process.stdin) raw += chunk;
  const input = JSON.parse(raw || '{}');
  if (!input.transcript_path || !fs.existsSync(input.transcript_path)) return;

  const tokens = lastContextSize(input.transcript_path);
  if (tokens < WARN_AT) return;

  const k = Math.round(tokens / 1000) + 'k';
  const loud = tokens >= LOUD_AT;
  const userMsg = loud
    ? `🚨 This chat is at ${k}. Start a NEW chat now: ask for a handoff note, then open a fresh one.`
    : `⚠️ This chat is at ${k}. Start wrapping up: ask for a handoff note soon.`;
  const claudeMsg = loud
    ? `Usage guard: this chat's context is ${k} (over the ${Math.round(LOUD_AT / 1000)}k limit). Before anything else in your reply, tell the user in one line to start a new chat, and offer to write a handoff note for it.`
    : `Usage guard: this chat's context is ${k} (past the ${Math.round(WARN_AT / 1000)}k first warning). At the end of your reply, remind the user in one line to wrap up and offer a handoff note.`;

  process.stdout.write(JSON.stringify({
    systemMessage: userMsg,
    hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: claudeMsg },
  }));
}

// Never block or break a prompt because of this hook.
main().catch(() => process.exit(0));
