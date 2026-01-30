import { spawn } from 'node:child_process';
import inspector from 'node:inspector';
import process from 'node:process';

function openExternal(rawUrl: string) {
  const url = rawUrl.replace(/&/g, '^&'); // helps on cmd.exe; optional
  switch (process.platform) {
    case 'darwin':
      spawn('open', [rawUrl], { stdio: 'ignore', detached: true }).unref();
      return;
    case 'win32':
      spawn('cmd', ['/c', 'start', '""', rawUrl], { stdio: 'ignore', detached: true }).unref();
      return;
    default:
      spawn('xdg-open', [rawUrl], { stdio: 'ignore', detached: true }).unref();
      return;
  }
}

function openDevtoolsForCurrentProcess() {
  const wsUrl = inspector.url();
  if (!wsUrl) {
    return;
  }

  const u = new URL(wsUrl);
  const port = u.port;
  const pathId = u.pathname.startsWith('/') ? u.pathname.slice(1) : u.pathname;

  const devtoolsUrl =
    `devtools://devtools/bundled/js_app.html?v8only=true&ws=127.0.0.1:${port}/${pathId}`;

  openExternal(devtoolsUrl);
}

function main() {
  // Enable inspector unless user already passed --inspect/--inspect-brk
  const isOpenedFromCli = inspector.url() !== undefined;
  if (!isOpenedFromCli) {
    // 0 = pick a random port
    inspector.open(0, undefined, false);
  }

  // Now open DevTools pointing at the active inspector endpoint
  openDevtoolsForCurrentProcess();

  // Optional: break/wait so DevTools/ can attach before continuing:
  inspector.waitForDebugger();
}

main();