import { expect, it } from 'vitest';
import { spawnSync } from 'child_process';
import { existsSync, mkdtempSync, readdirSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

const CLI = join(process.cwd(), 'dist', 'cli', 'buddy.js');

it.runIf(existsSync(CLI))('prints graph help without generating HTML', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'buddy-graph-cli-'));
  const dbPath = join(cwd, 'missing.db');
  try {
    const result = spawnSync(process.execPath, [CLI, 'graph', '--help'], {
      cwd,
      env: { ...process.env, HOME: cwd, BUDDY_DB_PATH: dbPath },
      encoding: 'utf8',
    });

    expect(result.status).toBe(0);
    expect(result.stdout).toContain('Usage: buddy graph');
    expect(result.stderr).toBe('');
    expect(existsSync(dbPath)).toBe(false);
    expect(readdirSync(cwd).some((entry) => entry.endsWith('.html'))).toBe(false);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
