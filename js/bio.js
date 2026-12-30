import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabase = createClient(
  "https://dlcncwwgduilrgmgfflx.supabase.co",
  "sb_publishable_sd7mKY2f165RAwD1zM4Prw_5HjtBFi0"
);

const $ = (id) => document.getElementById(id);
const username = new URLSearchParams(location.search).get("u");
const status = $("publicStatus");
let isProfileOwner = false;

function setStatus(message, type = "") {
  status.textContent = message;
  status.className = "public-status" + (type ? " " + type : "");
  status.hidden = !message;
}

function showInitial(name) {
  const fallback = $("avatarFallback");
  fallback.textContent = (name || "B").trim().charAt(0).toUpperCase() || "B";
  $("avatarSlot").replaceChildren(fallback);
}

function showAvatar(url, name) {
  showInitial(name);
  if (!url) return;

  const image = document.createElement("img");
  image.className = "public-avatar";
  image.alt = "Foto de perfil de " + (name || "usuario");
  image.loading = "eager";
  image.referrerPolicy = "no-referrer";
  image.src = url;
  image.addEventListener("error", () => showInitial(name), { once: true });
  $("avatarSlot").replaceChildren(image);
}

function safeHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : null;
  } catch {
    return null;
  }
}

function linkSymbol(title, url) {
  const value = (title + " " + url).toLowerCase();
  if (value.includes("whatsapp") || value.includes("wa.me")) return "W";
  if (value.includes("instagram")) return "◎";
  if (value.includes("tiktok")) return "♪";
  if (value.includes("youtube") || value.includes("youtu.be")) return "▶";
  if (value.includes("facebook") || value.includes("fb.com")) return "f";
  if (value.includes("telegram") || value.includes("t.me")) return "➤";
  if (value.includes("x.com") || value.includes("twitter")) return "𝕏";
  if (value.includes("linkedin")) return "in";
  return "↗";
}

