import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { deriveSessionId } from '../../lib/reasoning/session.js';
import { resolveSessionTrace } from '../../lib/reasoning/session-trace.js';

describe('resolveSessionTrace', () => {
  let home: string;

  beforeEach(() => {
    home = mkdtempSync(join(tmpdir(), 'buddy-session-trace-'));
    vi.stubEnv('HOME', home);
    vi.stubEnv('CODEX_HOME', join(home, '.codex'));
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    rmSync(home, { recursive: true, force: true });
  });

  function writeCodexSession(
    dateBucket: string,
    cwd: string,
    codexHome: string = join(home, '.codex'),
    filename: string = 'rollout.jsonl',
    sessionId: string = 'codex-session',
  ): string {
    const dateDir = join(
      codexHome,
      'sessions',
      dateBucket.slice(0, 4),
      dateBucket.slice(4, 6),
      dateBucket.slice(6, 8),
    );
    mkdirSync(dateDir, { recursive: true });
    const file = join(dateDir, filename);
    writeFileSync(file, `${JSON.stringify({ type: 'session_meta', payload: { id: sessionId, cwd } })}\n`);
    return file;
  }

  it('parses session id shape even when no metadata file is found', () => {
    const trace = resolveSessionTrace('0123456789abcdef-20260512');
    expect(trace.sessionId).toBe('0123456789abcdef-20260512');
    expect(trace.cwdHash).toBe('0123456789abcdef');
    expect(trace.dateBucket).toBe('20260512');
  });

  it('can resolve the current buddy workspace via Codex metadata when present', () => {
    const sessionId = deriveSessionId('/Users/steven.wu/Documents/buddy', Date.UTC(2026, 4, 12, 12, 0, 0));
    const trace = resolveSessionTrace(sessionId);
    expect(trace.cwdHash).toHaveLength(16);
    if (trace.source === 'codex') {
      expect(trace.cwd).toBe('/Users/steven.wu/Documents/buddy');
      expect(trace.codexSessionFile).toContain('.codex/sessions');
    }
  });

  it('does not resolve Codex metadata from another UTC day', () => {
    const cwd = '/workspace/buddy';
    const sessionId = deriveSessionId(cwd, Date.UTC(2026, 4, 12, 12, 0, 0));
    writeCodexSession('20260513', cwd);

    const trace = resolveSessionTrace(sessionId);

    expect(trace.source).toBeUndefined();
  });

  it('uses CODEX_HOME when resolving Codex metadata', () => {
    const cwd = '/workspace/custom-codex-home';
    const dateBucket = '20260512';
    const codexHome = join(home, 'custom-codex');
    vi.stubEnv('CODEX_HOME', codexHome);
    writeCodexSession(dateBucket, cwd, codexHome);

    const trace = resolveSessionTrace(
      deriveSessionId(cwd, Date.UTC(2026, 4, 12, 12, 0, 0)),
    );

    expect(trace.source).toBe('codex');
    expect(trace.cwd).toBe(cwd);
    expect(trace.codexSessionFile).toContain(codexHome);
  });

  it('keeps Claude metadata and selects the newest matching Codex rollout', () => {
    const cwd = '/workspace/shared-host';
    const dateBucket = '20260512';
    const claudeDir = join(home, '.claude', 'sessions');
    mkdirSync(claudeDir, { recursive: true });
    writeFileSync(join(claudeDir, 'session.json'), JSON.stringify({ cwd }));

    writeCodexSession(dateBucket, cwd, undefined, 'rollout-2026-05-12T10-00-00.jsonl', 'older-codex');
    const current = writeCodexSession(
      dateBucket,
      cwd,
      undefined,
      'rollout-2026-05-12T12-00-00.jsonl',
      'current-codex',
    );

    const trace = resolveSessionTrace(
      deriveSessionId(cwd, Date.UTC(2026, 4, 12, 12, 0, 0)),
    );

    expect(trace.claudeSessionFile).toContain('.claude/sessions');
    expect(trace.codexSessionFile).toBe(current);
    expect(trace.codexSessionId).toBe('current-codex');
  });
});
