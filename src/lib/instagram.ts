export function instagramLink(value: string | undefined, legacyHandle = false): string {
  const input = value?.trim() || '';
  if (!input) return '';
  if (legacyHandle && /^@?[a-zA-Z0-9._]+$/.test(input)) return `https://www.instagram.com/${input.replace(/^@/, '')}/`;
  try {
    const url = new URL(input);
    if (!['https:', 'http:'].includes(url.protocol) || !['instagram.com', 'www.instagram.com'].includes(url.hostname) || url.username || url.password || url.port || !url.pathname.replace(/\//g, '')) return '';
    url.protocol = 'https:';
    url.hostname = 'www.instagram.com';
    return url.toString();
  } catch { return ''; }
}
