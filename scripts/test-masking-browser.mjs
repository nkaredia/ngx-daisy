import { once } from 'node:events';
import { createReadStream } from 'node:fs';
import { access, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { runMaskingCases } from './masking-browser/cases.mjs';
import { openBrowser } from './masking-browser/webdriver.mjs';

const supportedBrowsers = ['chrome', 'firefox', 'safari'];
const requested = [...new Set(process.argv.slice(2))];
for (const name of requested) {
  if (!supportedBrowsers.includes(name)) {
    throw new Error(`Unknown browser ${name}. Choose ${supportedBrowsers.join(', ')}.`);
  }
}
const browsers = requested.length ? requested : supportedBrowsers;
const output = resolve(import.meta.dirname, '../dist/showcase/browser');
const index = resolve(output, 'index.html');
try {
  await access(index);
} catch (error) {
  throw new Error('Build the showcase with yarn build before running the browser runner.', {
    cause: error,
  });
}

const contentTypes = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
  '.woff2': 'font/woff2',
};
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname);
    const file = extname(pathname) ? resolve(output, `.${pathname}`) : index;
    if (!file.startsWith(output + sep) || !(await stat(file)).isFile()) {
      response.writeHead(404).end();
      return;
    }
    response.setHeader('Content-Type', contentTypes[extname(file)] ?? 'application/octet-stream');
    response.setHeader('Cache-Control', 'no-store');
    const stream = createReadStream(file);
    stream.on('error', (error) => response.destroy(error));
    response.on('close', () => stream.destroy());
    stream.pipe(response);
  } catch {
    response.writeHead(404).end();
  }
});

server.listen(0, '127.0.0.1');
await once(server, 'listening');
const url = `http://127.0.0.1:${server.address().port}/input-masking?ngsw-bypass=1`;
const failed = [];
try {
  for (const name of browsers) {
    let browser;
    try {
      browser = await openBrowser(name);
      const label = `${name} ${browser.version}`;
      process.stdout.write(`Running masking checks in ${label}\n`);
      const cases = await runMaskingCases(browser, url);
      for (const title of cases) process.stdout.write(`  PASS ${title}\n`);
    } catch (error) {
      failed.push(name);
      process.stderr.write(`${name}: ${error.stack ?? error}\n`);
    } finally {
      if (browser) {
        try {
          await browser.close();
        } catch (error) {
          failed.push(name);
          process.stderr.write(`${name}: could not close the browser session: ${error.message}\n`);
        }
      }
    }
  }
} finally {
  const closed = new Promise((resolve) => server.close(resolve));
  server.closeAllConnections();
  await closed;
}

if (failed.length) {
  process.stderr.write(`Masking checks failed in ${[...new Set(failed)].join(', ')}.\n`);
  process.exitCode = 1;
}
