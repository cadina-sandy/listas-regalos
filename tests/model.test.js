import test from 'node:test';
import assert from 'node:assert/strict';
import {safeURL,validateBirthday,today,encodeSnapshot,decodeSnapshot,reserve} from '../model.js';
const birthday={id:'test',name:'María 🎉',age:'',date:'2099-09-28',invitation:false,photo:'data:image/jpeg;base64,test',gifts:[{id:'gift',name:'Tazón café ☕',note:'Azul & blanco',url:'https://example.com',photo:'data:image/jpeg;base64,test',favorite:true}]};
test('fecha futura y edad opcional; invitación exige hora y lugar',()=>{assert.equal(validateBirthday(birthday),'');assert.ok(validateBirthday({...birthday,date:'2000-01-01'}));assert.ok(validateBirthday({...birthday,name:' '}));assert.ok(validateBirthday({...birthday,age:'1.5'}));assert.ok(validateBirthday({...birthday,invitation:true}));assert.equal(validateBirthday({...birthday,invitation:true,time:'20:00',place:'Mi casa'}),'');assert.match(today(),/^\d{4}-\d{2}-\d{2}$/);});
test('snapshot mantiene Unicode, favoritos y notas, omite fotos',()=>{const copy=decodeSnapshot(encodeSnapshot(birthday));assert.equal(copy.name,birthday.name);assert.equal(copy.gifts[0].name,birthday.gifts[0].name);assert.equal(copy.gifts[0].note,'Azul & blanco');assert.equal(copy.gifts[0].favorite,true);assert.equal(copy.photo,'');assert.equal(copy.gifts[0].photo,'');assert.throws(()=>decodeSnapshot('invalid'));assert.throws(()=>decodeSnapshot(btoa('{}')));});
test('rechaza protocolos ejecutables o inválidos',()=>{for(const url of ['javascript:alert(1)','data:text/html,test','not a url','file:///etc/passwd'])assert.equal(safeURL(url),'');assert.equal(safeURL('https://example.com'),'https://example.com/');});
test('reserva demo no sobreescribe a otro invitado',()=>{const r=reserve({},'gift','ana');assert.equal(r.gift,'ana');assert.throws(()=>reserve(r,'gift','pedro'));assert.deepEqual(reserve(r,'gift','ana'),r);});
test('la paleta viaja en el enlace y las listas anteriores conservan Petróleo',()=>{
 assert.equal(decodeSnapshot(encodeSnapshot({...birthday,palette:'memphis-pop'})).palette,'memphis-pop');
 assert.equal(decodeSnapshot(encodeSnapshot(birthday)).palette,'petroleo');
 assert.equal(decodeSnapshot(encodeSnapshot({...birthday,palette:'invalid'})).palette,'petroleo');
});
test('el tema y la paleta se comparten juntos, con compatibilidad para listas previas',()=>{
 for(const theme of ['confeti','orbita','jungla','disco','dulce']) {
  const copy=decodeSnapshot(encodeSnapshot({...birthday,theme,palette:'noche'}));
  assert.equal(copy.theme,theme);assert.equal(copy.palette,'noche');
 }
 assert.equal(decodeSnapshot(encodeSnapshot(birthday)).theme,'confeti');
 assert.equal(decodeSnapshot(encodeSnapshot({...birthday,theme:'invalid'})).theme,'confeti');
});
