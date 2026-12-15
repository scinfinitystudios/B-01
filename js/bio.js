import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabase = createClient(
  "https://dlcncwwgduilrgmgfflx.supabase.co",
  "sb_publishable_sd7mKY2f165RAwD1zM4Prw_5HjtBFi0"
);

const $ = (id) => document.getElementById(id);
const username = new URLSearchParams(location.search).get("u");
const status = $("publicStatus");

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
    .select("id,username,display_name,bio,avatar_url,is_published")
    .eq("username", username)
    .eq("is_published", true)
    .maybeSingle();

  if (error || !profile) {
    setStatus("Esta BioLINK no existe o todavía no está publicada.", "error");
    return;
  }

  const displayName = profile.display_name || profile.username || "BioLINK";
  document.title = displayName + " | BioLink Pro";
  $("name").textContent = displayName;

  const bio = $("bio");
  bio.textContent = profile.bio || "";
  bio.hidden = !profile.bio;

  showAvatar(profile.avatar_url, displayName);

  const { data: links, error: linksError } = await supabase
    .from("links")
    .select("title,url")
    .eq("profile_id", profile.id)
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (linksError) {
    setStatus("No se pudieron cargar los enlaces. Inténtalo de nuevo más tarde.", "error");
    return;
  }

  const list = $("publicLinks");
  list.replaceChildren();

  (links || []).forEach((link) => {
    const href = safeHttpUrl(link.url || "");
    if (!href) return;

    const anchor = document.createElement("a");
    anchor.className = "public-link";
    anchor.href = href;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    anchor.setAttribute("aria-label", "Abrir " + (link.title || "enlace"));

    const symbol = document.createElement("span");
    symbol.className = "link-symbol";
    symbol.setAttribute("aria-hidden", "true");
    symbol.textContent = linkSymbol(link.title || "", href);

    const label = document.createElement("span");
    label.textContent = link.title || "Abrir enlace";

    anchor.append(symbol, label);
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
