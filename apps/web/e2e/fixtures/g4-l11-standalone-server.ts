import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

/** Isolates unregistered candidate controls from course bindings and real services. */
export async function startG4L11StandaloneFixture() {
  const require = createRequire(import.meta.url);
  // tsx is an existing direct test dependency; use its installed compiler dependency.
  const {buildSync} = createRequire(require.resolve('tsx/package.json'))('esbuild');
  const result = buildSync({
    entryPoints: [fileURLToPath(new URL('./g4-l11-standalone.tsx', import.meta.url))],
    bundle: true, write: false, platform: 'browser', format: 'iife',
    define: {'process.env.NODE_ENV': '"production"'},
  });
  const script: Uint8Array = result.outputFiles[0].contents;
  const server = createServer((req, res) => {
    if (req.url === '/bundle.js') {
      res.writeHead(200, {'Content-Type': 'application/javascript'});
      res.end(script);
    } else if (['/', '/in009', '/in009-instruction', '/family/in-005', '/family/in-007','/family/in-010','/family/in-013'].includes(req.url ?? '')) {
      res.writeHead(200, {'Content-Type': 'text/html', 'Cache-Control': 'no-store'});
      res.end('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Isolated G4 L11 controls</title></head><body><div id="root"></div><script src="/bundle.js"></script></body></html>');
    } else {
      res.writeHead(404); res.end();
    }
  });
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Missing fixture address');
  return {
    origin: `http://127.0.0.1:${address.port}`,
    close: () => new Promise<void>((resolve, reject) => {
      server.close(error => error ? reject(error) : resolve());
      server.closeAllConnections();
    }),
  };
}
