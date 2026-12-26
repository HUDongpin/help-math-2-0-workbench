// HFR runtime · display list, timeline, built-ins and the HELP Math 1.0
// course-shell adapter. Rendering, audio and input are injected (see player.ts).
/* eslint-disable @typescript-eslint/no-explicit-any */
import { AVM1, ASObject, ASFunction, ASArray, NOTFOUND, PROPS, type Ctx } from "./avm";
import type { PageData, PageScripts, HostCall } from "./types";
import {sourceObjectFacts,sourceActionTrace,recordSourceAction,sourcePointerOutcome,type SourceActionTrace,type SourcePointerOutcome,type P041AbsentReceiverCall,type P041AbsentReceiverRelease,type P031AuthoredAbsentCall,type DatL03P027AuthoredAbsentCall,type GeoL01P049AuthoredAbsentCall} from "./source-observation";

export const DYNAMIC_DEPTH = 16384;
export type Matrix = { a: number; b: number; c: number; d: number; tx: number; ty: number };
const ID = (): Matrix => ({ a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 });
const toM = (m?: number[]): Matrix => (m ? { a: m[0], b: m[1], c: m[2], d: m[3], tx: m[4], ty: m[5] } : ID());
export const mul = (m: Matrix, n: Matrix): Matrix => ({ a: m.a * n.a + m.c * n.b, b: m.b * n.a + m.d * n.b, c: m.a * n.c + m.c * n.d, d: m.b * n.c + m.d * n.d, tx: m.a * n.tx + m.c * n.ty + m.tx, ty: m.b * n.tx + m.d * n.ty + m.ty });
export const invert = (m: Matrix): Matrix => { const det = m.a * m.d - m.b * m.c || 1e-9; return { a: m.d / det, b: -m.b / det, c: -m.c / det, d: m.a / det, tx: (m.c * m.ty - m.d * m.tx) / det, ty: (m.b * m.tx - m.a * m.ty) / det }; };
export const apply = (m: Matrix, x: number, y: number): [number, number] => [m.a * x + m.c * y + m.tx, m.b * x + m.d * y + m.ty];
export type Rect = { xmin: number; xmax: number; ymin: number; ymax: number };
function xformRect(m: Matrix, r: Rect | null): Rect | null {
  if (!r) return null;
  const pts = [apply(m, r.xmin, r.ymin), apply(m, r.xmax, r.ymin), apply(m, r.xmin, r.ymax), apply(m, r.xmax, r.ymax)];
  return { xmin: Math.min(...pts.map((p) => p[0])), xmax: Math.max(...pts.map((p) => p[0])), ymin: Math.min(...pts.map((p) => p[1])), ymax: Math.max(...pts.map((p) => p[1])) };
}
const union = (a: Rect | null, b: Rect | null): Rect | null => (!a ? b : !b ? a : { xmin: Math.min(a.xmin, b.xmin), xmax: Math.max(a.xmax, b.xmax), ymin: Math.min(a.ymin, b.ymin), ymax: Math.max(a.ymax, b.ymax) });
function stripHtml(s: string): string { return String(s).replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>/gi, "\n").replace(/<[^>]*>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&nbsp;/g, " ").replace(/\n$/, ""); }

const CLIP_EVENTS: Record<string, number> = { load: 0x1, enterFrame: 0x2, unload: 0x4, mouseMove: 0x8, mouseDown: 0x10, mouseUp: 0x20, keyDown: 0x40, keyUp: 0x80, data: 0x100, initialize: 0x200, press: 0x400, release: 0x800, releaseOutside: 0x1000, rollOver: 0x2000, rollOut: 0x4000, dragOver: 0x8000, dragOut: 0x10000, keyPress: 0x20000, construct: 0x40000 };
const HANDLER: Record<string, string> = { load: "onLoad", enterFrame: "onEnterFrame", unload: "onUnload", mouseMove: "onMouseMove", mouseDown: "onMouseDown", mouseUp: "onMouseUp", keyDown: "onKeyDown", keyUp: "onKeyUp", data: "onData", press: "onPress", release: "onRelease", releaseOutside: "onReleaseOutside", rollOver: "onRollOver", rollOut: "onRollOut", dragOver: "onDragOver", dragOut: "onDragOut" };
export const SHELL_FUNCTIONS = ["DoHyperLinks", "enableButton", "enableQuizButton", "disableQuizButton", "showRightFeed", "showWrongFeed", "doPlayFQQuestionAudio", "doPlayFQAnswerAudio", "setBookMark", "getBookMark", "doCloseApp", "doNeedMoreHelp", "doPlaySpanishAudio", "doStopSpanishAudio", "doCheckSpanishAudio", "doPlayNextMovie", "doPlayPreviousMovie", "loadSWFMovie", "doGetSwfFileName", "doMapClickEnableAll"];
const SHELL_CLIPS = ["InternalPreloader", "popup", "replay_mc", "back_mc", "next_mc", "pause_mc", "play_mc", "nextani", "Send_Quiz_Report_Mc", "Send_Click_Report_Mc"];
const SHELL_TEXT = ["dtfFinalQuizAudio", "dtfFinalQuizSpanishAudio", "dtfFinalQuizAnswerAudio", "dtfFinalQuizAnswerSpanishAudio", "dtfClicks"];
const KNOWN_API = new Set("attachaudio attachmovie beginfill begingradientfill clear createemptymovieclip createtextfield curveto duplicatemovieclip endfill getbounds getbytesloaded getbytestotal getdepth getinstanceatdepth getnexthighestdepth getswfversion geturl globaltolocal gotoandplay gotoandstop hittest linestyle lineto loadmovie loadvariables localtoglobal moveto nextframe play prevframe removemovieclip setmask startdrag stop stopdrag swapdepths unloadmovie addlistener getnewtextformat gettextformat removelistener removetextfield replacesel setnewtextformat settextformat concat join pop push reverse shift slice sort sorton splice tostring unshift charat charcodeat fromcharcode indexof lastindexof split substr substring tolowercase touppercase abs acos asin atan atan2 ceil cos exp floor log max min pow random round sin sqrt tan getrgb setrgb settransform gettransform".split(" "));

export interface AudioSink {
  streamFrame(clip: MovieClip, stream: any, frame: number, playing: boolean): number | null; // desired frame when synced to audio
  streamStop(clip: MovieClip): void;
  playEvent(src: string, info: any, owner?: any): void;
  stopAll(): void;
  setVolume?(v: number): void;
}

// ---------------------------------------------------------------- display objects
export class DisplayObject extends ASObject {
  def: any; parentClip: MovieClip | null; depth: number; name: string; charId: number;
  m: Matrix = ID(); cx: number[] = [256, 256, 256, 256, 0, 0, 0, 0]; ratio = 0; clipDepth = 0; visible = true; removed = false; scriptMoved = false; asVisible = false;
  /** Diagnostic provenance of the name actually assigned by source/runtime creation; never an AS property. */
  sourceNameExplicit = false; sourceNameOrigin = 'none';
  constructor(rt: Runtime, proto: ASObject | null, def: any, parent: MovieClip | null, depth: number, name: string, charId = -1) {
    super(rt, proto); this.isDisplay = true; this.def = def; this.parentClip = parent; this.depth = depth; this.name = name ?? ""; this.sourceNameExplicit = Boolean(name); this.sourceNameOrigin = name ? "constructor" : "none"; this.charId = charId;
  }
  get rtx(): Runtime { return this.rt as Runtime; }
  targetPath(): string { return this.parentClip ? this.parentClip.targetPath() + "." + this.name : "_level0"; }
  slashPath(): string { if (!this.parentClip) return "/"; const p = this.parentClip.slashPath(); return (p === "/" ? "/" : p + "/") + this.name; }
  localBounds(): Rect | null { return this.def?.bounds ?? null; }
  bounds(): Rect | null { return xformRect(this.m, this.localBounds()); }
  worldMatrix(): Matrix { return this.parentClip ? mul(this.parentClip.worldMatrix(), this.m) : this.m; }
  dispProp(name: string): any {
    switch (this.rt.k(name)) {
      case "_x": return this.m.tx / 20;
      case "_y": return this.m.ty / 20;
      case "_xscale": return Math.hypot(this.m.a, this.m.b) * 100;
      case "_yscale": return Math.hypot(this.m.c, this.m.d) * 100;
      case "_rotation": return (Math.atan2(this.m.b, this.m.a) * 180) / Math.PI;
      case "_alpha": return (this.cx[3] / 256) * 100;
      case "_visible": return this.visible;
      case "_width": { const b = this.bounds(); return b ? (b.xmax - b.xmin) / 20 : 0; }
      case "_height": { const b = this.bounds(); return b ? (b.ymax - b.ymin) / 20 : 0; }
      case "_name": return this.name;
      case "_parent": return this.parentClip ?? undefined;
      case "_root": case "_level0": return this.rtx.shell;
      case "_global": return this.rt.Global;
      case "_target": return this.slashPath();
      case "_currentframe": return this.isClip ? Math.max(1, (this as any).frame) : undefined;
      case "_totalframes": case "_framesloaded": return this.isClip ? (this as any).totalFrames : undefined;
      case "_xmouse": { const [x] = apply(invert(this.worldMatrix()), this.rtx.mouse.x * 20, this.rtx.mouse.y * 20); return Math.round(x / 20); }
      case "_ymouse": { const [, y] = apply(invert(this.worldMatrix()), this.rtx.mouse.x * 20, this.rtx.mouse.y * 20); return Math.round(y / 20); }
      case "_droptarget": return this.rtx.readGeoBandDrop(this);
      case "_url": return "page.swf";
      case "_highquality": return 1; case "_quality": return "HIGH"; case "_focusrect": return true; case "_soundbuftime": return 5;
      default: return NOTFOUND;
    }
  }
  setScale(sx: number | null, sy: number | null): void {
    const rot = Math.atan2(this.m.b, this.m.a), skew = Math.atan2(-this.m.c, this.m.d);
    if (sx !== null) { this.m.a = Math.cos(rot) * sx; this.m.b = Math.sin(rot) * sx; }
    if (sy !== null) { this.m.c = -Math.sin(skew) * sy; this.m.d = Math.cos(skew) * sy; }
  }
  setDispProp(name: string, v: any): boolean {
    const rt = this.rt; const k = rt.k(name); const n = () => rt.toNum(v);
    switch (k) {
      case "_x": { const x = n(); if (Number.isFinite(x)) this.m.tx = x * 20; break; }
      case "_y": { const y = n(); if (Number.isFinite(y)) this.m.ty = y * 20; break; }
      case "_xscale": { const s = n(); if (Number.isFinite(s)) this.setScale(s / 100, null); break; }
      case "_yscale": { const s = n(); if (Number.isFinite(s)) this.setScale(null, s / 100); break; }
      case "_rotation": { const r0 = n(); if (Number.isFinite(r0)) { const sx = Math.hypot(this.m.a, this.m.b), sy = Math.hypot(this.m.c, this.m.d); const r = (r0 * Math.PI) / 180; this.m.a = Math.cos(r) * sx; this.m.b = Math.sin(r) * sx; this.m.c = -Math.sin(r) * sy; this.m.d = Math.cos(r) * sy; } break; }
      case "_alpha": { const a = n(); if (Number.isFinite(a)) this.cx[3] = (a / 100) * 256; break; }
      case "_visible": this.visible = rt.toBool(v); break;
      case "_width": case "_height": {
        const val = n(); const b = this.localBounds(); if (!b || !Number.isFinite(val)) break;
        const w = (k === "_width" ? b.xmax - b.xmin : b.ymax - b.ymin) / 20; if (w <= 0) break;
        if (k === "_width") this.setScale(val / w, null); else this.setScale(null, val / w);
        break;
      }
      case "_name": if (this.parentClip) {this.name = rt.toStr(v); this.sourceNameExplicit = Boolean(this.name); this.sourceNameOrigin = "source-action";} break;
      case "_quality": case "_highquality": case "_focusrect": case "_soundbuftime": case "_currentframe": case "_totalframes": case "_framesloaded": case "_target": case "_url": case "_droptarget": case "_xmouse": case "_ymouse": case "_parent": case "_root": case "_level0": case "_global": return true;
      default: return false;
    }
    this.scriptMoved = true; return true;
  }
  getLocal(name: string, thisObj: any): any {
    const own = super.getLocal(name, thisObj);
    if (own !== NOTFOUND) return own;
    if (this.isClip) { const c = (this as any).childByName(name); if (c) return c; }
    return this.dispProp(name);
  }
  setLocalVirtual(name: string, v: any): boolean { return this.dispProp(name) !== NOTFOUND ? this.setDispProp(name, v) : false; }
  typeOf(): string { return this.isClip ? "movieclip" : "object"; }
  toStringDefault(): string { return this.targetPath(); }
  ancestorsVisible(): boolean { let o: DisplayObject | null = this; while (o) { if (!o.visible || o.removed) return false; o = o.parentClip; } return true; }
  getPropIndex(i: number): any { return PROPS[i] ? this.dispProp(PROPS[i]) : undefined; }
  setPropIndex(i: number, v: any): void { if (PROPS[i]) this.setDispProp(PROPS[i], v); }
}

// P055's f569 action names the otherwise anonymous finale. Its frame-1
// Stop must run first, then the original unchanged parent action can start it.
function p055FinaleActionIndex(parent: MovieClip, frame: number): number {
  const rt = parent.rtx, page = rt.page;
  if (frame !== 569 || parent.charId !== 1180 || parent.depth !== 3 || parent.name !== "animation" ||
      parent.removed || parent.parentClip !== rt.page_ || rt.page_.children.get(3) !== parent ||
      rt.page_.frame !== 6 || parent.def !== page.dictionary[1180] ||
      page.placement.animationId !== "shared-nms002-l12-p055" ||
      page.source.sha256 !== "6567ef29b88d77918f213f5c0ce7bdef6e4c13382b89a5803464a2aab7a9929c") return -1;
  const tags = parent.def.frames[568];
  const index = tags.findIndex((tag: any) => tag.op === "action" && tag.script === "sprite1180_frame569");
  const place = tags[index + 1];
  return index >= 0 && place?.op === "place" && place.charId === 1179 && place.depth === 147 &&
    place.name === undefined && !place.move && place.ratio === 568 ? index : -1;
}

