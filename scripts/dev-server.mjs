import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import process from 'node:process';

const require = createRequire(import.meta.url);
const nextBin = require.resolve('next/dist/bin/next');

const args = process.argv.slice(2);
let host = process.env['HOSTNAME'] || process.env['HOST'] || '0.0.0.0';
let port = process.env['PORT'] || '3000';
const extraArgs = [];

for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];

  if (arg === '--host' || arg === '-H' || arg === '--hostname') {
    const nextArg = args[i + 1];
    if (nextArg && !nextArg.startsWith('-')) {
      host = nextArg;
      i += 1;
    } else {
      host = '0.0.0.0';
    }
    continue;
  }

  if (arg.startsWith('--host=') || arg.startsWith('--hostname=')) {
    const value = arg.slice(arg.indexOf('=') + 1).trim();
    if (value) host = value;
    continue;
  }

  if (arg === '--port' || arg === '-p') {
    const nextArg = args[i + 1];
    if (nextArg && !nextArg.startsWith('-')) {
      port = nextArg;
      i += 1;
    }
    continue;
  }

  if (arg.startsWith('--port=')) {
    const value = arg.slice(arg.indexOf('=') + 1).trim();
    if (value) port = value;
    continue;
  }

  extraArgs.push(arg);
}

const child = spawn(
  process.execPath,
  [nextBin, 'dev', '-H', host, '-p', port, ...extraArgs],
  {
    stdio: 'inherit',
    env: process.env,
  },
);

const forwardSignal = (signal) => {
  if (!child.killed) {
    child.kill(signal);
  }
};

process.on('SIGINT', () => forwardSignal('SIGINT'));
process.on('SIGTERM', () => forwardSignal('SIGTERM'));

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
