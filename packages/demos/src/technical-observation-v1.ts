/** Read-only diagnostics for successful product commits. No source controls. */
export interface TechnicalOwner {
  readonly animationId: string; readonly sourceSha256: string; readonly playerId: string;
  readonly ownerKind: 'source-vm'|'surface-run'; readonly replay: number;
  readonly surfaceId?: string; readonly runEpoch?: number; readonly runToken?: string; readonly leaseToken?: number|string;
}
type Source = Record<string, unknown> & {frame: number; frameDomain: string; errors: readonly string[]; missing: readonly unknown[]; tick?: number};
type Commit = {status: string; identity: TechnicalOwner; source: Record<string, unknown>; render: Record<string, unknown>; host: Record<string, unknown>};
const objectIds = new WeakMap<object, string>(), resourceOwners = new WeakMap<object, TechnicalOwner>();
const observations = new WeakMap<Element, {value: Commit; sequence: number; tick: number; sourceKey: string}>();
const lifecycleReads = new WeakMap<Element, {playerId: string; read: () => Record<string, unknown>}>();
const pendingReads = new WeakMap<Element, {identity: TechnicalOwner; status: string; requested: Record<string, unknown>; host: Record<string, unknown>; error?: string}>();
const presentationReads = new WeakMap<Element, {identity: TechnicalOwner; outputs: readonly (Element|null|undefined)[]}>();
let serial = 0;
const sameOwner = (a: TechnicalOwner, b: TechnicalOwner) => a.playerId === b.playerId && a.animationId === b.animationId &&
  a.sourceSha256 === b.sourceSha256 && a.ownerKind === b.ownerKind && a.replay === b.replay &&
  a.leaseToken === b.leaseToken && a.runToken === b.runToken;
export function technicalObjectId(object: object, prefix: string): string {
  let id = objectIds.get(object); if (!id) {id = `${prefix}:${++serial}`; objectIds.set(object, id);} return id;
}
export function nativeTechnicalOwner(instance: object, surface: Element, animationId: string, sourceSha256: string, replay: number): TechnicalOwner {
  const surfaceId = technicalObjectId(surface, 'surface'), runToken = `${technicalObjectId(instance, 'runtime')}:replay:${replay}`;
  return Object.freeze({animationId, sourceSha256, playerId: runToken, ownerKind: 'surface-run', surfaceId, replay, runEpoch: replay, runToken});
}
export function bindTechnicalOwner<T extends object>(resource: T, owner: TechnicalOwner|null|undefined): T {
  if (owner) resourceOwners.set(resource, Object.freeze({...owner})); exposeOperationRead(); return resource;
}
export function readTechnicalResourceOwner(resource: unknown): TechnicalOwner|null {
  return resource !== null && (typeof resource === 'object' || typeof resource === 'function') ? resourceOwners.get(resource as object) ?? null : null;
}
function exposeOperationRead(): void {
  if (typeof window !== 'undefined' && !Object.hasOwn(window, '__g678ReadOperationOwner')) Object.defineProperty(window, '__g678ReadOperationOwner', {
    value: readTechnicalResourceOwner, configurable: false, writable: false});
}
function exposeRead(surface: Element): void {
  if (!Object.hasOwn(surface, '__g678TechnicalRead')) Object.defineProperty(surface, '__g678TechnicalRead', {value: () => {
    const row = observations.get(surface), pending = pendingReads.get(surface);
    if (pending) return structuredClone({status: surface.isConnected ? pending.status : 'retired',
      identity: {...pending.identity}, render: {status: pending.status, animationId: pending.identity.animationId},
      ...(row?.value.identity.playerId === pending.identity.playerId ? {lastCommittedSource: row.value.source} : {}),
      requestedSource: {...pending.requested}, host: {...pending.host}, ...(pending.error ? {error: pending.error} : {})});
    if (!row) return {status: 'loading'};
    const lifecycle = lifecycleReads.get(surface), binding = presentationReads.get(surface);
    const presentation = row.value.status === 'ready' && surface.isConnected &&
      binding ?
      readTechnicalPresentation(surface, row.value.identity, binding) : null;
    return structuredClone({...row.value, status: !surface.isConnected ? 'retired' :
      presentation && presentation.status !== 'presented' ? 'blocked' : row.value.status,
      ...(presentation ? {presentation, render: {...row.value.render,
        status: presentation.status === 'presented' ? row.value.render.status : 'blocked'}} : {}),
      ...(lifecycle?.playerId === row.value.identity.playerId ? {lifecycle: lifecycle.read()} : {})});
  }, configurable: false, writable: false});
  exposeOperationRead();
}
/** Retain an actual producer reader for the exact page lease. Detachment alone
 * supplies no resource-cleanup or shared-VM-lifetime assertion. */
