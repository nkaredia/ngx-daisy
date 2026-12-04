import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { setTimeout as delay } from 'node:timers/promises';

const elementKey = 'element-6066-11e4-a52e-4f735466cecf';
const host = '127.0.0.1';

const drivers = {
  chrome: {
    command: 'chromedriver',
    variable: 'CHROMEDRIVER',
    arguments: (port) => [`--port=${port}`, `--allowed-ips=${host}`],
    capabilities: (headless) => ({
      browserName: 'chrome',
      'goog:chromeOptions': {
        args: headless ? ['--headless=new'] : [],
        ...(process.env.CHROME_BINARY ? { binary: process.env.CHROME_BINARY } : {}),
      },
    }),
  },
  firefox: {
    command: 'geckodriver',
    variable: 'GECKODRIVER',
    arguments: (port) => ['--host', host, '--port', String(port)],
    capabilities: (headless) => ({
      browserName: 'firefox',
      'moz:firefoxOptions': {
        args: headless ? ['-headless'] : [],
        ...(process.env.FIREFOX_BINARY ? { binary: process.env.FIREFOX_BINARY } : {}),
      },
    }),
  },
  safari: {
    command: 'safaridriver',
    variable: 'SAFARIDRIVER',
    arguments: (port) => ['--port', String(port)],
    capabilities: () => ({ browserName: 'safari' }),
  },
};

async function availablePort() {
  const socket = createServer();
  await new Promise((resolve, reject) => {
    socket.once('error', reject);
    socket.listen(0, host, resolve);
  });
  const { port } = socket.address();
  await new Promise((resolve, reject) => {
    socket.close((error) => (error ? reject(error) : resolve()));
  });
  return port;
}

async function request(origin, method, path, body, timeout = 30000) {
  const response = await fetch(origin + path, {
    method,
    signal: AbortSignal.timeout(timeout),
    ...(body === undefined
      ? {}
      : { headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }),
  });
  const { value } = await response.json();
  if (!response.ok) {
    throw new Error(`${method} ${path}: ${value?.message ?? response.statusText}`);
  }
  return value;
}

function isRunning(driver) {
  return driver.pid !== undefined && driver.exitCode === null && driver.signalCode === null;
}

async function stopDriver(driver, exited) {
  if (!isRunning(driver)) return;
  driver.kill();
  await Promise.race([exited, delay(1500, undefined, { ref: false })]);
  if (!isRunning(driver)) return;
  driver.kill('SIGKILL');
  await Promise.race([exited, delay(1500, undefined, { ref: false })]);
}

export async function openBrowser(name) {
  if (!Object.hasOwn(drivers, name)) throw new Error(`Unsupported browser: ${name}`);
  const config = drivers[name];
  const port = await availablePort();
  const origin = `http://${host}:${port}`;
  const executable = process.env[config.variable] || config.command;
  const driver = spawn(executable, config.arguments(port), { stdio: ['ignore', 'pipe', 'pipe'] });
  const exited = new Promise((resolve) => driver.once('close', resolve));
  let spawnError;
  let output = '';
  driver.once('error', (error) => {
    spawnError = error;
  });
  for (const stream of [driver.stdout, driver.stderr]) {
    stream.setEncoding('utf8');
    stream.on('data', (chunk) => {
      output = (output + chunk).slice(-4096);
    });
  }

  let session;
  try {
    const deadline = Date.now() + 10000;
    while (Date.now() < deadline && !spawnError && isRunning(driver)) {
      try {
        await request(origin, 'GET', '/status', undefined, 1000);
        break;
      } catch {
        await delay(100);
      }
    }
    if (spawnError || !isRunning(driver) || Date.now() >= deadline) {
      throw new Error(
        `Unable to start ${executable}. Set ${config.variable} to a compatible driver.\n${output.trim()}`,
        { cause: spawnError },
      );
    }
    session = await request(origin, 'POST', '/session', {
      capabilities: { alwaysMatch: config.capabilities(process.env.MASK_HEADLESS !== '0') },
    });
    if (!session?.sessionId) throw new Error(`${executable} did not return a session ID.`);
  } catch (error) {
    await stopDriver(driver, exited);
    throw error;
  }

  const sessionPath = '/session/' + encodeURIComponent(session.sessionId);
  const send = (method, path, body) => request(origin, method, sessionPath + path, body);
  const elementPath = async (selector) => {
    const element = await send('POST', '/element', { using: 'css selector', value: selector });
    return '/element/' + encodeURIComponent(element[elementKey]);
  };
  let closing;

  return {
    name,
    version: session.capabilities.browserVersion,
    platformName: session.capabilities.platformName,
    navigate: (url) => send('POST', '/url', { url }),
    execute: (script, ...args) => send('POST', '/execute/sync', { script, args }),
    async click(selector) {
      await send('POST', (await elementPath(selector)) + '/click', {});
    },
    async sendKeys(selector, text) {
      await send('POST', (await elementPath(selector)) + '/value', { text });
    },
    async press(...keys) {
      await send('POST', '/actions', {
        actions: [
          {
            type: 'key',
            id: 'masking-keyboard',
            actions: [
              ...keys.map((value) => ({ type: 'keyDown', value })),
              ...keys.toReversed().map((value) => ({ type: 'keyUp', value })),
            ],
          },
        ],
      });
    },
    close() {
      closing ??= request(origin, 'DELETE', sessionPath, undefined, 5000)
        .catch(() => {})
        .finally(() => stopDriver(driver, exited));
      return closing;
    },
  };
}
