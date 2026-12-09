export function mobileDigits(value:string){const digits=value.replace(/^\s*\+91[\s-]*/,"").replace(/\D/g,"");return (digits.length===12&&digits.startsWith("91")?digits.slice(2):digits).slice(0,10)}
export function validMobile(value:string){return /^[6-9]\d{9}$/.test(value)}
export function indianPhone(value:string){return `+91${value}`}
export function existingMobile(value:string){const stripped=value.replace(/[\s()-]/g,"");return /^\+91\d{10}$/.test(stripped)?stripped.slice(3):/^91\d{10}$/.test(stripped)?stripped.slice(2):stripped}
