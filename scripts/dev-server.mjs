import { spawn } from 'node:child_process';
import path from 'node:path';

const rawArgs = process.argv.slice(2);

let port = '3000';
let hostname = '0.0.0.0';
const passThroughArgs = [];

for (let i = 0; i < rawArgs.length; i += 1) {
  const arg = rawArgs[i];
  if (arg === '--port' || arg === '-p') {
    if (rawArgs[i + 1]) {
      port = rawArgs[i + 1];
      i += 1;
    }
    continue;
  }
  if (arg.startsWith('--port=')) {
    port = arg.slice('--port='.length);
    continue;
  }
  if (arg.startsWith('-p=')) {
    port = arg.slice('-p='.length);
    continue;
  }
  if (arg === '--host' || arg === '-H') {
    if (rawArgs[i + 1]) {
      hostname = rawArgs[i + 1];
      i += 1;
    }
    continue;
  }
  if (arg.startsWith('--host=')) {
    hostname = arg.slice('--host='.length);
    continue;
  }
  if (arg.startsWith('-H=')) {
    hostname = arg.slice('-H='.length);
    continue;
  }
  passThroughArgs.push(arg);
}

const nextBin = path.resolve(process.cwd(), 'node_modules', '.bin', 'next');
const childEnv = {
  ...process.env,
  PORT: port,
  HOSTNAME: hostname,
};

const child = spawn(
  nextBin,
  ['dev', '-p', port, '-H', hostname, ...passThroughArgs],
  {
    stdio: 'inherit',
    env: childEnv,
  },
);

for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
  process.on(signal, () => {
    if (!child.killed) {
      child.kill(signal);
    }
  });
}

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
