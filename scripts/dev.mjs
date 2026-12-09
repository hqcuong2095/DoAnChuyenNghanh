import fs from 'node:fs';
import net from 'node:net';
import { spawn } from 'node:child_process';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const command = process.platform === 'win32' ? (process.env.ComSpec || 'cmd.exe') : npmCommand;
const children = [];
const backendPort = Number(process.env.PORT || 4000);
const frontendPort = Number(process.env.FRONTEND_PORT || 5173);
const frontendUrl = process.env.FRONTEND_URL || `http://localhost:${frontendPort}`;

const sleep = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));

function portOpen(port) {
  return new Promise(resolve => {
    const socket = net.createConnection({ host: '127.0.0.1', port });
    const finish = open => { socket.destroy(); resolve(open); };
    socket.once('connect', () => finish(true));
    socket.once('error', () => finish(false));
    socket.setTimeout(600, () => finish(false));
  });
}

async function waitForPort(port, timeout = 30000) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    if (await portOpen(port)) return true;
    await sleep(500);
  }
  return false;
}

function openFrontend() {
  if (process.env.OPEN_FRONTEND === '0') return;

  if (process.platform === 'win32') {
    const chromeCandidates = [
      process.env.CHROME_PATH,
      `${process.env.ProgramFiles || 'C:\\Program Files'}\\Google\\Chrome\\Application\\chrome.exe`,
      `${process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)'}\\Google\\Chrome\\Application\\chrome.exe`,
      `${process.env.LOCALAPPDATA || ''}\\Google\\Chrome\\Application\\chrome.exe`
    ].filter(Boolean);
    const chrome = chromeCandidates.find(candidate => fs.existsSync(candidate));

    if (chrome) {
      const browser = spawn(chrome, [frontendUrl], { detached: true, stdio: 'ignore' });
      browser.once('error', error => console.warn(`[system] Không thể mở Google Chrome (${error.code || error.message}).`));
      browser.unref();
      return;
    }

    const browser = spawn(command, ['/d', '/s', '/c', 'start', '', frontendUrl], {
      detached: true,
      windowsHide: true,
      stdio: 'ignore'
    });
    browser.once('error', error => console.warn(`[system] Không thể mở trình duyệt (${error.code || error.message}).`));
    browser.unref();
    return;
  }

  const opener = process.platform === 'darwin' ? 'open' : 'xdg-open';
  const browser = spawn(opener, [frontendUrl], { detached: true, stdio: 'ignore' });
  browser.once('error', error => console.warn(`[system] Không thể mở trình duyệt (${error.code || error.message}).`));
  browser.unref();
}

function start(name, cwd, script = 'dev') {
  const commandArgs = process.platform === 'win32' ? ['/d', '/s', '/c', `${npmCommand} run ${script}`] : ['run', script];
  const child = spawn(command, commandArgs, {
    cwd: path.join(root, cwd),
    env: process.env,
    windowsHide: true,
    stdio: ['inherit', 'pipe', 'pipe']
  });

  child.stdout.on('data', data => process.stdout.write(`[${name}] ${data}`));
  child.stderr.on('data', data => process.stderr.write(`[${name}] ${data}`));
  child.on('error', error => {
    console.error(`[${name}] không thể khởi động: ${error.message}`);
    if (!shuttingDown) shutdown(1);
  });
  child.on('exit', code => {
    if (code && !shuttingDown) {
      console.error(`[${name}] stopped with exit code ${code}`);
      shutdown(code);
    }
  });
  children.push(child);
  return child;
}

let shuttingDown = false;
function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (process.platform === 'win32') spawn('taskkill', ['/pid', String(child.pid), '/t', '/f'], { windowsHide: true, stdio: 'ignore' });
    else child.kill('SIGTERM');
  }
  setTimeout(() => process.exit(code), 250);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

async function main() {
  start('backend', 'backend');

  if (!(await waitForPort(backendPort))) {
    console.error(`[system] Backend chưa sẵn sàng tại cổng ${backendPort}; frontend chưa được khởi động.`);
    shutdown(1);
    return;
  }

  console.log(`[system] Backend đã sẵn sàng tại cổng ${backendPort}.`);
  start('frontend', 'frontend', 'dev:frontend');

  if (await waitForPort(frontendPort)) openFrontend();
  else console.warn(`[system] Frontend chưa sẵn sàng tại ${frontendUrl}.`);
}

void main();
