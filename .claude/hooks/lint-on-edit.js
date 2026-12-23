// PostToolUse hook (matcher: Edit|Write).
// Lints every JavaScript file Claude just edited. If ESLint reports a problem,
// exit code 2 sends the output back to Claude so it fixes the file right away.
const { spawnSync } = require('node:child_process');

let input = '';
process.stdin.on('data', (chunk) => (input += chunk));
process.stdin.on('end', () => {
  let filePath;
  try {
    filePath = JSON.parse(input).tool_input.file_path;
  } catch {
    process.exit(0);
  }
  if (!filePath || !filePath.endsWith('.js')) process.exit(0);

  const result = spawnSync('npx', ['eslint', '--no-warn-ignored', filePath], {
    encoding: 'utf8',
    shell: true,
    cwd: process.env.CLAUDE_PROJECT_DIR || process.cwd(),
  });
  if (result.status !== 0) {
    process.stderr.write(`ESLint failed for ${filePath}:\n${result.stdout}${result.stderr}`);
    process.exit(2);
  }
});
