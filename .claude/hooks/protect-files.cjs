// PreToolUse: block edits to secrets, the lockfile and Convex generated code.
let input = "";
process.stdin.on("data", (c) => (input += c)).on("end", () => {
  const file = (JSON.parse(input).tool_input || {}).file_path || "";
  if (/(^|[\\/])\.env[^\\/]*$|package-lock\.json$|convex[\\/]_generated[\\/]/.test(file)) {
    console.error(`Blocked: ${file} is protected (secrets, lockfile or generated code). Ask the user to change it.`);
    process.exit(2);
  }
});