export class MovieClip extends DisplayObject {
  children = new Map<number, DisplayObject>(); frame = 0; playing = true; clipActions: any[] = []; bornTick: number; looped = false;
  graphics: any[] = []; stream: any = null; mask: DisplayObject | null = null;
  constructor(rt: Runtime, proto: ASObject | null, def: any, parent: MovieClip | null, depth: number, name: string, charId = -1) {
    super(rt, proto, def, parent, depth, name, charId); this.isClip = true; this.bornTick = rt.tickCount; this.asVisible = true;
    this.stream = rt.streamsByTimeline.get(charId) ?? null;
  }
  get totalFrames(): number { return Math.max(1, this.def.frameCount || 0, this.def.frames?.length || 0); }
  childByName(name: string): DisplayObject | null {
    const k = this.rt.k(name); let best: DisplayObject | null = null;
    for (const c of this.children.values()) if (!c.removed && c.asVisible && this.rt.k(c.name) === k && (!best || c.depth < best.depth)) best = c;
    // L7GS03 puts two copies of each choice on boards 3 and 5. Only the
    // higher-depth copy is on the stage. Resolve the original show, hide and
    // unselect scripts against that instance, without moving or renaming either.
    if (best instanceof MovieClip && (best.charId === 206 || best.charId === 211) &&
        this.charId === 303 && this.depth === 3 && this.name === "animation" &&
        (this.frame === 3 || this.frame === 5) && !this.removed && this.parentClip === this.rtx.page_ &&
        this.rtx.page_.children.get(3) === this && this.rtx.page_.frame === 6 &&
        this.rtx.page.placement.animationId === "shared-alg001-l07-p052" &&
        this.rtx.page.source.sha256 === "ec2a84931df2f7280466e0dac5cbe6c9e636b6700a35696bacb03baf5a4a905d") {
      const first = best.charId === 206, active = this.children.get(first ? 253 : 256);
      const page = this.rtx.page;
      if (active instanceof MovieClip && active.charId === (first ? 216 : 218) &&
          active.parentClip === this && !active.removed && active.visible && active.asVisible &&
          best.parentClip === this && best.depth === (first ? 245 : 249) &&
          best.name === (first ? "mcL1" : "mcL2") && active.name === best.name &&
          this.def === page.dictionary[303] && best.def === page.dictionary[best.charId] &&
          active.def === page.dictionary[active.charId] &&
          [...this.children.values()].filter(c => !c.removed && c.asVisible && this.rt.k(c.name) === k).length === 2) {
        const original = xformRect(best.worldMatrix(), best.localBounds());
        const shown = xformRect(active.worldMatrix(), active.localBounds());
        if (original && original.xmin > 20 * page.stage.width && shown &&
            shown.xmin >= 0 && shown.ymin >= 0 && shown.xmax <= 20 * page.stage.width && shown.ymax <= 20 * page.stage.height) return active;
      }
    }
    return best;
  }
  sortedChildren(): DisplayObject[] { return [...this.children.values()].sort((a, b) => a.depth - b.depth); }
  localBounds(): Rect | null {
    let r: Rect | null = this.graphicsBounds();
    for (const c of this.children.values()) if (!c.removed) r = union(r, c.bounds());
    return r;
  }
  graphicsBounds(): Rect | null {
    let r: Rect | null = null;
    for (const g of this.graphics) for (let i = 1; i + 1 < g.length; i += 2) if (g[0] === "mt" || g[0] === "lt" || g[0] === "ct") { const x = g[i] * 20, y = g[i + 1] * 20; r = union(r, { xmin: x, xmax: x, ymin: y, ymax: y }); }
    return r;
  }
  applyFrameTags(f: number, runActions: boolean): void {
    const tags = this.def.frames?.[f - 1] || [];
    const index = runActions ? p055FinaleActionIndex(this, f) : -1;
    // Project the one adjacent placement before its referring action.
    const ordered = index < 0 ? tags : [...tags.slice(0, index), tags[index + 1], tags[index], ...tags.slice(index + 2)];
    for (const t of ordered) {
      if (t.op === "place") this.placeTag(t);
      else if (t.op === "remove") this.removeAtDepth(t.depth);
      else if (t.op === "action" && runActions) this.rtx.queueScript(this, t.script);
      else if (t.op === "init") this.rtx.runInit(this, t);
      else if (t.op === "sound" && runActions) this.rtx.startSound(t.id, t.info, this);
    }
  }
  placeTag(t: any): void {
    const existing = this.children.get(t.depth);
    if (!t.move && t.charId !== undefined) { if (existing) this.removeAtDepth(t.depth); this.instantiate(t.charId, t.depth, t.name, t); }
    else if (t.move && t.charId === undefined) {
      if (!existing) return;
      if (!existing.scriptMoved) { if (t.m) existing.m = toM(t.m); if (t.cx) existing.cx = t.cx.slice(); }
      else if (t.depth===116 && t.cx && !t.m && existing.charId===83) {
        datP004ScrollColor(this,existing,t);
      }
      if (t.ratio !== undefined) existing.ratio = t.ratio;
      if (t.name) {existing.name = t.name; existing.sourceNameExplicit = true; existing.sourceNameOrigin = "timeline";}
    } else if (t.move && t.charId !== undefined) {
      if (existing && existing.charId === t.charId) { if (t.m && !existing.scriptMoved) existing.m = toM(t.m); if (t.ratio !== undefined) existing.ratio = t.ratio; return; }
      const keep = existing ? { m: existing.m, cx: existing.cx, name: existing.name, nameExplicit:existing.sourceNameExplicit, nameOrigin:existing.sourceNameOrigin } : null;
      if (existing) this.removeAtDepth(t.depth);
      const o = this.instantiate(t.charId, t.depth, t.name ?? keep?.name, t, {nameExplicit:t.name?true:keep?.nameExplicit,nameOrigin:t.name?"timeline":keep?.nameOrigin});
      if (o && keep && !t.m) o.m = keep.m;
      if (o && keep && !t.cx) o.cx = keep.cx;
    }
  }
  instantiate(charId: number, depth: number, name: string | undefined, t: any, opts: any = {}): DisplayObject | null {
    const rt = this.rtx; const def = rt.page.dictionary[charId];
    if (!def) { rt.note("missingCharacter", String(charId)); return null; }
    let o: DisplayObject;
    if (def.kind === "sprite") { const cls = rt.classForChar(charId); o = new MovieClip(rt, cls ? cls.get("prototype") : rt.MovieClipProto, def, this, depth, name || `instance${++rt.instanceCounter}`, charId); }
    else if (def.kind === "button") { o = new ButtonObj(rt, rt.ButtonProto, def, this, depth, name || `instance${++rt.instanceCounter}`, charId); o.asVisible = true; }
    else if (def.kind === "edittext") { o = new TextFieldObj(rt, rt.TextFieldProto, def, this, depth, name || `instance${++rt.instanceCounter}`, charId); o.asVisible = true; }
    else { o = new DisplayObject(rt, null, def, this, depth, name ?? "", charId); }
    o.sourceNameExplicit = opts.nameExplicit ?? Boolean(t?.name ?? name);
    o.sourceNameOrigin = opts.nameOrigin ?? (t?.name ? "timeline" : name ? "source-action" : "automatic");
    if (t?.m) o.m = toM(t.m);
    if (t?.cx) o.cx = t.cx.slice();
    if (t?.ratio !== undefined) o.ratio = t.ratio;
    if (t?.clipDepth) o.clipDepth = t.clipDepth;
    this.children.set(depth, o);
    if (o instanceof MovieClip) {
      if (t?.clipActions) o.clipActions = t.clipActions;
      if (opts.init instanceof ASObject) for (const k2 of opts.init.enumKeys()) o.set(k2, opts.init.get(k2));
      rt.fireClipActions(o, "initialize");
      const cls = rt.classForChar(charId);
      // The three bound FScrollBar constructors read _height and scrollTrack_mc.
      // Build their original first frame once, before that read.
      const trackFirst=!!cls && charId===83 && p004TrackFirst(this,o);
      if (trackFirst) { o.frame=1; o.applyFrameTags(1,true); }
      if (cls) {
        o.define("__constructor__", cls, { dontEnum: true });
        const intro=charId===83 && depth===116 ? datP004Caption(this,o) : null;
        if (intro) this.define("txt_TA",intro.field,{dontEnum:true});
        try { rt.safe(() => rt.callFn(cls,o,[],cls.get("prototype"))); }
        finally { if (intro) this.delete("txt_TA"); }
        if (intro) {
          if (o.props.get(rt.k("textField"))?.v!==intro.field ||
              intro.field.props.get(rt.k("vScroller"))?.v!==o || !storedSlotAbsent(this,"txt_TA")) {
            throw new Error("DAT_P004_INTRO_CAPTION_MISMATCH");
          }
          intro.link.receipt=Object.freeze({event:"intro-caption-constructor",frame:98,tick:rt.tickCount,
            captionId:146,captionDepth:115,scrollId:83,scrollDepth:116,requested:"txt_TA",
            namedAtEntry:false,resolvedToActualField:true,aliasRemoved:true,reciprocal:true,lastColorFrame:98});
        }
      }
      if (!trackFirst) { o.frame = 1; o.applyFrameTags(1, true); }
      rt.queueEvent(o, "load");
    } else if (o instanceof ButtonObj) { if (t?.clipActions) (o as any).clipActions = t.clipActions; o.setState("up"); }
    return o;
  }
  removeAtDepth(depth: number): void { const o = this.children.get(depth); if (!o) return; this.children.delete(depth); this.rtx.unloadTree(o); }
  /** A visual change and its previous source state each need a presentation opportunity. */
  private isPresentationBoundary(frame: number): boolean {
    const visual = (f: number) => this.def.frames?.[f - 1]?.some((tag: any) => tag.op === "place" || tag.op === "remove");
    return frame === 1 || frame === this.totalFrames || frame === this.totalFrames - 1 || !!visual(frame) || !!visual(frame + 1);
  }
  advance(): void {
    if (this.removed) return;
    const rt = this.rtx;
    if (this.playing && this.totalFrames > 1 && this.bornTick !== rt.tickCount && !p039PendingCaptionAction(this)) {
      let target = this.frame + 1;
      if (this.stream && rt.audio) { const f = rt.audio.streamFrame(this, this.stream, this.frame, true); if (f !== null) { if (f <= this.frame) rt.streamClockHeld = true; target = Math.max(this.frame, Math.min(f, this.totalFrames, this.frame + 1)); } }
      let guard = 0;
      while (this.frame < target && this.playing && !this.removed && guard++ < 24) {
        const next = this.frame + 1;
        if (next > this.totalFrames) { this.gotoFrame(1); this.looped = true; rt.presentationBoundary = true; break; }
        this.frame = next; this.applyFrameTags(next, true);
        if (!this.looped) rt.frameAdvances++;
        if (this.isPresentationBoundary(next)) { rt.presentationBoundary = true; break; }
        // Queued source actions must run at their own frame before audio catch-up crosses it.
        if (this.def.frames?.[next - 1]?.some((tag: any) => tag.op === "action")) break;
      }
    } else if (this.stream && rt.audio && !this.playing) rt.audio.streamStop(this);
    for (const c of this.sortedChildren()) {
      if (c instanceof MovieClip && !c.removed) c.advance();
      else if (c instanceof ButtonObj && !c.removed) for (const s of c.stateChildren) if (s instanceof MovieClip) s.advance();
    }
  }
  gotoFrame(f: number): void {
    f = Math.max(1, Math.min(this.totalFrames, f | 0));
    if (f === this.frame) return;
    if (this.stream && this.rtx.audio) this.rtx.audio.streamStop(this);
    if (f > this.frame) { for (let i = this.frame + 1; i <= f; i++) this.applyFrameTags(i, i === f); this.frame = f; return; }
    const desired = new Map<number, any>();
    for (let i = 1; i <= f; i++) for (const t of this.def.frames?.[i - 1] || []) {
      if (t.op === "place") {
        if (!t.move && t.charId !== undefined) desired.set(t.depth, { ...t });
        else if (t.move && t.charId === undefined) { const d = desired.get(t.depth); if (d) { if (t.m) d.m = t.m; if (t.cx) d.cx = t.cx; if (t.name) d.name = t.name; if (t.ratio !== undefined) d.ratio = t.ratio; } }
        else if (t.move && t.charId !== undefined) { const d = desired.get(t.depth); desired.set(t.depth, { ...(d || {}), ...t, move: false, clipActions: t.clipActions ?? d?.clipActions }); }
      } else if (t.op === "remove") desired.delete(t.depth);
    }
    for (const [depth, o] of [...this.children]) { if (depth >= DYNAMIC_DEPTH) continue; const d = desired.get(depth); if (!d || d.charId !== o.charId) this.removeAtDepth(depth); }
    // On the authored New Game return, frame 772 queues its reset before any
    // placement scripts, exactly as the forward route does. Run each action once.
    const scope = f===772 && this.frame===901 ? p039Actions.get(this.rtx) : undefined;
    const early = scope?.kind==="new" && scope.main===this ? scope.action : null;
    if (early) this.rtx.queueScript(this,"sprite560_frame772");
    for (const [depth, d] of desired) {
      const o = this.children.get(depth);
      if (!o) this.instantiate(d.charId, depth, d.name, d);
      else { if (d.m && !o.scriptMoved) o.m = toM(d.m); if (d.cx && !o.scriptMoved) o.cx = d.cx.slice(); if (d.ratio !== undefined) o.ratio = d.ratio; }
    }
    this.frame = f;
    for (const t of this.def.frames?.[f - 1] || []) if (t.op === "action" && t !== early) this.rtx.queueScript(this, t.script);
  }
  playCmd() { this.playing = true; }
  stopCmd() { this.playing = false; if (this.stream && this.rtx.audio) this.rtx.audio.streamStop(this); }
  gotoCmd(f: number, play: boolean) { this.gotoFrame(f); this.playing = !!play; if (!play && this.stream && this.rtx.audio) this.rtx.audio.streamStop(this); }
  labelFrame(label: string): number | undefined { const L = this.def.labels || {}; const k = String(label).toLowerCase(); for (const n of Object.keys(L)) if (n.toLowerCase() === k) return L[n]; return undefined; }
  gotoLabelCmd(label: string, play: boolean) { const f = this.labelFrame(label); if (f) this.gotoCmd(f, play); else this.rtx.note("missingLabel", String(label)); }
  nextFrameCmd() { this.gotoFrame(this.frame + 1); this.playing = false; }
  prevFrameCmd() { this.gotoFrame(this.frame - 1); this.playing = false; }
  duplicate(newName: string, depth: number, init?: any): any {
    if (!this.parentClip) return undefined;
    const p = this.parentClip, d = depth + DYNAMIC_DEPTH;
    if (p.children.has(d)) p.removeAtDepth(d);
    const o = p.instantiate(this.charId, d, newName, { m: [this.m.a, this.m.b, this.m.c, this.m.d, this.m.tx, this.m.ty], cx: this.cx, clipActions: this.clipActions }, { init });
    return o ?? undefined;
  }
  removeCmd() { if (this.parentClip && this.depth >= DYNAMIC_DEPTH) this.parentClip.removeAtDepth(this.depth); }
}

export class ButtonObj extends DisplayObject {
  state: "up" | "over" | "down" = "up"; stateChildren: DisplayObject[] = []; clipActions: any[] = [];
  constructor(rt: Runtime, proto: ASObject | null, def: any, parent: MovieClip | null, depth: number, name: string, charId: number) { super(rt, proto, def, parent, depth, name, charId); this.isButton = true; }
  setState(s: "up" | "over" | "down"): void {
    if (s === this.state && this.stateChildren.length) return;
    this.state = s; const bit = s === "up" ? 1 : s === "over" ? 2 : 4;
    for (const c of this.stateChildren) this.rtx.unloadTree(c);
    this.stateChildren = [];
    const holder = this.parentClip!;
    for (const r of [...this.def.records].sort((a: any, b: any) => a.depth - b.depth)) {
      if (!(r.states & bit)) continue;
      const def = this.rtx.page.dictionary[r.charId]; if (!def) continue;
      let o: DisplayObject;
      if (def.kind === "sprite") { o = new MovieClip(this.rtx, this.rtx.MovieClipProto, def, holder, -1, "", r.charId); (o as MovieClip).frame = 1; (o as MovieClip).applyFrameTags(1, true); }
      else if (def.kind === "edittext") o = new TextFieldObj(this.rtx, this.rtx.TextFieldProto, def, holder, -1, "", r.charId);
      else o = new DisplayObject(this.rtx, null, def, holder, -1, "", r.charId);
      o.m = toM(r.m); if (r.cx) o.cx = r.cx.slice(); (o as any).buttonOwner = this;
      this.stateChildren.push(o);
    }
  }
  localBounds(): Rect | null {
    let r: Rect | null = null;
    for (const rec of this.def.records) if (rec.states & 0x08 || rec.states & 0x01) { const d = this.rtx.page.dictionary[rec.charId]; const b = d?.bounds ?? d?.sb ?? null; r = union(r, xformRect(toM(rec.m), b)); }
    return r;
  }
}

export class TextFieldObj extends DisplayObject {
  html: boolean; textValue: string; htmlValue: string | undefined; variable: string; textColor: number[] | null = null; format: any = {}; border: boolean;
  constructor(rt: Runtime, proto: ASObject | null, def: any, parent: MovieClip | null, depth: number, name: string, charId = -1) {
    super(rt, proto, def, parent, depth, name, charId);
    this.isText = true; this.html = !!def.html; this.variable = def.variable || ""; this.border = !!def.border;
    this.textValue = def.initialText ? (def.html ? stripHtml(def.initialText) : def.initialText) : "";
    if (def.html && def.initialText) this.htmlValue = def.initialText;
  }
  getLocal(name: string, thisObj: any): any {
    switch (this.rt.k(name)) {
      case "text": return this.textValue;
      case "htmltext": return this.htmlValue ?? this.textValue;
      case "length": return this.textValue.length;
      case "variable": return this.variable || null;
      case "html": return this.html;
      case "textcolor": { const c = this.textColor ?? this.def.color ?? [0, 0, 0]; return (c[0] << 16) | (c[1] << 8) | c[2]; }
      case "border": return this.border;
      case "maxscroll": return datP004Viewport(this)?.maximum ?? 1;
      case "scroll": return datP004Viewport(this)?.first ?? 1;
      case "bottomscroll": return datP004Viewport(this)?.last ?? 1;
      case "hscroll": case "maxhscroll": return 0;
      case "textwidth": return this.textValue.length * ((this.def.fontHeight ?? 240) / 20) * 0.55;
      case "textheight": return (this.def.fontHeight ?? 240) / 20 * 1.2;
    }
    return super.getLocal(name, thisObj);
  }
  setLocalVirtual(name: string, v: any): boolean {
    const k = this.rt.k(name);
    if (k === "scroll" && setP004Position(this,v)) return true;
    if (k === "text") { this.textValue = this.rt.toStr(p004NewText(this,k,v)); this.htmlValue = undefined; this.pushToVariable(); return true; }
    if (k === "htmltext") { this.htmlValue = this.rt.toStr(v); this.textValue = stripHtml(this.htmlValue); this.pushToVariable(); return true; }
    if (k === "variable") { this.variable = v == null ? "" : this.rt.toStr(v); return true; }
    if (k === "html") { this.html = this.rt.toBool(v); return true; }
    if (k === "textcolor") { const n = this.rt.toInt(v); this.textColor = [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255]; return true; }
    if (k === "border") { this.border = this.rt.toBool(v); return true; }
    return super.setLocalVirtual(name, v);
  }
  ctx(): Ctx { return { scope: [this.rt.Global, this.parentClip], target: this.parentClip, origTarget: this.parentClip, thisObj: undefined, regs: [], pool: null, fn: null }; }
  pushToVariable(): void { if (this.variable && this.parentClip) this.rtx.safe(() => this.rt.setVariable(this.ctx(), this.variable, this.textValue)); }
  pullFromVariable(): void {
    if (!this.variable || !this.parentClip) return;
    const v = this.rt.getVariable(this.ctx(), this.variable);
    if (v !== undefined) { const s = this.rt.toStr(v); if (this.html) { this.htmlValue = s; this.textValue = stripHtml(s); } else this.textValue = s; }
  }
}

// ---------------------------------------------------------------- runtime
export interface RuntimeOptions { scripts?: PageScripts | null; bytecode?: Record<string, Uint8Array> | null; host?: (call: HostCall) => void; audio?: AudioSink | null; seed?: number; hitTest?: (o: DisplayObject, x: number, y: number) => boolean }

// Source-bound opt-in for embedded calculators.
const calculatorKeyboardSites = [
  {"id":"shared-geo001-l06-p031","source":"b4881afafd642f660f206b9b23a5299fb4313ff008cb94293cb4cc72d43d305b","data":"f2d092c2319107d48d1d840c56ca74dfbc10e0665e322c1b1532804521407d0d","main":124,"mainDepth":1,"from":8,"to":237,"outer":89,"outerDepth":15,"inner":86,"innerDepth":14},
  {"id":"shared-geo001-l06-p035","source":"fa1f13af107728779b3d5cd172c654a8729c768ee75ad75c0122be4351d047a3","data":"6810737ab42e90260b2f473c08dc3755a31f0f21258be93d1f2e89c0d70cdb3e","main":128,"mainDepth":1,"from":126,"to":233,"outer":96,"outerDepth":22,"inner":93,"innerDepth":14},
  {
    id: "shared-nms002-l10-p039",
    source: "98b376d40505af013b450966b7173751d3d4b089ceb03a91112a51e80f6d9306",
    data: "48f54038a5a30005258817ed94da001b6cada7e9e7d87d22265ff6c152db18c2",
    main: 560,
    mainDepth: 3,
    from: 772,
    to: 900,
    outer: 382,
    outerDepth: 180,
    inner: 379,
    innerDepth: 10,
    keys: [
      { code: 43, actor: 344, script: "button344_release_keyPress43" },
      { code: 45, actor: 345, script: "button345_release_keyPress45" },
      { code: 42, actor: 346, script: "button346_release_keyPress42" },
      { code: 47, actor: 347, script: "button347_release_keyPress47" },
      { code: 13, actor: 350, script: "button350_release_keyPress13" },
    ],
  },
] as const;

const p041EarlyPalette = [
  [393,764,16777215],[396,767,16711680],[399,769,16750848],[402,771,10079232],
  [405,773,3381606],[408,775,16776960],[411,777,3368703],[414,779,8388736],
] as const;
const p041LowerPalette = [
  {characterId:405, depth:258, upperDepth:773, rgb:3381606, name:"Mc_C5"},
  {characterId:408, depth:260, upperDepth:775, rgb:16776960, name:"Mc_C6"},
  {characterId:411, depth:262, upperDepth:777, rgb:3368703, name:"Mc_C7"},
  {characterId:414, depth:264, upperDepth:779, rgb:8388736, name:"Mc_C8"},
] as const;
const p041AbsentMethods = ["substring","split","indexOf","indexOf"] as const;

interface P041PaletteRelease {
  readonly actor:MovieClip;readonly main:MovieClip;readonly script:string;readonly rgb:number;
  readonly frame:number;readonly tick:number;readonly errors:number;readonly hostCalls:number;
  readonly calls:P041AbsentReceiverCall[];
  runs:number;collecting:boolean;overflow:boolean;audit?:P041AbsentReceiverRelease;
}

function storedSlotAbsent(object:ASObject,name:string):boolean {
  const key=object.k(name);
  let current:ASObject|null=object;
  for(let depth=0;current&&depth<100;depth++,current=current.getProto())
    if(current.props.has(key))return false;
  return current===null;
}

// This introductory scrollbar requests txt_TA before the lesson's final named
// version exists. The same instructions occupy the adjacent, anonymous d115.
type DatP004Binding = {root:MovieClip;measure?:P004Measure;receipt?:Readonly<{
  event:"intro-caption-constructor";frame:98;tick:number;captionId:146;captionDepth:115;
  scrollId:83;scrollDepth:116;requested:"txt_TA";namedAtEntry:false;
  resolvedToActualField:true;aliasRemoved:true;reciprocal:true;lastColorFrame:number;
}>};
const datP004Pages = new WeakMap<Runtime,DatP004Binding>();

// FScrollBarClass changes scale in its constructor. Preserve that matrix
// while applying only the paired authored alpha updates at frames 99 to 107.
function datP004ScrollColor(main:MovieClip,bar:DisplayObject,t:any):void {
  const rt=main.rtx, link=datP004Pages.get(rt), frame=main.frame;
  if (!link?.receipt || link.root!==rt.page_ || link.receipt.lastColorFrame!==frame-1 ||
      frame<99 || frame>107 || main!==rt.page_.children.get(1) || main.charId!==310 ||
      main.def!==rt.page.dictionary[310] || main.children.get(116)!==bar || bar.removed ||
      bar.def!==rt.page.dictionary[83] || bar.parentClip!==main) return;
  const field=main.children.get(115), rows=main.def.frames[frame-1], i=rows.indexOf(t), pair=rows[i-1];
  if (!(field instanceof TextFieldObj) || field.charId!==146 || field.removed ||
      field.def!==rt.page.dictionary[146] || field.parentClip!==main ||
      bar.props.get(rt.k("textField"))?.v!==field || field.props.get(rt.k("vScroller"))?.v!==bar ||
      i<1 || pair?.op!=="place" || pair.depth!==115 || !pair.move || pair.charId!==undefined ||
      t.op!=="place" || !t.move || t.charId!==undefined || !Array.isArray(t.cx) ||
      t.cx.length!==8 || !Array.isArray(pair.cx) || pair.cx.length!==8) return;
  const fades=[0,28,57,85,114,142,171,199,228,256], alpha=fades[frame-98], prior=fades[frame-99];
  const matches=(cx:readonly number[],a:number)=>[256,256,256,a,0,0,0,0].every((n,k)=>cx[k]===n);
  if (!matches(bar.cx,prior) || !matches(t.cx,alpha) || !matches(pair.cx,alpha) || !matches(field.cx,alpha)) return;
  bar.cx=t.cx.slice();
  link.receipt=Object.freeze({...link.receipt,lastColorFrame:frame});
}

function datP004Caption(main:MovieClip,bar:MovieClip) {
  const rt=main.rtx, link=datP004Pages.get(rt), data=rt.page;
  if (!link || link.receipt || link.root!==rt.page_ || link.root.frame!==6 || link.root.playing ||
      link.root.removed || link.root.parentClip!==rt.shell || rt.shell.children.get(1)!==link.root ||
      link.root.children.get(1)!==main || main.parentClip!==link.root || main.charId!==310 ||
      main.def!==data.dictionary[310] || main.depth!==1 || main.name!=="animation" || main.frame!==98 ||
      main.removed || !main.playing || !storedSlotAbsent(main,"txt_TA") || main.childByName("txt_TA") ||
      bar.charId!==83 || bar.depth!==116 || bar.parentClip!==main || main.children.get(116)!==bar ||
      bar.bornTick!==rt.tickCount || bar.def!==data.dictionary[83] || bar.sourceNameExplicit ||
      bar.clipActions.length!==1 || bar.clipActions[0].flags!==512 ||
      bar.clipActions[0].script!=="sprite310_f98_depth116_initialize" ||
      bar.props.get(rt.k("_targetInstanceName"))?.v!=="txt_TA" ||
      bar.props.get(rt.k("horizontal"))?.v!==false) return null;
  const field=main.children.get(115), named=main.def.frames[1892]?.[38], original=data.dictionary[300];
  if (!(field instanceof TextFieldObj) || field.charId!==146 || field.depth!==115 || field.parentClip!==main ||
      field.def!==data.dictionary[146] || field.sourceNameExplicit || field.removed || field.def.readOnly!==true ||
      field.def.multiline!==true || field.def.variable!=="" || field.textValue!==field.def.initialText ||
      field.m.tx!==-1840 || field.m.ty!==-2553 || bar.m.tx!==-36 || bar.m.ty!==-2702 ||
      field.cx[3]!==0 || bar.cx[3]!==0 || named?.name!=="txt_TA" || named.depth!==115 || named.charId!==300 ||
      original?.kind!=="edittext" || !original.initialText ||
      field.textValue.replace(/\s+/g," ")!==original.initialText.replace(/\s+/g," ")) return null;
  return {field,link};
}

// DAT L5 P004, frames 108–265. The source replaces #146 with a new,
// unnamed read-only field and sets the new scrollbar's target to "".
export function datP004UnboundHint(field: TextFieldObj): boolean {
  if (field.charId !== 148 || field.depth !== 134 || field.removed || field.sourceNameExplicit) return false;
  const rt = field.rtx, root = datP004Pages.get(rt)?.root, main = field.parentClip;
  if (!root || root !== rt.page_ || root.removed || root.frame !== 6 || root.children.get(1) !== main ||
      !main || main.removed || main.charId !== 310 || main.def !== rt.page.dictionary[310] ||
      main.frame < 108 || main.frame > 265 || main.children.get(134) !== field) return false;
  const bar = main.children.get(120), d = field.def;
  return bar instanceof MovieClip && bar.charId === 83 && !bar.removed && bar.parentClip === main &&
    bar.props.get(rt.k("_targetInstanceName"))?.v === "" && bar.props.get(rt.k("textField"))?.v === undefined &&
    field.props.get(rt.k("vScroller"))?.v === undefined && d === rt.page.dictionary[148] &&
    d.multiline && d.wordWrap && d.readOnly && !d.useOutlines && !field.html && !field.variable &&
    d.fontId === 132 && d.fontHeight === 220 && !field.format.size &&
    field.textValue === d.initialText && d.initialText === rt.page.dictionary[146]?.initialText;
}

