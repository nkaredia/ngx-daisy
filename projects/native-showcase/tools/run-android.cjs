const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const { existsSync, mkdirSync, symlinkSync } = require('node:fs');
const os = require('node:os');
const path = require('node:path');

// Discover the standard SDK without modifying the developer's shell settings.
const environment = { ...process.env };
const projectDir = path.resolve(__dirname, '..');
const sdk =
  environment.ANDROID_HOME ||
  environment.ANDROID_SDK_ROOT ||
  (process.platform === 'darwin' ? path.join(os.homedir(), 'Library/Android/sdk') : undefined);
if (sdk && existsSync(sdk)) {
  environment.ANDROID_HOME = sdk;
  environment.ANDROID_SDK_ROOT = sdk;
  environment.PATH = [
    path.join(sdk, 'platform-tools'),
    path.join(sdk, 'cmdline-tools/latest/bin'),
    environment.PATH,
  ]
    .filter(Boolean)
    .join(path.delimiter);
}

const cacheDir =
  process.platform === 'darwin'
    ? path.join(os.homedir(), 'Library', 'Caches')
    : process.platform === 'win32'
      ? environment.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local')
      : environment.XDG_CACHE_HOME || path.join(os.homedir(), '.cache');
const checkout = createHash('sha256').update(projectDir).digest('hex').slice(0, 12);
const buildRoot = path.resolve(
  projectDir,
  environment.NGX_DAISY_ANDROID_BUILD_ROOT ||
    path.join(cacheDir, 'ngx-daisy', 'native-showcase', checkout, 'platforms'),
);
// The NativeScript CLI resolves buildPath with path.join, so it must be relative.
const buildPath = path.relative(projectDir, buildRoot);
if (!buildPath || path.isAbsolute(buildPath)) {
  process.stderr.write(
    'Set NGX_DAISY_ANDROID_BUILD_ROOT to a separate folder on the project drive.\n',
  );
  process.exit(1);
}
environment.NGX_DAISY_ANDROID_BUILD_PATH = buildPath;
// Some native plugins resolve the core AAR from the app's node_modules instead
// of using Node resolution. Yarn workspaces hoist it to the repository root.
const core = path.dirname(require.resolve('@nativescript/core/package.json'));
const localCore = path.join(projectDir, 'node_modules', '@nativescript', 'core');
if (!existsSync(localCore) && core !== localCore) {
  mkdirSync(path.dirname(localCore), { recursive: true });
  symlinkSync(core, localCore, 'dir');
}
const cli = require.resolve('nativescript/bin/tns');
const args = process.argv.slice(2);
const command = args[0] === 'build' ? args.shift() : 'run';
process.stdout.write(`Android build output goes to ${path.join(buildRoot, 'android')}\n`);
const result = spawnSync(process.execPath, [cli, command, 'android', ...args], {
  cwd: projectDir,
  env: environment,
  stdio: 'inherit',
});
if (result.error) process.stderr.write(`${result.error.message}\n`);
process.exit(result.status ?? 1);
