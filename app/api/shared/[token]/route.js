import { handle,user,sameOrigin,body } from '../../../../lib/http.js';
import { sharedList,reservation } from '../../../../lib/repository.js';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const GET=(request,context)=>handle(async()=>sharedList((await context.params).token,await user(false)));
export const POST=(request,context)=>handle(async()=>{sameOrigin(request);const uid=await user(),data=await body(request);return reservation((await context.params).token,data.giftId,uid,data.action);});