// DAT L05 P004 explicitly binds the embedded vertical scrollbar to the current lesson field.
// Geometry is measured by the same line layout as the renderer. No synthetic scroll buttons.
type P004Measure=(field:TextFieldObj)=>{lines:number;capacity:number};
type P004Text = {field:TextFieldObj;bar:MovieClip;position:number;measure:P004Measure;last?:string;layout?:ReturnType<P004Measure>};
const verticalP004 = new WeakMap<TextFieldObj,P004Text>();
function p004Pair(field:TextFieldObj,bar:MovieClip){
  const rt=field.rtx,root=datP004Pages.get(rt)?.root,main=field.parentClip;
  return !!root && root===rt.page_ && !root.removed && root.children.get(1)===main &&
    main instanceof MovieClip && main.charId===310 && main.def===rt.page.dictionary[310] && !main.removed &&
    field.parentClip===main && !field.removed && main.children.get(115)===field &&
    field.def===rt.page.dictionary[field.charId] && field.def.multiline && field.def.readOnly &&
    bar.parentClip===main && !bar.removed && bar.charId===83 && bar.def===rt.page.dictionary[83] &&
    main.children.get(bar.depth)===bar && bar.props.get(rt.k("textField"))?.v===field &&
    field.props.get(rt.k("vScroller"))?.v===bar && bar.props.get(rt.k("horizontal"))?.v===false &&
    ((field.charId===146 && bar.depth===116 && main.frame>=98 && main.frame<=107) ||
     (field.charId===300 && field.name==="txt_TA" && bar.depth===120 && main.frame>=1893 && main.frame<=1894));
}
function addP004Listener(field:unknown,bar:unknown){
  if (!(field instanceof TextFieldObj) || !(bar instanceof MovieClip) || !p004Pair(field,bar)) return;
  const measure=datP004Pages.get(field.rtx)?.measure;
  if (measure && verticalP004.get(field)?.bar!==bar) verticalP004.set(field,{field,bar,position:1,measure});
}
function p004State(field:TextFieldObj){
  const state=verticalP004.get(field);
  return state && p004Pair(field,state.bar) ? state : undefined;
}
export function datP004Viewport(field:TextFieldObj){
  const state=p004State(field);
  if (!state) return;
  if (!state.layout || state.last!==field.textValue){
    state.layout=state.measure(field);
    state.last=field.textValue;
  }
  const {lines,capacity}=state.layout;
  if (![lines,capacity].every(n=>Number.isSafeInteger(n)&&n>=1)) throw new Error("DAT_P004_BAD_TEXT_METRICS");
  const maximum=Math.max(1,lines-capacity+1);
  const first=Math.min(state.position,maximum);
  return {lines,capacity,first,maximum,last:Math.min(lines,first+capacity-1)};
}
function p004NewText(field:TextFieldObj,key:string,requested:any){
  const state=p004State(field);
  if (!state) return requested;
  const watcher=field.watchers?.get(key);
  const value=watcher && watcher.cb===state.bar.get("callback")
    ? field.rtx.callFn(watcher.cb,field,[key,field.textValue,requested,watcher.data])
    : requested;
  // The original createTrial clears the field before writing the next calendar.
  if (value==="") state.position=1;
  return value;
}
function setP004Position(field:TextFieldObj,value:any):boolean {
  const state=p004State(field),view=state&&datP004Viewport(field);
  if (!state || !view) return false;
  const next=Math.max(1,Math.min(field.rtx.toInt(value),view.maximum));
  if (next!==state.position){
    state.position=next;
    field.rtx.callMethod(state.bar,"onScroller",[field],null);
  }
  return true;
}

function p004TrackFirst(main:MovieClip,bar:MovieClip):boolean {
  const rt=main.rtx,bind=datP004Pages.get(rt);
  if (!bind?.measure || bind.root!==rt.page_ || bind.root.removed || bind.root.children.get(1)!==main ||
      main.charId!==310 || main.def!==rt.page.dictionary[310] || main.removed ||
      bar.charId!==83 || bar.def!==rt.page.dictionary[83] || bar.parentClip!==main ||
      main.children.get(bar.depth)!==bar || bar.clipActions.length!==1 || bar.clipActions[0].flags!==512 ||
      bar.bornTick!==rt.tickCount || bar.props.get(rt.k("horizontal"))?.v!==false) return false;
  const track=bar.def.frames?.[0]?.[1];
  if (track?.op!=="place" || track.charId!==82 || track.depth!==1 || track.name!=="scrollTrack_mc") return false;
  const target=bar.props.get(rt.k("_targetInstanceName"))?.v;
  const event=bar.clipActions[0].script;
  return main.frame===98 && bar.depth===116 && event==="sprite310_f98_depth116_initialize" && target==="txt_TA" && !!datP004Caption(main,bar) ||
    main.frame===108 && bar.depth===120 && event==="sprite310_f108_depth120_initialize" && target==="" ||
    main.frame===1893 && bar.depth===120 && event==="sprite310_f1893_depth120_initialize" && target==="txt_TA" &&
      main.children.get(115)?.charId===300 && main.childByName("txt_TA")===main.children.get(115);
}

// Only the three source auto-repeat roles on the two bound fields own a drag boundary.
// The thumb has its own onMouseMove and onReleaseOutside and is deliberately excluded.
const p004Left = new WeakSet<MovieClip>();
function p004PointerBoundary(rt:Runtime,o:DisplayObject|null,x:number,y:number) {
  if (!rt.mouse.down || !rt.hitTestFn || !(o instanceof MovieClip) || o.removed ||
      !datP004Pages.has(rt) || ![34,79,82].includes(o.charId)) return;
  const bar=o.parentClip;
  if (!(bar instanceof MovieClip) || bar.charId!==83 || bar.children.get(o.depth)!==o ||
      o.get("controller")!==bar || o.def!==rt.page.dictionary[o.charId]) return;
  const field=bar.get("textField");
  if (!(field instanceof TextFieldObj) || p004State(field)?.bar!==bar) return;
  const role=o.charId===34 ? "upArrow_mc" : o.charId===79 ? "downArrow_mc" : "scrollTrack_mc";
  if (o.name!==role || bar.childByName(role)!==o ||
      o.get("onDragOut")!==bar.get("stopScrolling") || o.get("onDragOver")!==o.get("onPress")) return;
  const inside=rt.hitTestFn(o,x,y);
  if (inside===p004Left.has(o)) {
    if (inside) p004Left.delete(o); else p004Left.add(o);
    rt.fireEvent(o,inside?"dragOver":"dragOut");
  }
}
// Removal is not a release. Retire only the source component's own repeating timer.
// Never issue a fabricated pointer event, change source time, or touch another timer.
function retireP004Repeat(rt:Runtime,bar:MovieClip){
  const owner=datP004Pages.get(rt),main=bar.parentClip;
  if (!owner?.receipt || owner.root!==rt.page_ || owner.root.children.get(1)!==main ||
      !(main instanceof MovieClip) || main.charId!==310 || main.frame!==108 ||
      bar.charId!==83 || bar.depth!==116 || bar.def!==rt.page.dictionary[83]) return;
  const field=bar.props.get(rt.k("textField"))?.v;
  if (!(field instanceof TextFieldObj) || field.charId!==146 || verticalP004.get(field)?.bar!==bar) return;
  const id=bar.props.get(rt.k("scrolling"))?.v,iv=rt.intervals.get(id);
  if (iv && iv.obj===bar && iv.method==="scrollInterval" && (iv.period===35 || iv.period===500))
    rt.intervals.delete(id);
}

// Only this authenticated embedded game uses the two source address/order repairs below.
export const NMS_L10_P039_DATA = "48f54038a5a30005258817ed94da001b6cada7e9e7d87d22265ff6c152db18c2";
type P039Action =
  | {kind:"reset";title:MovieClip;panel:MovieClip}
  | {kind:"new";main:MovieClip;action:unknown};
const p039Actions = new WeakMap<Runtime,P039Action>();

const boundP039CaptionPages = new WeakMap<Runtime, {data: PageData; root: MovieClip}>();

function p039PendingCaptionAction(clip: MovieClip): boolean {
  const rt = clip.rtx, data = rt.page, bound = boundP039CaptionPages.get(rt);
  if (!bound || bound.data !== data || bound.root !== rt.page_ || !clip.looped ||
      (clip.frame !== 1 && clip.frame !== 10)) return false;
  const root = rt.page_, main = root?.children.get(3);
  if (!root || root.removed || root.frame !== 6 || root.playing || root.def !== data.root ||
      root.parentClip !== rt.shell || rt.shell.children.get(1) !== root ||
      !(main instanceof MovieClip) || main.rt !== rt || main.charId !== 560 ||
      main.depth !== 3 || main.name !== "animation" || main.def !== data.dictionary[560] ||
      main.parentClip !== root || main.removed || main.frame < 772 || main.frame > 900 ||
      clip.rt !== rt || clip.parentClip !== main ||
      clip.def !== data.dictionary[clip.charId] || clip.removed || clip.stream) return false;
  const originalCaption =
    (clip.charId === 384 && clip.depth === 480 && clip.name === "Right_FB_MC") ||
    (clip.charId === 386 && clip.depth === 482 && clip.name === "Wrong_FB_MC");
  if (!originalCaption || main.children.get(clip.depth) !== clip) return false;
  const script = "sprite" + clip.charId + "_frame" + clip.frame;
  // A held native coach tick can leave this caption's original frame action
  // queued. Keep its own playhead on the authored frame until the existing
  // queue executes that action; the other children and clock still advance
  // through the original runtime path.
  return rt.queue.some(item => item.clip === clip && item.script === script);
}

function p039Action(rt:Runtime, actor:DisplayObject, hash:string|null):P039Action|null {
  const data=rt.page, root=rt.page_, main=root?.children.get(3);
  if (hash!==NMS_L10_P039_DATA || data.placement.animationId!=="shared-nms002-l10-p039" ||
      data.source.sha256!=="98b376d40505af013b450966b7173751d3d4b089ceb03a91112a51e80f6d9306" ||
      data.source.bytes!==947042 || data.source.swfVersion!==6 || root.frame!==6 || root.playing ||
      root.def!==data.root || root.parentClip!==rt.shell || rt.shell.children.get(1)!==root ||
      !(main instanceof MovieClip) || main.charId!==560 || main.name!=="animation" || main.depth!==3 ||
      main.parentClip!==root || main.def!==data.dictionary[560] || main.playing || main.removed ||
      rt.pressed!==actor || !rt.mouse.down || actor.rt!==rt || actor.removed || !actor.ancestorsVisible() ||
      actor.def!==data.dictionary[actor.charId] || p039Actions.has(rt)) return null;
  if (main.frame===901 && actor instanceof MovieClip && actor.charId===559 && actor.depth===439 &&
      main.children.get(439)===actor && actor.parentClip===main && actor.name==="mcNew" &&
      actor.clipActions.some(t=>t.flags===0x800&&t.script==="sprite560_f901_mcNew_release") &&
      main.labelFrame("GameBegin")===772 && !main.children.has(171)) {
    const tags=main.def.frames[771], action=tags?.[31], score=tags?.[63];
    if (tags?.length===72 && tags[30]?.op==="label" && tags[30].name==="GameBegin" &&
        action?.op==="action" && action.script==="sprite560_frame772" &&
        tags.slice(0,30).every((t:any)=>t.op==="remove") &&
        tags.slice(32).every((t:any)=>t.op==="place"||t.op==="stream") &&
        score?.op==="place" && score.charId===315 && score.depth===171 && score.name==="Mc_Score")
      return {kind:"new",main,action};
  }
  if (main.frame!==772 || !(actor instanceof ButtonObj) || actor.charId!==326 || actor.depth!==8 ||
      actor.def.conds?.length!==1 || actor.def.conds[0].b0!==8 || actor.def.conds[0].b1!==0 ||
      actor.def.conds[0].script!=="button326_release") return null;
  const panel=main.children.get(180);
  if (!(panel instanceof MovieClip) || panel.parentClip!==main || panel.charId!==382 ||
      panel.def!==data.dictionary[382] || panel.name!=="calculator" || panel.frame!==1) return null;
  const title=panel.children.get(1),calc=panel.children.get(10);
  if (!(title instanceof MovieClip) || title.charId!==327 || title.name!=="calc_title" ||
      title.def!==data.dictionary[327] || title.parentClip!==panel || title.children.get(8)!==actor ||
      actor.parentClip!==title || !(calc instanceof MovieClip) || calc.charId!==379 || calc.name!=="calc" ||
      calc.def!==data.dictionary[379] || calc.parentClip!==panel || panel.childByName("calc")!==calc ||
      !calc.ancestorsVisible() || !storedSlotAbsent(panel,"calc")) return null;
  const readout=calc.children.get(243);
  return readout instanceof TextFieldObj && readout.name==="readoutc" && readout.charId===378 &&
    readout.def===data.dictionary[378] && readout.def.variable==="display" && readout.ancestorsVisible()
    ? {kind:"reset",title,panel} : null;
}

export function withNmsL10P039Release<T>(rt:Runtime,actor:DisplayObject,hash:string|null,release:()=>T):T {
  const scope=p039Action(rt,actor,hash);
  if (!scope) return release();
  p039Actions.set(rt,scope);
  try { return release(); } finally { p039Actions.delete(rt); }
}

// Owned by one synchronous pointer release, outside the replayable VM state.
const activeP041PaletteReleases = new WeakMap<Runtime, P041PaletteRelease>();

export const P031_EARLY_BOARD_DATUM_SHA = "b4c805ebafa9b1c93b99640f4e47d9afc4c7ccd6c22daf457ede8c0b59819ed0";
const p031EarlyButtons = [
  {id:69,depth:20,name:"BtnNew",script:"button69_release",operand:"doGetRndQuest",
    operation:"CallFunction",missingReceiver:null,
    actionSha:"48a92a5ccaee5874512572384441bec6ca559ae1b36c8b16803e01dc02b612c9"},
  {id:48,depth:24,name:"NMHBtn",script:"button48_release",operand:"Mc_Popup",
    operation:"CallMethod",missingReceiver:undefined,
    actionSha:"f5bdb82149c75723c30edce4dcde22a94344371ce179abdd3fcac4333e80fa73"},
] as const;
type P031EarlyButton = (typeof p031EarlyButtons)[number];
interface P031EarlyRelease {
  readonly main:MovieClip;readonly button:P031EarlyButton;readonly missingName:P031AuthoredAbsentCall['name'];
  collecting:boolean;intercepted:boolean;completed:boolean;
}
const activeP031EarlyReleases = new WeakMap<Runtime, P031EarlyRelease>();

export const DAT_L03_P027_WRONG_DATUM_SHA = "01949c306de006c09fd34aa988ed8a4f60f27abe497a30b0dac3c180d062f247";
const datL03P027WrongActors = [
  {character: 41, depth: 44, name: "Src_5", script: "sprite75_f197_Src_5_release_releaseOutside",
    actionSha: "8f66b7e43bd140f5b742879e3dfecaf0a1a89f8404ccc6e06090bb327009bf25"},
  {character: 41, depth: 39, name: "Src_5", script: "sprite75_f327_Src_5_release_releaseOutside",
    actionSha: "8f66b7e43bd140f5b742879e3dfecaf0a1a89f8404ccc6e06090bb327009bf25"},
  {character: 49, depth: 45, name: "Src_2", script: "sprite75_f327_Src_2_release_releaseOutside",
    actionSha: "ab79c632c26bb9b2a36cd2bf6cab3362e60e2f2bf40de41e6190049ef2c4f9e9"},
  {character: 50, depth: 48, name: "Src_3", script: "sprite75_f327_Src_3_release_releaseOutside",
    actionSha: "a4006af887eb985084c8c9ad652c02500e9d4a30962e87a9a4629123902e0f0c"},
  {character: 51, depth: 51, name: "Src_4", script: "sprite75_f327_Src_4_release_releaseOutside",
    actionSha: "54f21516aab3da228e60faa4014fb546c402a91cf4afe59578bd6757b3ae0655"},
] as const;
const datL03P027UnqualifiedLock = "Disable_drag";
const datL03P027HeldSources = [
  [41, 39, "Src_5"], [48, 42, "Src_1"], [49, 45, "Src_2"], [50, 48, "Src_3"], [51, 51, "Src_4"],
] as const;
interface DatL03P027WrongRelease {
  readonly actor: MovieClip;
  readonly script: string;
  collecting: boolean;
  runs: number;
  calls: number;
  completed: boolean;
  unresolved: boolean;
}
const datL03P027WrongReleases = new WeakMap<Runtime, DatL03P027WrongRelease>();

export const GEO_L01_P049_FIRST_CLOSE_DATUM_SHA = "d5d1ad5b6484008469221a96a6958a9890f89b9723aa0acd7fdc79735e8dd06a";
const p049FirstCloseScript = "button188_release";
interface P049FirstCloseRelease {
  readonly main:MovieClip;readonly popup:MovieClip;
  collecting:boolean;completed:boolean;runs:number;calls:number;missRecorded:boolean;
}
const activeP049FirstCloseReleases = new WeakMap<Runtime,P049FirstCloseRelease>();

const geoL11P019InitialMethods = ["CleanXY", "ShowRotPoint"] as const;
type GeoL11P019InitialMethod = (typeof geoL11P019InitialMethods)[number];
type GeoL11P019Initialization = Readonly<{main:MovieClip; panel:MovieClip; tick:number; calls:readonly GeoL11P019InitialMethod[]}>;
interface GeoL11P019InitializationScope {
  page:MovieClip;
  frame?: {main:MovieClip; panel:MovieClip; calls:GeoL11P019InitialMethod[]};
  audit?: GeoL11P019Initialization;
}
// Bound to the current page load, outside the replayable VM graph.
const geoL11P019Initializations = new WeakMap<Runtime,GeoL11P019InitializationScope>();

// The drag copy and its child receive handlers in one pointer-up dispatch.
const geoVertexTargets = new WeakMap<MovieClip,string>();
const geoBandPendingUp = new WeakMap<Runtime, { clip: DisplayObject; release: () => void }>();

// Browser presentation only, deliberately outside the serializable source VM.
const activeP041MouseCursor = new WeakMap<Runtime, (hidden: boolean) => void>();
export function bindP041MouseCursor(runtime: Runtime, dataSha256: string, request: (hidden: boolean) => void): (() => void) | null {
  if (runtime.page.placement.animationId !== "shared-geo001-l02-p041" ||
      runtime.page.source.sha256 !== "5c099c97939b383a00c471e054bc395b13325c723064114e45c5d870904ef7ac" ||
      dataSha256 !== "26fdd86516afff1e0331bc775a4987778bc934117c8bd972e7d94d1ba004d122" || activeP041MouseCursor.has(runtime)) return null;
  activeP041MouseCursor.set(runtime, request);
  return () => { if (activeP041MouseCursor.get(runtime) === request) activeP041MouseCursor.delete(runtime); };
}

// ALG L07 P019 replaces the two child handles on entry to frame 231.
// Keep the ordinary pointer and its release path untouched. A cancelled live
// handle must let its own enterFrame handler read the restored position first.
const cancelledAlg019Bars = new WeakMap<MovieClip, MovieClip>();
function alg019Parent(rt: Runtime, handle: DisplayObject, retiring: boolean): MovieClip | null {
  if (rt.page.placement.animationId !== "shared-alg001-l07-p019" ||
      rt.page.source.sha256 !== "552d717caa67ee6bb7ae787a8b60713df48dd9a271168b93cc15cd9b0c4051c4" ||
      rt.page.source.bytes !== 79411 || rt.page.source.swfVersion !== 6 ||
      !(handle instanceof MovieClip) || handle.name !== "slider") return null;
  const root = rt.page_, main = root?.children.get(2), owner = handle.parentClip, button = handle.children.get(1);
  if (!root || root.parentClip !== rt.shell || root.def !== rt.page.root || root.removed || rt.shell.children.get(1) !== root ||
      root.frame !== 6 || root.playing || !(main instanceof MovieClip) || main.charId !== 101 ||
      main.depth !== 2 || main.name !== "animation" || main.parentClip !== root ||
      !(owner instanceof MovieClip) || !(button instanceof ButtonObj) || button.depth !== 1 ||
      button.name !== "sliderButton" || button.parentClip !== handle ||
      [main, owner, handle, button].some(x => x.rt !== rt || x.removed || x.def !== rt.page.dictionary[x.charId])) return null;
  const slope = handle.charId === 14 && button.charId === 12;
  if (!slope && (handle.charId !== 11 || button.charId !== 8)) return null;
  const [down, up, extra] = button.def.conds ?? [];
  if (extra || down?.b0 !== 4 || down.b1 !== 0 || down.script !== "button"+button.charId+"_press" ||
      up?.b0 !== 72 || up.b1 !== 0 || up.script !== "button"+button.charId+"_release_releaseOutside") return null;
  if (owner === main) {
    if (handle.depth !== (slope ? 24 : 20)) return null;
    return retiring ? (main.frame === 231 && !main.children.has(handle.depth) ? main : null) :
      (main.frame < 231 && main.children.get(handle.depth) === handle ? main : null);
  }
  const lane = owner.parentClip;
  if (retiring || main.frame !== 231 || main.playing || owner.name !== "sliderBar" ||
      owner.charId !== (slope ? 93 : 98) || owner.depth !== 2 ||
      handle.depth !== (slope ? 7 : 5) || owner.children.get(handle.depth) !== handle ||
      !(lane instanceof MovieClip) || lane.parentClip !== main || lane.rt !== rt || lane.removed ||
      lane.def !== rt.page.dictionary[lane.charId] || lane.charId !== (slope ? 94 : 99) ||
      lane.name !== (slope ? "SlopeSlider" : "CSlider") || lane.depth !== (slope ? 91 : 94) ||
      main.children.get(lane.depth) !== lane || lane.children.get(2) !== owner) return null;
  return owner;
}
function clearAlg019DragBit(parent: MovieClip): void {
  const key = parent.k("isDragging"), own = parent.props.get(key);
  if (own && own.v === true && !own.getter && !own.setter && !own.ro && !parent.watchers?.has(key))
    parent.set("isDragging", false);
}

