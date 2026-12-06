export const themes = [['confeti','Confeti Club'],['orbita','Órbita Pop'],['jungla','Jungla Funky'],['disco','Disco Fever'],['dulce','Dulce Caos']];
export const normalizeTheme = value => themes.some(([id]) => id === value) ? value : 'confeti';
export const palettes = [
 ['petroleo','Sol de vinilo'], ['cobalto','Azul travieso'],
 ['chicle','Chicle cósmico'], ['pistacho','Matcha eléctrico'],
 ['mandarina','Mandarina disco'], ['noche','Noche de neón'],
 ['memphis-pop','Chispa tropical'], ['lavanda','Lavanda rebelde'],
 ['sandia','Sandía en patines'], ['cafe','Café con confeti'],
 ['piscina','Piscina retro'], ['limon','Limón con tinta']
];
export const normalizePalette = value => palettes.some(([id]) => id === value) ? value : 'petroleo';
export const today = () => new Intl.DateTimeFormat('en-CA', {timeZone:'America/Santiago',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export function safeURL(value) { try { const u = new URL(value); return ['https:', 'http:'].includes(u.protocol) ? u.href : ''; } catch { return ''; } }
export function validateBirthday(b) {
 if (!b.name?.trim()) return 'Escribe tu nombre.';
 if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date) || Number.isNaN(Date.parse(b.date+'T12:00:00')) || b.date < today()) return 'Elige la próxima fecha de tu cumpleaños, desde hoy.';
 if (b.age !== '' && (!Number.isInteger(Number(b.age)) || Number(b.age)<1 || Number(b.age)>120)) return 'La edad debe estar entre 1 y 120.';
 if (b.invitation && (!b.time || !b.place?.trim())) return 'Completa la hora y el lugar de la invitación.';
 return '';
}
export function encodeSnapshot(b) {
 const copy = {...b, photo:'', gifts:b.gifts.map(g=>({...g,photo:''}))};
 return btoa(Array.from(new TextEncoder().encode(JSON.stringify(copy)),x=>String.fromCharCode(x)).join(''));
}
export function decodeSnapshot(s) {
 if(s.length>100000) throw Error('Enlace demasiado grande');
 const b=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s),x=>x.charCodeAt(0))));
 if(!b || typeof b.id!=='string' || typeof b.name!=='string' || typeof b.date!=='string' || !Array.isArray(b.gifts) || b.gifts.length>100) throw Error('Enlace inválido');
 return {id:b.id,palette:normalizePalette(b.palette),theme:normalizeTheme(b.theme),name:b.name.slice(0,80),age:String(b.age||'').slice(0,3),date:b.date,invitation:!!b.invitation,time:String(b.time||''),place:String(b.place||'').slice(0,200),photo:'',gifts:b.gifts.map(g=>({id:String(g.id),name:String(g.name).slice(0,100),store:String(g.store||'').slice(0,100),url:safeURL(g.url),note:String(g.note||'').slice(0,500),favorite:!!g.favorite,photo:''}))};
}
export function reserve(current, giftId, visitor) {
 if(current[giftId] && current[giftId]!==visitor) throw Error('Este regalo ya tiene una reserva demo.');
 return {...current,[giftId]:visitor};
}
