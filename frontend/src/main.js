import "./style.css";
import { apiFetch, getToken, getUser, saveSession, clearSession } from "./api.js";

const app = document.querySelector("#app");
let catalog = [];
let isSubmitting = false;
const esc = (v = "") => String(v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
function showNotice(message, type="info") {
  const el = document.querySelector("#notice");
  if (el) { el.textContent = message; el.className = `notice ${type}`; }
}
function consumeNotice() {
  const n = sessionStorage.getItem("flipplay_notice"); sessionStorage.removeItem("flipplay_notice"); return n;
}
function layout(content) {
  const user = getUser();
  app.innerHTML = `<header><a class="logo" href="#/">▶ FlipPlay</a><nav>
    <a href="#/">Katalog</a>${user?.role === "creator" ? '<a href="#/studio">Creator Studio</a>' : ""}
    ${user ? `<span class="identity">${esc(user.name)} · ${esc(user.role)}</span><button id="logout" class="btn muted">Logout</button>` : '<a href="#/login">Login</a><a href="#/register">Register</a>'}
  </nav></header><main>${content}</main><footer>FlipPlay · Frontend Modul 6</footer>`;
  document.querySelector("#logout")?.addEventListener("click", logout);
}
function errorsToFields(error) {
  document.querySelectorAll("[data-error]").forEach(x => x.textContent = "");
  const entries = Object.entries(error.errors || {});
  for (const [key, messages] of entries) {
    const el = document.querySelector(`[data-error="${key}"]`);
    if (el) el.textContent = Array.isArray(messages) ? messages[0] : messages;
  }
  if (!entries.length) showNotice(error.message, "error");
}
function field(label,name,type="text",required=true) {
  return `<label>${label}<input name="${name}" type="${type}" ${required?"required":""}></label><small class="field-error" data-error="${name}"></small>`;
}
function authPage(register) {
  layout(`<section class="panel auth"><p class="eyebrow">FLIPPLAY ACCOUNT</p><h1>${register?"Daftar akun":"Login"}</h1><div id="notice" class="notice"></div>
    <form id="authForm">${register?field("Nama","name"):""}${field("Email","email","email")}${field("Password","password","password")}
    ${register?field("Konfirmasi password","password_confirmation","password"):""}<button class="btn primary" type="submit">${register?"Register":"Login"}</button></form>
    <p class="muted">${register?'Sudah punya akun? <a href="#/login">Login</a>':'Belum punya akun? <a href="#/register">Daftar</a>'}</p></section>`);
  const n=consumeNotice(); if(n)showNotice(n,"error");
  document.querySelector("#authForm").addEventListener("submit",async e=>{
    e.preventDefault(); if(isSubmitting)return; isSubmitting=true;
    const submit=e.currentTarget.querySelector("button"); submit.disabled=true; submit.textContent="Memproses...";
    const body=Object.fromEntries(new FormData(e.currentTarget).entries());
    try { const res=await apiFetch(register?"/auth/register":"/auth/login",{method:"POST",body:JSON.stringify(body)}); saveSession(res); location.hash="#/"; }
    catch(err){errorsToFields(err);}
    finally{isSubmitting=false;submit.disabled=false;submit.textContent=register?"Register":"Login";}
  });
}
async function home() {
  layout(`<section class="hero"><p class="eyebrow">YOUR ENTERTAINMENT SPACE</p><h1>Jelajahi konten FlipPlay.</h1><p class="muted">Katalog dimuat langsung dari REST API Laravel.</p></section><div id="notice" class="notice"></div><section id="catalog"><p class="muted">Loading katalog...</p></section>`);
  try {
    const response=await apiFetch("/media");
    catalog=Array.isArray(response.data)?response.data:(Array.isArray(response)?response:[]);
    renderCatalog();
  } catch(err){showNotice(err.message,"error");document.querySelector("#catalog").innerHTML='<div class="empty">Katalog gagal dimuat.</div>';}
}
function renderCatalog() {
  const el=document.querySelector("#catalog"); if(!el)return;
  if(!catalog.length){el.innerHTML='<div class="empty">Belum ada konten media.</div>';return;}
  el.innerHTML=`<div class="grid">${catalog.map(m=>`<article class="card">${m.file_url?`<img src="${esc(m.file_url)}" alt="Cover ${esc(m.title)}">`:'<div class="cover">▶</div>'}
    <div class="cardbody"><span class="tag">${esc(m.type)}</span><h2>${esc(m.title)}</h2><p>${esc(m.genre)}</p><small>${m.duration?esc(m.duration)+" menit":"Durasi tidak tersedia"}</small></div></article>`).join("")}</div>`;
}
async function studio() {
  const user=getUser();
  if(!getToken()||!user){location.hash="#/login";return;}
  if(user.role!=="creator"){layout('<section class="panel"><h1>Akses ditolak (403)</h1><p>Role user tidak diizinkan membuka Creator Studio.</p><a href="#/">Kembali ke katalog</a></section>');return;}
  layout(`<section class="hero compact"><p class="eyebrow">CREATOR ONLY</p><h1>Creator Studio</h1><p class="muted">Kelola katalog, termasuk upload cover.</p></section>
    <div id="notice" class="notice"></div><section class="panel"><h2>Tambah konten</h2><form id="create" class="formgrid">
    ${field("Judul","title")}<label>Jenis<select name="type" required><option value="">Pilih jenis</option><option value="Movie">Movie</option><option value="Anime">Anime</option><option value="Game">Game</option><option value="Series">Series</option></select></label><small></small>
    ${field("Genre","genre")}${field("Durasi (menit)","duration","number",false)}
    <label class="wide">Cover gambar (JPG/PNG/WEBP, max 2 MB)<input name="file" type="file" accept="image/jpeg,image/png,image/webp"></label><small class="field-error wide" data-error="file"></small>
    <button class="btn primary wide" type="submit">Tambah konten</button></form></section>
    <div class="sectionhead"><h2>Kelola konten</h2><button id="refresh" class="btn muted">Refresh</button></div><section id="manage"><p class="muted">Loading konten...</p></section>`);
  document.querySelector("#create").addEventListener("submit",createMedia);
  document.querySelector("#refresh").addEventListener("click",loadManage);
  await loadManage();
}
async function loadManage(){
  const el=document.querySelector("#manage");if(!el)return;el.innerHTML='<p class="muted">Loading...</p>';
  try{const res=await apiFetch("/media");catalog=Array.isArray(res.data)?res.data:(Array.isArray(res)?res:[]);
    el.innerHTML=catalog.length?`<div class="manage">${catalog.map(m=>`<article><div><strong>${esc(m.title)}</strong><p>${esc(m.type)} · ${esc(m.genre)}</p></div><div class="actions"><button class="btn muted edit" data-id="${m.id}">Edit</button><button class="btn danger delete" data-id="${m.id}">Hapus</button></div></article>`).join("")}</div>`:'<div class="empty">Belum ada konten.</div>';
    el.querySelectorAll(".delete").forEach(b=>b.addEventListener("click",()=>deleteMedia(b.dataset.id)));
    el.querySelectorAll(".edit").forEach(b=>b.addEventListener("click",()=>editMedia(b.dataset.id)));
  }catch(err){el.innerHTML=`<p class="notice error">${esc(err.message)}</p>`;}
}
async function createMedia(e){
  e.preventDefault();if(isSubmitting)return;isSubmitting=true;
  const btn=e.currentTarget.querySelector("button");btn.disabled=true;btn.textContent="Mengirim...";
  const fd=new FormData(e.currentTarget);if(!fd.get("duration"))fd.delete("duration");
  try{await apiFetch("/creator/media",{method:"POST",body:fd});showNotice("Konten berhasil ditambahkan.","success");e.currentTarget.reset();await loadManage();}
  catch(err){errorsToFields(err);}
  finally{isSubmitting=false;btn.disabled=false;btn.textContent="Tambah konten";}
}
async function editMedia(id){
  const item=catalog.find(m=>String(m.id)===String(id));if(!item)return;
  const title=prompt("Judul baru:",item.title);if(title===null)return;
  const genre=prompt("Genre baru:",item.genre);if(genre===null)return;
  const type=prompt("Jenis (Movie/Anime/Game/Series):",item.type);if(type===null)return;
  const fd=new FormData();fd.append("_method","PUT");fd.append("title",title);fd.append("genre",genre);fd.append("type",type);
  try{await apiFetch(`/creator/media/${id}`,{method:"POST",body:fd});showNotice("Konten berhasil diperbarui.","success");await loadManage();}
  catch(err){showNotice(err.message,"error");}
}
async function deleteMedia(id){
  if(!confirm("Yakin menghapus konten ini?"))return;
  try{await apiFetch(`/creator/media/${id}`,{method:"DELETE"});showNotice("Konten berhasil dihapus.","success");await loadManage();}
  catch(err){showNotice(err.message,"error");}
}
async function logout(){
  try{if(getToken())await apiFetch("/auth/logout",{method:"POST"});}
  catch(e){console.warn(e);}
  finally{clearSession();sessionStorage.setItem("flipplay_notice","Logout berhasil.");location.hash="#/login";}
}
function route(){const p=location.hash.replace(/^#/,"")||"/";if(p==="/login")authPage(false);else if(p==="/register")authPage(true);else if(p==="/studio")studio();else home();}
window.addEventListener("hashchange",route);route();
