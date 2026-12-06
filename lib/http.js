import { auth } from './auth.js';
import { AppError } from './validation.js';
export async function user(required=true) {
 const {data,error}=await auth.getSession({query:{disableCookieCache:"true"}});
 if(error)throw new AppError('No pudimos verificar tu sesión. Intenta entrar otra vez.',401);
 if(required&&!data?.user)throw new AppError('Entra a tu cuenta para continuar.',401);
 return data?.user?.id||null;
}
export function sameOrigin(request) {
 const origin=request.headers.get('origin');
 const expected=process.env.APP_ORIGIN||new URL(request.url).origin;
 if(origin!==expected)throw new AppError('Solicitud no autorizada.',403);
 if(!request.headers.get('content-type')?.startsWith('application/json'))throw new AppError('Formato de solicitud inválido.',415);
}
export async function body(request) {
 if(Number(request.headers.get('content-length'))>3200000)throw new AppError('La lista supera el límite de tamaño.',413);
 const reader=request.body?.getReader(); if(!reader)throw new AppError('Faltan datos.');
 const chunks=[];let size=0;
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>3200000){await reader.cancel();throw new AppError('La lista supera el límite de tamaño.',413);}chunks.push(Buffer.from(value));}
 try{return JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{throw new AppError('Datos inválidos.');}
}
export function respond(value,status=200){return Response.json(value,{status,headers:{'Cache-Control':'private, no-store, max-age=0','Vary':'Cookie'}});}
export async function handle(fn){try{return respond(await fn());}catch(error){if(!(error instanceof AppError))console.error('Request failed',error.code||error.name);return respond({error:error instanceof AppError?error.message:'No pudimos guardar o cargar los datos. Inténtalo de nuevo.'},error.status||500);}}
