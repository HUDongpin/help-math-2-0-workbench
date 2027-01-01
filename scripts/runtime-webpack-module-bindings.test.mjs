import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdtemp, readFile, readdir, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {Script} from 'node:vm';
import {test} from 'node:test';

const root = process.env.HELP_MATH_BINDINGS_ROOT
  ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dependencyRoot = process.env.HELP_MATH_BINDINGS_DEPENDENCIES ?? root;
const require = createRequire(path.join(dependencyRoot, 'package.json'));
const ts = require('typescript');
const compiledWebpack = require('next/dist/compiled/webpack/webpack');
if (typeof compiledWebpack.init === 'function') compiledWebpack.init();
const webpack = compiledWebpack.webpack;
const refreshLoader = require.resolve('next/dist/compiled/@next/react-refresh-utils/dist/loader');
const generator = 'scripts/build-g4-l5-page-only-current-js.mjs';

async function sourcePrinter() {
  const source = await readFile(path.join(root, generator), 'utf8');
  const ast = ts.createSourceFile(generator, source, ts.ScriptTarget.Latest, true);
  const functions = ['constantName', 'moduleSource'].map(name => {
    const declaration = ast.statements.find(node => ts.isFunctionDeclaration(node)
      && node.name?.text === name);
    assert.ok(declaration, `canonical source printer ${name} exists`);
    return declaration.getText(ast);
  });
  // Execute only the exact pure source printer. The full generator's frozen
  // source, media, registry and report workflow is deliberately not invoked.
  return new Script(functions.join('\n') + '\nmoduleSource')
    .runInNewContext();
}

async function compileAndExecute(source) {
  const directory = await mkdtemp(path.join(tmpdir(), 'helpmath-refresh-binding-'));
  try {
    const entry = path.join(directory, 'entry.js');
    const output = path.join(directory, 'out');
    const transpiled = ts.transpileModule(source, {compilerOptions: {
      target: ts.ScriptTarget.ES5, module: ts.ModuleKind.ESNext,
    }}).outputText;
    await writeFile(entry, transpiled);
    const compiler = webpack({
      mode: 'development', context: directory, target: 'web', devtool: false, entry,
      optimization: {avoidEntryIife: false},
      output: {path: output, filename: 'bundle.js', publicPath: ''},
      module: {rules: [{test: /entry\.js$/, type: 'javascript/auto', use: [{loader: refreshLoader}]}]},
      plugins: [new webpack.HotModuleReplacementPlugin()],
      externalsType: 'var',
      externals: ({request}, callback) => {
        if (request === '../source-static-canvas-candidate') return callback(null, 'fixtureCandidateFactory');
        if (request?.startsWith('../timelines/')) return callback(null, 'fixtureTimeline');
        callback();
      },
    });
    try {
      const stats = await new Promise((resolve, reject) => compiler.run((error, stats) =>
        error ? reject(error) : resolve(stats)));
      assert.equal(stats.hasErrors(), false, stats.toString({all: false, errors: true}));
    } finally {
      await new Promise((resolve, reject) => compiler.close(error => error ? reject(error) : resolve()));
    }
    const bundle = await readFile(path.join(output, 'bundle.js'), 'utf8');
    const registrations = [];
    const candidate = Object.freeze({module: Object.freeze({key: 'fixture'}),
      movie: {}, runtime: {}, sourceContract: {}, scenarios: [], Renderer() {}});
    const context = {
      fixtureCandidateFactory: {createSourceStaticCanvasCandidate: () => candidate},
      fixtureTimeline: {COURSE_G04_L05_TS_007_CONFIG: {}, COURSE_G04_L05_TS_007_SOURCE: {}},
      self: {$RefreshHelpers$: {
        registerExportsForReactRefresh(exports) {registrations.push(exports);},
        isReactRefreshBoundary() {return false;},
      }},
      console,
    };
    new Script(bundle).runInNewContext(context);
    assert.equal(registrations.length, 1);
    assert.equal(registrations[0].default.key, 'fixture');
    assert.equal(registrations[0].default.maturity, 'private-current-js');
  } finally {
    await rm(directory, {recursive: true, force: true});
  }
}

test('canonical generated module survives installed Next webpack Refresh instrumentation', async () => {
  const print = await sourcePrinter();
  await compileAndExecute(print({animationId: 'course-g04-l05-ts-007'}));
});

test('negative control reproduces the runtime-global collision with the original binding', async () => {
  const print = await sourcePrinter();
  const source = print({animationId: 'course-g04-l05-ts-007'})
    .replace('const animationModule =', 'const module =')
    .replace('export default animationModule;', 'export default module;');
  await assert.rejects(compileAndExecute(source), /Cannot read properties of undefined.*data/);
});

test('maintained runtime modules reserve webpack globals and generated modules match their printer', async () => {
  const print = await sourcePrinter();
  const base = path.join(root, 'packages/demos/src/modules');
  let generated = 0;
  for (const entry of await readdir(base, {withFileTypes: true})) {
    if (!entry.isFile() || !/\.(tsx?|jsx?)$/.test(entry.name) || entry.name.includes('.test.')) continue;
    const source = await readFile(path.join(base, entry.name), 'utf8');
    const ast = ts.createSourceFile(entry.name, source, ts.ScriptTarget.Latest, true);
    for (const statement of ast.statements) {
      if (!ts.isVariableStatement(statement)) continue;
      for (const declaration of statement.declarationList.declarations) {
        assert.ok(!ts.isIdentifier(declaration.name) || declaration.name.text !== 'module',
          `${entry.name} must preserve webpack's top-level module binding`);
      }
    }
    if (entry.name.startsWith('course-g04-l05-')
        && source.includes('const candidate = createSourceStaticCanvasCandidate(')) {
      assert.equal(source, print({animationId: entry.name.slice(0, -4)}));
      generated++;
    }
  }
  assert.equal(generated, 47);
});
