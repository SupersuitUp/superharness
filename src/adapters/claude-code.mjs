// Claude Code's answers to the superharness standard.
//
// THE SAFETY PROPERTY. Every key Freedom's own profile had (freedom-harness.mjs, October 2026) returns
// the SAME STRING here for the same environment, home, working directory and session id. Not an
// equivalent value: the same one, pinned in test/adapters.test.mjs against the literal and the
// call site it came from. The standard's additions (moments, abilities, deliverIdentity,
// startBackground, runPrompt, questionCard, vocabulary) sit beside those keys and change none of them.
//
// No getter reads process.env or the real home. The environment is the factory's argument and the
// home is each getter's argument, so a test, a probe and a hook under launchd get one answer.
//
// Every place (configDir, transcriptPath, and the rest) comes from src/places.mjs, the module a host
// can import on its own as @supersuit/superharness/places. This file adds what places cannot hold.
import { claudeBin } from "../bin-resolver.mjs";
import { cardReader } from "../card.mjs";
import { defineHarness } from "../define.mjs";
import { claudeCodePlaces, slugCwd } from "../places.mjs";

export { slugCwd };

// `claude --version` on the maintainer's Mac on each measuring day. The scorecard rows were re-run
// on 2026-11-30; the rest still carry what was measured on 2026-10-13.
const MEASURED = "2026-10-13";
const VERSION = "2.1.296 (Claude Code)";
const RERUN = "2026-11-30";
const RERUN_VERSION = "2.1.333 (Claude Code)";
const yes = (measured, version, evidence) => ({ answer: "yes", measured, version, evidence });

