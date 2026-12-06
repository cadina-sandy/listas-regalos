import { randomBytes } from 'node:crypto';
import { database, transaction } from './db.js';
import { AppError, birthday, uuid } from './validation.js';
const tokenOK=token=>typeof token==='string'&&/^[a-f0-9]{64}$/.test(token);
function owner(row, user) { if(!row || row.owner_id!==user) throw new AppError('No encontramos esa lista.',404); return row; }
function shape(row, reservations=[], user=null, shared=false) {
 const result={...row.data,id:row.id,reservations:Object.fromEntries(reservations.map(r=>[r.gift_id,r.user_id===user?'mine':'reserved']))};
 if(!shared) Object.assign(result,{version:row.version,shareToken:row.share_token});
 return result;
}
export async function allLists(user) {
 const {rows}=await database().query("SELECT id, (data - 'gifts' - 'photo') AS data,version,share_token FROM wishlist.lists WHERE owner_id=$1 ORDER BY updated_at DESC",[user]);
 return rows.map(row=>shape(row));
}
export async function getList(id,user) {
 const row=owner((await database().query('SELECT * FROM wishlist.lists WHERE id=$1',[uuid(id)])).rows[0],user);
 const {rows}=await database().query('SELECT gift_id,user_id FROM wishlist.reservations WHERE list_id=$1',[id]);
 return shape(row,rows,user);
}
export async function saveList(id,user,input) {
 uuid(id); const data=birthday(input);
 if(!Number.isInteger(input.version)||input.version<0)throw new AppError('Versión inválida. Recarga la lista.');
 return transaction(async db=>{
  // Serialize creation quotas and updates; every reservation also locks its list row.
  await db.query('SELECT pg_advisory_xact_lock(hashtext($1))',[user]);
  const existing=(await db.query('SELECT * FROM wishlist.lists WHERE id=$1 FOR UPDATE',[id])).rows[0];
  if(existing){owner(existing,user);if(existing.version!==input.version)throw new AppError('Esta lista cambió en otra pestaña. Copia tus cambios y vuelve a abrirla antes de guardar.',409);}
  else {
   if(input.version!==0)throw new AppError('La lista fue eliminada. No se guardaron los cambios.',409);
   const {rows}=await db.query('SELECT count(*)::int AS total FROM wishlist.lists WHERE owner_id=$1',[user]);
   if(rows[0].total>=20)throw new AppError('Puedes guardar hasta 20 listas. Elimina una para crear otra.');
  }
  const {rows}=await db.query(`INSERT INTO wishlist.lists(id,owner_id,data) VALUES($1,$2,$3)
   ON CONFLICT(id) DO UPDATE SET data=EXCLUDED.data,version=wishlist.lists.version+1,updated_at=now() RETURNING *`,[id,user,JSON.stringify(data)]);
  await db.query('DELETE FROM wishlist.reservations WHERE list_id=$1 AND NOT (gift_id=ANY($2::uuid[]))',[id,data.gifts.map(g=>g.id)]);
  const reserved=await db.query('SELECT gift_id,user_id FROM wishlist.reservations WHERE list_id=$1',[id]);
  return shape(rows[0],reserved.rows,user);
 });
}
export async function deleteList(id,user) {
 const {rowCount}=await database().query('DELETE FROM wishlist.lists WHERE id=$1 AND owner_id=$2',[uuid(id),user]);
 if(!rowCount)throw new AppError('No encontramos esa lista.',404);
}
export async function shareList(id,user,enabled) {
 if(typeof enabled!=='boolean')throw new AppError('Elige si quieres activar el enlace.');
 return transaction(async db=>{
  const row=owner((await db.query('SELECT * FROM wishlist.lists WHERE id=$1 FOR UPDATE',[uuid(id)])).rows[0],user);
  const token=enabled?(row.share_token||randomBytes(32).toString('hex')):null;
  await db.query('UPDATE wishlist.lists SET share_token=$1 WHERE id=$2',[token,id]);
  return {shareToken:token};
 });
}
export async function sharedList(token,user) {
 if(!tokenOK(token))throw new AppError('El enlace no está disponible.',404);
 const {rows}=await database().query('SELECT * FROM wishlist.lists WHERE share_token=$1',[token]);
 if(!rows[0])throw new AppError('El enlace no está disponible o su dueño lo desactivó.',404);
 const reserved=await database().query('SELECT gift_id,user_id FROM wishlist.reservations WHERE list_id=$1',[rows[0].id]);
 return shape(rows[0],reserved.rows,user,true);
}
export async function reservation(token,giftId,user,action) {
 uuid(giftId); if(!tokenOK(token))throw new AppError('El enlace no está disponible.',404);
 if(!['reserve','cancel'].includes(action))throw new AppError('Acción inválida.');
 return transaction(async db=>{
  const row=(await db.query('SELECT * FROM wishlist.lists WHERE share_token=$1 FOR UPDATE',[token])).rows[0];
  if(!row)throw new AppError('El enlace ya no está disponible.',404);
  if(row.owner_id===user)throw new AppError('Esta es tu propia lista. Las reservas son para tus invitados.');
  if(!row.data.gifts.some(g=>g.id===giftId))throw new AppError('El regalo ya no está en esta lista.',404);
  if(action==='cancel') {
   await db.query('DELETE FROM wishlist.reservations WHERE list_id=$1 AND gift_id=$2 AND user_id=$3',[row.id,giftId,user]);
  } else {
   const result=await db.query('INSERT INTO wishlist.reservations(list_id,gift_id,user_id) VALUES($1,$2,$3) ON CONFLICT DO NOTHING RETURNING gift_id',[row.id,giftId,user]);
   if(!result.rowCount){
    const current=(await db.query('SELECT user_id FROM wishlist.reservations WHERE list_id=$1 AND gift_id=$2',[row.id,giftId])).rows[0];
    if(current.user_id!==user)throw new AppError('Alguien ya reservó este regalo. Elige otro de la lista.',409);
   }
  }
  return {ok:true};
 });
}
