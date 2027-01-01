import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

export async function startWorkbenchRuffleFixture() {
  const require = createRequire(import.meta.url);
  const compiler = createRequire(require.resolve('tsx/package.json'))('esbuild') as {
    build(options: Record<string, unknown>): Promise<{outputFiles: Array<{text: string}>}>;
  };
  const result = await compiler.build({entryPoints: [fileURLToPath(new URL('./workbench-ruffle.tsx', import.meta.url))],
    bundle: true, write: false, platform: 'browser', format: 'iife', jsx: 'automatic'});
  const bundle = result.outputFiles[0].text;
  const server = createServer((request, response) => {
    if (request.url === '/bundle.js') {
      response.setHeader('Content-Type', 'application/javascript');response.end(bundle);return;
    }
    if (request.url === '/') {
      response.setHeader('Content-Type', 'text/html');
      response.end('<!doctype html><html lang="en"><title>Isolated Ruffle loader fixture</title><div id="root"></div><script src="/bundle.js"></script></html>');return;
    }
    response.statusCode = 404;response.end();
  });
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);server.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Fixture loopback port missing');
  return {origin: `http://127.0.0.1:${address.port}`, close: () => new Promise<void>((resolve, reject) => {
    server.closeAllConnections();server.close(error => error ? reject(error) : resolve());
  })};
}
