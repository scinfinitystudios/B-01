import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const supabase=createClient("https://dlcncwwgduilrgmgfflx.supabase.co","sb_publishable_sd7mKY2f165RAwD1zM4Prw_5HjtBFi0");
const username=new URLSearchParams(location.search).get("u");
const status=document.getElementById("publicStatus");
if(!username){status.textContent="No se indicó qué BioLINK mostrar."}else{
 const {data:profile,error}=await supabase.from("profiles").select("username,display_name,bio,avatar_url,is_published").eq("username",username).eq("is_published",true).maybeSingle();
 if(error||!profile){status.textContent="Esta BioLINK no existe o no está publicada."}
 else{
  document.title=profile.display_name+" | BioLink Pro";
  document.getElementById("name").textContent=profile.display_name||profile.username;
  document.getElementById("bio").textContent=profile.bio||"";
  if(profile.avatar_url){const img=document.createElement("img");img.className="public-avatar";img.src=profile.avatar_url;img.alt="Foto de "+profile.display_name;document.getElementById("avatar").replaceWith(img)}else document.getElementById("avatar").textContent=(profile.display_name||profile.username).charAt(0).toUpperCase();
  const {data:links, error:linkError}=await supabase.from("links").select("title,url").eq("profile_id",await getProfileId(username)).eq("is_active",true).order("sort_order");
  if(linkError){status.textContent="No se pudieron cargar los enlaces."}else{const list=document.getElementById("publicLinks");links.forEach(link=>{const a=document.createElement("a");a.className="public-link";a.href=link.url;a.target="_blank";a.rel="noopener noreferrer";a.textContent=link.title;list.append(a)});status.textContent=links.length?"":"Esta página todavía no tiene enlaces."}
 }
}
async function getProfileId(name){const {data}=await supabase.from("profiles").select("id").eq("username",name).eq("is_published",true).single();return data?.id}
