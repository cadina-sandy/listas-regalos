import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
const base='http://localhost:3000',stamp=Date.now();
async function request(path,method='GET',data,cookie=''){
 const r=await fetch(base+'/api/'+path,{method,headers:{'Content-Type':'application/json',Origin:base,Cookie:cookie},...(data?{body:JSON.stringify(data)}:{})});
 const text=await r.text();const json=text?JSON.parse(text):{};return {status:r.status,json,cookie:r.headers.getSetCookie().map(c=>c.split(';')[0]).join('; ')};
}
const accounts=[];
for(const role of ['owner','guest']){
 const email=`wishlist-${role}-${stamp}@example.invalid`,password=randomBytes(24).toString('base64url');
 const signup=await request('auth/sign-up/email','POST',{email,password,name:'Prueba '+role});
 assert.equal(signup.status,200,JSON.stringify(signup.json));
 const signin=await request('auth/sign-in/email','POST',{email,password});assert.equal(signin.status,200,JSON.stringify(signin.json));
 const session=await request('auth/get-session','GET',null,signin.cookie);assert.ok(session.json.user);
 accounts.push({role,email,password,cookie:signin.cookie});
}

const owner=accounts[0],guest=accounts[1],id=crypto.randomUUID(),giftId=crypto.randomUUID();
const list={id,version:0,name:'Prueba HTTP',date:'2099-01-01',age:'',invitation:false,gifts:[{id:giftId,name:'Un libro',photo:''}]};
assert.equal((await request('lists/'+id,'PUT',list)).status,401);
assert.equal((await request('lists/'+id,'PUT',list,owner.cookie)).status,200);
assert.equal((await request('lists/'+id,'GET',null,guest.cookie)).status,404);
const sharing=await request('lists/'+id+'/share','POST',{enabled:true},owner.cookie);assert.equal(sharing.status,200);
const token=sharing.json.shareToken;
assert.equal((await request('shared/'+token)).status,200);
assert.equal((await request('shared/'+token,'POST',{giftId,action:'reserve'},guest.cookie)).status,200);
assert.equal((await request('shared/'+token,'GET',null,guest.cookie)).json.reservations[giftId],'mine');
const csrf=await fetch(base+'/api/lists/'+id,{method:'DELETE',headers:{'Content-Type':'application/json',Origin:'https://invalid.example',Cookie:owner.cookie}});assert.equal(csrf.status,403);
const bad=await request('auth/sign-in/email','POST',{email:owner.email,password:'Incorrect-Password-99'});assert.equal(bad.status,401);
assert.equal((await request('auth/sign-out','POST',{},owner.cookie)).status,200);
assert.equal((await request('lists','GET',null,owner.cookie)).status,401);
console.log('PASS: signup, signin, session, owner isolation, guest reservation, CSRF, wrong password, signout.');
const cleanup=await request('auth/sign-in/email','POST',{email:owner.email,password:owner.password});
assert.equal((await request('lists/'+id,'DELETE',{},cleanup.cookie)).status,200);
for(const account of accounts){const login=await request('auth/sign-in/email','POST',{email:account.email,password:account.password});await request('auth/delete-user','POST',{password:account.password},login.cookie);}
