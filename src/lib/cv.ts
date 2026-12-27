/**
 * Download address of a CV stored in Sanity. `?dl=` makes the CDN send it as a
 * download under a readable name, so a plain link works without JavaScript.
 */
export function cvDownloadUrl(assetUrl: string | null | undefined) {
  return assetUrl ? `${assetUrl}?dl=Shoaib-Ud-Din-CV.pdf` : null;
}