export function bindTechnicalLifecycle(surface: Element, identity: TechnicalOwner, read: () => Record<string, unknown>): void {
  lifecycleReads.set(surface, {playerId: identity.playerId, read}); exposeRead(surface);
}
const samePresentationOwner = (a: TechnicalOwner, b: TechnicalOwner) =>
  sameOwner(a, b) && a.surfaceId === b.surfaceId && a.runEpoch === b.runEpoch;
/** Native producers bind their actual committed output nodes. Reading their
 * current presentation never publishes a draw, commit, tick or source action. */
export function bindTechnicalPresentation(surface: Element, identity: TechnicalOwner,
  outputs: readonly (Element|null|undefined)[]): void {
  if (identity.ownerKind !== 'surface-run') return;
  const current = pendingReads.get(surface)?.identity ?? observations.get(surface)?.value.identity;
  if (current && !samePresentationOwner(current, identity)) return;
  presentationReads.set(surface, {identity: {...identity}, outputs: [...outputs]}); exposeRead(surface);
}
function readTechnicalPresentation(surface: Element, identity: TechnicalOwner,
  binding: {identity: TechnicalOwner; outputs: readonly (Element|null|undefined)[]}) {
  if (!samePresentationOwner(identity, binding.identity)) return {status: 'unavailable', reason: 'presentation-owner-mismatch'};
  if (!binding.outputs.length) return {status: 'unavailable', reason: 'presentation-output-missing'};
  try {
    for (const output of binding.outputs) {
      if (!output?.isConnected || !surface.contains(output)) return {status: 'unavailable', reason: 'presentation-output-detached'};
      const view = output.ownerDocument.defaultView, rect = output.getBoundingClientRect();
      if (!view) return {status: 'unavailable', reason: 'presentation-document-unavailable'};
      if (!output.getClientRects().length || !Number.isFinite(rect.width) || !Number.isFinite(rect.height) ||
        rect.width <= 0 || rect.height <= 0) return {status: 'hidden', reason: 'presentation-output-no-area'};
      const ownStyle = view.getComputedStyle(output);
      if (ownStyle.visibility === 'hidden' || ownStyle.visibility === 'collapse') return {status: 'hidden', reason: 'presentation-output-visibility'};
      for (let node: Element|null = output; node; node = node.parentElement) {
        const style = view.getComputedStyle(node), opacity = Number(style.opacity);
        if (node.hasAttribute('hidden') || style.display === 'none' || style.contentVisibility === 'hidden' ||
          !Number.isFinite(opacity) || opacity <= 0) return {status: 'hidden', reason: 'presentation-output-or-ancestor-hidden'};
      }
    }
    return {status: 'presented', outputCount: binding.outputs.length};
  } catch { return {status: 'unavailable', reason: 'presentation-read-failed'}; }
}
/** A producer-owned pending request is never a drawing or a source tick.
 * The exact requested scalar fields fence late callbacks from an earlier frame. */
export function publishTechnicalPending(surface: Element, identity: TechnicalOwner, status: 'loading'|'updating'|'blocked', requested: Record<string, unknown>, host: Record<string, unknown> = {}): void {
  pendingReads.set(surface, {identity: {...identity}, status, requested: {...requested}, host: {...host}}); exposeRead(surface);
}
/** Call only after asset.render/renderer.render returns successfully or React's
 * layout effect confirms that this exact source snapshot reached its DOM. */
