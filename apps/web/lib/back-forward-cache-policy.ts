import {isLocalAuthEnabled} from './local-auth-access';

export const BACK_FORWARD_CACHEABLE_DOCUMENT = 'private, no-cache';

/**
 * Public documents only (including the public 1751 build, which also
 * carries the preview-build marker). Controlled-preview artifacts keep their
 * deliberate `private, no-store`, and signed-in (local auth) sessions stay
 * no-store so a page is never restored after sign-out. Assets keep their own
 * policies.
 */
export function documentMayUseBackForwardCache({
  previewArtifact,
  public1751,
  localeFreeAsset,
  localeFreeAuthApi,
}: {
  previewArtifact: boolean;
  /** The public 1751 build also carries the preview-build marker. */
  public1751: boolean;
  localeFreeAsset: boolean;
  localeFreeAuthApi: boolean;
}) {
  return (!previewArtifact || public1751) && !localeFreeAsset && !localeFreeAuthApi && !isLocalAuthEnabled();
}
