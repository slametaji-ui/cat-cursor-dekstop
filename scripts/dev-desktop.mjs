import { spawn } from 'node:child_process';
import http from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const electronBinary = require('electron');
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const devUrl = 'http://localhost:5173';

function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const attempt = () => {
      http
        .get(url, (res) => {
          res.resume();
          resolve();
        })
        .on('error', () => {
          if (Date.now() - start > timeoutMs) {
            reject(new Error(`Timed out waiting for ${url}`));
          } else {
            setTimeout(attempt, 250);
          }
        });
    };
    attempt();
  });
}

const isWin = process.platform === 'win32';
const viteProc = spawn(isWin ? 'npx.cmd' : 'npx', ['vite', '--port', '5173'], {
  cwd: rootDir,
  stdio: 'inherit',
  shell: isWin,
});

try {
  await waitForServer(devUrl);
  const env = { ...process.env, VITE_DEV_SERVER_URL: devUrl };
  delete env.ELECTRON_RUN_AS_NODE;

  const electronProc = spawn(electronBinary, ['.'], {
    cwd: rootDir,
    stdio: 'inherit',
    env,
  });

  electronProc.on('exit', (code) => {
    viteProc.kill();
    process.exit(code ?? 0);
  });
} catch (err) {
  console.error(err);
  viteProc.kill();
  process.exit(1);
}