export function publishTechnicalCommit(surface: Element, identity: TechnicalOwner, rendererFamily: string, source: Source, host: Record<string, unknown> = {}): void {
  const binding = presentationReads.get(surface), pending = pendingReads.get(surface);
  // A bound surface keeps its full owner authority until a current pending
  // request binds the next owner. Late commits cannot rewrite that authority.
  if (binding && (!samePresentationOwner(binding.identity, identity) ||
    pending && !samePresentationOwner(pending.identity, identity))) return;
  if (pending && (!['loading', 'updating'].includes(pending.status) || !sameOwner(pending.identity, identity) ||
    Object.entries(pending.requested).some(([key, value]) => source[key] !== value))) return;
  pendingReads.delete(surface);
  const previous = observations.get(surface), sameRun = previous?.value.identity.playerId === identity.playerId;
  const sourceKey = JSON.stringify(source), sequence = (previous?.sequence ?? 0) + 1;
  const tick = identity.ownerKind === 'source-vm' ? source.tick! : sameRun ? previous!.tick + Number(previous!.sourceKey !== sourceKey) : 1;
  const surfaceId = identity.surfaceId ?? technicalObjectId(surface, 'surface');
  const value: Commit = {status: 'ready', identity: {...identity}, source: {...source, tick,
    observedFrom: identity.ownerKind === 'source-vm' ? 'source-runtime' : 'renderer-state',
    tickKind: identity.ownerKind === 'source-vm' ? 'source-tick' : 'observed-committed-paint', clockOwnerId: identity.playerId},
    render: {status: 'ready', animationId: identity.animationId, rendererFamily, surfaceId, commitId: `${surfaceId}:commit:${sequence}`,
      commitSequence: sequence, committedAtMs: performance.now(), sourceTick: tick, sourceFrame: source.frame, sourceFrameDomain: source.frameDomain}, host: {...host}};
  observations.set(surface, {value, sequence, tick, sourceKey}); exposeRead(surface);
}
/** Nonvisual state is read from the actual source/host while the already drawn
 * frame stays bound. This never declares a paint or increments a source tick. */
export function publishTechnicalState(surface: Element, identity: TechnicalOwner, source: Record<string, unknown>, host: Record<string, unknown>): void {
  const row = observations.get(surface); if (!row || !sameOwner(row.value.identity, identity)) return;
  const {frame, frameDomain, tick, ...nonvisual} = source;
  if (frame !== undefined && frame !== row.value.source.frame || frameDomain !== undefined && frameDomain !== row.value.source.frameDomain || tick !== undefined && tick !== row.value.source.tick) return;
  row.value = {...row.value, source: {...row.value.source, ...nonvisual}, host: {...row.value.host, ...host}};
}
export function retireTechnicalObservation(surface: Element|null, identity?: TechnicalOwner|null): void {
  if (!surface) return; const row = observations.get(surface), pending = pendingReads.get(surface);
  if (pending && (!identity || sameOwner(pending.identity, identity))) pending.status = 'retired';
  if (row && (!identity || sameOwner(row.value.identity, identity))) row.value = {...row.value, status: 'retired'};
}
export function failTechnicalObservation(surface: Element|null, error: unknown, identity?: TechnicalOwner|null): void {
  if (!surface) return; const row = observations.get(surface), pending = pendingReads.get(surface);
  if (identity && pending && !sameOwner(pending.identity, identity)) return;
  if (pending && (!identity || sameOwner(pending.identity, identity))) {pending.status = 'failed'; pending.error = String(error);}
  if (!row || identity && !sameOwner(row.value.identity, identity)) return;
  row.value = {...row.value, status: 'failed', render: {...row.value.render, status: 'failed'},
    source: {...row.value.source, errors: [...(row.value.source.errors as string[]), String(error)]}};
}
