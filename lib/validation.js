import { normalizePalette, normalizeTheme, safeURL } from '../model.js';
export class AppError extends Error { constructor(message, status=400) { super(message); this.status=status; } }
export function uuid(value) { if (typeof value !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)) throw new AppError('Identificador inválido.'); return value; }
function text(value, max, required=false) {
 if (value == null) value='';
 if (typeof value !== 'string' || value.length>max || (required && !value.trim())) throw new AppError('Revisa los campos y su longitud máxima.');
 return value.trim();
}
function photo(value) {
 if (!value) return '';
 if (typeof value!=='string' || value.length>350000 || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(value)) throw new AppError('La foto debe ser JPG, PNG o WebP y pesar menos de 250 KB después de reducirla.');
 const bytes=Buffer.from(value.split(',')[1],'base64');
 const valid=value.startsWith('data:image/jpeg')?bytes[0]===255&&bytes[1]===216&&bytes[2]===255:value.startsWith('data:image/png')?bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP';
 if(!valid||bytes.length>250000)throw new AppError('No pudimos validar la imagen. Vuelve a elegirla.');
 return value;
}
export function birthday(input) {
 if (!input || typeof input!=='object' || Array.isArray(input)) throw new AppError('Lista inválida.');
 const date=text(input.date,10,true), age=String(input.age??'');
 if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date+'T12:00:00Z')) || new Date(date+'T12:00:00Z').toISOString().slice(0,10)!==date) throw new AppError('Fecha inválida.');
 if (age!=='' && (!/^\d{1,3}$/.test(age)||Number(age)<1||Number(age)>120)) throw new AppError('Edad inválida.');
 if (!Array.isArray(input.gifts)||input.gifts.length>100) throw new AppError('Cada lista admite hasta 100 regalos.');
 const invitation=input.invitation===true;
 const data={name:text(input.name,80,true),age,date,invitation,time:invitation?text(input.time,5,true):'',place:invitation?text(input.place,200,true):'',photo:photo(input.photo),palette:normalizePalette(input.palette),theme:normalizeTheme(input.theme),gifts:input.gifts.map(g=>{
  if(!g||typeof g!=='object')throw new AppError('Regalo inválido.');
  const url=text(g.url,2000); if(url&&!safeURL(url))throw new AppError('El enlace debe empezar con http o https.');
  return {id:uuid(g.id),name:text(g.name,100,true),store:text(g.store,100),url,note:text(g.note,500),favorite:g.favorite===true,photo:photo(g.photo)};
 })};
 if(invitation&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(data.time))throw new AppError('Hora inválida.');
 if(new Set(data.gifts.map(g=>g.id)).size!==data.gifts.length)throw new AppError('Hay regalos duplicados.');
 if(Buffer.byteLength(JSON.stringify(data))>3000000)throw new AppError('La lista tiene demasiadas fotos. Quita algunas para guardar (máximo 3 MB por lista).');
 return data;
}
