export function createId(): string {
  const c=typeof globalThis.crypto==='undefined'?undefined:globalThis.crypto;
  if(typeof c?.randomUUID==='function') return c.randomUUID();
  if(typeof c?.getRandomValues==='function') {const b=c.getRandomValues(new Uint8Array(16));return Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');}
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}
