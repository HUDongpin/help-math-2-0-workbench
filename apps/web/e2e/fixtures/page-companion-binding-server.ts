import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export async function startPageCompanionFixture(beforeRoot?: string) {
  const require = createRequire(import.meta.url);
  const {build} = createRequire(require.resolve('tsx/package.json'))('esbuild');
  const names = new Set(['course-g04-l11-vb-006-ordered-pair-candidate.tsx',
    'course-g04-l11-vb-007-ordered-pair-practice-candidate.tsx']);
  const result = await build({
    entryPoints: [fileURLToPath(new URL('./page-companion-binding.tsx', import.meta.url))],
    bundle: true, write: false, platform: 'browser', format: 'iife',
    define: {'process.env.NODE_ENV': '"production"'},
    plugins: beforeRoot ? [{name: 'exact-retained-before-modules', setup(builder: {
      onLoad(options: {filter: RegExp}, callback: (args: {path: string}) => Promise<unknown>): void;
    }) {
      builder.onLoad({filter: /course-g04-l11-vb-00[67].*\.tsx$/}, async ({path: filename}) => {
        if (!names.has(path.basename(filename))) return;
        return {contents: await readFile(path.join(beforeRoot, 'packages/demos/src/modules', path.basename(filename)), 'utf8'),
          loader: 'tsx', resolveDir: path.dirname(filename)};
      });
    }}] : [],
  });
  const script: Uint8Array = result.outputFiles[0].contents;
  const server = createServer((request, response) => {
    if (request.url === '/bundle.js') {
      response.writeHead(200, {'Content-Type': 'application/javascript'});response.end(script);return;
    }
    const initialHost = new URL(request.url ?? '/', 'http://127.0.0.1').searchParams.get('host') === '1';
    response.writeHead(200, {'Content-Type': 'text/html', 'Cache-Control': 'no-store'});
    response.end('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Isolated companion binding</title></head><body>'
      + (initialHost ? '<div id="fixture-companion"></div>' : '')
      + '<div id="fixture-root"></div><script src="/bundle.js"></script></body></html>');
  });
  await new Promise<void>((resolve, reject) => {server.once('error', reject);server.listen(0, '127.0.0.1', resolve);});
  const address = server.address();if (!address || typeof address === 'string') throw new Error('Missing fixture address');
  return {origin: `http://127.0.0.1:${address.port}`,close: () => new Promise<void>((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve());server.closeAllConnections();
  })};
}