async function loadPublicProfile() {
  if (!username) {
    setStatus("No se indicó el nombre de usuario de esta BioLINK.", "error");
    return;
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id,username,display_name,bio,avatar_url,is_published,page_background,card_background,profile_layout")
    .eq("username", username)
    .eq("is_published", true)
    .maybeSingle();

  if (error || !profile) {
    setStatus("Esta BioLINK no existe o todavía no está publicada.", "error");
    return;
  }

  const { data: { session } } = await supabase.auth.getSession();
  isProfileOwner = session?.user?.id === profile.id;
  if (!isProfileOwner) {
    const { error: viewError } = await supabase.from("analytics_events").insert({
      profile_id: profile.id,
      event_type: "view"
    });
    if (viewError) console.warn("No se pudo registrar la visita:", viewError);
  }

  const pageBackgrounds={"purple-galaxy":"radial-gradient(ellipse at 78% 5%,rgba(128,72,220,.35),transparent 55%),#100b1c","midnight":"linear-gradient(145deg,#080b16,#151c2c)","plum":"linear-gradient(145deg,#24102f,#51204f)","ocean":"linear-gradient(145deg,#071b2c,#123e50)","custom":"linear-gradient(145deg,#080808,#202020)"};
  document.body.style.background=pageBackgrounds[profile.page_background]||pageBackgrounds["purple-galaxy"];
  const cardBackgrounds={"purple-galaxy":"linear-gradient(145deg,rgba(43,29,64,.96),rgba(20,14,32,.98))","deep-purple":"linear-gradient(145deg,#48236c,#21102f)","lavender":"linear-gradient(145deg,#624a83,#342544)","midnight":"linear-gradient(145deg,#20283b,#101522)","ocean":"linear-gradient(145deg,#16465b,#102536)","rose":"linear-gradient(145deg,#632b60,#2b1737)","custom":"linear-gradient(145deg,#252525,#101010)"};
  const profileCard=document.querySelector(".public-card");
  if(profileCard)profileCard.style.background=cardBackgrounds[profile.card_background]||cardBackgrounds["purple-galaxy"];
  if(profileCard)profileCard.dataset.layout=["classic","spotlight","compact"].includes(profile.profile_layout)?profile.profile_layout:"classic";
  const shareUrl=location.href;
  const shareTitle=(profile.display_name||profile.username)+" | BioLINK";
  const shareText=profile.bio||"Conoce mi perfil y encuentra mis enlaces.";
  const shareButton=$("shareProfile");
  if(shareButton)shareButton.addEventListener("click",async()=>{
    try{
      if(navigator.share){await navigator.share({title:shareTitle,text:shareText,url:shareUrl});}
      else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(shareUrl);shareButton.textContent="Enlace copiado";}
      else{const field=document.createElement("textarea");field.value=shareUrl;field.style.position="fixed";field.style.opacity="0";document.body.append(field);field.select();const copied=document.execCommand("copy");field.remove();shareButton.textContent=copied?"Enlace copiado":"Copia el enlace desde la barra del navegador";}
    }catch(error){if(error?.name!=="AbortError")shareButton.textContent="No se pudo compartir. Inténtalo otra vez";}
  });
  const ogTitle=document.querySelector('meta[property="og:title"]');if(ogTitle)ogTitle.content=shareTitle;
  const ogDescription=document.querySelector('meta[property="og:description"]');if(ogDescription)ogDescription.content=shareText;
  const displayName = profile.display_name || profile.username || "BioLINK";
  document.title = displayName + " | BioLink Pro";
  $("name").textContent = displayName;

  const bio = $("bio");
  bio.textContent = profile.bio || "";
  bio.hidden = !profile.bio;

  showAvatar(profile.avatar_url, displayName);

  const { data: links, error: linksError } = await supabase
    .from("links")
    .select("id,title,url,background_color,text_color,background_image_url,background_gradient,font_family,font_size,font_weight,border_radius,shadow_style")
    .eq("profile_id", profile.id)
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (linksError) {
    setStatus("No se pudieron cargar los enlaces. Inténtalo de nuevo más tarde.", "error");
    return;
  }

  const list = $("publicLinks");
  list.replaceChildren();

  (links || []).forEach((link, index) => {
    const href = safeHttpUrl(link.url || "");
    if (!href) return;

    const anchor = document.createElement("a");
    anchor.className = "public-link";
    anchor.style.animationDelay = Math.min(index * 70, 700) + "ms";
    anchor.href = href;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    const validColor = (value, fallback) => /^#[0-9a-fA-F]{6}$/.test(value || "") ? value : fallback;
    const fontFamilies = ["Inter","Arial","Georgia","Verdana","Trebuchet MS","Courier New"];
    const fontFamily = fontFamilies.includes(link.font_family) ? link.font_family : "Inter";
    const fontSize = Math.min(24, Math.max(12, Number(link.font_size) || 15));
    const fontWeight = [400,500,600,700,800,900].includes(Number(link.font_weight)) ? Number(link.font_weight) : 700;
    const bgColor = validColor(link.background_color, "#34204f");
    const textColor = validColor(link.text_color, "#ffffff");
    anchor.style.backgroundColor = bgColor;
    anchor.style.backgroundImage = "none";
    anchor.style.color = textColor;
    anchor.style.fontFamily = fontFamily;
    anchor.style.fontSize = fontSize + "px";
    anchor.style.fontWeight = String(fontWeight);
    const gradients = {"linear-gradient(110deg,#593581,#39244f)":"linear-gradient(110deg,#593581,#39244f)","linear-gradient(110deg,#31205c,#9b5cff)":"linear-gradient(110deg,#31205c,#9b5cff)","linear-gradient(110deg,#123b50,#267b91)":"linear-gradient(110deg,#123b50,#267b91)","linear-gradient(110deg,#6b245d,#c04b91)":"linear-gradient(110deg,#6b245d,#c04b91)","linear-gradient(110deg,#202020,#555555)":"linear-gradient(110deg,#202020,#555555)"};
    const gradient = gradients[link.background_gradient] || null;
    const radius = Math.min(32,Math.max(0,Number(link.border_radius ?? 14)));
    anchor.style.borderRadius = radius + "px";
    anchor.style.boxShadow = ({"none":"none","soft":"0 5px 14px #0005","glow":"0 0 18px #b77bff99","strong":"0 10px 28px #0009"})[link.shadow_style] || "0 5px 14px #0005";
    if (gradient) anchor.style.backgroundImage = gradient;
    if (link.background_image_url) {
      const imageUrl = safeHttpUrl(link.background_image_url);
      if (imageUrl) {
        anchor.style.backgroundImage = "linear-gradient(rgba(0,0,0,.28),rgba(0,0,0,.28)),url(" + JSON.stringify(imageUrl) + ")";
        anchor.style.backgroundSize = "cover";
        anchor.style.backgroundPosition = "center";
      }
    }
    anchor.setAttribute("aria-label", "Abrir " + (link.title || "enlace"));

    const symbol = document.createElement("span");
    symbol.className = "link-symbol";
    symbol.style.color = textColor;
    symbol.setAttribute("aria-hidden", "true");
    symbol.textContent = linkSymbol(link.title || "", href);

    const label = document.createElement("span");
    label.textContent = link.title || "Abrir enlace";

    anchor.append(symbol, label);
    anchor.addEventListener("click", () => {
      if (isProfileOwner) return;
      supabase.from("analytics_events").insert({
        profile_id: profile.id,
        link_id: link.id,
        event_type: "click"
      }).then(({ error: clickError }) => {
        if (clickError) console.warn("No se pudo registrar el clic:", clickError);
      });
    });
    list.append(anchor);
  });

  if (list.children.length) {
    setStatus("");
  } else {
    setStatus("Pronto encontrarás aquí los enlaces de este perfil.", "empty");
  }
}

loadPublicProfile().catch((error) => {
  console.error("Error al cargar BioLINK:", error);
  setStatus("Ocurrió un problema al cargar esta página. Inténtalo más tarde.", "error");
});
