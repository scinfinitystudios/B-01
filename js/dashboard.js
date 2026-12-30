import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const SUPABASE_URL="https://dlcncwwgduilrgmgfflx.supabase.co";
const SUPABASE_KEY="sb_publishable_sd7mKY2f165RAwD1zM4Prw_5HjtBFi0";
const supabase=createClient(SUPABASE_URL,SUPABASE_KEY);
const $=id=>document.getElementById(id);
let user=null, profile=null, profileExists=false, signupMode=false, selectedAvatarFile=null;
function message(id,text){const el=$(id);el.textContent=text;el.classList.remove("hidden")}
function clearMessage(id){$(id).textContent="";$(id).classList.add("hidden")}
function showAuth(){ $("authView").classList.remove("hidden");$("editorView").classList.add("hidden")}
function showEditor(){ $("authView").classList.add("hidden");$("editorView").classList.remove("hidden")}
function errorText(error){return error?.message||"Ocurrió un error. Inténtalo de nuevo."}
function renderAvatar(url,name){
 const img=$("avatarPreview"),placeholder=$("avatarPlaceholder");
 if(url){img.src=url;img.hidden=false;placeholder.hidden=true;img.onerror=()=>{img.hidden=true;placeholder.hidden=false}}
 else{img.removeAttribute("src");img.hidden=true;placeholder.hidden=false}
 placeholder.textContent=(name||"B").trim().charAt(0).toUpperCase()||"B";
}
async function uploadSelectedAvatar(){
 if(!selectedAvatarFile)return profile?.avatar_url||null;
 const file=selectedAvatarFile;
 const ext=({"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif"})[file.type];
 if(!ext)throw new Error("Formato no permitido. Usa JPG, PNG, WEBP o GIF.");
 if(file.size>3*1024*1024)throw new Error("La foto supera 3 MB. Elige una imagen más ligera.");
 const path=user.id+"/avatar."+ext;
 const {error}=await supabase.storage.from("avatars").upload(path,file,{upsert:true,contentType:file.type,cacheControl:"3600"});
 if(error)throw error;
 const {data}=supabase.storage.from("avatars").getPublicUrl(path);
 selectedAvatarFile=null;
 return data.publicUrl+"?v="+Date.now();
}