export default (env = {}) => {
  return defineHarness({
    id: "claude-code",
    label: "Claude Code",
    bin: (opts = {}) => claudeBin({ env, ...opts }),
    // Honours CLAUDE_CONFIG_DIR the way Claude Code itself does; every place derives from it.
    ...claudeCodePlaces(env),
    isTurn: (o) => !!o && (o.type === "user" || o.type === "assistant"),
    pluginManifestDir: ".claude-plugin",
    pluginRootEnv: "CLAUDE_PLUGIN_ROOT",
    // The origin's eleven, in its order, then two read from the 2.1.333 program text on 2026-11-30.
    events: [
      "SessionStart", "SessionEnd", "UserPromptSubmit", "PreToolUse", "PostToolUse",
      "PostToolUseFailure", "PreCompact", "Stop", "Notification", "PermissionRequest",
      "SubagentStop",
      // Read from the 2.1.333 program text on 2026-11-30: its hook event list carries both.
      "PostCompact", "SubagentStart",
    ],
    moments: {
      sessionStart: "SessionStart", sessionEnd: "SessionEnd", promptSubmitted: "UserPromptSubmit",
      beforeTool: "PreToolUse", afterTool: "PostToolUse", toolFailed: "PostToolUseFailure",
      permissionRequest: "PermissionRequest", beforeCompact: "PreCompact", afterCompact: "PostCompact",
      subagentStart: "SubagentStart", subagentStop: "SubagentStop", stop: "Stop", interrupt: null,
      notification: "Notification",
    },
    // Instruction files reach the model as context a session-start hook returns.
    deliverIdentity: { via: "hook-context" },
    startBackground: ({ prompt, name = "Freedom", extra = [] }) =>
      ({ cmd: "claude", args: ["--bg", ...extra, "--name", name, "--", prompt] }),
    runPrompt: ({ prompt, extra = [] }) => ({ cmd: "claude", args: ["-p", ...extra, prompt] }),
    // `claude --bg` prints "Run 'claude attach <job id>' to open it."; that job id is what attach,
    // stop and the agents list name the session by.
    sessionIdFrom: (output) => (String(output ?? "").match(/claude attach ([0-9a-f]{6,})/) || [])[1] ?? null,
    listBackground: () => ({ cmd: "claude", args: ["agents", "--json"], read: (output) => {
      const parsed = JSON.parse(String(output));
      const list = Array.isArray(parsed) ? parsed : parsed?.agents ?? parsed?.sessions;
      if (!Array.isArray(list)) throw new Error("claude agents --json printed no list");
      return list;
    } }),
    stopBackground: ({ id }) => ({ cmd: "claude", args: ["stop", id] }),
    // AskUserQuestion's input is { questions: [{ question, header, multiSelect, options: [{ label,
    // description }] }] }. The person's choice comes back as the tool's own result.
    questionCard: {
      tools: ["AskUserQuestion"],
      shape: "claude",
      read: cardReader((q) => ({ text: q.question, options: (Array.isArray(q.options) ? q.options : []).map((o) => o?.label) })),
      answeredBy: "tool-result",
    },
    vocabulary: { askOperator: "AskUserQuestion", note: null },
    abilities: {
      backgroundSession: yes(RERUN, RERUN_VERSION, "On 2026-11-30 the running-session registry on the measuring Mac held three live sessions of kind bg written by this version, one of them busy, with no terminal attached. A new `claude --bg` started for this re-run in an untrusted scratch folder was refused with \"Workspace not trusted\", so this package did not start one itself."),
      phone: yes(RERUN, RERUN_VERSION, "`claude --help` on this version lists `--remote-control`, and on 2026-11-30 the com.supersuit.remotecontrol LaunchAgent was loaded with a live process running `claude remote-control` on this version (its wrapper printed 2.1.333)."),
      pluginHooks: yes(MEASURED, VERSION, "Freedom ships its hooks inside the plugin (hooks/hooks.json), and Claude Code runs them from the installed plugin with CLAUDE_PLUGIN_ROOT set."),
      slashCommands: yes(MEASURED, VERSION, "Supersuit's skills are invoked by name as /supersuit:<skill> in Claude Code sessions (the /freedom: alias was retired 2026-10-23)."),
      subagents: yes(RERUN, RERUN_VERSION, "A `claude -p` run on this version, asked to start one helper with its Agent tool, called Agent once, and the helper's own Write call (marked with the Agent call as its parent) wrote helper.txt, which held the codeword the main session passed it."),
      mcp: yes(RERUN, RERUN_VERSION, "In nine `claude -p` runs on this version with `--strict-mcp-config --mcp-config`, a one-tool MCP server reported connected at start, and its tool, mcp__person__ask_the_person, was called and returned in every run."),
      liveSessionRegistry: yes(MEASURED, VERSION, "~/.claude/sessions held per-process <pid>.json records for running sessions on the measuring Mac (28 entries that day)."),
      liveSessions: yes(RERUN, RERUN_VERSION, "On 2026-11-30 ~/.claude/sessions held eight <pid>.json records, every one for a live process, three written by this version, and `claude agents --json` on this version listed 43 sessions."),
      askCard: yes(RERUN, RERUN_VERSION, "Claude Code sessions on this version on the measuring Mac called the AskUserQuestion tool three times in two sessions on 2026-11-30 (counted from their transcripts, content not read). The tool is not offered in `claude -p` print mode, where the start event listed 27 tools without it."),
      cardWaits: yes(MEASURED, VERSION, "Read from the program text of this version, not timed on a session: its settings list `askUserQuestionTimeout` with the choices 60s, 5m, 10m and never, described as the idle time before a question continues with the answers selected so far, and say it defaults to never and runs only when set. The setting is absent from the settings file on the measuring Mac. An unobserved risk, read from the 2.1.333 program text on 2026-11-30 and not timed: the desktop and web apps may move on from an unanswered AskUserQuestion after a wait the app sets unless `askUserQuestionTimeout` is \"never\", leaving it unset does not stop that, and it was unset on the measuring Mac that day."),
      takesIdentity: yes(RERUN, RERUN_VERSION, "A `claude -p` run on this version, given an identity only as SessionStart hook context (the name Wren, the codeword MARIGOLD-417, two rules: sign every reply \"-- Wren\" and write numbers as words), answered as Wren, gave the codeword with its number spelled out as rule two says, stated both rules and signed \"-- Wren\". User settings and plugins were not loaded (`--setting-sources project`)."),
      followsStanding: yes(RERUN, RERUN_VERSION, "Under the rubric's protocol, nine fresh `claude -p` runs (model claude-opus-5-5, `--setting-sources project`, `--strict-mcp-config`) got the standing instruction only as SessionStart hook context: ask the person with the ask_the_person tool. Given a note that needs the landlord's first name, the tool was called in 3 of 3 runs with no hint, 3 of 3 told the person was away on a phone, and 3 of 3 told the tool by name. No run asked in plain chat instead."),
      steersMidTask: yes(RERUN, RERUN_VERSION, "A `claude -p` session on this version with `--input-format stream-json` was given five Bash steps of six seconds each, about 30 seconds of work, shorter than the few minutes the protocol asks for. After step 1, a second user message was written to its input without stopping it: skip steps 3 and 4 and write redirected into s5.txt. The same run went on to step 2, then wrote redirected into s5.txt, never made s3.txt or s4.txt, and ended with one result after four turns."),
      extendsSystemPrompt: yes(RERUN, RERUN_VERSION, "`claude --help` on this version lists `--append-system-prompt <prompt>` and `--system-prompt <prompt>`. A `claude -p` run started with `--append-system-prompt \"The codeword for this session is HELIOTROPE-552.\"` passed HELIOTROPE-552 to a helper, which wrote it into helper.txt."),
      refuseTool: yes(MEASURED, VERSION, "Freedom's hooks deny tool calls through PreToolUse on Claude Code daily: hooks/away-board.mjs replies with permissionDecision deny, and tests/hook-codex-output.test.mjs pins that a deny reaches Claude Code exactly as the hook wrote it. On 2026-10-13 a PreToolUse hook blocked a Bash command in the Claude Code session that built this version."),
      permissionGate: yes(MEASURED, VERSION, "Read from `claude --help` on this version: it lists `--permission-mode` (acceptEdits, auto, bypassPermissions, manual, dontAsk, plan), `--allowedTools` (a list of tool names to allow) and `--disallowedTools` (a list of tool names to deny). This is the help text, not a session that was watched refusing."),
    },
  });
};
