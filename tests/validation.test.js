import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {birthday} from '../lib/validation.js';
const valid={name:'Ana',age:'',date:'2099-01-01',gifts:[],invitation:false};
test('server rejects invalid dates, executable URLs, malformed photos, duplicate gifts and excessive payloads',()=>{
 assert.equal(birthday(valid).name,'Ana');
 for(const invalid of [{date:'2099-02-31'},{name:' '},{age:121},{invitation:true,time:'99:99',place:'Casa'},{photo:'data:image/svg+xml;base64,PHN2Zz4='},{gifts:[{id:randomUUID(),name:'test',url:'javascript:alert(1)'}]}])assert.throws(()=>birthday({...valid,...invalid}));
 const gift={id:randomUUID(),name:'Libro'};assert.throws(()=>birthday({...valid,gifts:[gift,gift]}));
 assert.throws(()=>birthday({...valid,gifts:Array(101).fill(gift)}));
 assert.ok(!('owner_id'in birthday({...valid,owner_id:'attacker',share_token:'public'})));
});
