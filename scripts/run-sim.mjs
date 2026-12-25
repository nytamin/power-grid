import { build } from 'esbuild';

const result = await build({
  entryPoints: ['scripts/simulate.ts'],
  bundle: true,
  write: false,
  platform: 'node',
  format: 'esm',
});

const runFn = new Function(result.outputFiles[0].text);
runFn();