export class Runtime extends AVM1 {
  page: PageData; scripts: PageScripts | null; bytecode: Record<string, Uint8Array> | null; audio: AudioSink | null; hostCb?: (call: HostCall) => void; hitTestFn?: RuntimeOptions["hitTest"];
  presentationBoundary = false;
  tickCount = 0; instanceCounter = 0; queue: any[] = []; initDone = new Set<any>(); intervals = new Map<number, any>(); intervalId = 0; seed: number;
  hostLog: any[] = []; notes = new Map<string, number>(); missing = { shell: new Map<string, number>(), builtin: new Map<string, number>(), content: new Map<string, number>() };
  errors: string[] = []; frameAdvances = 0; streamClockHeld = false; registeredClasses = new Map<string, ASFunction>(); mouseListeners: any[] = []; keyListeners: any[] = []; focus: any = null;
  streamsByTimeline = new Map<number, any>(); mouse = { x: 0, y: 0, down: false }; hover: DisplayObject | null = null; pressed: DisplayObject | null = null; drag: any = null; dropTarget = ""; keysDown = new Set<number>(); lastKey = { code: 0, ascii: 0 };
  shell!: MovieClip; page_!: MovieClip; pendingBegin = false; helpers: any = null; volume = 100;
  MovieClipProto!: ASObject; ButtonProto!: ASObject; TextFieldProto!: ASObject; TextFormatProto!: ASObject; MathObj!: ASObject; KeyObj!: ASObject; MouseObj!: ASObject; SelectionObj!: ASObject; StageObj!: ASObject;
  constructor(page: PageData, opts: RuntimeOptions = {}) {
    super();
    this.page = page; this.version = page.source.swfVersion; this.ci = this.version < 7;
    this.scripts = opts.scripts ?? null; this.bytecode = opts.bytecode ?? null; this.audio = opts.audio ?? null; this.hostCb = opts.host; this.seed = opts.seed ?? 12345; this.hitTestFn = opts.hitTest;
    for (const s of page.streams) this.streamsByTimeline.set(s.timeline, s);
    this.installBuiltins(); this.buildShell();
  }
  random(): number { this.seed = (this.seed * 1103515245 + 12345) & 0x7fffffff; return this.seed / 0x80000000; }
  note(kind: string, detail: string): void { const k = kind + ":" + detail; this.notes.set(k, (this.notes.get(k) || 0) + 1); }
  host(kind: string, args: any[]): void {
    const clean = args.map((a) => (a instanceof ASObject ? (a.isDisplay ? a.targetPath() : "[object]") : a));
    if (this.hostLog.length < 5000) this.hostLog.push([this.tickCount, kind, ...clean]);
    this.hostCb?.({ tick: this.tickCount, kind, args: clean });
  }
  safe<T>(fn: () => T): T | undefined { try { return fn(); } catch (e: any) { this.recordError(e); return undefined; } }
  recordError(e: any): void { if (this.errors.length < 50) this.errors.push(String(e?.stack?.split("\n").slice(0, 3).join(" | ") || e?.message || e)); if (/op budget/.test(e?.message)) throw e; }
  defaultTarget(): any { return this.page_ ?? this.shell; }
  levelRoot(): any { return this.shell; }
  findScopeVar(ctx: Ctx, name: string): [boolean, any];
  findScopeVar(ctx: Ctx, name: string, withReceiver: true): [boolean, any, ASObject?];
  findScopeVar(ctx: Ctx, name: string, withReceiver = false): [boolean, any, ASObject?] {
    if (this.k(name) === "_parent") return [true, ctx.target?.parentClip ?? undefined];
    return withReceiver ? super.findScopeVar(ctx, name, true) : super.findScopeVar(ctx, name);
  }
  callVariable(ctx: Ctx, name: string, args: any[]): any {
    if (name === "CleanXY" && args.length === 0 && ctx.target === ctx.origTarget &&
        ctx.scope.length === 2 && ctx.scope[0] === this.Global && ctx.scope[1] === "TARGET") {
      const active = this.geoAngleButton(this.pressed);
      if (active && ctx.target === active.panel && !this.findScopeVar(ctx,name)[0] &&
          active.main.get(name) instanceof ASFunction) {
        return this.callMethod(active.main,name,[],ctx);
      }
    }
    if (name !== datL03P027UnqualifiedLock) return super.callVariable(ctx, name, args);
    const state = datL03P027WrongReleases.get(this);
    if (!state?.collecting || args.length !== 0 || ctx.target !== state.actor || ctx.origTarget !== state.actor ||
        ctx.scope.length !== 2 || ctx.scope[0] !== this.Global || ctx.scope[1] !== "TARGET" ||
        !storedSlotAbsent(state.actor, name) || state.actor.childByName(name) !== null || !storedSlotAbsent(this.Global, name)) {
      return super.callVariable(ctx, name, args);
    }
    state.calls++;
    const before = this.missing.content.get(name) ?? 0;
    const result = super.callVariable(ctx, name, args);
    state.unresolved = state.calls === 1 && before === 0 && result === undefined && this.missing.content.get(name) === 1;
    return result;
  }

  /** gotoAndStop, gotoAndPlay and removeMovieClip are MovieClip methods. A call whose receiver
   * does not exist is the Flash no-op, not an unimplemented operation. */
  callMethod(o: any, m: any, args: any[], ctx: Ctx | null): any {
    if ((o === undefined || o === null) && this.absentReceiverUsesImplementedClipMethod(m)) return undefined;
    const p049 = activeP049FirstCloseReleases.get(this);
    if (p049?.collecting && m === "disableButton" && o === p049.main && args.length === 0 &&
        (!ctx || ctx.target === p049.popup) && storedSlotAbsent(p049.main,m) && p049.main.childByName(m) === null) {
      const before = this.missing.content.get(m) ?? 0;
      const result = super.callMethod(o,m,args,ctx);
      p049.calls++;
      p049.missRecorded = p049.calls === 1 && before === 0 && result === undefined && this.missing.content.get(m) === 1;
      return result;
    }
    const frame = geoL11P019Initializations.get(this)?.frame;
    const expected = frame && geoL11P019InitialMethods[frame.calls.length];
    if (frame && expected && m === expected && o === frame.main && args.length === 0 && (!ctx || ctx.target === frame.panel) &&
        storedSlotAbsent(frame.main, expected) && frame.main.childByName(expected) === null) {
      const before = this.missing.content.get(expected) ?? 0;
      const result = super.callMethod(o, m, args, ctx);
      if (before === 0 && result === undefined && this.missing.content.get(expected) === 1) frame.calls.push(expected);
      return result;
    }
    return super.callMethod(o, m, args, ctx);
  }
  absentReceiverUsesImplementedClipMethod(m: any): boolean {
    const name = this.toStr(m).toLowerCase();
    // Keep dynamic method-name coercion on the existing delegate path.
    // SWF7 requires the exact builtin spelling; older source versions fold case.
    return name === "gotoandstop" || name === "removemovieclip" ||
      (typeof m === "string" && name === "gotoandplay" && (this.ci || m === "gotoAndPlay"));
  }
  defineShellFunction(target: ASObject, fname: string): void {
    target.define(fname, this.nat((_self, args) => { this.host("shell." + fname, args); return fname === "getBookMark" ? "" : undefined; }), { dontEnum: true });
  }
  noteMissingCall(obj: any, name: string, ctx?: Ctx | null): void {
    const p031 = activeP031EarlyReleases.get(this);
    if (p031?.collecting && !p031.intercepted && name === p031.missingName && obj === p031.button.missingReceiver &&
        (ctx?.target === p031.main || (p031.button.operation === "CallMethod" && !ctx))) {
      p031.intercepted = true;
      return;
    }
    const release = activeP041PaletteReleases.get(this);
    if (release?.collecting && obj === undefined && (name === "substring" || name === "split" || name === "indexOf")) {
      if (release.calls.length < p041AbsentMethods.length) {
        // The unchanged AVM1.callMethod still returns undefined to the script.
        release.calls.push({method:name,receiver:"undefined",returned:"undefined"});
        return;
      }
      release.overflow = true;
    }
    const lname = String(name).toLowerCase();
    if (obj === this.shell) { this.missing.shell.set(name, (this.missing.shell.get(name) || 0) + 1); return; }
    if (obj === undefined || obj === null) { this.missing.content.set(name, (this.missing.content.get(name) || 0) + 1); return; }
    const builtinish = typeof obj !== "object" || obj.isDisplay || obj instanceof ASArray || obj === this.MathObj;
    if (KNOWN_API.has(lname) && builtinish) this.missing.builtin.set(name, (this.missing.builtin.get(name) || 0) + 1);
    else this.missing.content.set(name, (this.missing.content.get(name) || 0) + 1);
  }
  classForChar(charId: number): ASFunction | null {
    for (const [name, id] of Object.entries(this.page.exports)) if (id === charId && this.registeredClasses.has(name.toLowerCase())) return this.registeredClasses.get(name.toLowerCase())!;
    return null;
  }

  private p041EarlyInputsAbsent(main:MovieClip): boolean {
    return [this.page_,main].every(clip=>storedSlotAbsent(clip,"txtColor")&&
      ![...clip.children.values()].some(child=>!child.removed&&child.k(child.name)===clip.k("txtColor"))) &&
      storedSlotAbsent(this.Global,"colorCountString");
  }

  runP041EarlyPaletteRelease(actor:DisplayObject,point:readonly[number,number],validatedDataSha256:string|null,release:()=>void): boolean {
    if (activeP041PaletteReleases.has(this) || this.pressed!==actor || !this.mouse.down || !(actor instanceof MovieClip) ||
        this.page.placement.animationId!=="shared-geo001-l02-p041" ||
        this.page.source.sha256!=="5c099c97939b383a00c471e054bc395b13325c723064114e45c5d870904ef7ac" ||
        validatedDataSha256!=="26fdd86516afff1e0331bc775a4987778bc934117c8bd972e7d94d1ba004d122") return false;
    const main=this.page_.children.get(3);
    const index=p041EarlyPalette.findIndex(([characterId,depth])=>actor.charId===characterId&&actor.depth===depth);
    const lower=p041LowerPalette.find(({characterId,depth})=>actor.charId===characterId&&actor.depth===depth);
    if ((index<0&&!lower) || this.page_.frame!==6 || this.page_.playing || this.page_.def!==this.page.root ||
        !(main instanceof MovieClip) || main.charId!==848 || main.def!==this.page.dictionary[848] ||
        main.parentClip!==this.page_ || !main.playing || main.frame<8 || main.frame>=815 ||
        main.children.get(actor.depth)!==actor || actor.parentClip!==main || actor.removed ||
        actor.def!==this.page.dictionary[actor.charId] || !actor.ancestorsVisible() ||
        !this.p041EarlyInputsAbsent(main)) return false;
    if (lower) {
      // These overlapping lower swatches have the same authored absent inputs.
      const upper=main.children.get(lower.upperDepth),selection=this.Global.props.get(this.Global.k("selectionColor"));
      if (main.frame<743 || actor.frame!==1 || actor.playing ||
          !(upper instanceof MovieClip) || upper.parentClip!==main || upper.charId!==lower.characterId ||
          upper.def!==this.page.dictionary[lower.characterId] || upper.removed || !upper.ancestorsVisible() ||
          upper.frame!==2 || upper.playing || selection?.v!==lower.rgb || selection.getter) return false;
    }
    const name=lower?.name??"Mc_C"+(index+1);
    const script=lower?"sprite848_f743_"+name+"_release":"sprite848_f1_"+name+"_release";
    const rgb=lower?.rgb??p041EarlyPalette[index][2];
    if (actor.name!==name || actor.clipActions.filter(action=>action.flags===CLIP_EVENTS.release&&action.script===script).length!==1 ||
        actor.clipActions.filter(action=>action.flags&CLIP_EVENTS.release).length!==1 ||
        !this.hitTestFn?.(actor,...point) || this.topClickableAt(...point)!==actor) return false;
    activeP041PaletteReleases.set(this,{actor,main,script,rgb,frame:main.frame,tick:this.tickCount,
      errors:this.errors.length,hostCalls:this.hostLog.length,calls:[],runs:0,collecting:false,overflow:false});
    try { release(); } finally { activeP041PaletteReleases.delete(this); }
    return true;
  }

  private finishP041PaletteScript(release:P041PaletteRelease,completed:boolean): void {
    release.collecting=false;
    const selection=this.Global.props.get(this.Global.k("selectionColor"));
    const exact=completed&&!release.overflow&&release.calls.length===p041AbsentMethods.length&&
      release.calls.every((call,index)=>call.method===p041AbsentMethods[index])&&
      release.main.frame===release.frame&&release.main.playing&&this.tickCount===release.tick&&
      this.errors.length===release.errors&&this.hostLog.length===release.hostCalls&&
      release.actor.parentClip===release.main&&release.main.children.get(release.actor.depth)===release.actor&&
      release.actor.frame===2&&!release.actor.playing&&selection?.v===release.rgb&&!selection.getter&&
      this.p041EarlyInputsAbsent(release.main);
    if (!exact) {
      for (const call of release.calls) this.noteMissingCall(undefined,call.method);
      return;
    }
    release.audit={script:release.script,sourceFrame:release.frame,selectedRgb:release.rgb,calls:release.calls.slice()};
    // Keep bounded aggregate evidence even when no technical pointer observer is attached.
    for (const call of release.calls) this.note("p041AuthoredAbsentReceiver",release.script+"/"+call.method);
  }

  private p031EarlyOperandAbsent(main:MovieClip, name:string):boolean {
    return storedSlotAbsent(main,name) && storedSlotAbsent(this.Global,name) && main.childByName(name) === null;
  }

  runP031EarlyBoardRelease(actor:DisplayObject,point:readonly[number,number],validatedDataSha256:string|null,
    release:()=>SourcePointerOutcome):SourcePointerOutcome|null {
    if (activeP031EarlyReleases.has(this) || this.pressed !== actor || !this.mouse.down || !(actor instanceof ButtonObj) ||
        this.page.placement.animationId !== "shared-nms002-l03-p031" ||
        this.page.source.sha256 !== "cacadbc6e318a8b6e95f8cfd8a02ce343a007cbb15f93db93693b1ebfc12e9c9" ||
        this.page.source.swfVersion !== 6 || this.page.source.bytes !== 285828 || validatedDataSha256 !== P031_EARLY_BOARD_DATUM_SHA) return null;
    const button = p031EarlyButtons.find(role=>actor.charId===role.id&&actor.depth===role.depth&&actor.name===role.name);
    const page = this.page_, main = page.children.get(2);
    if (!button || page.frame !== 6 || page.playing || page.def !== this.page.root ||
        !(main instanceof MovieClip) || main.charId !== 191 || main.name !== "animation" || main.ratio !== 5 ||
        main.def !== this.page.dictionary[191] || main.parentClip !== page || main.rt !== this || main.frame !== 20 || !main.playing ||
        main.children.get(button.depth) !== actor || actor.parentClip !== main || actor.rt !== this || actor.def !== this.page.dictionary[button.id] ||
        actor.removed || !actor.ancestorsVisible() ||
        !this.p031EarlyOperandAbsent(main,button.operand) || main.childByName("Mc_SwapDepth") !== null ||
        this.errors.length || Object.values(this.missing).some(operations=>operations.size) ||
        actor.def.conds.filter((condition:{b0:number})=>(condition.b0&8)!==0).length !== 1 ||
        !actor.def.conds.some((condition:{b0:number;b1:number;script:string})=>
          condition.b0===8&&condition.b1===0&&condition.script===button.script) ||
        !this.hitTestFn?.(actor,...point) || this.topClickableAt(...point) !== actor) return null;

    const missingName = button.operation === "CallFunction" ? "doGetRndQuest" : "swapDepths";
    const state:P031EarlyRelease = {main,button,missingName,collecting:false,intercepted:false,completed:false};
    const tick = this.tickCount, previousHostCalls = this.hostLog.length;
    const help = main.children.get(24), helpWasEnabled = help?.get("enabled");
    activeP031EarlyReleases.set(this,state);
    let accepted = false;
    try {
      const outcome = release();
      const marker = main.childByName("Mc_SwapDepth");
      const expectedEffect = button.id === 48 ?
        marker instanceof MovieClip && marker.parentClip === main && marker.depth === DYNAMIC_DEPTH+5001 &&
          main.children.get(24) === actor && actor.get("enabled") === false :
        marker === null && main.children.get(24) === help && help?.get("enabled") === helpWasEnabled;
      accepted = state.intercepted && state.completed && outcome.releaseBranchExecuted && outcome.hitTestPerformed &&
        !outcome.releaseOutsideBranchExecuted && outcome.sourceActionAttempts === 1 && !outcome.scriptOverflow &&
        outcome.sourceActionScripts[0] === button.script && this.tickCount === tick && this.page_ === page &&
        page.children.get(2) === main && main.children.get(button.depth) === actor && !actor.removed &&
        outcome.target?.characterId === button.id && outcome.target?.depth === button.depth &&
        main.frame === 20 && main.playing && !this.errors.length &&
        !Object.values(this.missing).some(operations=>operations.size) && this.hostLog.length === previousHostCalls &&
        this.p031EarlyOperandAbsent(main,button.operand) && expectedEffect;
      if (!accepted) return outcome;
      const audit:P031AuthoredAbsentCall = {actorCharacterId:button.id,actorDepth:button.depth,sourceFrame:20,
        sourceActionSha256:button.actionSha,script:button.script,operation:button.operation,name:missingName,
        resolvedValue:"undefined",returned:"undefined"};
      this.note("p031AuthoredAbsentCall",button.script+"/"+missingName);
      return Object.freeze({...outcome,p031AuthoredAbsentCall:Object.freeze(audit)});
    } finally {
      activeP031EarlyReleases.delete(this);
      if (!accepted && state.intercepted) this.noteMissingCall(button.missingReceiver,missingName);
    }
  }

