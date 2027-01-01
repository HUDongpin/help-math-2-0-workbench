// These maintained source-drawing renderers share script loading only;
// each renderer retains its own source identity, readiness and render checks.
export function createLegacyCanvasAssetLoader<T>({animationId, source, registered}: {
  animationId: string;
  source: string;
  registered: () => T | undefined;
}): () => Promise<T> {
  let pending: Promise<T> | null = null;
  return () => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[data-help-math-canvas-asset="${animationId}"]`,
    );
    if (existing && existing.src !== new URL(source, document.baseURI).href) {
      return Promise.reject(new Error('Existing Canvas asset script has a mismatched source binding'));
    }
    const asset = registered();
    if (asset) return Promise.resolve(asset);
    if (pending) return pending;
    pending = new Promise<T>((resolve, reject) => {
      const script = existing ?? document.createElement('script');
      const cleanup = () => {
        script.removeEventListener('load', finish);
        script.removeEventListener('error', fail);
      };
      const rejectOwned = (message: string) => {
        cleanup();
        // A failed owned script cannot emit a new load event on remount.
        // Foreign matching scripts keep their node and existing handlers.
        if (!existing) script.remove();
        reject(new Error(message));
      };
      const finish = () => {
        const loaded = registered();
        if (loaded) {cleanup(); resolve(loaded);}
        else rejectOwned('Canvas asset loaded without registering the expected animation');
      };
      const fail = () => rejectOwned('The local Canvas asset could not be loaded');
      script.addEventListener('load', finish);
      script.addEventListener('error', fail);
      if (!existing) {
        script.async = true;
        script.dataset.helpMathCanvasAsset = animationId;
        script.src = source;
        document.head.appendChild(script);
      }
    }).catch(error => {
      pending = null;
      throw error;
    });
    return pending;
  };
}
