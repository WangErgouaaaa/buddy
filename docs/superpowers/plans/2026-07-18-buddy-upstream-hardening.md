# Buddy Upstream Hardening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the current upstream Buddy candidate build, test, package, and audit cleanly without changing the installed runtime.

**Architecture:** Keep every fix at its existing boundary: detector ordering in `runAllDetectors`, Penguin template padding in `species.ts`, diagnostic expectations in `doctor.test.ts`, and graph help handling in `buddy.ts` before the dynamic graph import. Refresh only the lockfile for dependency advisories; do not add dependencies or new abstractions.

**Tech Stack:** TypeScript, Node.js 22, Vitest, npm, better-sqlite3, CodeGraph.

---

### Task 1: Restore Guard detector reachability and current-threshold fixtures

**Files:**
- Modify: `src/lib/reasoning/detectors.ts:201-212`
- Modify: `src/__tests__/reasoning/detectors.test.ts:60-180`
- Modify: `src/__tests__/reasoning/pipeline-per-detector.test.ts:42-59`
- Modify: `src/__tests__/reasoning/pipeline.test.ts:18-34`

- [ ] **Step 1: Verify the existing focused failures**

Run:

```bash
env -u NO_COLOR HOME=/tmp/buddy-candidate-home CI=1 ./node_modules/.bin/vitest run \
  src/__tests__/reasoning/detectors.test.ts \
  src/__tests__/reasoning/pipeline-per-detector.test.ts \
  src/__tests__/reasoning/pipeline.test.ts
```

Expected: five failures, including `fires echo_chamber` receiving `load_bearing_vibes` and `fires grounded_premise_adopted` receiving `well_sourced_load_bearer`.

- [ ] **Step 2: Preserve the two specific detector contracts**

Keep these existing integration assertions unchanged:

```typescript
expect(t).toBe('echo_chamber');
expect(t).toBe('grounded_premise_adopted');
```

They are the regression tests proving the specific detectors remain reachable when their generic counterparts also match.

- [ ] **Step 3: Put specific detectors before their generic counterparts**

Change the candidate order in `runAllDetectors` to:

```typescript
return [
  ...detectEchoChamber(graph),
  ...detectLoadBearingVibes(graph),
  ...detectUnchallengedChain(graph, scratch),
  ...detectUnverifiedHedge(graph),
  ...detectGroundedPremiseAdopted(graph),
  ...detectWellSourcedLoadBearer(graph),
  ...detectProductiveStressTest(graph, scratch),
];
```

- [ ] **Step 4: Align only stale fixtures with the configured thresholds and detector scopes**

In `detectors.test.ts`, make the positive load-bearing, well-sourced, and grounded-premise fixtures exercise their exact configured boundaries of 2, 2, and 1 qualifying edges, and assert the reported downstream counts. Make the below-threshold load-bearing fixture contain one incoming dependency, make the below-minimum chain contain two nodes and one dependency, and add challenge edges so every qualifying sub-chain in the challenged-chain fixture is challenged. Update numeric wording in test names and comments to reference the current configured thresholds.

In both pipeline suites, use an assistant anchor for the generic `load_bearing_vibes` fixture so it does not also satisfy the user-only `echo_chamber` detector. Keep every finding assertion unchanged.

- [ ] **Step 5: Verify the Guard tests are green**

Run the command from Step 1.

Expected: all three test files pass with zero failures.

- [ ] **Step 6: Commit the Guard repair**

```bash
git add src/lib/reasoning/detectors.ts \
  src/__tests__/reasoning/detectors.test.ts \
  src/__tests__/reasoning/pipeline-per-detector.test.ts \
  src/__tests__/reasoning/pipeline.test.ts
git commit -m "Keep specific Guard findings reachable after threshold tuning" \
  -m "Lower thresholds made generic findings shadow echo-chamber and grounded-premise findings. Preserve the tuned thresholds while ordering specific detectors first and aligning stale fixtures." \
  -m "Constraint: Preserve the seven existing finding types and selection API." \
  -m "Rejected: Accept generic findings in integration tests | would make two advertised detectors unreachable." \
  -m "Confidence: high" \
  -m "Scope-risk: narrow" \
  -m "Tested: Focused detector and pipeline Vitest suites"
```

