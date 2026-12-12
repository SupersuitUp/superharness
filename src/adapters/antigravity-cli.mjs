// Antigravity CLI's answers to the superharness standard.
//
// WHAT IS MEASURED AND WHAT IS NOT. Read on 2026-12-12 from agy 1.5.30: its built-in docs
// (agy-customizations/docs/hooks.md, plugins.md), its binary, and runs in a scratch HOME. A
// PreToolUse deny stopped run_command, SessionStart context reached the model, a Stop `continue`
// sent the turn back, an MCP tool was called through call_mcp_tool, and with no allow list a write
// was refused. Where nothing was observed the answer is "unmeasured", which scores nothing.
//
// This file only describes agy. The tool-name mapping lives in the host (Supersuit keeps it beside
// its policies), as for qwen-code.
import { defineHarness } from "../define.mjs";
import { antigravityCliPlaces } from "../places.mjs";

const envDir = (env, name) => {
  const v = env?.[name];
  return typeof v === "string" && v.trim() ? v.trim() : null;
};

/** A typed turn: the person's request, or the model's reply. System and tool-result (GENERIC) steps are not. */
export const isAntigravityTurn = (o) =>
  (o?.type === "USER_INPUT" && o.source === "USER_EXPLICIT") || (o?.type === "PLANNER_RESPONSE" && o.source === "MODEL");

const MEASURED = "2026-12-12";
const VERSION = "agy 1.5.30";
const yes = (evidence) => ({ answer: "yes", measured: MEASURED, version: VERSION, evidence });
const unmeasured = (evidence) => ({ answer: "unmeasured", evidence: `${evidence} (agy 1.5.30, 2026-12-12)` });

export default (env = {}) => {
  const places = antigravityCliPlaces(env);
  return defineHarness({
    id: "antigravity-cli",
    label: "Antigravity CLI",
    bin: () => envDir(env, "SUPERHARNESS_AGY_BIN") || "agy",
    ...places,
    isTurn: isAntigravityTurn,
    // A native plugin is a folder with .antigravity-plugin/plugin.json; hooks.json and mcp_config.json
    // sit at its root. Hooks get PLUGIN_ROOT in their environment, not substituted into the command.
    pluginManifestDir: ".antigravity-plugin",
    pluginRootEnv: "PLUGIN_ROOT",
    events: ["SessionStart", "PreToolUse", "PostToolUse", "PreInvocation", "PostInvocation", "Stop"],
    moments: {
      sessionStart: "SessionStart", sessionEnd: null, promptSubmitted: "PreInvocation",
      beforeTool: "PreToolUse", afterTool: "PostToolUse", toolFailed: null,
      permissionRequest: null, beforeCompact: null, afterCompact: null,
      subagentStart: null, subagentStop: null, stop: "Stop", interrupt: null, notification: null,
    },
    deliverIdentity: { via: "hook-context" },
    // Headless print mode. Never --dangerously-skip-permissions: a host lists what agy may do.
    runPrompt: ({ prompt, extra = [] }) => ({ cmd: "agy", args: ["-p", prompt, "--output-format", "json", ...extra] }),
    vocabulary: {
      note: "agy names a tool by its step type, lowercased (run_command, read_file, call_mcp_tool); an MCP tool is called through call_mcp_tool {ServerName, ToolName, Arguments}.",
    },
    abilities: {
      backgroundSession: unmeasured("No background session was started"),
      phone: unmeasured("`agy remote-control start` exists according to its docs, and nothing was reached from a phone"),
      pluginHooks: unmeasured("Google's `agy plugin install` converted the Supersuit plugin into 137 skills and hooks on 4 of its 13 events, and those hooks were not run through the installed plugin"),
      slashCommands: unmeasured("No Supersuit skill was invoked by name"),
      subagents: unmeasured("The binary names invoke_subagent, and no helper was started"),
      mcp: yes("A stdio MCP server's tool was called through call_mcp_tool and its answer reached the model, agy 1.5.30, 2026-12-12."),
      liveSessionRegistry: unmeasured("No per-process registry folder was found on disk"),
      liveSessions: unmeasured("No live-session list was read"),
      askCard: unmeasured("agy has no question tool of its own that a run called"),
      cardWaits: unmeasured("No question card was shown"),
      takesIdentity: unmeasured("SessionStart context reached the model, and the codeword-and-rules protocol of RUBRIC.md was not run"),
      followsStanding: unmeasured("agy read AGENTS.md and .agents/skills in the workspace and did not read CLAUDE.md or .claude/skills, and the nine-run protocol was not run"),
      steersMidTask: unmeasured("No redirect was sent into a running turn"),
      extendsSystemPrompt: unmeasured("No system-prompt flag was run"),
      refuseTool: yes("A PreToolUse hook replying {decision: deny, reason} stopped run_command, the model saw the reason, and PostToolUse fired with the result, agy 1.5.30, 2026-12-12."),
      permissionGate: yes("With no permissions.allow list, a file write in print mode was refused and listed in denied_actions, agy 1.5.30, 2026-12-12."),
    },
  });
};
