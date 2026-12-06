import { handle,user,sameOrigin,body } from '../../../../lib/http.js';
import { allLists,getList,saveList,deleteList,shareList } from '../../../../lib/repository.js';
import { AppError } from '../../../../lib/validation.js';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const GET=(request,context)=>handle(async()=>{const uid=await user(),{path=[]}=await context.params;if(path.length>1)throw new AppError('Ruta no encontrada.',404);return path.length?getList(path[0],uid):allLists(uid);});
export const PUT=(request,context)=>handle(async()=>{sameOrigin(request);const uid=await user(),{path=[]}=await context.params;if(path.length!==1)throw new AppError('Ruta no encontrada.',404);return saveList(path[0],uid,await body(request));});
export const DELETE=(request,context)=>handle(async()=>{sameOrigin(request);const uid=await user(),{path=[]}=await context.params;if(path.length!==1)throw new AppError('Ruta no encontrada.',404);await deleteList(path[0],uid);return {ok:true};});
export const POST=(request,context)=>handle(async()=>{sameOrigin(request);const uid=await user(),{path=[]}=await context.params;if(path.length!==2||path[1]!=='share')throw new AppError('Ruta no encontrada.',404);return shareList(path[0],uid,(await body(request)).enabled);});