### Task 2: Stabilize generated Penguin frame widths

**Files:**
- Modify: `src/lib/species.ts:567-605`
- Modify: `src/__tests__/species.test.ts:94-108`
- Test: `src/__tests__/animation-stability.test.ts`

- [ ] **Step 1: Verify the existing Penguin failures**

Run:

```bash
env -u NO_COLOR HOME=/tmp/buddy-candidate-home CI=1 ./node_modules/.bin/vitest run \
  src/__tests__/animation-stability.test.ts \
  src/__tests__/species.test.ts
```

Expected: width mismatch after `{E}` replacement and stale body-pose assertions.

- [ ] **Step 2: Pad against rendered placeholder width**

Replace `padPenguinLine` with:

```typescript
function padPenguinLine(raw: string): string {
  const renderedLength = raw.replaceAll('{E}', 'E').length;
  return raw + ' '.repeat(Math.max(0, PENGUIN_FRAME_WIDTH - renderedLength));
}
```

This preserves the existing one-character eye contract while padding for the four characters removed when two `{E}` placeholders render.

- [ ] **Step 3: Update stale pose assertions to current art**

Keep the left/right distinction assertion and assert the current body strings emitted by frames 0–3:

```typescript
expect(neutral).toContain('/(   )\\');
expect(left).toContain('//  )/');
expect(tucked).toContain('/(   )\\');
expect(right).toContain('\\(  \\\\');
expect(left).not.toEqual(right);
```

- [ ] **Step 4: Verify the Penguin suites are green**

Run the command from Step 1.

Expected: both test files pass with zero failures.

- [ ] **Step 5: Commit the Penguin repair**

```bash
git add src/lib/species.ts src/__tests__/species.test.ts
git commit -m "Prevent Penguin frames from shrinking after eye substitution" \
  -m "Generated frames were padded before two three-character placeholders became one-character eyes. Pad by rendered length and align stale pose expectations with the current art." \
  -m "Constraint: Keep the existing generated-motion model and 13-column width." \
  -m "Confidence: high" \
  -m "Scope-risk: narrow" \
  -m "Tested: Species and animation-stability Vitest suites"
```

### Task 3: Synchronize Buddy Doctor check-count expectations

**Files:**
- Modify: `src/__tests__/doctor.test.ts:1-105`

- [ ] **Step 1: Verify the existing Doctor failures**

Run:

```bash
env -u NO_COLOR HOME=/tmp/buddy-candidate-home CI=1 ./node_modules/.bin/vitest run \
  src/__tests__/doctor.test.ts
```

Expected: two assertions expect 23 checks while `runDiagnostics` returns 24.

- [ ] **Step 2: Update the two fixed-count assertions**

Use:

```typescript
expect(checks.length).toBe(24);
expect(report).toContain('24 checks:');
```

Do not change Doctor production behavior or broaden manual-install handling in this task.

- [ ] **Step 3: Verify the Doctor suite is green**

Run the command from Step 1.

Expected: the test file passes with zero failures.

- [ ] **Step 4: Commit the Doctor test synchronization**

```bash
git add src/__tests__/doctor.test.ts
git commit -m "Keep Doctor expectations aligned with its diagnostic inventory" \
  -m "The edge-quality diagnostic raised the inventory from 23 to 24 checks while two fixed-count assertions stayed stale." \
  -m "Constraint: Production diagnostics are unchanged." \
  -m "Confidence: high" \
  -m "Scope-risk: narrow" \
  -m "Tested: Doctor Vitest suite"
```

### Task 4: Make `buddy graph --help` side-effect free

**Files:**
- Create: `src/__tests__/graph-cli.test.ts`
- Modify: `src/cli/buddy.ts:17-20`

- [ ] **Step 1: Add a real process-boundary regression test**

Create a test that builds a temporary working directory, spawns:

```typescript
const dbPath = join(cwd, 'missing.db');
spawnSync('node', [CLI, 'graph', '--help'], {
  cwd,
  env: { ...process.env, HOME: cwd, BUDDY_DB_PATH: dbPath },
  encoding: 'utf8',
});
```

Assert exit status `0`, stdout contains `Usage: buddy graph`, stderr is empty, `dbPath` does not exist, and the temporary directory contains no `.html` file. Clean the temporary directory in `finally`.