  runDatL03P027WrongRelease(drag: {clip: DisplayObject; tx: number; ty: number}, validatedDataSha256: string,
    release: () => SourcePointerOutcome): SourcePointerOutcome | null {
    const actor = drag.clip, name = datL03P027UnqualifiedLock;
    if (datL03P027WrongReleases.has(this) || this.pressed !== actor || this.drag?.clip !== actor ||
        !this.mouse.down || !(actor instanceof MovieClip) ||
        this.page.placement.animationId !== "shared-dat001-l03-p027" || this.page.source.sha256 !== "08c19aa2cf845baa6d41c25c336cf375fa0bda198a5b245242d3f1e14881c14a" ||
        this.page.source.swfVersion !== 6 || this.page.source.bytes !== 239911 ||
        validatedDataSha256 !== DAT_L03_P027_WRONG_DATUM_SHA) return null;
    const role = datL03P027WrongActors.find(item => actor.charId === item.character && actor.depth === item.depth && actor.name === item.name);
    const page = this.page_, main = page.children.get(2);
    if (!role || page.frame !== 6 || page.playing || page.removed || page.rt !== this || page.parentClip !== this.shell ||
        page.def !== this.page.root || !(main instanceof MovieClip) || main.charId !== 75 || main.name !== "animation" ||
        main.ratio !== 5 || main.parentClip !== page || main.def !== this.page.dictionary[75] || main.rt !== this || main.removed ||
        actor.parentClip !== main || main.children.get(role.depth) !== actor || actor.def !== this.page.dictionary[role.character] ||
        actor.rt !== this || !actor.sourceNameExplicit || actor.removed || !actor.ancestorsVisible() ||
        actor.get("enabled") === false || !storedSlotAbsent(actor, name) || actor.childByName(name) !== null ||
        !storedSlotAbsent(this.Global, name) ||
        actor.get("oX") !== drag.tx / 20 || actor.get("oY") !== drag.ty / 20 ||
        this.errors.length || Object.values(this.missing).some(items => items.size)) return null;

    const early = role.depth === 44, frame = main.frame, tick = this.tickCount;
    const score = this.Global.get("quizDragCount"), quiz = this.Global.get("quizSection");
    const popup = main.children.get(70), coach = main.children.get(68);
    const targetName = "Tar_" + role.name.slice(-1), expectedTarget = main.childByName(targetName);
    const siblings = early ? [] : datL03P027HeldSources.map(([, depth]) => main.children.get(depth));
    const expectedEnabled = actor.get("enabled"), states = siblings.map(clip => clip?.get("enabled"));
    const actions = actor.clipActions ?? [];
    if (actions.length !== 2 || actions[0]?.flags !== 1024 ||
        actions[0]?.script !== role.script.replace("_release_releaseOutside", "_press") ||
        actions[1]?.flags !== 6144 || actions[1]?.script !== role.script ||
        (early ? frame < 197 || frame >= 276 || !main.playing || actor.ratio !== 196 || quiz === true || score !== undefined ||
          main.childByName("Pop_up_1") !== null || expectedTarget !== null || !storedSlotAbsent(main, name) || main.childByName(name) !== null
        : frame !== 327 || main.playing || actor.ratio !== 326 || quiz !== true ||
          !Number.isInteger(score) || score < 0 || score > 4 || !(main.get(name) instanceof ASFunction) ||
          !expectedTarget || !(popup instanceof MovieClip) || popup.charId !== 73 || popup.name !== "Pop_up_1" ||
          popup.def !== this.page.dictionary[73] || popup.parentClip !== main || popup.removed || popup.visible ||
          !(coach instanceof MovieClip) || coach.charId !== 60 || coach.name !== "Coach_audio_2" ||
          coach.def !== this.page.dictionary[60] || coach.parentClip !== main || coach.removed ||
          siblings.some((clip, i) => {
            const [character, depth, sourceName] = datL03P027HeldSources[i];
            return !(clip instanceof MovieClip) || clip.charId !== character || clip.depth !== depth || clip.name !== sourceName ||
              clip.parentClip !== main || clip.def !== this.page.dictionary[character] || clip.removed;
          }))) return null;

    const previousCalls = this.hostLog.length;
    const coachFrame = coach instanceof MovieClip ? coach.frame : null, coachPlaying = coach instanceof MovieClip ? coach.playing : null;
    const actorBefore = sourceObjectFacts(actor), parentBefore = sourceObjectFacts(main);
    const state: DatL03P027WrongRelease = {actor, script: role.script, collecting: false, runs: 0, calls: 0, completed: false, unresolved: false};
    datL03P027WrongReleases.set(this, state);
    try {
      const outcome = release();
      const stop = this.hostLog[previousCalls], wrong = this.hostLog[previousCalls + 1];
      const authoredWrong = this.hostLog.length === previousCalls + 2 &&
        stop?.length === 2 && stop[0] === tick && stop[1] === "stopDrag" &&
        wrong?.length === 2 && wrong[0] === tick && wrong[1] === "shell.showWrongFeed";
      const localEffects = early ? main.childByName("Pop_up_1") === null && main.childByName(targetName) === null
        : popup instanceof MovieClip && main.children.get(70) === popup && !popup.removed &&
          popup.frame === 2 && popup.visible && popup.playing &&
          coach instanceof MovieClip && main.children.get(68) === coach && !coach.removed &&
          coach.frame === coachFrame && coach.playing === coachPlaying &&
          siblings.every((clip, i) => clip && main.children.get(clip.depth) === clip && !clip.removed && clip.get("enabled") === states[i]);
      if (!state.completed || !state.unresolved || state.runs !== 1 || state.calls !== 1 || !authoredWrong || !localEffects ||
          outcome.phase !== "release" || !outcome.hitTestPerformed || !outcome.eventHandlerAttempted ||
          outcome.releaseBranchExecuted === outcome.releaseOutsideBranchExecuted || outcome.sourceActionAttempts !== 0 || outcome.scriptOverflow ||
          this.drag || this.pressed || this.mouse.down || actor.m.tx !== drag.tx || actor.m.ty !== drag.ty ||
          actor.get("tempMcName") !== targetName || actor.get("enabled") !== expectedEnabled ||
          (expectedTarget && this.dropTarget === expectedTarget.slashPath()) ||
          this.tickCount !== tick || this.page_ !== page || page.children.get(2) !== main ||
          main.frame !== frame || main.playing !== early || main.children.get(role.depth) !== actor || actor.removed ||
          this.Global.get("quizDragCount") !== score || this.Global.get("quizSection") !== quiz ||
          this.errors.length || this.missing.shell.size || this.missing.builtin.size ||
          this.missing.content.size !== 1 || this.missing.content.get(name) !== 1 ||
          typeof actorBefore?.objectId !== "string" || typeof parentBefore?.objectId !== "string" ||
          outcome.target?.objectId !== actorBefore.objectId || outcome.target.parentId !== parentBefore.objectId ||
          !storedSlotAbsent(actor, name) || actor.childByName(name) !== null || !storedSlotAbsent(this.Global, name)) return outcome;

      this.missing.content.delete(name);
      const audit: DatL03P027AuthoredAbsentCall = {
        actorCharacterId: role.character, actorDepth: role.depth, actorObjectId: actorBefore.objectId,
        parentObjectId: parentBefore.objectId, sourceFrame: frame, sourceActionSha256: role.actionSha, script: role.script,
        operation: "CallFunction", name, resolvedValue: "undefined", returned: "undefined",
      };
      return Object.freeze({...outcome, datL03P027AuthoredAbsentCall: Object.freeze(audit)});
    } finally {
      datL03P027WrongReleases.delete(this);
    }
  }


  runGeoL01P049FirstClose(actor:DisplayObject,point:readonly[number,number],validatedDataSha256:string|null,
    release:()=>SourcePointerOutcome):SourcePointerOutcome|null {
    if (activeP049FirstCloseReleases.has(this) || !this.mouse.down || this.pressed !== actor || !(actor instanceof ButtonObj) ||
        this.page.placement.animationId !== "shared-geo001-l01-p049" ||
        this.page.source.sha256 !== "d6d7f5b4da5d5a22cf1f4be1642af730de9bc8987ea84c5547e65a65d67f89ed" ||
        this.page.source.swfVersion !== 6 || this.page.source.bytes !== 1109044 ||
        validatedDataSha256 !== GEO_L01_P049_FIRST_CLOSE_DATUM_SHA) return null;

    const page=this.page_,main=page.children.get(4),popup=main instanceof MovieClip?main.children.get(122):null;
    if (page.frame !== 6 || page.playing || page.removed || page.def !== this.page.root || page.parentClip !== this.shell ||
        !(main instanceof MovieClip) || main.charId !== 408 || main.name !== "animation" || main.ratio !== 5 ||
        main.def !== this.page.dictionary[408] || main.parentClip !== page || main.rt !== this || main.removed ||
        main.frame !== 968 || main.playing || this.Global.get("quizSection") !== true || this.Global.get("score") !== 0 ||
        main.get("opt_try") !== 0 || !(popup instanceof MovieClip) || popup.name !== "wrong" || popup.charId !== 196 ||
        popup.depth !== 122 || popup.def !== this.page.dictionary[196] || popup.parentClip !== main || popup.rt !== this ||
        popup.frame !== 2 || popup.playing || popup.removed || !popup.visible ||
        actor.charId !== 188 || actor.depth !== 2 || actor.sourceNameExplicit || actor.def !== this.page.dictionary[188] ||
        actor.parentClip !== popup || popup.children.get(2) !== actor || actor.rt !== this || actor.removed || !actor.ancestorsVisible() ||
        !storedSlotAbsent(main,"disableButton") || main.childByName("disableButton") !== null ||
        this.errors.length || Object.values(this.missing).some(operations=>operations.size) ||
        actor.def.conds.filter((condition:{b0:number})=>(condition.b0&8)!==0).length !== 1 ||
        !actor.def.conds.some((condition:{b0:number;b1:number;script:string})=>
          condition.b0===8&&condition.b1===0&&condition.script===p049FirstCloseScript) ||
        !this.hitTestFn?.(actor,...point) || this.topClickableAt(...point) !== actor) return null;

    const state:P049FirstCloseRelease={main,popup,collecting:false,completed:false,runs:0,calls:0,missRecorded:false};
    const tick=this.tickCount,hostCalls=this.hostLog.length,receiver=sourceObjectFacts(main),parent=sourceObjectFacts(popup);
    activeP049FirstCloseReleases.set(this,state);
    try {
      const outcome=release();
      if (!state.completed || !state.missRecorded || state.runs!==1 || state.calls!==1 || this.tickCount!==tick ||
          outcome.phase!=="release" || !outcome.releaseBranchExecuted || !outcome.hitTestPerformed ||
          outcome.releaseOutsideBranchExecuted || outcome.sourceActionAttempts!==1 || outcome.scriptOverflow ||
          outcome.sourceActionScripts[0]!==p049FirstCloseScript || outcome.target?.characterId!==188 || outcome.target?.depth!==2 ||
          this.page_!==page || page.children.get(4)!==main || main.frame!==968 || !main.playing ||
          main.children.get(122)!==popup || popup.children.get(2)!==actor || popup.frame!==2 || popup.visible ||
          popup.removed || actor.removed || this.Global.get("quizSection")!==false || this.Global.get("score")!==0 ||
          this.errors.length || this.hostLog.length!==hostCalls || this.missing.shell.size || this.missing.builtin.size ||
          this.missing.content.size!==1 || this.missing.content.get("disableButton")!==1 ||
          !storedSlotAbsent(main,"disableButton") || main.childByName("disableButton")!==null ||
          typeof receiver?.objectId!=="string" || typeof parent?.objectId!=="string" || outcome.target.parentId!==parent.objectId) return outcome;
      this.missing.content.delete("disableButton");
      const audit:GeoL01P049AuthoredAbsentCall={actorCharacterId:188,actorDepth:2,sourceFrame:968,
        popupObjectId:parent.objectId,receiverObjectId:receiver.objectId,sourceActionSha256:"6ae2588d5e96d7cbb5fde6e71a4b613bc82f6abe4522fa24a12d180e769b56b4",
        script:p049FirstCloseScript,operation:"CallMethod",name:"disableButton",resolvedValue:"undefined",returned:"undefined"};
      return Object.freeze({...outcome,geoL01P049AuthoredAbsentCall:Object.freeze(audit)});
    } finally {
      activeP049FirstCloseReleases.delete(this);
    }
  }

  // ---- script execution (compiled TypeScript, or the reference interpreter)
  timelineCtx(clip: any): Ctx { return { scope: [this.Global, "TARGET"], target: clip, origTarget: clip, thisObj: undefined, regs: [undefined, undefined, undefined, undefined], pool: null, fn: null }; }
  // The same #201, depth, transform and release are named BtnStart at
  // frame 3. Frame 5 omits the name, but both popup handlers still use it.
  private algL7PopupStart(clip: unknown, script: string) {
    if ((script !== "button195_release" && script !== "button17_release") ||
        this.page.placement.animationId !== "shared-alg001-l07-p052" ||
        this.page.source.sha256 !== "ec2a84931df2f7280466e0dac5cbe6c9e636b6700a35696bacb03baf5a4a905d" ||
        this.mouse.down || this.pressed || !this.page_ || this.page_.frame !== 6) return;
    const main = this.page_.children.get(3);
    if (!(main instanceof MovieClip) || main.charId !== 303 || main.name !== "animation" ||
        main.def !== this.page.dictionary[303] || main.removed || main.frame !== 5 || main.playing ||
        !storedSlotAbsent(main, "BtnStart") || main.childByName("BtnStart")) return;
    const open = script === "button195_release";
    const popup = main.children.get(259);
    if (!(popup instanceof MovieClip) || popup.charId !== 21 || popup.name !== "Mc_Popup" ||
        popup.def !== this.page.dictionary[21] || popup.removed || popup.visible === open) return;
    const parent = open ? main : popup;
    const actor = parent.children.get(open ? 10 : 2);
    if (clip !== parent || !(actor instanceof ButtonObj) || actor !== this.focus ||
        actor.charId !== (open ? 195 : 17) || actor.def !== this.page.dictionary[actor.charId] ||
        actor.removed || !actor.visible || !actor.ancestorsVisible() || actor.def.conds?.length !== 1 ||
        actor.def.conds[0].script !== script || actor.def.conds[0].b0 !== 8 || actor.def.conds[0].b1 !== 0) return;
    const start = main.children.get(239);
    if (!(start instanceof ButtonObj) || start.parentClip !== main || start.charId !== 201 ||
        start.def !== this.page.dictionary[201] || start.removed || start.sourceNameExplicit ||
        start.def.conds?.length !== 1 || start.def.conds[0].script !== "button201_release" ||
        start.def.conds[0].b0 !== 8 || start.def.conds[0].b1 !== 0) return;
    // Only the five authored PlaceObject transforms at the relevant depths.
    const placed = (m: Matrix, x: number, y: number, a = 1, d = 1) =>
      m.tx === x && m.ty === y && m.a === a && m.d === d && m.b === 0 && m.c === 0;
    if (main.parentClip !== this.page_ || main.depth !== 3 || !placed(main.m, 8248, 5666) ||
        popup.parentClip !== main || popup.depth !== 259 || !placed(popup.m, 7445, -6071, 1.00008) ||
        actor.parentClip !== parent || actor.depth !== (open ? 10 : 2) ||
        !(open ? placed(actor.m, -5169, 3600) : placed(actor.m, -618, 2957, 1, 1.00221)) ||
        start.depth !== 239 || !placed(start.m, -1891, 3600)) return;
    return {main, start};
  }
  // The P019 slider scripts use SetTarget("..") inside the two frame-231
  // controls. Limit the parent step to the authored bar and its live children.
  override resolvePath(ctx: Ctx, path: string): any {
    const child = ctx.target;
    if (path === ".." && this.page.placement.animationId === "shared-alg001-l07-p019" &&
        this.page.source.sha256 === "552d717caa67ee6bb7ae787a8b60713df48dd9a271168b93cc15cd9b0c4051c4" &&
        child instanceof MovieClip && !child.removed && child.def === this.page.dictionary[child.charId]) {
      const bar = child.parentClip, lane = bar?.parentClip, main = lane?.parentClip;
      if (bar instanceof MovieClip && bar.name === "sliderBar" && bar.depth === 2 && !bar.removed &&
          bar.children.get(child.depth) === child && bar.def === this.page.dictionary[bar.charId] &&
          lane instanceof MovieClip && !lane.removed && lane.children.get(2) === bar &&
          lane.def === this.page.dictionary[lane.charId] && main instanceof MovieClip && !main.removed &&
          main.charId === 101 && main.frame === 231 && main.def === this.page.dictionary[101] &&
          main.children.get(lane.depth) === lane && this.page_?.children.get(2) === main) {
        if (lane.charId === 94 && lane.depth === 91 && bar.charId === 93 &&
            ((child.charId === 89 && child.depth === 1) || (child.charId === 14 && child.depth === 7))) return bar;
        if (lane.charId === 99 && lane.depth === 94 && bar.charId === 98 &&
            child.charId === 11 && child.depth === 5) return bar;
      }
    }
    return super.resolvePath(ctx, path);
  }
  runScript(clip: any, name: string): void {
    // The graph uses a numeric timeline c. The authored formula also writes
    // _global.c as display text. Keep the first unqualified assignment local
    // so DrawPlot reads the number even after the formula has been formatted.
    if (name === "sprite101_frame231" && this.page.placement.animationId === "shared-alg001-l07-p019" &&
        this.page.source.sha256 === "552d717caa67ee6bb7ae787a8b60713df48dd9a271168b93cc15cd9b0c4051c4" &&
        clip instanceof MovieClip && clip.charId === 101 && clip.depth === 2 && clip.frame === 231 &&
        clip.def === this.page.dictionary[101] && clip.parentClip === this.page_ &&
        this.page_?.childByName("animation") === clip && !clip.hasOwn("c")) {
      clip.define("c", undefined);
    }
    const p027 = datL03P027WrongReleases.get(this), wasWrongCollecting = p027?.collecting === true;
    const wrongCollecting = Boolean(p027 && clip === p027.actor && name === p027.script && ++p027.runs === 1);
    if (p027) p027.collecting = wrongCollecting;
    const p049=activeP049FirstCloseReleases.get(this), wasP049Collecting=p049?.collecting===true;
    const p049Collecting=Boolean(p049&&!wasP049Collecting&&clip===p049.popup&&name===p049FirstCloseScript&&++p049.runs===1);
    if (p049) p049.collecting=p049Collecting;
    const p031=activeP031EarlyReleases.get(this), wasEarlyCollecting=p031?.collecting===true;
    const earlyCollecting=Boolean(p031&&!wasEarlyCollecting&&clip===p031.main&&name===p031.button.script);
    if (p031) p031.collecting=earlyCollecting;
    const p041=activeP041PaletteReleases.get(this),wasCollecting=p041?.collecting===true;
    const collecting=Boolean(p041&&!wasCollecting&&clip===p041.actor&&name===p041.script&&++p041.runs===1);
    if (p041) p041.collecting=collecting;
    let scriptCompleted=false;
    const receiver = name === "sprite1180_frame569" && clip instanceof MovieClip &&
      p055FinaleActionIndex(clip, clip.frame) >= 0 ? clip.children.get(147) : null;
    const alias = receiver instanceof MovieClip && receiver.charId === 1179 && receiver.parentClip === clip &&
      receiver.def === this.page.dictionary[1179] && receiver.frame === 1 && receiver.bornTick === this.tickCount &&
      !receiver.removed && !receiver.sourceNameExplicit && clip.getLocal("Mc_Final", clip) === NOTFOUND;
    const popupStart = this.algL7PopupStart(clip, name);
    if (popupStart) popupStart.main.define("BtnStart", popupStart.start, { dontEnum: true });
    if (alias) clip.define("Mc_Final", receiver, { dontEnum: true });
    // This release alone addresses the embedded panel as _root.calculator.
    // Keep any real shell binding and let the original five assignments run.
    const p039 = name==="button326_release" ? p039Actions.get(this) : undefined;
    const embedded = p039?.kind==="reset" && p039.title===clip &&
      storedSlotAbsent(this.shell,"calculator") && !this.shell.childByName("calculator") ? p039.panel : null;
    if (embedded) this.shell.define("calculator",embedded,{dontEnum:true});
    try {
      const ctx = this.timelineCtx(clip);
      const compiled = this.scripts?.[name];
      if (compiled) { compiled(this.helpers.scope(ctx), this.helpers.wrap(clip)); scriptCompleted=true; return; }
      const bc = this.bytecode?.[name];
      if (bc) { this.exec(bc, ctx, this.version); scriptCompleted=true; return; }
      this.note("missingScript", name);
    } finally {
      if (embedded) this.shell.delete("calculator");
      if (name === "sprite94_f1_sliderBar_enterFrame" || name === "sprite99_f1_sliderBar_enterFrame") {
        const cancelled = cancelledAlg019Bars.get(clip);
        if (cancelled) {
          cancelledAlg019Bars.delete(clip);
          if (scriptCompleted && this.drag?.clip !== cancelled && this.pressed !== cancelled.children.get(1) &&
              alg019Parent(this,cancelled,false) === clip) clearAlg019DragBit(clip);
        }
      }
      if (popupStart) popupStart.main.delete("BtnStart");
      if (alias) clip.delete("Mc_Final");
      if (p027) {
        if (wrongCollecting) p027.completed = scriptCompleted;
        p027.collecting = wasWrongCollecting;
      }
      if (p049) {
        if (p049Collecting) p049.completed=scriptCompleted;
        p049.collecting=wasP049Collecting;
      }
      if (p031) {
        if (earlyCollecting) p031.completed=scriptCompleted;
        p031.collecting=wasEarlyCollecting;
      }
      if (p041) {
        if (collecting) this.finishP041PaletteScript(p041,scriptCompleted);
        p041.collecting=wasCollecting;
      }
    }
  }
  queueScript(clip: any, name: string): void { this.queue.push({ clip, script: name }); }
  queueEvent(clip: any, ev: string): void { this.queue.push({ clip, ev }); }
  bindNmsL10P039CaptionFrames(dataSha256: string): void {
    boundP039CaptionPages.delete(this);
    const data = this.page;
    if (dataSha256 === NMS_L10_P039_DATA &&
        data.placement.animationId === "shared-nms002-l10-p039" &&
        data.source.sha256 === "98b376d40505af013b450966b7173751d3d4b089ceb03a91112a51e80f6d9306" &&
        data.source.swfVersion === 6 && data.source.bytes === 947042) {
      boundP039CaptionPages.set(this, {data, root: this.page_});
    }
  }
  bindDatL05P004Caption(hash:string,measure?:P004Measure):void {
    datP004Pages.delete(this);
    if (this.page.placement.animationId==="shared-dat001-l05-p004" &&
        this.page.source.sha256==="0dcb4f42929f51a9d2c519bba7d3ebbbe4f16d8d66d68ce3001c2d9408fb7bd8" &&
        this.page.source.swfVersion===6 && this.page.source.bytes===1506967 &&
        hash==="e189fcaaaf734ed7be7aa703b0f5b4b34f881803d38a5921636ddbf70e576241")
      datP004Pages.set(this,{root:this.page_,measure});
  }
  // Called only by the existing cancellation path. Retire the exact component
  // interaction without dispatching a release, changing a score or moving a clock.
  cancelDatL05P004Scroll():void {
    const o=this.pressed;
    if (!this.mouse.down || !(o instanceof MovieClip) || o.removed ||
        !datP004Pages.has(this) || ![34,79,82,54].includes(o.charId)) return;
    const left=p004Left.delete(o),bar=o.parentClip;
    if (!(bar instanceof MovieClip) || bar.charId!==83 || bar.children.get(o.depth)!==o ||
        o.def!==this.page.dictionary[o.charId] || o.get("controller")!==bar) return;
    const field=bar.get("textField");
    if (!(field instanceof TextFieldObj) || p004State(field)?.bar!==bar) return;
    const thumb=o.charId===54;
    const name=thumb?"scrollThumb_mc":o.charId===82?"scrollTrack_mc":o.charId===79?"downArrow_mc":"upArrow_mc";
    const stop=bar.get(thumb?"stopDragThumb":"stopScrolling");
    if (o.name!==name || bar.childByName(name)!==o || !(stop instanceof ASFunction) ||
        o.get(thumb?"onReleaseOutside":"onDragOut")!==stop) return;
    if (!thumb) {
      const id=bar.props.get(this.k("scrolling"))?.v,iv=this.intervals.get(id);
      if (left || !iv || iv.obj!==bar || iv.method!=="scrollInterval" || ![35,500].includes(iv.period)) return;
    } else if (o.get("onMouseMove")!==bar.get("dragThumb")) return;
    // stopScrolling and stopDragThumb are the SWF's non-grading cleanup methods.
    this.safe(()=>this.callFn(stop,o,[]));
  }
  readDatL05P004Caption(){
    const state=datP004Pages.get(this);
    return state && state.root===this.page_ && !state.root.removed ? state.receipt : undefined;
  }

