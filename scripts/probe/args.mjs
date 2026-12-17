// scripts/probe/args.mjs — the `claude -p` argument list of one probe session.
// Pure, so grade.test.mjs can pin the guard: a probe session can read, ask and
// reach a skill, and nothing else. `--allowedTools` alone only adds allow rules
// (the project's .claude/settings.json allow list still applies), so the
// built-in set is cut with `--tools`, the writers are denied, and no MCP server loads.
export const PROBE_TOOLS = ['Read', 'Grep', 'Glob', 'Skill', 'AskUserQuestion']
export const PROBE_DENIED = ['Bash', 'Write', 'Edit', 'NotebookEdit']

export function probeArgs(sentence, sessionId) {
  return [
    '-p', sentence,
    '--session-id', sessionId,
    '--output-format', 'stream-json', '--verbose',
    '--tools', PROBE_TOOLS.join(','),
    '--allowedTools', PROBE_TOOLS.join(','),
    '--disallowedTools', PROBE_DENIED.join(','),
    '--strict-mcp-config',
    '--max-turns', '8',
  ]
}
