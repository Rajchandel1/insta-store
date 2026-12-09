export type ToastTone = 'success' | 'error' | 'info';
export function notify(message:string,tone:ToastTone='info') { if(typeof window!=='undefined') window.dispatchEvent(new CustomEvent('lume:toast',{detail:{message,tone}})); }
