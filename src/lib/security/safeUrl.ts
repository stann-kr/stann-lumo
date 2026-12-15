/**
 * Links rendered as <a href> (track links, RA event and venue links) must be web addresses:
 * a `javascript:` or `data:` value saved by mistake or sent by a feed would run in the visitor's page.
 */
export function isWebUrl(value: string): boolean {
  try {
    const { protocol } = new URL(value);
    return protocol === 'https:' || protocol === 'http:';
  } catch {
    return false;
  }
}

/** An empty link means "no link"; anything else has to be a web address. */
export function isSavableLink(value: unknown): boolean {
  return value === undefined || value === '' || (typeof value === 'string' && isWebUrl(value));
}
