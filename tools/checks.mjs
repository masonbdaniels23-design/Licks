// npm run checks: everything in under a minute: lint, the headless simulation tests, the colliders audit, the build, the browser
// smoke and perf checks.
import { spawnSync } from 'node:child_process';

const steps = [
  ['lint', 'npx', ['eslint', 'src', 'tools', 'test']],
  ['sim tests', 'node', ['--test', '--test-reporter=dot', ...['loop', 'colliders', 'move', 'house1', 'shots', 'gun', 'combat', 'reticle', 'present', 'body', 'dummies', 'bots', 'duel', 'duelFind', 'duelRates'].map(n => `test/sim/${n}.test.js`)]],
  ['colliders audit (fast)', 'node', ['tools/audit/colliders.mjs', '--fast', '--check']],
  ['build', 'npx', ['vite', 'build', '--logLevel', 'warn']],
  ['browser smoke + perf', 'node', ['tools/checks/browser.mjs']],
];
const t0 = Date.now();
let failed = 0;
for (const [name, cmd, args] of steps) {
  const t = Date.now();
  console.log(`\n== ${name}`);
  const r = spawnSync(cmd, args, { stdio: 'inherit' });
  console.log(`== ${name}: ${r.status === 0 ? 'ok' : 'FAILED'} (${((Date.now() - t) / 1000).toFixed(1)} s)`);
  if (r.status !== 0) failed++;
}
console.log(`\n${failed ? `${failed} step(s) failed` : 'all checks passed'} in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
process.exit(failed ? 1 : 0);
