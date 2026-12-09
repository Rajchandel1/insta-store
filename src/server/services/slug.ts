export function prefixedSlug(base: string, attempt: number) {
  const prefix = attempt ? `${attempt + 1}-` : '';
  return prefix + base.slice(0, 32 - prefix.length).replace(/-+$/, '');
}
