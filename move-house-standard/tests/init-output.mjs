// tests/init-output.mjs — compose the full /init output (scaffold + setup config).
// Mirrors what commands/init.md does as a command-level 2-call.
import { scaffold } from '../scaffold/scaffold.mjs';
import { writeConfigFromAnswers } from '../scaffold/setup.mjs';

export function runInit(answers, { templatesDir, manifestPath, targetDir }) {
  const res = scaffold(answers, { templatesDir, manifestPath, targetDir });
  writeConfigFromAnswers(answers, { templatesDir, targetDir });
  return { written: [...res.written, '.claude/house-standard.config.json'] };
}
