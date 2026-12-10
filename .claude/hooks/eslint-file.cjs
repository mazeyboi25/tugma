// PostToolUse: eslint --fix the edited JS/JSX file; report remaining errors back to Claude.
const { spawnSync } = require("node:child_process");
const path = require("node:path");
let input = "";
process.stdin.on("data", (c) => (input += c)).on("end", () => {
  const { tool_input = {}, cwd = process.cwd() } = JSON.parse(input);
  const file = tool_input.file_path || "";
  // Relative to the project, so the worktree's own ".claude\worktrees\" path doesn't trip the skip.
  const rel = path.relative(cwd, file);
  if (!/\.jsx?$/.test(file) || rel.startsWith("..") || /^(node_modules|convex[\\/]_generated|dist)[\\/]/.test(rel)) return;
  const r = spawnSync(`npx eslint --fix "${file}"`, { cwd, encoding: "utf8", shell: true });
  if (r.status !== 0) {
    console.error(r.stdout || r.stderr);
    process.exit(2);
  }
});