function publicUrl(){return new URL("bio.html?u="+encodeURIComponent(profile.username),location.href).href}
const pageBackgrounds={"purple-galaxy":"radial-gradient(ellipse at 78% 5%,rgba(128,72,220,.35),transparent 55%),#100b1c","midnight":"linear-gradient(145deg,#080b16,#151c2c)","plum":"linear-gradient(145deg,#24102f,#51204f)","ocean":"linear-gradient(145deg,#071b2c,#123e50)","custom":"linear-gradient(145deg,#080808,#202020)"};
const cardBackgrounds={"purple-galaxy":"linear-gradient(145deg,rgba(43,29,64,.96),rgba(20,14,32,.98))","deep-purple":"linear-gradient(145deg,#48236c,#21102f)","lavender":"linear-gradient(145deg,#624a83,#342544)","midnight":"linear-gradient(145deg,#20283b,#101522)","ocean":"linear-gradient(145deg,#16465b,#102536)","rose":"linear-gradient(145deg,#632b60,#2b1737)","custom":"linear-gradient(145deg,#252525,#101010)"};
function previewCardBackground(){const value=$("cardBackground")?.value||"purple-galaxy";const preview=$("cardBackgroundPreview");if(preview)preview.style.background=cardBackgrounds[value]||cardBackgrounds["purple-galaxy"]}
function previewPageBackground(){const value=$("pageBackground")?.value||"purple-galaxy";const preview=$("pageBackgroundPreview");if(preview)preview.style.background=pageBackgrounds[value]||pageBackgrounds["purple-galaxy"]}
function renderPublish(){ $("publicAddress").textContent=profile.is_published?publicUrl():"Tu página todavía no está publicada."; $("publishBtn").textContent=profile.is_published?"Ocultar mi BioLINK":"Publicar mi BioLINK"; $("viewPublicBtn").classList.toggle("hidden",!profile.is_published);$("viewPublicBtn").href=publicUrl()}
async function loadProfile(){
 const {data,error}=await supabase.from("profiles").select("*").eq("id",user.id).maybeSingle();
 if(error)throw error;
 if(!data){profileExists=false;showEditor();$("welcomeText").textContent="Completa tu perfil para comenzar.";
  $("username").value=(user.email||"usuario").split("@")[0].toLowerCase().replace(/[^a-z0-9_]/g,"").slice(0,24)||"usuario";
  $("displayName").value=user.user_metadata?.display_name||"";
  profile={id:user.id,username:$("username").value,display_name:"",bio:"",avatar_url:null,is_published:false,page_background:"purple-galaxy",profile_layout:"classic"};$("profileLayout").value="classic";syncProfileLayoutChoices();$("pageBackground").value="purple-galaxy";$("cardBackground").value="purple-galaxy";previewPageBackground();previewCardBackground();renderAvatar(null,$("displayName").value);
 }else{profileExists=true;profile=data;$("username").value=data.username;$("displayName").value=data.display_name;$("bioText").value=data.bio||"";$("pageBackground").value=data.page_background||"purple-galaxy";$("cardBackground").value=data.card_background||"purple-galaxy";$("profileLayout").value=data.profile_layout||"classic";syncProfileLayoutChoices();previewPageBackground();previewCardBackground();renderAvatar(data.avatar_url,data.display_name||data.username);}
 $("welcomeText").textContent=user.email||"Sesión iniciada";
 renderPublish();await loadLinks();await loadAnalytics();showEditor();
}
async function uploadLinkBackground(file,linkId){
 const ext=({"image/jpeg":"jpg","image/png":"png","image/webp":"webp"})[file.type];
 if(!ext)throw new Error("La imagen debe ser JPG, PNG o WEBP.");
 if(file.size>5*1024*1024)throw new Error("La imagen de fondo no puede superar 5 MB.");
 const path=user.id+"/"+linkId+"-"+Date.now()+"."+ext;
 const {error}=await supabase.storage.from("link-backgrounds").upload(path,file,{contentType:file.type,cacheControl:"3600",upsert:false});
 if(error)throw error;
 return supabase.storage.from("link-backgrounds").getPublicUrl(path).data.publicUrl;
}
function styleControl(label,type,value,options){
 const wrap=document.createElement("label");wrap.textContent=label;
 let input;
 if(type==="select"&&["Tipografía","Tamaño de letra","Grosor de letra","Degradado","Redondeo","Sombra"].includes(label)){
  input=document.createElement("select");input.hidden=true;
  options.forEach(([v,t])=>{const o=document.createElement("option");o.value=v;o.textContent=t;input.append(o)});
  input.value=String(value);
  const picker=document.createElement("div");picker.className="font-picker";picker.style.position="relative";
  const trigger=document.createElement("button");trigger.type="button";trigger.className="font-picker-trigger";trigger.style.cssText="width:100%;padding:11px 12px;border:1px solid var(--border);border-radius:9px;background:#20152f;color:white;text-align:left;cursor:pointer";
  const menu=document.createElement("div");menu.className="font-picker-menu";menu.hidden=true;menu.style.cssText="position:absolute;z-index:30;top:calc(100% + 6px);left:0;right:0;max-height:260px;overflow:auto;padding:5px;border:1px solid var(--border);border-radius:11px;background:#21172f;box-shadow:0 12px 30px #0008";
  const styleSample=(el,v)=>{if(label==="Tipografía")el.style.fontFamily=v;if(label==="Tamaño de letra")el.style.fontSize=Number(v)+"px";if(label==="Grosor de letra")el.style.fontWeight=String(v);if(label==="Degradado")el.style.background=v==="none"?"#20152f":v;if(label==="Redondeo")el.style.borderRadius=Number(v)+"px";if(label==="Sombra")el.style.boxShadow=({"none":"none","soft":"0 5px 14px #0005","glow":"0 0 18px #b77bff99","strong":"0 10px 28px #0009"})[v]||"none"};
  const sync=()=>{const selected=options.find(([v])=>String(v)===input.value);trigger.textContent=selected?selected[1]:input.value;styleSample(trigger,input.value)};
  options.forEach(([v,t])=>{const option=document.createElement("button");option.type="button";option.textContent=t;option.style.cssText="display:block;width:100%;padding:11px 10px;border:0;border-radius:7px;background:transparent;color:#fff;text-align:left;cursor:pointer";styleSample(option,v);option.addEventListener("click",()=>{input.value=String(v);input.dispatchEvent(new Event("change",{bubbles:true}));sync();menu.hidden=true});menu.append(option)});
  trigger.addEventListener("click",()=>{menu.hidden=!menu.hidden});
  picker.append(trigger,menu);wrap.append(input,picker);sync();
  return {wrap,input};
 }
 if(type==="select"){
  input=document.createElement("select");
  options.forEach(([v,t])=>{const o=document.createElement("option");o.value=v;o.textContent=t;input.append(o)});
  input.value=String(value);
 }else{
  input=document.createElement("input");input.type=type;
  if(type!=="file"&&type!=="checkbox")input.value=value;
 }
 wrap.append(input);return {wrap,input};
}
async function saveLinkStyle(link,controls,saveButton){
 saveButton.disabled=true;
 try{
  let background_image_url=link.background_image_url||null;
  const file=controls.image.input.files?.[0];
  if(file)background_image_url=await uploadLinkBackground(file,link.id);
  if(controls.clearImage.input.checked)background_image_url=null;
  const payload={
   background_color:controls.bg.input.value,
   text_color:controls.text.input.value,
   font_family:controls.font.input.value,
   font_size:Number(controls.size.input.value),
   font_weight:Number(controls.weight.input.value),
   background_image_url,
   background_gradient:controls.gradient.input.value,
   border_radius:Number(controls.radius.input.value),
   shadow_style:controls.shadow.input.value
  };
  const {error}=await supabase.from("links").update(payload).eq("id",link.id).eq("profile_id",user.id);
  if(error)throw error;
  message("editorStatus","Diseño del botón guardado.");
  await loadLinks();
 }catch(error){message("editorStatus","No se pudo guardar el diseño: "+errorText(error))}
 finally{saveButton.disabled=false}
}
let activeLinkDrag=null;
function moveDragGhost(x,y){
 const d=activeLinkDrag;if(!d?.ghost)return;
 d.ghost.style.transform="translate3d("+x+"px,"+y+"px,0) translate3d(-50%,-50%,0) scale(1.025)";
}
function linkDragMove(x,y){
 const d=activeLinkDrag;if(!d)return;
 moveDragGhost(x,y);
 const target=document.elementFromPoint(x,y)?.closest?.(".link-entry");
 const list=$("linksList"),dragged=d.entry;
 if(!target||target===dragged||!list.contains(target))return;
 const rect=target.getBoundingClientRect();
 if(y<rect.top+rect.height/2){if(dragged.nextElementSibling!==target)list.insertBefore(dragged,target)}
 else if(target.nextElementSibling!==dragged)list.insertBefore(dragged,target.nextElementSibling);
 d.moved=true;
}
async function persistLinkOrder(){
 const entries=[...$("linksList").querySelectorAll(":scope > .link-entry")];
 try{for(let i=0;i<entries.length;i++){const {error}=await supabase.from("links").update({sort_order:(i+1)*10}).eq("id",entries[i].dataset.linkId).eq("profile_id",user.id);if(error)throw error}message("editorStatus","Nuevo orden guardado.")}
 catch(error){message("editorStatus","No se pudo guardar el orden: "+errorText(error));await loadLinks()}
}
async function linkDragFinish(){
 if(!activeLinkDrag)return;
 const d=activeLinkDrag;activeLinkDrag=null;
 d.ghost?.classList.add("link-drag-settle");
 d.entry.classList.remove("is-dragging");
 document.body.classList.remove("link-reordering");
 setTimeout(()=>d.ghost?.remove(),180);
 if(d.moved)await persistLinkOrder();
}
function startLinkDrag(entry,x,y){
 if(activeLinkDrag)return;
 const rect=entry.getBoundingClientRect();
 const ghost=entry.cloneNode(true);
 ghost.classList.add("link-drag-ghost");
 ghost.style.width=rect.width+"px";
 ghost.style.left="0";ghost.style.top="0";
 document.body.append(ghost);
 activeLinkDrag={entry,ghost,moved:false};
 entry.classList.add("is-dragging");
 document.body.classList.add("link-reordering");
 moveDragGhost(x,y);
}
function enableLinkDragging(handle,entry){
 handle.addEventListener("touchstart",e=>{if(e.touches.length!==1)return;const t=e.touches[0];e.preventDefault();startLinkDrag(entry,t.clientX,t.clientY)},{passive:false});
 handle.addEventListener("mousedown",e=>{if(e.button!==0)return;e.preventDefault();startLinkDrag(entry,e.clientX,e.clientY)});
}
document.addEventListener("touchmove",e=>{if(!activeLinkDrag||e.touches.length!==1)return;const t=e.touches[0];e.preventDefault();linkDragMove(t.clientX,t.clientY)},{passive:false});
document.addEventListener("touchend",()=>{if(activeLinkDrag)linkDragFinish()});
document.addEventListener("touchcancel",()=>{if(activeLinkDrag)linkDragFinish()});
document.addEventListener("mousemove",e=>{if(activeLinkDrag)linkDragMove(e.clientX,e.clientY)});
document.addEventListener("mouseup",()=>{if(activeLinkDrag)linkDragFinish()});
async function loadLinks(){
 const {data,error}=await supabase.from("links").select("*").eq("profile_id",user.id).order("sort_order").order("created_at");
 if(error)throw error;
 const list=$("linksList");list.replaceChildren();
 if(!data.length){const p=document.createElement("p");p.className="muted";p.textContent="Todavía no agregaste enlaces.";list.append(p);return}
 data.forEach(link=>{
  const entry=document.createElement("div");entry.className="link-entry";entry.dataset.linkId=link.id;
  const row=document.createElement("div");row.className="link-item";
  const grip=document.createElement("button");grip.type="button";grip.className="link-drag-handle";grip.textContent="☰";grip.title="Mantén pulsado y arrastra para ordenar";grip.setAttribute("aria-label","Arrastrar para cambiar el orden");
  enableLinkDragging(grip,entry);
  const info=document.createElement("div");info.className="link-main";
  const title=document.createElement("strong");title.textContent=link.title;
  const url=document.createElement("small");url.textContent=link.url;
  info.append(title,url);
  const actions=document.createElement("div");actions.className="link-actions";
  const customize=document.createElement("button");customize.className="small-btn";customize.type="button";customize.textContent="Diseño";
  const del=document.createElement("button");del.className="small-btn danger";del.type="button";del.textContent="Eliminar";
  actions.append(customize,del);row.append(grip,info,actions);entry.append(row);list.append(entry);

  const panel=document.createElement("div");panel.className="link-style-editor hidden";
  customize.addEventListener("click",()=>panel.classList.toggle("hidden"));
  del.addEventListener("click",()=>deleteLink(link.id));
  const bg=styleControl("Color de fondo","color",link.background_color||"#34204f");
  const text=styleControl("Color de letra","color",link.text_color||"#ffffff");
  const font=styleControl("Tipografía","select",link.font_family||"Inter",[["Inter","Inter"],["Arial","Arial"],["Georgia","Georgia"],["Verdana","Verdana"],["Trebuchet MS","Trebuchet MS"],["Courier New","Courier New"]]);
  const size=styleControl("Tamaño de letra","select",link.font_size||15,[[12,"12 px"],[13,"13 px"],[14,"14 px"],[15,"15 px"],[16,"16 px"],[18,"18 px"],[20,"20 px"],[22,"22 px"],[24,"24 px"]]);
  const weight=styleControl("Grosor de letra","select",link.font_weight||700,[[400,"Normal"],[500,"Medio"],[600,"Seminegrita"],[700,"Negrita"],[800,"Extra negrita"],[900,"Máximo"]]);
  const image=styleControl("Imagen de fondo (opcional)","file","");
  image.input.accept="image/jpeg,image/png,image/webp";
  const gradient=styleControl("Degradado", "select",link.background_gradient||"none",[["none","Sin degradado"],["linear-gradient(110deg,#593581,#39244f)","Violeta"],["linear-gradient(110deg,#31205c,#9b5cff)","Galaxy"],["linear-gradient(110deg,#123b50,#267b91)","Océano"],["linear-gradient(110deg,#6b245d,#c04b91)","Aurora"],["linear-gradient(110deg,#202020,#555555)","Grafito"]]);
  const radius=styleControl("Redondeo","select",link.border_radius??14,[[0,"0 px"],[8,"8 px"],[12,"12 px"],[16,"16 px"],[20,"20 px"],[24,"24 px"],[28,"28 px"],[32,"32 px"]]);
  const shadow=styleControl("Sombra","select",link.shadow_style||"soft",[["none","Sin sombra"],["soft","Suave"],["glow","Resplandor"],["strong","Intensa"]]);
  const clearImage=styleControl("Quitar imagen de fondo","checkbox","");
  const preview=document.createElement("div");preview.className="link-style-preview wide";preview.textContent=link.title;
  const applyPreview=()=>{preview.style.backgroundColor=bg.input.value;preview.style.backgroundImage=link.background_image_url?"linear-gradient(#0004,#0004),url("+JSON.stringify(link.background_image_url)+")":gradient.input.value==="none"?"none":gradient.input.value;preview.style.color=text.input.value;preview.style.fontFamily=font.input.value;preview.style.fontSize=size.input.value+"px";preview.style.fontWeight=weight.input.value;preview.style.borderRadius=radius.input.value+"px";preview.style.boxShadow=({"none":"none","soft":"0 5px 14px #0005","glow":"0 0 18px #b77bff99","strong":"0 10px 28px #0009"})[shadow.input.value];preview.style.backgroundSize="cover";preview.style.backgroundPosition="center"};
  [bg.input,text.input,font.input,size.input,weight.input,gradient.input,radius.input,shadow.input].forEach(el=>el.addEventListener("change",applyPreview));
  image.input.addEventListener("change",()=>{const file=image.input.files?.[0];if(file){const local=URL.createObjectURL(file);preview.style.backgroundImage="linear-gradient(#0004,#0004),url("+JSON.stringify(local)+")";preview.style.backgroundSize="cover";preview.style.backgroundPosition="center"}});
  applyPreview();
  const save=document.createElement("button");save.type="button";save.className="button wide";save.textContent="Guardar diseño";
  const controls={bg,text,font,size,weight,gradient,radius,shadow,image,clearImage};
  save.addEventListener("click",()=>saveLinkStyle(link,controls,save));
  [bg.wrap,text.wrap,gradient.wrap,font.wrap,size.wrap,weight.wrap,radius.wrap,shadow.wrap,image.wrap,clearImage.wrap].forEach(x=>panel.append(x));
  panel.append(preview,save);entry.append(panel);
 });
}
async function loadAnalytics(){
 const list=$("analyticsLinkList");
 if(!user||!profile){list.textContent="Inicia sesión para consultar tus estadísticas.";return}
 list.textContent="Cargando estadísticas…";
 try{
  const {data,error}=await supabase.rpc("get_profile_analytics",{p_profile_id:user.id});
  if(error)throw error;
  const stats=data||{};
  const views=Number(stats.views)||0;
  const clicks=Number(stats.clicks)||0;
  $("analyticsViews").textContent=views.toLocaleString("es-PE");
  $("analyticsClicks").textContent=clicks.toLocaleString("es-PE");
  $("analyticsRate").textContent=(views?((clicks/views)*100):0).toFixed(1)+"%";
  list.replaceChildren();
  const links=Array.isArray(stats.links)?stats.links:[];
  if(!links.length){list.textContent="Todavía no tienes enlaces registrados.";return}
  links.sort((a,b)=>(Number(b.clicks)||0)-(Number(a.clicks)||0));
  links.forEach(link=>{
   const row=document.createElement("div");row.className="analytics-link-row";
   const title=document.createElement("span");title.className="analytics-link-title";title.textContent=link.title||"Enlace";
   const count=document.createElement("strong");count.className="analytics-link-count";count.textContent=(Number(link.clicks)||0).toLocaleString("es-PE")+" clics";
   row.append(title,count);list.append(row);
  });
 }catch(error){
  list.textContent="No se pudieron cargar las estadísticas: "+errorText(error);
 }
}
$("refreshAnalytics").addEventListener("click",loadAnalytics);
$("toggleAuth").addEventListener("click",()=>{signupMode=!signupMode;$("authTitle").textContent=signupMode?"Crear cuenta":"Inicia sesión";$("authDescription").textContent=signupMode?"Regístrate para crear y administrar tu BioLINK.":"Accede para administrar tu BioLINK.";$("signupNameWrap").classList.toggle("hidden",!signupMode);$("authSubmit").textContent=signupMode?"Crear cuenta":"Entrar";$("toggleAuth").textContent=signupMode?"Ya tengo cuenta":"Crear cuenta";$("authPassword").autocomplete=signupMode?"new-password":"current-password";clearMessage("authStatus")});
$("authForm").addEventListener("submit",async e=>{e.preventDefault();clearMessage("authStatus");$("authSubmit").disabled=true;try{
 const email=$("authEmail").value.trim(),password=$("authPassword").value;
 if(signupMode){const redirectTo=new URL("dashboard.html",location.href).href;const {data,error}=await supabase.auth.signUp({email,password,options:{emailRedirectTo:redirectTo,data:{display_name:$("signupName").value.trim()}}});if(error)throw error;if(data.user && Array.isArray(data.user.identities) && data.user.identities.length===0){message("authStatus","Ya existe una cuenta con ese correo. Inicia sesión o utiliza la opción de recuperación de contraseña.");return}if(!data.session){message("authStatus","Registro recibido. Revisa tu bandeja de entrada y spam; confirma tu correo desde el enlace más reciente. Después volverás a este panel para iniciar sesión.");return}user=data.user;await loadProfile()}
 else{const {data,error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;user=data.user;await loadProfile()}
 }catch(err){message("authStatus",errorText(err))}finally{$("authSubmit").disabled=false}});
$("avatarFile").addEventListener("change",e=>{
 const file=e.target.files?.[0];if(!file)return;
 if(!["image/jpeg","image/png","image/webp","image/gif"].includes(file.type)){message("editorStatus","Formato no permitido. Usa JPG, PNG, WEBP o GIF.");e.target.value="";return}
 if(file.size>3*1024*1024){message("editorStatus","La foto supera 3 MB. Elige una imagen más ligera.");e.target.value="";return}
 selectedAvatarFile=file;
 const previewUrl=URL.createObjectURL(file),img=$("avatarPreview");
 img.src=previewUrl;img.hidden=false;$("avatarPlaceholder").hidden=true;
 img.onload=()=>URL.revokeObjectURL(previewUrl);
});
$("pageBackground").addEventListener("change",previewPageBackground);
$("cardBackground").addEventListener("change",previewCardBackground);
function syncProfileLayoutChoices(){const value=$("profileLayout").value;document.querySelectorAll("[data-layout-choice]").forEach(button=>{const active=button.dataset.layoutChoice===value;button.setAttribute("aria-pressed",String(active));});const preview=$("profileLayoutPreview");if(preview)preview.dataset.selected=value;}
let layoutSaveTimer=null;
async function saveSelectedLayout(){
 const value=$("profileLayout").value;
 syncProfileLayoutChoices();
 if(!profileExists||!user)return;
 clearTimeout(layoutSaveTimer);
 layoutSaveTimer=setTimeout(async()=>{
  document.querySelectorAll("[data-layout-choice]").forEach(button=>button.disabled=true);
  try{
   const {data,error}=await supabase.from("profiles").update({profile_layout:value}).eq("id",user.id).select().single();
   if(error)throw error;
   profile={...profile,...data};
   message("editorStatus","Diseño "+({classic:"Clásico",spotlight:"Profesional",compact:"Compacto"}[value]||value)+" guardado. Abre o actualiza tu BioLINK para ver el cambio.");
  }catch(error){message("editorStatus","No se pudo guardar el diseño: "+errorText(error));}
  finally{document.querySelectorAll("[data-layout-choice]").forEach(button=>button.disabled=false);}
 },120);
}
$("profileLayout").addEventListener("change",saveSelectedLayout);
document.querySelectorAll("[data-layout-choice]").forEach(button=>button.addEventListener("click",()=>{$("profileLayout").value=button.dataset.layoutChoice;saveSelectedLayout();}));
syncProfileLayoutChoices();
$("profileForm").addEventListener("submit",async e=>{
 e.preventDefault();clearMessage("editorStatus");
 const username=$("username").value.trim().toLowerCase();
 if(!/^[a-z0-9_]{3,30}$/.test(username)){message("editorStatus","El usuario debe tener 3 a 30 caracteres: letras minúsculas, números o guion bajo.");return}
 const submit=e.submitter;if(submit)submit.disabled=true;
 try{
  const avatar_url=await uploadSelectedAvatar();
  const payload={id:user.id,username,display_name:$("displayName").value.trim(),bio:$("bioText").value.trim(),avatar_url,page_background:$("pageBackground").value,card_background:$("cardBackground").value,profile_layout:$("profileLayout").value};
  const {data,error}=await supabase.from("profiles").upsert(payload).select().single();
  if(error)throw error;
  profile={...profile,...data};profileExists=true;
  renderAvatar(data.avatar_url,data.display_name||data.username);renderPublish();
  message("editorStatus","Perfil y fotografía guardados correctamente.");
 }catch(error){message("editorStatus",error.code==="23505"?"Ese nombre de usuario ya está ocupado. Elige otro.":"No se pudo guardar el perfil: "+errorText(error))}
 finally{if(submit)submit.disabled=false}
});
async function ensureProfileSaved(){
 const username=$("username").value.trim().toLowerCase();
 if(!/^[a-z0-9_]{3,30}$/.test(username))throw new Error("Completa un nombre de usuario válido (3 a 30 caracteres, letras, números o guion bajo).");
 const avatar_url=await uploadSelectedAvatar();
 const payload={id:user.id,username,display_name:$("displayName").value.trim(),bio:$("bioText").value.trim(),avatar_url,page_background:$("pageBackground").value,card_background:$("cardBackground").value,profile_layout:$("profileLayout").value};
 const {data,error}=await supabase.from("profiles").upsert(payload,{onConflict:"id"}).select().single();
 if(error)throw error;
 profile=data;profileExists=true;renderAvatar(data.avatar_url,data.display_name||data.username);renderPublish();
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
  const {data:lastLinks,error:lastError}=await supabase.from("links").select("sort_order").eq("profile_id",savedProfile.id).order("sort_order",{ascending:false}).limit(1);
  if(lastError)throw lastError;
  const nextOrder=(lastLinks?.[0]?.sort_order||0)+10;
  const {error}=await supabase.from("links").insert({
   profile_id:savedProfile.id,
   title,
   url:parsedUrl.href,
   sort_order:nextOrder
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
