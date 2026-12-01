// Qwen Code's answers to the superharness standard.
//
// WHAT IS MEASURED AND WHAT IS NOT. Everything here was read on 2026-11-30 from Qwen Code 0.29.1
// (the installed package's program text and its files on disk), plus the operator's hook test of
// the same day: SessionStart context reached the model, a PreToolUse deny stopped a shell call, and
// a Stop block sent the turn back. No model was called to write this file. Where nothing was
// observed the answer is "unmeasured", which scores nothing and is never shown as a no.
//
// Qwen is not a superharness yet: phone and backgroundSession are unmeasured.
//
// Every place comes from src/places.mjs, the module a host can import on its own as
// @supersuit/superharness/places.
import { cardReader } from "../card.mjs";
import { defineHarness } from "../define.mjs";
import { qwenCodePlaces } from "../places.mjs";

/** An env var that is set but blank is unset, which is what every call site's `.trim()` means. */
const envDir = (env, name) => {
  const v = env?.[name];
  return typeof v === "string" && v.trim() ? v.trim() : null;
};

/**
 * A Qwen typed turn, as Qwen 0.29.1's own reader counts it. A `user` record is a turn when its
 * provenance is unset or "real_user", it has no agentId, and its subtype is unset or
 * "mid_turn_user_message". An `assistant` record is a turn when its provenance is unset or
 * "assistant_output". Records Qwen writes for itself (system, goal_control, mod_prompt, subagent,
 * tool_result) are not turns. Exported so a transcript
 * reader can import it without the whole adapter.
 */
export const isQwenTurn = (o) => {
  if (o?.type === "user")
    return (o.provenance === undefined || o.provenance === "real_user") && o.agentId === undefined &&
      (o.subtype === undefined || o.subtype === "mid_turn_user_message");
  if (o?.type === "assistant") return o.provenance === undefined || o.provenance === "assistant_output";
  return false;
};

const MEASURED = "2026-11-30";
const VERSION = "Qwen Code 0.29.1";
const yes = (evidence) => ({ answer: "yes", measured: MEASURED, version: VERSION, evidence });
const unmeasured = (evidence) => ({ answer: "unmeasured", evidence: `${evidence} (Qwen Code 0.29.1, 2026-11-30)` });

export default (env = {}) => {
  const places = qwenCodePlaces(env);
  return defineHarness({
    id: "qwen-code",
    label: "Qwen Code",
    bin: () => envDir(env, "FREEDOM_QWEN_BIN") || "qwen",
    // Honours QWEN_HOME; every place derives from it.
    ...places,
    isTurn: isQwenTurn,
    // Qwen's extension installer reads `.claude-plugin/plugin.json` and substitutes
    // ${CLAUDE_PLUGIN_ROOT} in hook commands (read from the 0.29.1 program text, not run).
    pluginManifestDir: ".claude-plugin",
    pluginRootEnv: "CLAUDE_PLUGIN_ROOT",
    // The 13 Claude Code names Qwen 0.29.1 fires, each found in its program text on 2026-11-30.
    // Qwen has more events Supersuit does not use, and no interrupt event.
    events: [
      "SessionStart", "SessionEnd", "UserPromptSubmit", "PreToolUse", "PostToolUse",
      "PostToolUseFailure", "PermissionRequest", "PreCompact", "PostCompact", "SubagentStart",
      "SubagentStop", "Stop", "Notification",
    ],
    moments: {
      sessionStart: "SessionStart", sessionEnd: "SessionEnd", promptSubmitted: "UserPromptSubmit",
      beforeTool: "PreToolUse", afterTool: "PostToolUse", toolFailed: "PostToolUseFailure",
      permissionRequest: "PermissionRequest", beforeCompact: "PreCompact", afterCompact: "PostCompact",
      subagentStart: "SubagentStart", subagentStop: "SubagentStop", stop: "Stop", interrupt: null,
      notification: "Notification",
    },
    // Context a session-start hook returns reaches the model (measured 2026-11-30).
    deliverIdentity: { via: "hook-context" },
    // No startBackground: `qwen serve` was not run, so a background start is unmeasured.
    runPrompt: ({ prompt, extra = [] }) => ({ cmd: "qwen", args: ["-p", prompt, ...extra] }),
    // ask_user_question takes Claude Code's AskUserQuestion input field for field:
    // { questions: [{ question, header, multiSelect, options: [{ label, description }] }] }.
    questionCard: {
      tools: ["ask_user_question"],
      shape: "claude",
      read: cardReader((q) => ({ text: q.question, options: (Array.isArray(q.options) ? q.options : []).map((o) => o?.label) })),
      answeredBy: "tool-result",
    },
    vocabulary: {
      askOperator: "ask_user_question",
      note: "AskUserQuestion is Claude Code's tool name; Qwen Code calls the same tool ask_user_question.",
    },
    abilities: {
      backgroundSession: unmeasured("`qwen serve` runs an HTTP daemon with sessions and `qwen attach` according to its program text, and no background session was started"),
      phone: unmeasured("`qwen serve` and `qwen channel` (Telegram, DingTalk, Feishu, WeChat) are named in the program text, and nothing was reached from a phone"),
      pluginHooks: unmeasured("Qwen's own extension docs say plugin hooks are only partly supported, and no extension was installed"),
      slashCommands: unmeasured("No Supersuit skill was invoked by name in a Qwen session"),
      subagents: unmeasured("The program text names an agent tool and SubagentStart and SubagentStop events, and no helper was started"),
      mcp: unmeasured("`--mcp-config` and `qwen mcp` appear in the program text, and no MCP server was launched"),
      liveSessionRegistry: unmeasured("`qwen sessions ps` asks a daemon according to the program text, and no per-process registry folder was looked for on disk"),
      liveSessions: unmeasured("`qwen sessions ps` is named in the program text and was not run"),
      askCard: unmeasured("The program text names ask_user_question with Claude Code's input shape, and no session called it"),
      cardWaits: unmeasured("In daemon mode a question waits indefinitely by default (`--permission-response-timeout-ms`, 0 or unset disables the timeout) according to the help text; the terminal and an app were not read or timed"),
      takesIdentity: unmeasured("SessionStart context reached the model in the operator's hook test, but the codeword-and-rules protocol of RUBRIC.md was not run"),
      followsStanding: unmeasured("The nine-run protocol was not run, and the answer depends on the model the operator picks"),
      steersMidTask: unmeasured("No redirect was sent into a running Qwen turn"),
      extendsSystemPrompt: unmeasured("`--system-prompt` and `--append-system-prompt` appear in the help text and no run used them"),
      refuseTool: yes("In the operator's hook test on Qwen Code 0.29.1 on 2026-11-30, a PreToolUse hook replying permissionDecision deny stopped the run_shell_command tool and the model was told why."),
      permissionGate: unmeasured("`--approval-mode`, `--allowed-tools` and allow, ask and deny rules appear in the help text and program text; no refusal was watched"),
    },
  });
};
