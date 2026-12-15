import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const SUPABASE_URL="https://dlcncwwgduilrgmgfflx.supabase.co";
const SUPABASE_KEY="sb_publishable_sd7mKY2f165RAwD1zM4Prw_5HjtBFi0";
const supabase=createClient(SUPABASE_URL,SUPABASE_KEY);
const $=id=>document.getElementById(id);
let user=null, profile=null, profileExists=false, signupMode=false;
function message(id,text){const el=$(id);el.textContent=text;el.classList.remove("hidden")}
function clearMessage(id){$(id).textContent="";$(id).classList.add("hidden")}
function showAuth(){ $("authView").classList.remove("hidden");$("editorView").classList.add("hidden")}
function showEditor(){ $("authView").classList.add("hidden");$("editorView").classList.remove("hidden")}
function errorText(error){return error?.message||"Ocurrió un error. Inténtalo de nuevo."}
function publicUrl(){return new URL("bio.html?u="+encodeURIComponent(profile.username),location.href).href}
function renderPublish(){ $("publicAddress").textContent=profile.is_published?publicUrl():"Tu página todavía no está publicada."; $("publishBtn").textContent=profile.is_published?"Ocultar mi BioLINK":"Publicar mi BioLINK"; $("viewPublicBtn").classList.toggle("hidden",!profile.is_published);$("viewPublicBtn").href=publicUrl()}
async function loadProfile(){
 const {data,error}=await supabase.from("profiles").select("*").eq("id",user.id).maybeSingle();
 if(error)throw error;
 if(!data){profileExists=false;showEditor();$("welcomeText").textContent="Completa tu perfil para comenzar.";
  $("username").value=(user.email||"usuario").split("@")[0].toLowerCase().replace(/[^a-z0-9_]/g,"").slice(0,24)||"usuario";
  $("displayName").value=user.user_metadata?.display_name||"";
  profile={id:user.id,username:$("username").value,display_name:"",bio:"",avatar_url:null,is_published:false};
 }else{profileExists=true;profile=data;$("username").value=data.username;$("displayName").value=data.display_name;$("bioText").value=data.bio||"";$("avatarUrl").value=data.avatar_url||"";}
 $("welcomeText").textContent=user.email||"Sesión iniciada";
 renderPublish();await loadLinks();showEditor();
}
async function loadLinks(){
 const {data,error}=await supabase.from("links").select("*").eq("profile_id",user.id).order("sort_order").order("created_at");
 if(error)throw error;
 const list=$("linksList");list.replaceChildren();
 if(!data.length){const p=document.createElement("p");p.className="muted";p.textContent="Todavía no agregaste enlaces.";list.append(p);return}
 data.forEach(link=>{const row=document.createElement("div");row.className="link-item";const info=document.createElement("div");const title=document.createElement("strong");title.textContent=link.title;const url=document.createElement("small");url.textContent=link.url;info.append(title,url);const del=document.createElement("button");del.className="small-btn danger";del.type="button";del.textContent="Eliminar";del.addEventListener("click",()=>deleteLink(link.id));row.append(info,del);list.append(row)});
}
$("toggleAuth").addEventListener("click",()=>{signupMode=!signupMode;$("authTitle").textContent=signupMode?"Crear cuenta":"Inicia sesión";$("authDescription").textContent=signupMode?"Regístrate para crear y administrar tu BioLINK.":"Accede para administrar tu BioLINK.";$("signupNameWrap").classList.toggle("hidden",!signupMode);$("authSubmit").textContent=signupMode?"Crear cuenta":"Entrar";$("toggleAuth").textContent=signupMode?"Ya tengo cuenta":"Crear cuenta";$("authPassword").autocomplete=signupMode?"new-password":"current-password";clearMessage("authStatus")});
$("authForm").addEventListener("submit",async e=>{e.preventDefault();clearMessage("authStatus");$("authSubmit").disabled=true;try{
 const email=$("authEmail").value.trim(),password=$("authPassword").value;
 if(signupMode){const redirectTo=new URL("dashboard.html",location.href).href;const {data,error}=await supabase.auth.signUp({email,password,options:{emailRedirectTo:redirectTo,data:{display_name:$("signupName").value.trim()}}});if(error)throw error;if(data.user && Array.isArray(data.user.identities) && data.user.identities.length===0){message("authStatus","Ya existe una cuenta con ese correo. Inicia sesión o utiliza la opción de recuperación de contraseña.");return}if(!data.session){message("authStatus","Registro recibido. Revisa tu bandeja de entrada y spam; confirma tu correo desde el enlace más reciente. Después volverás a este panel para iniciar sesión.");return}user=data.user;await loadProfile()}
 else{const {data,error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;user=data.user;await loadProfile()}
 }catch(err){message("authStatus",errorText(err))}finally{$("authSubmit").disabled=false}});
$("profileForm").addEventListener("submit",async e=>{e.preventDefault();clearMessage("editorStatus");const username=$("username").value.trim().toLowerCase();if(!/^[a-z0-9_]{3,30}$/.test(username)){message("editorStatus","El usuario debe tener 3 a 30 caracteres: letras minúsculas, números o guion bajo.");return}
 const payload={id:user.id,username,display_name:$("displayName").value.trim(),bio:$("bioText").value.trim(),avatar_url:$("avatarUrl").value.trim()||null};
 const {data,error}=await supabase.from("profiles").upsert(payload).select().single();if(error){message("editorStatus",error.code==="23505"?"Ese nombre de usuario ya está ocupado. Elige otro.":errorText(error));return}profile={...profile,...data};profileExists=true;renderPublish();message("editorStatus","Perfil guardado correctamente.")});
async function ensureProfileSaved(){
 const username=$("username").value.trim().toLowerCase();
 if(!/^[a-z0-9_]{3,30}$/.test(username)){
  throw new Error("Completa un nombre de usuario válido (3 a 30 caracteres, letras, números o guion bajo).");
 }
 const payload={
  id:user.id,
  username,
  display_name:$("displayName").value.trim(),
  bio:$("bioText").value.trim(),
  avatar_url:$("avatarUrl").value.trim()||null
 };
 const {data,error}=await supabase.from("profiles").upsert(payload,{onConflict:"id"}).select().single();
 if(error)throw error;
 profile=data;
 profileExists=true;
 renderPublish();
 return data;
}

$("linkForm").addEventListener("submit",async e=>{
 e.preventDefault();
 clearMessage("editorStatus");
 const title=$("linkTitle").value.trim();
 const rawUrl=$("linkUrl").value.trim();
 if(!title){message("editorStatus","Escribe un nombre para el enlace.");return}
 let parsedUrl;
 try{parsedUrl=new URL(rawUrl)}catch{message("editorStatus","Escribe una dirección válida, por ejemplo https://instagram.com/tuusuario");return}
 if(!["http:","https:"].includes(parsedUrl.protocol)){
  message("editorStatus","El enlace debe comenzar con http:// o https://.");
  return;
 }
 const submit=e.submitter;
 if(submit)submit.disabled=true;
 try{
  const savedProfile=await ensureProfileSaved();
  const {error}=await supabase.from("links").insert({
   profile_id:savedProfile.id,
   title,
   url:parsedUrl.href
  });
  if(error)throw error;
  $("linkForm").reset();
  await loadLinks();
  message("editorStatus","Enlace guardado correctamente en tu perfil.");
 }catch(error){
  console.error("Error al guardar enlace:",error);
  message("editorStatus","No se pudo guardar el enlace: "+errorText(error));
 }finally{
  if(submit)submit.disabled=false;
 }
});
async function deleteLink(id){const {error}=await supabase.from("links").delete().eq("id",id);if(error){message("editorStatus",errorText(error));return}await loadLinks();message("editorStatus","Enlace eliminado.")}
$("publishBtn").addEventListener("click",async()=>{if(!profileExists){message("editorStatus","Guarda primero tu perfil.");return}const next=!profile.is_published;const {data,error}=await supabase.from("profiles").update({is_published:next}).eq("id",user.id).select().single();if(error){message("editorStatus",errorText(error));return}profile=data;renderPublish();message("editorStatus",next?"Tu BioLINK ya está publicada.":"Tu BioLINK está oculta.")});
$("logoutBtn").addEventListener("click",async()=>{await supabase.auth.signOut();user=null;profile=null;showAuth()});
const {data:{session}}=await supabase.auth.getSession();if(session){user=session.user;try{await loadProfile()}catch(err){showAuth();message("authStatus",errorText(err))}}else showAuth();