  bindGeoL11P019Initialization(dataSha256: string): void {
    geoL11P019Initializations.delete(this);
    if (this.page.placement.animationId === "shared-geo001-l11-p019" &&
        this.page.source.sha256 === "b9f5c73e37719276f3283e687d0a1945c70088c997bd20024380363dc2ee09ec" &&
        this.page.source.swfVersion === 6 && this.page.source.bytes === 99190 &&
        dataSha256 === "2af142e756427d42c71eeee2eb19b6a1b492388d3abbeff9adc2e1689044919e") {
      geoL11P019Initializations.set(this,{page:this.page_});
    }
  }

  readGeoL11P019Initialization(): GeoL11P019Initialization | undefined {
    const scope = geoL11P019Initializations.get(this);
    return scope && scope.page === this.page_ && !scope.page.removed ? scope.audit : undefined;
  }

  private runGeoL11P019PanelInit(scope:GeoL11P019InitializationScope,panel:MovieClip,main:MovieClip): void {
    const script = "sprite113_frame1";
    const calls:GeoL11P019InitialMethod[] = [];
    const tick = this.tickCount, hostCalls = this.hostLog.length;
    // The six authored text fields are already on stage before the first panel script.
    // Seed only names that have no binding yet. Existing values survive re-entry.
    const initialFields = [[main,54,93,"AInput"],[panel,2,95,"AInput"],[panel,7,99,"YInput_1"],
      [panel,8,100,"YInput"],[panel,9,101,"XInput_1"],[panel,10,102,"XInput"]] as const;
    for (const [parent,depth,charId,name] of initialFields) {
      const field = parent.children.get(depth);
      if (field instanceof TextFieldObj && field.charId === charId && field.def === this.page.dictionary[charId] &&
          field.variable === name && field.textValue === field.def.initialText &&
          this.getVariable(field.ctx(),name) === undefined) field.pushToVariable();
    }
    scope.frame = {main,panel,calls};
    try { this.runScript(panel,script); }
    finally { scope.frame = undefined; }
    // AVM has already executed the two real lookups and returned undefined.
    // Keep every original missing entry unless the complete authored frame matches.
    if (calls.length !== 2 || this.tickCount !== tick || this.hostLog.length !== hostCalls || this.errors.length ||
        this.page_ !== scope.page || this.page_.children.get(2) !== main || main.children.get(59) !== panel ||
        main.frame !== 262 || !main.playing || panel.frame !== 1 || panel.playing || panel.removed ||
        this.missing.shell.size || this.missing.builtin.size || this.missing.content.size !== 2 ||
        !calls.every(name=>this.missing.content.get(name)===1)) return;
    for (const name of calls) this.missing.content.delete(name);
    scope.audit = Object.freeze({main,panel,tick,calls:Object.freeze(calls)});
  }

  runQueue(geoL11P019Main?:MovieClip): void {
    let guard = 0;
    while (this.queue.length) {
      if (++guard > 20000) { this.recordError(new Error("action queue runaway")); this.queue.length = 0; break; }
      const item = this.queue.shift();
      if (item.clip.removed) continue;
      if (item.script) this.safe(() => {
        const panel = item.clip, scope = geoL11P019Main && geoL11P019Initializations.get(this);
        if (geoL11P019Main && scope && scope.page === this.page_ && !scope.frame && !scope.audit &&
            item.script === "sprite113_frame1" && panel instanceof MovieClip && panel.charId === 113 &&
            panel.def === this.page.dictionary[113] && panel.name === "RotatePanel" && panel.depth === 59 &&
            panel.parentClip === geoL11P019Main && geoL11P019Main.children.get(59) === panel && panel.rt === this &&
            panel.frame === 1 && panel.bornTick === this.tickCount && geoL11P019Main.frame === 262 &&
            !this.errors.length && !Object.values(this.missing).some(operations=>operations.size)) {
          this.runGeoL11P019PanelInit(scope,panel,geoL11P019Main);
        } else this.runScript(panel,item.script);
      });
      else this.fireEvent(item.clip, item.ev);
    }
  }
  runInit(clip: any, t: any): void { if (this.initDone.has(t)) return; this.initDone.add(t); this.safe(() => this.runScript(clip, t.script)); }
  fireClipActions(clip: any, ev: string): boolean {
    const flag = CLIP_EVENTS[ev]; let fired = false;
    for (const ca of clip.clipActions || []) if (ca.flags & flag) { fired = true; this.safe(() => this.runScript(clip, ca.script)); }
    return fired;
  }
  fireEvent(obj: any, ev: string): boolean {
    if (obj.removed) return false; let fired = false;
    if (obj.isClip || obj.isButton) fired = this.fireClipActions(obj, ev) || fired;
    const h = HANDLER[ev];
    if (h) { const f = obj.get(h); if (f instanceof ASFunction) { fired = true; this.safe(() => this.callFn(f, obj, [])); } }
    return fired;
  }
  cancelAlg019Slider(handle: DisplayObject, dataSha256: string): void {
    if (dataSha256 !== "722606b61c6de3e1ebfbf31076c80cba10884ff26a4b563b59473b7971bdfdad" ||
        !(handle instanceof MovieClip) || !this.mouse.down || this.drag?.clip !== handle ||
        this.pressed !== handle.children.get(1)) return;
    const parent = alg019Parent(this,handle,false);
    if (parent?.charId === 101) clearAlg019DragBit(parent);
    else if (parent) cancelledAlg019Bars.set(parent,handle);
  }
  unloadTree(o: DisplayObject): void {
    if (o.charId===83 && o instanceof MovieClip) retireP004Repeat(this,o);
    if (this.drag?.clip === o && this.mouse.down && o instanceof MovieClip &&
        this.pressed === o.children.get(1) && this.page.placement.animationId === "shared-alg001-l07-p019") {
      const parent = alg019Parent(this,o,true);
      if (parent) {
        clearAlg019DragBit(parent);
        this.drag = null;
      }
    }
    o.removed = true;
    if (o instanceof MovieClip) { if (o.stream && this.audio) this.audio.streamStop(o); this.fireClipActions(o, "unload"); for (const c of o.children.values()) this.unloadTree(c); }
    if (o instanceof ButtonObj) for (const c of o.stateChildren) this.unloadTree(c);
    if (this.hover === o) this.hover = null;
  }
  allObjects(root: DisplayObject = this.shell, out: DisplayObject[] = []): DisplayObject[] {
    if (root.removed) return out; out.push(root);
    if (root instanceof MovieClip) for (const c of root.sortedChildren()) if (c.isClip || c.isButton || c.isText) this.allObjects(c, out);
    return out;
  }
  startSound(id: number, info: any, owner: any): void { const d = this.page.dictionary[id]; if (d?.src) { this.host("sound.event", [id]); this.audio?.playEvent(d.src, info, owner); } }

  tick(): void {
    this.presentationBoundary = false;
    this.streamClockHeld = false;
    this.tickCount++; this.timeMs += 1000 / this.page.stage.fps; this.frameAdvances = 0;
    if (this.pendingBegin && this.page_) {
      this.pendingBegin = false;
      if (this.page_.labelFrame("begin")) this.page_.gotoLabelCmd("begin", true); else this.page_.playCmd();
      this.frameAdvances++;
      // The authored begin-frame actions (including Stop) run before advancing it.
      this.runQueue();
    }
    const p019Page = geoL11P019Initializations.get(this)?.page;
    const p019 = p019Page && p019Page === this.page_ && this.page_.frame === 6 && !this.page_.playing &&
      this.page_.def === this.page.root && this.page_.parentClip === this.shell && this.page_.depth === 1 ?
      this.page_.children.get(2) : undefined;
    const geoL11P019Main = p019 instanceof MovieClip && p019.charId === 121 && p019.name === "animation" &&
      p019.def === this.page.dictionary[121] && p019.rt === this && p019.parentClip === this.page_ &&
      p019.depth === 2 && p019.frame === 261 && p019.playing && !p019.removed ? p019 : undefined;
    this.shell.advance();
    // A stream can hold the playhead while the player still asks for a tick.
    // That hold is not a source frame, so it must not move the published clock.
    if (this.frameAdvances === 0 && this.streamClockHeld) {
      this.tickCount--;
      this.timeMs -= 1000 / this.page.stage.fps;
      // Yield this frame budget so the audio clock can move before the next tick.
      this.presentationBoundary = true;
      return;
    }
    this.runQueue(geoL11P019Main);
    for (const c of this.allObjects()) if (c.isClip && !c.removed) this.fireEvent(c, "enterFrame");
    this.runQueue();
    for (const [id, iv] of [...this.intervals]) {
      let n = 0;
      while (this.intervals.has(id) && iv.next <= this.timeMs && n++ < 4) {
        iv.next += Math.max(10, iv.period);
        const f = iv.fn instanceof ASFunction ? iv.fn : iv.obj?.get(iv.method);
        if (f instanceof ASFunction) this.safe(() => this.callFn(f, iv.obj ?? undefined, iv.args)); else this.intervals.delete(id);
      }
    }
    this.runQueue();
    for (const c of this.allObjects()) if (c instanceof TextFieldObj) this.safe(() => c.pullFromVariable());
  }

  // ---- the HELP Math 1.0 course-shell adapter
  buildShell(): void {
    const mk = (parent: MovieClip, name: string, depth: number) => { const c = new MovieClip(this, this.MovieClipProto, { kind: "sprite", frameCount: 1, frames: [[]] }, parent, depth, name); c.frame = 1; c.playing = false; parent.children.set(depth, c); return c; };
    this.shell = new MovieClip(this, this.MovieClipProto, { kind: "sprite", frameCount: 1, frames: [[]] }, null, 0, ""); this.shell.frame = 1; this.shell.playing = false;
    SHELL_CLIPS.forEach((n, i) => mk(this.shell, n, 10 + i).visible = false);
    SHELL_TEXT.forEach((n, i) => { const t = new TextFieldObj(this, this.TextFieldProto, { kind: "edittext", initialText: "ON", variable: "" }, this.shell, 40 + i, n); t.asVisible = true; t.visible = false; this.shell.children.set(40 + i, t); });
    for (const n of ["back_mc", "next_mc", "replay_mc", "pause_mc", "play_mc", "nextani", "popup"]) {
      const c = this.shell.childByName(n)!;
      for (const m of ["gotoAndStop", "gotoAndPlay"]) c.define(m, this.nat((self, args) => this.host("shell.nav." + n, [this.toStr(args[0])])), { dontEnum: true });
    }
    this.Global.set("gSound", this.construct(this.Global.get("Sound"), []));
    this.Global.set("volLevel", 100);
    const pre = this.shell.childByName("InternalPreloader")!;
    pre.define("gotoAndPlay", this.nat((self, args) => { this.host("shell.preloader", [this.toStr(args[0])]); if (this.k(this.toStr(args[0])) === "jump_check") this.pendingBegin = true; }), { dontEnum: true });
    for (const fname of SHELL_FUNCTIONS) this.defineShellFunction(this.shell, fname);
  }
  /** The 1.0 shell used animation_mc.loadMovie(page): the page root replaces animation_mc. */
  loadPage(beforeQueue?: () => void): void {
    this.page_ = new MovieClip(this, this.MovieClipProto, this.page.root, this.shell, 1, "animation_mc", 0);
    this.shell.children.set(1, this.page_);
    // Child clips call _parent.enableButton(). That parent is the loaded page, which replaced animation_mc.
    this.defineShellFunction(this.page_, "enableButton");
    this.page_.frame = 1; this.page_.applyFrameTags(1, true);
    this.queueEvent(this.page_, "load");
    beforeQueue?.();
    this.runQueue();
  }

  /** Retire page-owned work while keeping this lesson's VM and source globals. */
  unloadPage(): void {
    const old = this.page_;
    if (old?.removed) return;
    if (old && !old.removed) {
      // Fire AS onUnload while its original page scripts/media are still bound.
      for (const object of this.allObjects(old)) {
        const handler = object.get("onUnload");
        if (handler instanceof ASFunction) this.safe(() => this.callFn(handler, object, []));
      }
      this.unloadTree(old);
    }
    this.shell.children.delete(1);
    // P041 attaches PaintToolMc to the shell at its own dynamic depth, not
    // under animation_mc. Do not carry that page-owned brush into P042.
    if (old && this.page.placement.animationId === "shared-geo001-l02-p041" &&
        this.page.source.sha256 === "5c099c97939b383a00c471e054bc395b13325c723064114e45c5d870904ef7ac" &&
        this.page.exports.PaintToolMc === 82) {
      for (const [depth, brush] of this.shell.children) {
        if (depth >= DYNAMIC_DEPTH && brush instanceof MovieClip && !brush.removed &&
            brush.parentClip === this.shell && brush.depth === depth && brush.name === "PaintToolMc_1" &&
            brush.charId === 82 && brush.def === this.page.dictionary[82]) this.shell.removeAtDepth(depth);
      }
    }
    this.audio?.stopAll();
    this.queue.length = 0; this.intervals.clear();
    this.mouseListeners.length = 0; this.keyListeners.length = 0;
    this.focus = null; this.hover = null; this.pressed = null; this.drag = null;
    this.keysDown.clear(); this.mouse.down = false; this.pendingBegin = false;
  }

