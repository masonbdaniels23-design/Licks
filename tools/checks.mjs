// npm run checks: everything in under a minute: lint, the headless simulation tests, the colliders audit, the build, the browser
// smoke and perf checks. Two lanes side by side: the browser run (the longest, mostly waiting on the game's own clock) beside the
// rest one after another; each step's output is printed whole when it ends. The bot duels' long runs: BOTS_LONG=1 npm test.
// SERIAL=1 runs every step one after another (as before 12-18).
import { spawn } from 'node:child_process';

const SIM = ['loop', 'colliders', 'move', 'house1', 'shots', 'gun', 'combat', 'reticle', 'present', 'body', 'dummies', 'bots', 'duel', 'duelFind', 'lick', 'lickBots', 'front', 'maps', 'pad', 'guns', 'buy', 'gunDuels'];
const lanes = [
  [
    ['lint', 'npx', ['eslint', 'src', 'tools', 'test']],
    ['sim tests', 'node', ['--test', '--test-concurrency=2', '--test-reporter=dot', ...SIM.map(n => `test/sim/${n}.test.js`)]],
  ],
  // (the browser's pages don't draw their frames but where they look: ?nodraw; then the audits and the build behind it)
  [
    ['browser smoke + perf', 'node', ['tools/checks/browser.mjs']],
    ['colliders audit (fast)', 'node', ['tools/audit/colliders.mjs', '--fast', '--check']],
    ['the sample map: colliders audit and report', 'sh', ['-c', 'node tools/audit/colliders.mjs --fast --check --map sample && node tools/maps/report.mjs sample .verify/maps/sample --check']],
    ['build', 'npx', ['vite', 'build', '--logLevel', 'warn']],
  ],
];
const t0 = Date.now();
let failed = 0;
const run = (name, cmd, args) => new Promise(done => {
  const t = Date.now(), out = [];
  const p = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] });
  p.stdout.on('data', d => out.push(d)); p.stderr.on('data', d => out.push(d));
  p.on('close', code => {
    process.stdout.write(`\n== ${name}\n${Buffer.concat(out).toString()}`);
    console.log(`== ${name}: ${code === 0 ? 'ok' : 'FAILED'} (${((Date.now() - t) / 1000).toFixed(1)} s)`);
    if (code !== 0) failed++;
    done();
  });
});
const lane = async steps => { for (const s of steps) await run(...s); };
if (process.env.SERIAL) await lane(lanes.flat());
else await Promise.all(lanes.map(lane));
console.log(`\n${failed ? `${failed} step(s) failed` : 'all checks passed'} in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
process.exit(failed ? 1 : 0);