- [ ] **Step 2: Build and verify the new test fails for the intended reason**

Run:

```bash
npm run build
env -u NO_COLOR HOME=/tmp/buddy-candidate-home CI=1 ./node_modules/.bin/vitest run \
  src/__tests__/graph-cli.test.ts
```

Expected: FAIL because importing `graph-cli` loads `schema.ts`, which creates the missing database before the command can handle `--help`.

- [ ] **Step 3: Add the minimal help guard**

In the `buddy.ts` graph branch, handle help before the dynamic `graph-cli` import and its schema side effects:

```typescript
const graphArgs = process.argv.slice(3);
if (graphArgs.includes('--help') || graphArgs.includes('-h')) {
  console.log(`Usage: buddy graph [session-id] [--out <path>] [--open]

Generate an interactive HTML view of Buddy's reasoning graph.`);
  process.exit(0);
}
const { runGraphCommand } = await import('./graph-cli.js');
process.exit(runGraphCommand(graphArgs));
```

- [ ] **Step 4: Rebuild and verify the regression test passes**

Run the command from Step 2.

Expected: PASS with no database or HTML artifact.

- [ ] **Step 5: Commit the Graph CLI repair**

```bash
git add src/cli/buddy.ts src/__tests__/graph-cli.test.ts
git commit -m "Make graph help informational instead of generating output" \
  -m "The graph parser treated every unknown argument as a session id, so --help opened the database and wrote an HTML file. Handle standard help flags before parsing." \
  -m "Constraint: Keep the existing positional session-id syntax." \
  -m "Confidence: high" \
  -m "Scope-risk: narrow" \
  -m "Tested: Spawned graph CLI regression test"
```

### Task 5: Refresh vulnerable transitive dependency locks

**Files:**
- Modify: `package-lock.json`

- [ ] **Step 1: Confirm the production audit is red**

Run:

```bash
npm audit --omit=dev
```

Expected: five transitive vulnerabilities, including high-severity `hono` and `fast-uri` advisories.

- [ ] **Step 2: Apply compatible lockfile-only fixes**

Run:

```bash
npm audit fix --package-lock-only --ignore-scripts
PUPPETEER_SKIP_DOWNLOAD=1 npm ci --no-audit --no-fund
```

Do not use `--force`, add overrides, or modify direct dependency ranges.

- [ ] **Step 3: Verify the production audit is green**

Run:

```bash
npm audit --omit=dev
```

Expected: zero production vulnerabilities.

- [ ] **Step 4: Commit the lock refresh**

```bash
git add package-lock.json
git commit -m "Refresh compatible transitive dependencies for current advisories" \
  -m "The existing lock selected vulnerable versions already excluded by the declared semver ranges. Refresh only the lockfile without adding dependencies or forcing major versions." \
  -m "Constraint: No package.json or direct dependency range changes." \
  -m "Confidence: high" \
  -m "Scope-risk: narrow" \
  -m "Tested: npm audit --omit=dev and clean npm ci"
```

### Task 6: Verify the complete candidate without touching the installed runtime

**Files:**
- Inspect: all files changed on `candidate/upstream-hardening-20260718`

- [ ] **Step 1: Refresh CodeGraph and inspect affected tests**

Run:

```bash
codegraph sync .
codegraph affected
```

Expected: the affected set includes Guard, Penguin, Doctor, Graph CLI, and integration tests.

- [ ] **Step 2: Run complete verification**

Run:

```bash
npm run build
env -u NO_COLOR HOME=/tmp/buddy-candidate-home CI=1 npm test -- --reporter=dot
npm pack --dry-run
npm audit --omit=dev
```

Expected: build succeeds, 0 test failures, package dry-run succeeds, and production audit reports 0 vulnerabilities.

- [ ] **Step 3: Inspect branch scope**

Run:

```bash
git status --short --branch
git diff upstream/master...HEAD --stat
git log --oneline upstream/master..HEAD
```

Expected: only the planned source, tests, lockfile, and this plan are present.

- [ ] **Step 4: Recheck the installed runtime fingerprint**

Verify `/data/agent/home/.codex/config.toml`, `/data/agent/home/.buddy/server/dist/server/index.js`, `/data/agent/home/.buddy/server/package.json`, and installed Git HEAD match the recorded pre-change values.