  // ---- input (stage pixels)
  topClickableAt(x: number, y: number): DisplayObject | null {
    if (!this.hitTestFn) return null;
    const list = this.allObjects().filter((o) => this.isClickable(o));
    for (let i = list.length - 1; i >= 0; i--) if (this.hitTestFn(list[i], x, y)) return list[i];
    return null;
  }
  isClickable(o: DisplayObject): boolean {
    if (o === this.shell || o.removed || !o.ancestorsVisible() || o.get("enabled") === false) return false;
    if (o instanceof ButtonObj) return (o.def.conds || []).length > 0 || ["onRelease", "onPress", "onRollOver"].some((h) => o.get(h) instanceof ASFunction);
    if (o instanceof MovieClip) return (o.clipActions || []).some((ca: any) => ca.flags & (CLIP_EVENTS.press | CLIP_EVENTS.release | CLIP_EVENTS.rollOver)) || ["onRelease", "onPress", "onRollOver"].some((h) => o.get(h) instanceof ASFunction);
    return false;
  }
  private geoAngleButton(o: unknown, includeAxis = false) {
    if (!(o instanceof ButtonObj) || o !== this.pressed || o.removed || !this.mouse.down ||
        !((o.charId === 97 && o.depth === 3 && o.name === "ADown") ||
          (o.charId === 98 && o.depth === 5 && o.name === "AUp") ||
          (includeAxis && ((o.charId === 103 && o.depth === 11 && o.name === "YUp") ||
            (o.charId === 104 && o.depth === 13 && o.name === "XDown") ||
            (o.charId === 105 && o.depth === 15 && o.name === "XUp") ||
            (o.charId === 111 && o.depth === 24 && o.name === "YDown"))))) return;
    const scope = this.readGeoL11P019Initialization();
    if (!scope || scope.panel !== o.parentClip || scope.panel.children.get(o.depth) !== o ||
        scope.main.frame !== 263 || scope.main.playing || scope.panel.removed ||
        scope.main.children.get(59) !== scope.panel || scope.main !== this.page_.children.get(2)) return;
    const input = scope.main.children.get(54);
    const readout = scope.panel.children.get(2);
    if (!(input instanceof TextFieldObj) || !(readout instanceof TextFieldObj) ||
        input.charId !== 93 || readout.charId !== 95 ||
        input.variable !== "AInput" || readout.variable !== input.variable) return;
    return {main:scope.main, panel:scope.panel, input, readout};
  }
  buttonConds(o: any, bits: number, observed?:SourceActionTrace): void {
    if (!(o instanceof ButtonObj)) return;
    for (const c of o.def.conds || []) if (c.b0 & bits) {
      recordSourceAction(observed,c.script);
      this.safe(() => this.runScript(o.parentClip, c.script));
      // Each coordinate arrow invokes the authored CleanXY. Mirror a finite value it
      // wrote into the panel, including zero when the user had cleared the input.
      if (bits === 0x04 && /^button(?:97|98|103|104|105|111)_press$/.test(c.script)) {
        const active = this.geoAngleButton(o, true);
        if (active) {
          const angle = active.panel.get("AInput");
          if (typeof angle === "number" && Number.isFinite(angle)) {
            active.input.setLocalVirtual("text", String(angle));
            active.readout.pullFromVariable();
          }
        }
      }
    }
  }
  buttonSound(o: any, idx: number): void { const s = o?.def?.sounds?.[idx]; if (s) this.startSound(s.id, s.info, o); }
  pointerMove(x: number, y: number): void {
    this.mouse.x = x; this.mouse.y = y;
    if (this.drag) this.updateDrag();
    for (const c of this.allObjects()) if (c.isClip) this.fireClipActions(c, "mouseMove");
    const pressed = this.pressed;
    if (pressed) p004PointerBoundary(this,pressed,x,y);
    let notified: MovieClip | null = null;
    // AS2 components can install a clip-local mouse-move handler while pressed.
    // Unpressed clips retain the existing clip-action and Mouse listener paths.
    if (this.mouse.down && pressed instanceof MovieClip && !pressed.removed &&
        !this.mouseListeners.includes(pressed)) {
      const handler = pressed.get("onMouseMove");
      if (handler instanceof ASFunction) {
        notified = pressed;
        this.safe(() => this.callFn(handler, pressed, []));
      }
    }
    this.broadcast(this.mouseListeners, "onMouseMove", notified);
    const top = this.pressed && this.mouse.down ? this.pressed : this.topClickableAt(x, y);
    if (!this.mouse.down) {
      if (top !== this.hover) {
        if (this.hover) { this.buttonConds(this.hover, 0x02); this.fireEvent(this.hover, "rollOut"); if (this.hover instanceof ButtonObj) this.hover.setState("up"); this.buttonSound(this.hover, 0); }
        this.hover = top;
        if (top) { this.buttonConds(top, 0x01); this.fireEvent(top, "rollOver"); if (top instanceof ButtonObj) top.setState("over"); this.buttonSound(top, 1); }
      }
    }
    this.runQueue();
  }
  pointerDown(observe=false): SourcePointerOutcome|undefined {
    const tickBefore=this.tickCount,errorsBefore=this.errors.length,trace=observe?sourceActionTrace():undefined;let eventHandlerAttempted=false;
    this.mouse.down = true;
    for (const c of this.allObjects()) if (c.isClip) this.fireClipActions(c, "mouseDown");
    this.broadcast(this.mouseListeners, "onMouseDown");
    const o = this.topClickableAt(this.mouse.x, this.mouse.y); this.pressed = o;const target=observe?sourceObjectFacts(o):null,point=[this.mouse.x,this.mouse.y],hitTestPerformed=Boolean(o&&this.hitTestFn);
    if (o) { this.buttonConds(o, 0x04, trace); eventHandlerAttempted=this.fireEvent(o, "press"); if (o instanceof ButtonObj) o.setState("down"); this.buttonSound(o, 2); this.focus = o; }
    this.runQueue();
    return observe?sourcePointerOutcome(this,'press',target,tickBefore,errorsBefore,null,trace!,eventHandlerAttempted,point,hitTestPerformed):undefined;
  }
  pointerUp(observe=false): SourcePointerOutcome|undefined {
    const tickBefore=this.tickCount,errorsBefore=this.errors.length,trace=observe?sourceActionTrace():undefined;let eventHandlerAttempted=false,inside:boolean|null=null,hitTestPerformed=false;
    if (this.pressed instanceof MovieClip) {
      p004PointerBoundary(this,this.pressed,this.mouse.x,this.mouse.y);
      p004Left.delete(this.pressed);
    }
    this.mouse.down = false;
    for (const c of this.allObjects()) if (c.isClip) this.fireClipActions(c, "mouseUp");
    // The child reads the live _droptarget before the source calls stopDrag.
    if (this.drag) this.refreshGeoVertexDrop(this.drag.clip,true);
    this.queueBandUp();
    this.broadcast(this.mouseListeners, "onMouseUp");
    const o = this.pressed; this.pressed = null;const target=observe?sourceObjectFacts(o):null,point=[this.mouse.x,this.mouse.y];
    if (o && !o.removed) {
      hitTestPerformed=Boolean(this.hitTestFn);inside = this.hitTestFn ? this.hitTestFn(o, this.mouse.x, this.mouse.y) : true;
      if (inside) { this.buttonConds(o, 0x08, trace); eventHandlerAttempted=this.fireEvent(o, "release"); if (o instanceof ButtonObj) o.setState("over"); this.buttonSound(o, 3); }
      else { this.buttonConds(o, 0x40, trace); eventHandlerAttempted=this.fireEvent(o, "releaseOutside"); if (o instanceof ButtonObj) o.setState("up"); }
    }
    this.completeBandUp();
    this.runQueue();
    return observe?sourcePointerOutcome(this,'release',target,tickBefore,errorsBefore,inside,trace!,eventHandlerAttempted,point,hitTestPerformed,
      activeP041PaletteReleases.get(this)?.audit):undefined;
  }
  keyDown(code: number, ascii: number): void { this.keysDown.add(code); this.lastKey = { code, ascii }; for (const c of this.allObjects()) if (c.isClip) this.fireClipActions(c, "keyDown"); this.broadcast(this.keyListeners, "onKeyDown"); this.runQueue(); }
  /** Execute one original Button2 keyPress condition on the exact live calculator. */
  geoL6CalculatorKeyPress(dataSha256: string, key: number): boolean {
    if (!Number.isSafeInteger(key) || key <= 0 || key > 127) return false;
    const site = calculatorKeyboardSites.find(spec => spec.id === this.page.placement.animationId &&
      spec.source === this.page.source.sha256 && spec.data === dataSha256);
    if (!site) return false;
    const binding = "keys" in site ? site.keys.find(candidate => candidate.code === key) : undefined;
    if ("keys" in site && !binding) return false;
    const root = this.page_;
    if (!root || root.removed || root.rt !== this || root.parentClip !== this.shell || root.depth !== 1 || root.def !== this.page.root ||
        root.frame !== 6 || root.playing) return false;
    const main = root.children.get(site.mainDepth);
    if (!(main instanceof MovieClip) || main.charId !== site.main || main.name !== "animation" ||
        main.parentClip !== root || main.rt !== this || main.def !== this.page.dictionary[site.main] || main.frame < site.from || main.frame > site.to) return false;
    const outer = main.children.get(site.outerDepth);
    if (!(outer instanceof MovieClip) || outer.parentClip !== main || outer.rt !== this || outer.charId !== site.outer ||
        outer.name !== "calculator" || outer.def !== this.page.dictionary[site.outer]) return false;
    const calc = outer.children.get(site.innerDepth);
    if (!(calc instanceof MovieClip) || calc.parentClip !== outer || calc.rt !== this || calc.name !== "calc" ||
        calc.charId !== site.inner || calc.def !== this.page.dictionary[site.inner] || !calc.ancestorsVisible()) return false;
    for (let clip: DisplayObject | null = calc; clip; clip = clip.parentClip) {
      if (clip.cx[3] === 0 && clip.cx[7] === 0) return false;
    }

    const matches = calc.sortedChildren().flatMap(button => {
      if (!(button instanceof ButtonObj) || button.parentClip !== calc || button.rt !== this ||
          button.def !== this.page.dictionary[button.charId] || !this.isClickable(button) ||
          (button.cx[3] === 0 && button.cx[7] === 0) || (binding && button.charId !== binding.actor)) return [];
      const conditions: readonly {b1: number; script: string}[] = button.def.conds ?? [];
      return conditions.filter(condition => (condition.b1 >> 1) === key &&
        (!binding || condition.script === binding.script));
    });
    if (matches.length !== 1) return false;
    this.safe(() => this.runScript(calc, matches[0].script));
    this.runQueue();
    return true;
  }
  keyUp(code: number): void { this.keysDown.delete(code); for (const c of this.allObjects()) if (c.isClip) this.fireClipActions(c, "keyUp"); this.broadcast(this.keyListeners, "onKeyUp"); this.runQueue(); }
  broadcast(list: any[], method: string, notified: MovieClip | null = null): void {
    for (const listener of list) {
      if (listener === notified) continue;
      const handler = listener?.get?.(method);
      if (handler instanceof ASFunction) this.safe(() => this.callFn(handler, listener, []));
    }
  }
  startDragTarget(t: any, lock: boolean, rect: number[] | null): void {
    if (!t?.isDisplay) return; this.host("startDrag", [t]);
    const pm = t.parentClip ? t.parentClip.worldMatrix() : { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 };
    const [lx, ly] = apply(invert(pm), this.mouse.x * 20, this.mouse.y * 20);
    this.drag = { clip: t, lock, rect, dx: lock ? 0 : t.m.tx - lx, dy: lock ? 0 : t.m.ty - ly };
    this.refreshGeoVertexDrop(t);
  }
  updateDrag(): void {
    const { clip, rect, dx, dy } = this.drag; if (clip.removed) { this.drag = null; return; }
    const pm = clip.parentClip ? clip.parentClip.worldMatrix() : { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 };
    let [lx, ly] = apply(invert(pm), this.mouse.x * 20, this.mouse.y * 20); lx += dx; ly += dy;
    if (rect) { const minX = 20 * Math.min(rect[0], rect[2]), maxX = 20 * Math.max(rect[0], rect[2]), minY = 20 * Math.min(rect[1], rect[3]), maxY = 20 * Math.max(rect[1], rect[3]); lx = Math.max(minX, Math.min(maxX, lx)); ly = Math.max(minY, Math.min(maxY, ly)); }
    clip.m.tx = lx; clip.m.ty = ly; clip.scriptMoved = true;
    this.refreshGeoVertexDrop(clip);
  }
  // The two authored vertex handlers look up _droptarget before stopDrag.
  // Match the live handle and its original press, then use the same geometry as stopDrag.
  private isGeoBandVertex(clip: unknown): clip is MovieClip {
    if (!(clip instanceof MovieClip) || clip.removed || !/^rH[XY][1-9][0-9]*$/.test(clip.name)) return false;
    const button = clip.children.get(1), board = clip.parentClip, main = board?.parentClip;
    if (!(button instanceof ButtonObj) || button.removed || button.parentClip !== clip ||
        !board || board.removed || board.name !== "GeoBoardArea" ||
        board.children.get(clip.depth) !== clip || !main || main.parentClip !== this.page_ ||
        main.children.get(board.depth) !== board || main.removed || this.page_.removed ||
        this.page_.children.get(main.depth) !== main || clip.rtx !== this || button.rtx !== this ||
        [main,board,clip,button].some(o=>o.def!==this.page.dictionary[o.charId])) return false;
    const {placement, source} = this.page;
    const l5 = placement.animationId === "shared-geo001-l05-p041" &&
      source.sha256 === "470dc41693235c84f1859399983247f2a35c88e316baba068c0db7d6fad86500" &&
      main.charId === 498 && board.charId === 353 && clip.charId === 6 && button.charId === 5;
    const l11 = placement.animationId === "shared-geo001-l11-p042" &&
      source.sha256 === "cfe40dc31264d82af1cbdf9b2f0791ea2d6287cb8d86a647d18b4f7d2bc5352d" &&
      main.charId === 493 && board.charId === 307 && clip.charId === 8 && button.charId === 7;
    const actions=button.def.conds;
    if (source.swfVersion!==6 || button.depth!==1 || !Array.isArray(actions) || actions.length!==2 ||
        actions[0].b0!==4 || actions[0].b1!==0 || actions[0].script!=="button"+button.charId+"_press" ||
        actions[1].b0!==72 || actions[1].b1!==0 || actions[1].script!=="button"+button.charId+"_release_releaseOutside") return false;
    return (l5 && source.bytes===707294 && main.depth===2 && board.depth===173) ||
           (l11 && source.bytes===709871 && main.depth===4 && board.depth===347);
  }
  readGeoBandDrop(actor: DisplayObject): string {
    // Preserve the live value for a drag. Idle vertices read their own released target.
    // Untouched vertices expose no drop. Each original release script handles that case.
    if (!this.isGeoBandVertex(actor) || this.drag?.clip===actor) return this.dropTarget;
    return geoVertexTargets.get(actor) ?? "";
  }
  private refreshGeoVertexDrop(clip: unknown,release=false): void {
    if (!this.isGeoBandVertex(clip) || this.pressed!==clip.children.get(1) || this.drag?.clip!==clip) return;
    this.dropTarget = this.dragHitPath(clip);
    // A motion sample alone must not survive pointer cancellation or lost capture.
    if (!release) return;
    const board=clip.parentClip!,name=this.dropTarget.slice(this.dropTarget.lastIndexOf("/")+1);
    // Both source handlers explicitly accept Box_i or Mc_i for the same 121 indices.
    const cell=/^(Box|Mc)_([1-9]|[1-9][0-9]|1[01][0-9]|12[01])$/.exec(name);
    if (!cell) return;
    const target=board.childByName(name),index=Number(cell[2]);
    const expectedId=cell[1]==="Box" ? (board.charId===353?352:306) : (board.charId===353?229:183)+index;
    if (target instanceof MovieClip && !target.removed && target.parentClip===board &&
        target.charId===expectedId && target.def===this.page.dictionary[target.charId] &&
        target.slashPath()===this.dropTarget) geoVertexTargets.set(clip,this.dropTarget);
  }
  private completeBandUp(clip?: DisplayObject): void {
    const pending = geoBandPendingUp.get(this);
    if (!pending || (clip && clip !== pending.clip)) return;
    geoBandPendingUp.delete(this);
    if (!pending.clip.removed) pending.release();
  }
  private queueBandUp(): void {
    const band = this.drag?.clip;
    if (!band || !band.isClip || band.removed || !/^Band_[1-9][0-9]*$/.test(band.name) ||
        band.parentClip?.parentClip !== this.page_ || this.mouseListeners.includes(band)) return;
    const { placement, source } = this.page;
    if (!(placement.animationId === "shared-geo001-l05-p041" &&
          source.sha256 === "470dc41693235c84f1859399983247f2a35c88e316baba068c0db7d6fad86500" &&
          band.charId === 466 && band.parentClip.charId === 498) &&
        !(placement.animationId === "shared-geo001-l11-p042" &&
          source.sha256 === "cfe40dc31264d82af1cbdf9b2f0791ea2d6287cb8d86a647d18b4f7d2bc5352d" &&
          band.charId === 461 && band.parentClip.charId === 493)) return;
    const handler = band.get("onMouseUp");
    if (!(handler instanceof ASFunction)) return;
    this.dropTarget = this.dragHitPath(band);
    geoBandPendingUp.set(this, { clip: band, release: () => this.safe(() => this.callFn(handler, band, [])) });
  }
  private dragHitPath(d: DisplayObject): string {
    if (!this.hitTestFn) return "";
    const list = this.allObjects();
    for (let i = list.length - 1; i >= 0; i--) {
      const o = list[i];
      if (!o.isClip || o === d || o === this.shell || this.isAncestor(d, o)) continue;
      if (o.ancestorsVisible() && this.hitTestFn(o, this.mouse.x, this.mouse.y)) return o.slashPath();
    }
    return "";
  }
  stopDragAll(): void {
    if (this.drag) { const d = this.drag.clip; this.drag = null; this.dropTarget = this.dragHitPath(d); }
    this.host("stopDrag", []);
  }
  isAncestor(a: any, b: any): boolean { let o = b; while (o) { if (o === a) return true; o = o.parentClip; } return false; }

  // ---- headless exploration (used by the differential verifier)
  clickables(): DisplayObject[] { return this.allObjects().filter((o) => this.isClickable(o)); }
  click(o: any): void {
    const conds = (bits: number) => this.buttonConds(o, bits);
    conds(0x01); this.fireEvent(o, "rollOver"); this.runQueue();
    for (const c of this.allObjects()) if (c.isClip) this.fireClipActions(c, "mouseDown");
    this.broadcast(this.mouseListeners, "onMouseDown");
    conds(0x04); this.fireEvent(o, "press"); this.runQueue();
    for (const c of this.allObjects()) if (c.isClip) this.fireClipActions(c, "mouseUp");
    this.broadcast(this.mouseListeners, "onMouseUp");
    conds(0x08); this.fireEvent(o, "release"); this.runQueue();
    conds(0x02); this.fireEvent(o, "rollOut"); this.runQueue();
  }

