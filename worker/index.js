const OWNER="thedeverfankhajo-bot",REPO="Golshiftehlabafi",BRANCH="main",DATA="data/site.json";
const cors=(origin,env)=>({ "Access-Control-Allow-Origin": origin===env.ALLOWED_ORIGIN?origin:"null","Access-Control-Allow-Methods":"GET,PUT,POST,DELETE,OPTIONS","Access-Control-Allow-Headers":"Content-Type,X-Admin-Password","Vary":"Origin","Cache-Control":"no-store" });
function json(data,status=200,headers={}){return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});}
function path(p){return p.split("/").map(encodeURIComponent).join("/");}
async function gh(env,p,init={}){const r=await fetch("https://api.github.com/repos/"+OWNER+"/"+REPO+"/contents/"+path(p)+(init.query||""),{method:init.method||"GET",headers:{"Accept":"application/vnd.github+json","Authorization":"Bearer "+env.GITHUB_TOKEN,"X-GitHub-Api-Version":"2022-11-28","Content-Type":"application/json"},body:init.body?JSON.stringify(init.body):undefined});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.message||"GitHub API error "+r.status);return d;}
function b64(bytes){let s="";for(let i=0;i<bytes.length;i+=0x8000)s+=String.fromCharCode(...bytes.subarray(i,i+0x8000));return btoa(s);}
function decode(s){return new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,"")),c=>c.charCodeAt(0)));}
function validData(d){return d&&d.profile&&Array.isArray(d.items)&&JSON.stringify(d).length<900000;}
export default {
 async fetch(req,env){
  const origin=req.headers.get("Origin")||"";
  const headers=cors(origin,env);
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
  if(origin!==env.ALLOWED_ORIGIN)return json({error:"Origin not allowed"},403,headers);
  if(!env.ADMIN_PASSWORD||!env.GITHUB_TOKEN)return json({error:"Worker secrets are not configured"},503,headers);
  if(req.headers.get("X-Admin-Password")!==env.ADMIN_PASSWORD)return json({error:"Unauthorized"},401,headers);
  const url=new URL(req.url);
  try{
   if(url.pathname==="/api/health"&&req.method==="GET")return json({ok:true},200,headers);
   if(url.pathname==="/api/content"&&req.method==="GET"){
    const d=await gh(env,DATA,{query:"?ref="+BRANCH});
    return json({data:JSON.parse(decode(d.content)),sha:d.sha},200,headers);
   }
   if(url.pathname==="/api/content"&&req.method==="PUT"){
    const body=await req.json();
    if(!validData(body.data)||typeof body.sha!=="string")return json({error:"Invalid content or missing revision"},400,headers);
    const current=await gh(env,DATA,{query:"?ref="+BRANCH});
    if(current.sha!==body.sha)return json({error:"Conflict: content changed. Refresh before saving."},409,headers);
    const updated=await gh(env,DATA,{method:"PUT",body:{message:"Update site content via protected admin",content:b64(new TextEncoder().encode(JSON.stringify(body.data,null,2)+"\n")),branch:BRANCH,sha:current.sha}});
    return json({ok:true,sha:updated.content.sha},200,headers);
   }
   if(url.pathname==="/api/media"&&req.method==="POST"){
    const body=await req.json(),name=String(body.name||""),mime=String(body.mime||""),data=String(body.data||"");
    const allowed={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif","image/avif":"avif","video/mp4":"mp4","video/webm":"webm","video/quicktime":"mov"};
    if(!allowed[mime]||!/^[-\w.]{1,70}$/.test(name)||!/^[A-Za-z0-9+/=]+$/.test(data))return json({error:"Invalid media"},400,headers);
    const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0)),max=mime.startsWith("video/")?20*1024*1024:8*1024*1024;
    if(!bytes.length||bytes.length>max)return json({error:"File size limit exceeded"},413,headers);
    const safe=name.replace(/\.[^.]+$/,"").slice(0,40)||"media",file="uploads/"+crypto.randomUUID()+"-"+safe+"."+allowed[mime];
    await gh(env,file,{method:"PUT",body:{message:"Add portfolio media",content:b64(bytes),branch:BRANCH}});
    return json({path:file},201,headers);
   }
   if(url.pathname==="/api/media"&&req.method==="DELETE"){
    const file=String(url.searchParams.get("path")||"");
    if(!/^uploads\/[\w.-]+\.(?:jpg|jpeg|png|webp|gif|avif|mp4|webm|mov)$/i.test(file))return json({error:"Invalid media path"},400,headers);
    const current=await gh(env,file,{query:"?ref="+BRANCH});
    await gh(env,file,{method:"DELETE",body:{message:"Remove portfolio media",sha:current.sha,branch:BRANCH}});
    return json({ok:true},200,headers);
   }
   return json({error:"Not found"},404,headers);
  }catch(e){return json({error:String(e.message||"Request failed").slice(0,240)},500,headers);}
 }
};