  // ---- built-ins
  nat(fn: (this: AVM1, self: any, args: any[], f: ASFunction) => any, ctor?: (this: AVM1, args: any[], fn: ASFunction) => any): ASFunction { const f = new ASFunction(this, { name: "", params: [], native: fn }); if (ctor) f.ctor = ctor; return f; }
  installBuiltins(): void {
    const rt = this;
    this.ObjectProto = new ASObject(this, null); this.FunctionProto = new ASObject(this, this.ObjectProto);
    const G = this.Global = new ASObject(this, this.ObjectProto);
    const def = (o: ASObject, name: string, fn: (self: any, a: any[]) => any) => o.define(name, this.nat((self, a) => fn(self, a)), { dontEnum: true });
    const cls = (name: string, ctorFn?: (self: any, a: any[]) => any, protoParent: ASObject | null = this.ObjectProto, construct?: (a: any[]) => any): [ASFunction, ASObject] => {
      const f = this.nat((self, a) => (ctorFn ? ctorFn(self, a) : undefined), construct ? (a) => construct(a) : undefined);
      const proto = f.get("prototype"); proto.proto = protoParent; G.define(name, f, { dontEnum: true }); return [f, proto];
    };
    const [ObjectCtor] = cls("Object", (self, a) => (a[0] instanceof ASObject ? a[0] : new ASObject(rt, rt.ObjectProto)), null, (a) => (a[0] instanceof ASObject ? a[0] : new ASObject(rt, rt.ObjectProto)));
    ObjectCtor.define("prototype", this.ObjectProto, { dontEnum: true }); this.ObjectProto.define("constructor", ObjectCtor, { dontEnum: true });
    def(this.ObjectProto, "toString", (self) => (self instanceof ASObject ? self.toStringDefault() : rt.toStr(self)));
    def(this.ObjectProto, "valueOf", (self) => self);
    def(this.ObjectProto, "hasOwnProperty", (self, a) => self instanceof ASObject && self.hasOwn(rt.toStr(a[0])));
    def(this.ObjectProto, "isPropertyEnumerable", (self, a) => { const e = self?.props?.get(rt.k(a[0])); return !!e && !e.dontEnum; });
    def(this.ObjectProto, "isPrototypeOf", (self, a) => { let p = a[0]?.getProto?.(); while (p) { if (p === self) return true; p = p.getProto(); } return false; });
    def(this.ObjectProto, "addProperty", (self, a) => { if (!(self instanceof ASObject) || !(a[1] instanceof ASFunction)) return false; self.props.set(rt.k(a[0]), { n: rt.toStr(a[0]), getter: a[1], setter: a[2] instanceof ASFunction ? a[2] : null }); return true; });
    def(this.ObjectProto, "watch", (self, a) => { if (!(self instanceof ASObject) || !(a[1] instanceof ASFunction)) return false; (self.watchers ??= new Map()).set(rt.k(a[0]), { cb: a[1], data: a[2] }); return true; });
    def(this.ObjectProto, "unwatch", (self, a) => { self?.watchers?.delete(rt.k(a[0])); return true; });
    def(ObjectCtor, "registerClass", (self, a) => { const n = rt.toStr(a[0]).toLowerCase(); if (a[1] instanceof ASFunction) rt.registeredClasses.set(n, a[1]); else rt.registeredClasses.delete(n); return true; });
    const [FunctionCtor] = cls("Function"); FunctionCtor.define("prototype", this.FunctionProto, { dontEnum: true });
    def(this.FunctionProto, "call", (self, a) => rt.callFn(self, a[0] ?? undefined, a.slice(1)));
    def(this.FunctionProto, "apply", (self, a) => rt.callFn(self, a[0] ?? undefined, a[1] instanceof ASArray ? a[1].a.slice() : []));
    // Array
    const mkArray = (a: any[]) => (a.length === 1 && typeof a[0] === "number" ? new ASArray(rt, new Array(Math.max(0, a[0] | 0)).fill(undefined)) : new ASArray(rt, a.slice()));
    const [ArrayCtor, AP] = cls("Array", (self, a) => mkArray(a), this.ObjectProto, (a) => mkArray(a)); this.ArrayProto = AP;
    const arr = (self: any): any[] => (self instanceof ASArray ? self.a : []);
    def(AP, "push", (self, a) => { arr(self).push(...a); return arr(self).length; });
    def(AP, "pop", (self) => arr(self).pop());
    def(AP, "shift", (self) => arr(self).shift());
    def(AP, "unshift", (self, a) => arr(self).unshift(...a));
    def(AP, "splice", (self, a) => { const x = arr(self); let s = rt.toInt(a[0]); if (s < 0) s = Math.max(0, x.length + s); const n = a.length > 1 ? Math.max(0, rt.toInt(a[1])) : x.length - s; return new ASArray(rt, x.splice(s, n, ...a.slice(2))); });
    def(AP, "slice", (self, a) => new ASArray(rt, arr(self).slice(a[0] === undefined ? 0 : rt.toInt(a[0]), a[1] === undefined ? undefined : rt.toInt(a[1]))));
    def(AP, "join", (self, a) => arr(self).map((v) => (v === undefined ? "" : v === null ? "null" : rt.toStr(v))).join(a[0] === undefined ? "," : rt.toStr(a[0])));
    def(AP, "toString", (self) => (self instanceof ASArray ? self.toStringDefault() : ""));
    def(AP, "concat", (self, a) => { const out = arr(self).slice(); for (const v of a) { if (v instanceof ASArray) out.push(...v.a); else out.push(v); } return new ASArray(rt, out); });
    def(AP, "reverse", (self) => { arr(self).reverse(); return self; });
    const sorter = (flags: number, cmp: any) => (x: any, y: any) => { let r: number; if (cmp instanceof ASFunction) r = rt.toNum(rt.callFn(cmp, undefined, [x, y])); else if (flags & 16) r = rt.toNum(x) - rt.toNum(y); else { let sx = rt.toStr(x), sy = rt.toStr(y); if (flags & 1) { sx = sx.toLowerCase(); sy = sy.toLowerCase(); } r = sx < sy ? -1 : sx > sy ? 1 : 0; } return flags & 2 ? -r : r; };
    def(AP, "sort", (self, a) => { const cmp = a[0] instanceof ASFunction ? a[0] : null; const flags = cmp ? rt.toInt(a[1]) : rt.toInt(a[0]); arr(self).sort(sorter(flags, cmp)); return self; });
    def(AP, "sortOn", (self, a) => { const f = rt.toStr(a[0]); const s = sorter(rt.toInt(a[1]), null); arr(self).sort((x, y) => s(rt.getMember(x, f), rt.getMember(y, f))); return self; });
    ArrayCtor.define("CASEINSENSITIVE", 1).define("DESCENDING", 2).define("UNIQUESORT", 4).define("RETURNINDEXEDARRAY", 8).define("NUMERIC", 16);
    // String / Number / Boolean
    const [StringCtor, SP] = cls("String", (self, a) => (a.length ? rt.toStr(a[0]) : "")); this.StringProto = SP;
    const str = (self: any) => (self instanceof ASObject ? rt.toStr(self.get("__value") ?? "") : rt.toStr(self));
    def(StringCtor, "fromCharCode", (self, a) => String.fromCharCode(...a.map((x) => rt.toInt(x))));
    def(SP, "toString", (self) => str(self)); def(SP, "valueOf", (self) => str(self));
    def(SP, "charAt", (self, a) => str(self).charAt(rt.toInt(a[0])));
    def(SP, "charCodeAt", (self, a) => str(self).charCodeAt(rt.toInt(a[0])));
    def(SP, "indexOf", (self, a) => str(self).indexOf(rt.toStr(a[0]), a[1] === undefined ? 0 : rt.toInt(a[1])));
    def(SP, "lastIndexOf", (self, a) => str(self).lastIndexOf(rt.toStr(a[0]), a[1] === undefined ? Infinity : rt.toInt(a[1])));
    def(SP, "substr", (self, a) => { const s = str(self); let st = rt.toInt(a[0]); if (st < 0) st = Math.max(0, s.length + st); return a[1] === undefined ? s.substr(st) : s.substr(st, Math.max(0, rt.toInt(a[1]))); });
    def(SP, "substring", (self, a) => { const s = str(self); let st = Math.max(0, rt.toInt(a[0])), en = a[1] === undefined ? s.length : Math.max(0, rt.toInt(a[1])); if (st > en) [st, en] = [en, st]; return s.substring(st, en); });
    def(SP, "slice", (self, a) => str(self).slice(rt.toInt(a[0]), a[1] === undefined ? undefined : rt.toInt(a[1])));
    def(SP, "split", (self, a) => { const s = str(self); if (a[0] === undefined) return new ASArray(rt, [s]); const parts = s.split(rt.toStr(a[0])); return new ASArray(rt, a[1] === undefined ? parts : parts.slice(0, rt.toInt(a[1]))); });
    def(SP, "toUpperCase", (self) => str(self).toUpperCase());
    def(SP, "toLowerCase", (self) => str(self).toLowerCase());
    def(SP, "concat", (self, a) => str(self) + a.map((x) => rt.toStr(x)).join(""));
    const [NumberCtor, NP] = cls("Number", (self, a) => (a.length ? rt.toNum(a[0]) : 0)); this.NumberProto = NP;
    def(NP, "toString", (self, a) => { const n = rt.toNum(self); const r = a[0] === undefined ? 10 : rt.toInt(a[0]); return r === 10 ? rt.numStr(n) : n.toString(r); });
    def(NP, "valueOf", (self) => rt.toNum(self));
    NumberCtor.define("MAX_VALUE", Number.MAX_VALUE).define("MIN_VALUE", Number.MIN_VALUE).define("NaN", NaN).define("POSITIVE_INFINITY", Infinity).define("NEGATIVE_INFINITY", -Infinity);
    const [, BP] = cls("Boolean", (self, a) => rt.toBool(a[0])); this.BooleanProto = BP;
    def(BP, "toString", (self) => rt.toStr(rt.toBool(self))); def(BP, "valueOf", (self) => rt.toBool(self));
    // Math
    const M = this.MathObj = new ASObject(this, this.ObjectProto); G.define("Math", M, { dontEnum: true });
    for (const n of ["abs", "acos", "asin", "atan", "ceil", "cos", "exp", "floor", "log", "sin", "sqrt", "tan"]) def(M, n, (self, a) => (Math as any)[n](rt.toNum(a[0])));
    def(M, "atan2", (self, a) => Math.atan2(rt.toNum(a[0]), rt.toNum(a[1])));
    def(M, "pow", (self, a) => Math.pow(rt.toNum(a[0]), rt.toNum(a[1])));
    def(M, "max", (self, a) => (a.length ? Math.max(...a.map((x) => rt.toNum(x))) : -Infinity));
    def(M, "min", (self, a) => (a.length ? Math.min(...a.map((x) => rt.toNum(x))) : Infinity));
    def(M, "round", (self, a) => Math.floor(rt.toNum(a[0]) + 0.5));
    def(M, "random", () => rt.random());
    for (const n of ["PI", "E", "LN2", "LN10", "LOG2E", "LOG10E", "SQRT1_2", "SQRT2"]) M.define(n, (Math as any)[n]);
    // Date (deterministic clock)
    const [, DP] = cls("Date", undefined, this.ObjectProto, (a) => { const o: any = new ASObject(rt, DP); o.t = a.length ? new Date(rt.toNum(a[0])) : new Date(Date.UTC(2007, 0, 15, 9, 0, 0) + rt.timeMs); return o; });
    for (const n of ["getTime", "getHours", "getMinutes", "getSeconds", "getMilliseconds", "getDate", "getDay", "getMonth", "getFullYear", "getTimezoneOffset"]) def(DP, n, (self) => (self?.t ? self.t[n]() : NaN));
    def(DP, "getYear", (self) => (self?.t ? self.t.getFullYear() - 1900 : NaN));
    def(DP, "toString", (self) => (self?.t ? self.t.toString() : ""));
    def(DP, "setTime", (self, a) => { if (self) self.t = new Date(rt.toNum(a[0])); });
    // Globals
    def(G, "trace", (self, a) => rt.host("trace", [rt.toStr(a[0])]));
    def(G, "parseInt", (self, a) => { const s = rt.toStr(a[0]).trim(); const r = a[1] === undefined ? (/^0x/i.test(s) ? 16 : 10) : rt.toInt(a[1]); return parseInt(s, r); });
    def(G, "parseFloat", (self, a) => parseFloat(rt.toStr(a[0])));
    def(G, "isNaN", (self, a) => Number.isNaN(rt.toNum(a[0])));
    def(G, "isFinite", (self, a) => Number.isFinite(rt.toNum(a[0])));
    def(G, "escape", (self, a) => escape(rt.toStr(a[0])));
    def(G, "unescape", (self, a) => unescape(rt.toStr(a[0])));
    def(G, "getTimer", () => Math.floor(rt.timeMs));
    def(G, "getVersion", () => "WIN 7,0,19,0");
    def(G, "updateAfterEvent", () => undefined);
    def(G, "targetPath", (self, a) => (a[0]?.isDisplay ? a[0].targetPath() : undefined));
    def(G, "setInterval", (self, a) => {
      const id = ++rt.intervalId;
      if (a[0] instanceof ASFunction) rt.intervals.set(id, { fn: a[0], period: rt.toNum(a[1]), args: a.slice(2), next: rt.timeMs + Math.max(10, rt.toNum(a[1])) });
      else if (a[0] instanceof ASObject) rt.intervals.set(id, { obj: a[0], method: rt.toStr(a[1]), period: rt.toNum(a[2]), args: a.slice(3), next: rt.timeMs + Math.max(10, rt.toNum(a[2])) });
      else return undefined;
      return id;
    });
    def(G, "clearInterval", (self, a) => { rt.intervals.delete(rt.toInt(a[0])); });
    def(G, "ASSetPropFlags", (self, a) => {
      const o = a[0]; if (!(o instanceof ASObject)) return;
      const set = rt.toInt(a[2]), clear = rt.toInt(a[3]);
      let names: string[] | null = null; if (a[1] instanceof ASArray) names = a[1].a.map((x: any) => rt.k(rt.toStr(x))); else if (a[1] !== null && a[1] !== undefined) names = rt.toStr(a[1]).split(",").map((x) => rt.k(x));
      for (const [key, e] of o.props) if (!names || names.includes(key)) { const f = (((e.dontEnum ? 1 : 0) | (e.perm ? 2 : 0) | (e.ro ? 4 : 0)) & ~clear) | set; e.dontEnum = !!(f & 1); e.perm = !!(f & 2); e.ro = !!(f & 4); }
    });
    def(G, "ASnative", () => rt.nat(() => undefined));
    // MovieClip
    const [, MCP] = cls("MovieClip"); this.MovieClipProto = MCP;
    MCP.define("enabled", true).define("useHandCursor", true).define("focusEnabled", false, { dontEnum: true });
    const clip = (self: any): MovieClip | null => (self instanceof MovieClip ? self : null);
    const isLabel = (v: any) => typeof v === "string" && !/^\d+$/.test(v);
    def(MCP, "enableButton", (_self, args) => { rt.host("shell.enableButton", args); return undefined; });
    def(MCP, "play", (self) => clip(self)?.playCmd());
    def(MCP, "stop", (self) => clip(self)?.stopCmd());
    def(MCP, "gotoAndPlay", (self, a) => { const c = clip(self); if (!c) return; isLabel(a[0]) ? c.gotoLabelCmd(a[0], true) : c.gotoCmd(rt.toInt(a[0]), true); });
    def(MCP, "gotoAndStop", (self, a) => { const c = clip(self); if (!c) return; isLabel(a[0]) ? c.gotoLabelCmd(a[0], false) : c.gotoCmd(rt.toInt(a[0]), false); });
    def(MCP, "nextFrame", (self) => clip(self)?.nextFrameCmd());
    def(MCP, "prevFrame", (self) => clip(self)?.prevFrameCmd());
    def(MCP, "attachMovie", (self, a) => {
      const c = clip(self); if (!c) return undefined;
      const want = rt.toStr(a[0]).toLowerCase(); const entry = Object.entries(rt.page.exports).find(([n]) => n.toLowerCase() === want);
      if (!entry) { rt.note("attachMovieMissingLinkage", rt.toStr(a[0])); return undefined; }
      const d = rt.toInt(a[2]) + DYNAMIC_DEPTH; if (c.children.has(d)) c.removeAtDepth(d);
      return c.instantiate(entry[1] as number, d, rt.toStr(a[1]), null, { init: a[3] }) ?? undefined;
    });
    def(MCP, "createEmptyMovieClip", (self, a) => { const c = clip(self); if (!c) return undefined; const d = rt.toInt(a[1]) + DYNAMIC_DEPTH; if (c.children.has(d)) c.removeAtDepth(d); const o = new MovieClip(rt, rt.MovieClipProto, { kind: "sprite", frameCount: 1, frames: [[]] }, c, d, rt.toStr(a[0])); o.frame = 1; c.children.set(d, o); return o; });
    def(MCP, "createTextField", (self, a) => {
      const c = clip(self); if (!c) return undefined; const d = rt.toInt(a[1]) + DYNAMIC_DEPTH; if (c.children.has(d)) c.removeAtDepth(d);
      const w = rt.toNum(a[4]) * 20, h = rt.toNum(a[5]) * 20;
      const o = new TextFieldObj(rt, rt.TextFieldProto, { kind: "edittext", bounds: { xmin: 0, ymin: 0, xmax: w, ymax: h }, variable: "", fontHeight: 240 }, c, d, rt.toStr(a[0]));
      o.asVisible = true; o.m.tx = rt.toNum(a[2]) * 20; o.m.ty = rt.toNum(a[3]) * 20; c.children.set(d, o); return o;
    });
    def(MCP, "duplicateMovieClip", (self, a) => clip(self)?.duplicate(rt.toStr(a[0]), rt.toInt(a[1]), a[2]));
    def(MCP, "removeMovieClip", (self) => { const c = clip(self); if (c && c.parentClip && c.depth >= DYNAMIC_DEPTH) {
      // Deliver the active copy's onMouseUp in its own scope before the child removes it.
      rt.completeBandUp(c);
      c.parentClip.removeAtDepth(c.depth);
    } });
    def(MCP, "swapDepths", (self, a) => {
      const c = self?.isDisplay ? self : null; if (!c || !c.parentClip) return; const p = c.parentClip;
      let d: number; if (a[0]?.isDisplay) { if (a[0].parentClip !== p) return; d = a[0].depth; } else d = rt.toInt(a[0]) + DYNAMIC_DEPTH;
      const other = p.children.get(d); p.children.delete(c.depth); if (other) { other.depth = c.depth; p.children.set(c.depth, other); }
      c.depth = d; p.children.set(d, c);
    });
    def(MCP, "getDepth", (self) => (self?.isDisplay ? self.depth - DYNAMIC_DEPTH : undefined));
    def(MCP, "getNextHighestDepth", (self) => { const c = clip(self); if (!c) return 0; let m = -1; for (const d of c.children.keys()) m = Math.max(m, d - DYNAMIC_DEPTH); return Math.max(0, m + 1); });
    def(MCP, "getInstanceAtDepth", (self, a) => clip(self)?.children.get(rt.toInt(a[0]) + DYNAMIC_DEPTH));
    def(MCP, "getBytesLoaded", () => 1000); def(MCP, "getBytesTotal", () => 1000);
    def(MCP, "getSWFVersion", () => rt.version);
    def(MCP, "hitTest", (self, a) => {
      if (!self?.isDisplay) return false;
      if (a.length >= 2 && typeof a[0] !== "object") {
        const x = rt.toNum(a[0]), y = rt.toNum(a[1]);
        if (rt.toBool(a[2]) && rt.hitTestFn) return rt.hitTestFn(self, x, y);
        const b = xformRect(self.parentClip ? self.parentClip.worldMatrix() : ID(), self.bounds()); return !!b && x * 20 >= b.xmin && x * 20 <= b.xmax && y * 20 >= b.ymin && y * 20 <= b.ymax;
      }
      const o = a[0]; if (!o?.isDisplay) return false;
      const b1 = xformRect(self.parentClip ? self.parentClip.worldMatrix() : ID(), self.bounds()), b2 = xformRect(o.parentClip ? o.parentClip.worldMatrix() : ID(), o.bounds());
      return !!b1 && !!b2 && b1.xmin <= b2.xmax && b2.xmin <= b1.xmax && b1.ymin <= b2.ymax && b2.ymin <= b1.ymax;
    });
    def(MCP, "getBounds", (self, a) => {
      const o = new ASObject(rt, rt.ObjectProto); if (!self?.isDisplay) return o;
      let b = xformRect(self.worldMatrix(), self.localBounds());
      if (a[0]?.isDisplay) b = xformRect(invert(a[0].worldMatrix()), b);
      o.set("xMin", b ? b.xmin / 20 : 0); o.set("xMax", b ? b.xmax / 20 : 0); o.set("yMin", b ? b.ymin / 20 : 0); o.set("yMax", b ? b.ymax / 20 : 0); return o;
    });
    def(MCP, "localToGlobal", (self, a) => { const p = a[0]; if (!(p instanceof ASObject) || !self?.isDisplay) return; const [x, y] = apply(self.worldMatrix(), rt.toNum(p.get("x")) * 20, rt.toNum(p.get("y")) * 20); p.set("x", x / 20); p.set("y", y / 20); });
    def(MCP, "globalToLocal", (self, a) => { const p = a[0]; if (!(p instanceof ASObject) || !self?.isDisplay) return; const [x, y] = apply(invert(self.worldMatrix()), rt.toNum(p.get("x")) * 20, rt.toNum(p.get("y")) * 20); p.set("x", x / 20); p.set("y", y / 20); });
    def(MCP, "startDrag", (self, a) => rt.startDragTarget(self, rt.toBool(a[0]), a.length >= 5 ? a.slice(1, 5).map((v) => rt.toNum(v)) : null));
    def(MCP, "stopDrag", () => rt.stopDragAll());
    def(MCP, "setMask", (self, a) => { if (self instanceof MovieClip) self.mask = a[0]?.isDisplay ? a[0] : null; });
    const g = (name: string, cmd: string) => def(MCP, name, (self, a) => { const c = clip(self); if (!c) return; if (cmd === "clear") c.graphics = []; else c.graphics.push([cmd, ...a.map((v) => (v instanceof ASObject ? v : rt.toNum(v)))]); });
    g("lineStyle", "ls"); g("moveTo", "mt"); g("lineTo", "lt"); g("curveTo", "ct"); g("beginFill", "bf"); g("endFill", "ef"); g("clear", "clear");
    def(MCP, "beginGradientFill", (self) => { const c = clip(self); if (c) c.graphics.push(["bf", 0x999999, 100]); });
    def(MCP, "loadMovie", (self, a) => rt.host("loadMovie", [rt.toStr(a[0])]));
    def(MCP, "unloadMovie", (self) => rt.host("unloadMovie", [self]));
    def(MCP, "loadVariables", (self, a) => rt.host("loadVariables", [rt.toStr(a[0])]));
    def(MCP, "getURL", (self, a) => rt.host("getURL", [rt.toStr(a[0])]));
    def(MCP, "attachAudio", () => undefined);
    const [, BTP] = cls("Button"); this.ButtonProto = BTP;
    BTP.define("enabled", true).define("useHandCursor", true);
    def(BTP, "getDepth", (self) => (self?.isDisplay ? self.depth - DYNAMIC_DEPTH : undefined));
    // TextField / TextFormat
    const [, TFP] = cls("TextField"); this.TextFieldProto = TFP;
    def(TFP, "setTextFormat", (self, a) => { const f = a.find((x) => x instanceof ASObject); if (self instanceof TextFieldObj && f) { const col = f.get("color"); if (col !== undefined && col !== null) self.setLocalVirtual("textColor", col); for (const k of ["size", "bold", "italic", "align", "font"]) { const v = f.get(k); if (v !== undefined && v !== null) self.format[k] = v; } } });
    def(TFP, "setNewTextFormat", (self, a) => (TFP.get("setTextFormat") as ASFunction).native!.call(rt, self, a, null as any));
    def(TFP,"addListener",(self,a)=>{addP004Listener(self,a[0]);});
    def(TFP,"removeListener",(self,a)=>{
      if (self instanceof TextFieldObj && verticalP004.get(self)?.bar===a[0]) verticalP004.delete(self);
    });
    for (const n of ["replaceSel", "replaceText"]) def(TFP, n, () => undefined);
    def(TFP, "getTextFormat", () => new ASObject(rt, rt.TextFormatProto));
    def(TFP, "getNewTextFormat", () => new ASObject(rt, rt.TextFormatProto));
    def(TFP, "getDepth", (self) => (self?.isDisplay ? self.depth - DYNAMIC_DEPTH : undefined));
    def(TFP, "removeTextField", (self) => { if (self?.parentClip) self.parentClip.removeAtDepth(self.depth); });
    const [, TFMT] = cls("TextFormat", (self, a) => { if (self instanceof ASObject) ["font", "size", "color", "bold", "italic", "underline", "url", "target", "align", "leftMargin", "rightMargin", "indent", "leading"].forEach((n, i) => self.set(n, a[i] === undefined ? null : a[i])); });
    this.TextFormatProto = TFMT;
    def(TFMT, "getTextExtent", (self, a) => { const o = new ASObject(rt, rt.ObjectProto); const s = rt.toStr(a[0]); o.set("width", s.length * 7); o.set("height", 14); o.set("textFieldWidth", s.length * 7 + 4); o.set("textFieldHeight", 18); return o; });
    // Color (drives the colour transform)
    const [, CP] = cls("Color", (self, a) => { if (self instanceof ASObject) self.define("__target", a[0], { dontEnum: true }); });
    def(CP, "setRGB", (self, a) => { const t = self?.get?.("__target"); if (t?.isDisplay) { const n = rt.toInt(a[0]); t.cx = [0, 0, 0, t.cx[3], (n >> 16) & 255, (n >> 8) & 255, n & 255, t.cx[7]]; } });
    def(CP, "getRGB", (self) => { const t = self?.get?.("__target"); return t?.isDisplay ? (t.cx[4] << 16) | (t.cx[5] << 8) | t.cx[6] : 0; });
    def(CP, "setTransform", (self, a) => { const t = self?.get?.("__target"); const o = a[0]; if (!t?.isDisplay || !(o instanceof ASObject)) return; const gv = (k: string, d: number) => { const v = o.get(k); return v === undefined ? d : rt.toNum(v); }; t.cx = [gv("ra", (t.cx[0] / 256) * 100) * 2.56, gv("ga", (t.cx[1] / 256) * 100) * 2.56, gv("ba", (t.cx[2] / 256) * 100) * 2.56, gv("aa", (t.cx[3] / 256) * 100) * 2.56, gv("rb", t.cx[4]), gv("gb", t.cx[5]), gv("bb", t.cx[6]), gv("ab", t.cx[7])]; });
    def(CP, "getTransform", (self) => { const t = self?.get?.("__target"); const o = new ASObject(rt, rt.ObjectProto); const c = t?.isDisplay ? t.cx : [256, 256, 256, 256, 0, 0, 0, 0]; ["ra", "ga", "ba", "aa"].forEach((k, i) => o.set(k, (c[i] / 256) * 100)); ["rb", "gb", "bb", "ab"].forEach((k, i) => o.set(k, c[i + 4])); return o; });
    // Key / Mouse / Selection / Stage / System
    const K = this.KeyObj = new ASObject(this, this.ObjectProto); G.define("Key", K, { dontEnum: true });
    Object.entries({ BACKSPACE: 8, TAB: 9, ENTER: 13, SHIFT: 16, CONTROL: 17, CAPSLOCK: 20, ESCAPE: 27, SPACE: 32, PGUP: 33, PGDN: 34, END: 35, HOME: 36, LEFT: 37, UP: 38, RIGHT: 39, DOWN: 40, INSERT: 45, DELETEKEY: 46 }).forEach(([n, v]) => K.define(n, v));
    def(K, "isDown", (self, a) => rt.keysDown.has(rt.toInt(a[0]))); def(K, "isToggled", () => false); def(K, "getCode", () => rt.lastKey.code); def(K, "getAscii", () => rt.lastKey.ascii);
    def(K, "addListener", (self, a) => { if (!rt.keyListeners.includes(a[0])) rt.keyListeners.push(a[0]); return true; });
    def(K, "removeListener", (self, a) => { rt.keyListeners = rt.keyListeners.filter((x) => x !== a[0]); return true; });
    const Mo = this.MouseObj = new ASObject(this, this.ObjectProto); G.define("Mouse", Mo, { dontEnum: true });
    def(Mo, "show", () => { activeP041MouseCursor.get(rt)?.(false); return 1; });
    def(Mo, "hide", () => { activeP041MouseCursor.get(rt)?.(true); return 1; });
    def(Mo, "addListener", (self, a) => { if (!rt.mouseListeners.includes(a[0])) rt.mouseListeners.push(a[0]); return true; });
    def(Mo, "removeListener", (self, a) => { rt.mouseListeners = rt.mouseListeners.filter((x) => x !== a[0]); return true; });
    const S = this.SelectionObj = new ASObject(this, this.ObjectProto); G.define("Selection", S, { dontEnum: true });
    def(S, "setFocus", (self, a) => { rt.focus = a[0] instanceof ASObject ? a[0] : typeof a[0] === "string" ? rt.resolvePath(rt.timelineCtx(rt.page_ ?? rt.shell), a[0]) : null; return true; });
    def(S, "getFocus", () => (rt.focus?.isDisplay ? rt.focus.targetPath() : null));
    for (const n of ["addListener", "removeListener", "setSelection"]) def(S, n, () => true);
    for (const n of ["getBeginIndex", "getEndIndex", "getCaretIndex"]) def(S, n, () => -1);
    const St = this.StageObj = new ASObject(this, this.ObjectProto); G.define("Stage", St, { dontEnum: true });
    St.define("width", 800).define("height", 600).define("scaleMode", "showAll").define("align", "").define("showMenu", false);
    for (const n of ["addListener", "removeListener"]) def(St, n, () => true);
    const Sys = new ASObject(this, this.ObjectProto); G.define("System", Sys, { dontEnum: true });
    const caps = new ASObject(this, this.ObjectProto); caps.define("language", "en").define("os", "Windows XP").define("version", "WIN 7,0,19,0").define("screenResolutionX", 1024).define("screenResolutionY", 768);
    Sys.define("capabilities", caps); Sys.define("useCodepage", false);
    const sec = new ASObject(this, this.ObjectProto); def(sec, "allowDomain", () => true); Sys.define("security", sec);
    // Sound (routed to the audio sink; network loading is sandboxed)
    const [, SoundP] = cls("Sound", (self, a) => { if (self instanceof ASObject) self.define("__target", a[0], { dontEnum: true }); });
    def(SoundP, "attachSound", (self, a) => { const want = rt.toStr(a[0]).toLowerCase(); const e = Object.entries(rt.page.exports).find(([n]) => n.toLowerCase() === want); if (self instanceof ASObject && e) self.define("__sound", e[1], { dontEnum: true }); rt.host("sound.attachSound", [rt.toStr(a[0])]); });
    def(SoundP, "start", (self) => { const id = self?.get?.("__sound"); if (id !== undefined) rt.startSound(id, {}, self); });
    def(SoundP, "stop", () => rt.audio?.stopAll());
    def(SoundP, "setVolume", (self, a) => { rt.volume = rt.toNum(a[0]); rt.audio?.setVolume?.(rt.volume); rt.host("sound.setVolume", [rt.volume]); });
    def(SoundP, "getVolume", () => rt.volume); def(SoundP, "getPan", () => 0); def(SoundP, "getBytesLoaded", () => 1); def(SoundP, "getBytesTotal", () => 1);
    for (const n of ["setPan", "setTransform"]) def(SoundP, n, () => undefined);
    def(SoundP, "loadSound", (self, a) => rt.host("sandboxed.loadSound", [rt.toStr(a[0])]));
    for (const n of ["XML", "LoadVars"]) { const [, P] = cls(n); for (const m of ["load", "send", "sendAndLoad"]) def(P, m, (self, a) => { rt.host(`sandboxed.${n}.${m}`, [rt.toStr(a[0])]); return false; }); def(P, "parseXML", () => undefined); }
  }
}
