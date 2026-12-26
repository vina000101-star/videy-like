import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm";
const SB_URL = "https://royzteqsamfbrptmberr.supabase.co";
const SB_KEY = "sb_publishable_JYourd4LsHTjPdvzIezWlg_4NJLxDze";
const sb = createClient(SB_URL, SB_KEY);
const row = r => ({ ...r, createdAt: Date.parse(r.created_at) });
const all_ = async build => { let out = [];
  for (let i = 0;; i += 1000) { const { data, error } = await build().range(i, i + 999); if (error) throw error;
    out.push(...data.map(row)); if (data.length < 1000) return out; } };
const videos = () => all_(() => sb.from("videos").select("*").order("created_at", { ascending: false }).order("id"));
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const num = n => Number(n || 0).toLocaleString("en-US");
const ago = t => { const s = (t - Date.now()) / 1000, f = new Intl.RelativeTimeFormat("en");
  for (const [u, v] of [["year",31536000],["month",2592000],["day",86400],["hour",3600],["minute",60]])
    if (Math.abs(s) >= v) return f.format(Math.round(s / v), u);
  return "just now"; };
const clock = s => `${String(Math.floor(s / 60)).padStart(2,"0")}:${String(Math.floor(s % 60)).padStart(2,"0")}`;
const media = v => v.thumb ? `<img src="${esc(v.thumb)}" alt="" loading="lazy">` : `<video src="${esc(v.url)}#t=1" preload="metadata" muted></video>`;
const fail = () => alert("Gagal terhubung ke Supabase. Periksa koneksi dan SQL setup.");

// Header, footer, halaman info
const page = document.body.dataset.page;
if (location.search.includes("embed")) document.documentElement.classList.add("embed");
$("#header").innerHTML = `<div class="max-w-5xl mx-auto flex justify-between items-center" style="padding:16px 18px">
<a href="index.html" class="flex gap-3 items-center"><span class="avatar !rounded-[14px] !w-11 !h-11">▶</span><span><b class="text-xl block leading-6">Videy Like</b><span class="muted text-[9px] tracking-[1.5px]">DISCOVER • WATCH • REPEAT</span></span></a>
${page === "watch" ? `<a href="index.html" class="btn ghost !text-[#86efac] !text-[11px]">← VIDEO LAINNYA</a>` : `<span class="muted text-[11px] text-right max-w-[110px]">Your daily video destination</span>`}</div>`;
const info = {
 "Terms & Conditions":"Dilarang mengunggah konten yang melibatkan anak di bawah 18 tahun, konten intim tanpa izin, kekerasan, atau pelanggaran hak cipta. Konten dapat dihapus kapan saja.",
 "18 U.S.C 2257":"Isi dengan pernyataan resmi dari penasihat hukum jika berlaku untuk layanan Anda.",
 "Report Content":"Tulis tautan video dan alasan laporan.",
 "DMCA Policy":"Pemegang hak cipta dapat meminta penghapusan lewat Report Content.",
 "Privacy Policy":"Kami menyimpan data yang Anda unggah atau tulis, dan bersifat publik (kecuali laporan).",
 "About Us":"Videy Like adalah platform berbagi video publik." };
$("#footer").innerHTML = Object.keys(info).map(k => `<button>${k}</button>`).join("") +
 `<button class="help !text-white" aria-label="Bantuan / laporkan">🧑</button><dialog class="info"><h3 class="font-bold mb-2"></h3><p class="text-sm mb-3"></p><textarea class="field h-24 mb-3" maxlength="1000"></textarea><div class="flex justify-end gap-2"><button class="btn send">Kirim laporan</button><button class="btn ghost close">Tutup</button></div></dialog>`;
const dlg = $("#footer dialog");
$("#footer").onclick = async e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.matches(".close")) return dlg.close();
  if (b.matches(".send")) { const text = dlg.querySelector("textarea").value.trim(); if (!text) return;
    const { error } = await sb.from("reports").insert({ text, page: location.href.slice(0,300) }); if (error) return fail(); dlg.close(); alert("Laporan terkirim."); return; }
  const k = b.matches(".help") ? "Report Content" : b.textContent;
  dlg.querySelector("h3").textContent = k; dlg.querySelector("p").textContent = info[k];
  dlg.querySelectorAll("textarea,.send").forEach(x => x.hidden = k !== "Report Content");
  dlg.showModal();
};

if (page === "index") {
  const PER = 66; let all = [], sort = "new", q = "", cur = 1;
  const render = () => {
    const rows = all.filter(v => v.title.toLowerCase().includes(q)).sort((a,b) =>
      sort === "trending" ? b.views - a.views : sort === "oldest" ? a.createdAt - b.createdAt : b.createdAt - a.createdAt);
    const pages = Math.max(1, Math.ceil(rows.length / PER)); cur = Math.min(cur, pages);
    $("#sTotal").textContent = num(all.length); $("#sShown").textContent = num(rows.length);
    $("#sPage").textContent = cur; $("#sPages").textContent = "/ " + pages;
    $("#info").textContent = q ? `Hasil pencarian “${q}”` : "Menampilkan koleksi video";
    $("#grid").innerHTML = rows.slice((cur-1)*PER, cur*PER).map(v => `<a class="vcard" href="watch.html?v=${v.id}"><div class="thumb">${media(v)}<span class="dur">${esc(v.duration)}</span></div>
      <h3 class="line-clamp-2 text-sm font-bold break-words" style="padding:10px 12px">${esc(v.title)}</h3>
      <div class="muted flex flex-wrap justify-between px-3 pb-2 text-[11px]"><span><span class="text-[#4ade80]">●</span> ${num(v.views)} views</span><span class="opacity-50">Videy Like</span></div></a>`).join("") || `<p class="col-span-full muted text-sm">Belum ada video. Tekan ＋ untuk mengunggah.</p>`;
    const nums = [...new Set([1, cur-1, cur, cur+1, pages])].filter(n => n >= 1 && n <= pages);
    $("#pager").innerHTML = [["‹",cur-1], ...nums.map(n => [n,n]), ["›",cur+1]].map(([l,n]) => `<button class="page ${l===cur?"on":""}" data-p="${Math.max(1,Math.min(n,pages))}">${l}</button>`).join("");
  };
  const load = () => videos().then(d => { all = d; render(); }).catch(fail);
  sb.channel("list").on("postgres_changes", { event: "*", schema: "public", table: "videos" }, p => {
    const id = p.new.id || p.old.id; all = all.filter(v => v.id !== id);
    if (p.eventType !== "DELETE") all.push(row(p.new)); render();
  }).subscribe(st => st === "SUBSCRIBED" && load());
  load();
  const pick = k => { sort = k; cur = 1; document.querySelectorAll(".tabs button").forEach(b => b.classList.toggle("on", b.dataset.sort === k)); render(); };
  $(".tabs").onclick = e => e.target.dataset.sort && pick(e.target.dataset.sort);
  $("#goTrending").onclick = () => { pick("trending"); $("#collection").scrollIntoView({behavior:"smooth"}); };
  $("#search").onsubmit = e => { e.preventDefault(); q = $("#q").value.trim().toLowerCase(); cur = 1; render(); };
  $("#pager").onclick = e => { if (e.target.dataset.p) { cur = +e.target.dataset.p; render(); $("#collection").scrollIntoView(); } };
  $("#fab").onclick = () => { $("#upDialog iframe").src = "upload.html?embed"; $("#upDialog").showModal(); };
}

if (page === "watch") {
  const id = new URLSearchParams(location.search).get("v") || "";
  const missing = () => $("#title").textContent = "Video tidak ditemukan";
  if (!/^[0-9a-f-]{36}$/.test(id)) missing(); else {
    let loaded = false;
    const show = v => {
      if (!loaded) { loaded = true; $("#player").src = v.url; $("#dl").href = v.url + (v.url.startsWith(SB_URL) ? "?download=" : ""); document.title = v.title + " | Videy Like"; }
      $("#title").textContent = v.title; $("#desc").textContent = v.description || "Tanpa deskripsi.";
      $("#views").textContent = `👁 ${num(v.views)} views`; $("#date").textContent = `📅 ${ago(Date.parse(v.created_at))}`;
      $("#like").textContent = `👍 ${num(v.likes)}`;
    };
    const loadVideo = async () => { const { data, error } = await sb.from("videos").select("*").eq("id", id).maybeSingle(); if (error) return fail(); data ? show(data) : missing(); };
    const loadComments = async () => {
      let c; try { c = await all_(() => sb.from("comments").select("*").eq("video_id", id).order("created_at", { ascending: false })); } catch { return fail(); }
      $("#count").textContent = `${c.length} Comment${c.length === 1 ? "" : "s"}`;
      $("#comments").innerHTML = c.map(x => `<div class="flex gap-3"><div class="avatar">${esc(x.name?.[0])}</div><div class="min-w-0"><b class="text-[13px] text-[#86efac]">${esc(x.name)}</b>
        <p class="text-[13px] whitespace-pre-wrap break-words">${esc(x.text).replace(/https?:\/\/[^\s<]+/g, u => `<a class="underline" target="_blank" rel="noopener nofollow ugc" href="${u}">${u}</a>`)}</p>
        <span class="muted text-[11px]">${ago(x.createdAt)} <button data-c="${x.id}">👍 ${num(x.likes)}</button></span></div></div>`).join("");
    };
    sb.channel("watch")
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "videos", filter: "id=eq." + id }, p => show(p.new))
      .on("postgres_changes", { event: "*", schema: "public", table: "comments", filter: "video_id=eq." + id }, loadComments)
      .subscribe(st => { if (st === "SUBSCRIBED") { loadVideo(); loadComments(); } });
    loadComments();
    loadVideo().then(() => { if (loaded && !sessionStorage["v"+id]) { sessionStorage["v"+id] = 1; sb.rpc("add_view", { vid: id }).then(loadVideo); } });
    const likeOnce = async (fn, arg, key) => { if (localStorage[key]) return; localStorage[key] = 1;
      const { error } = await sb.rpc(fn, arg); if (error) { delete localStorage[key]; fail(); } };
    $("#like").onclick = () => loaded && likeOnce("like_video", { vid: id }, "v" + id);
    $("#comments").onclick = e => { const cid = e.target.dataset.c; if (cid) likeOnce("like_comment", { cid }, "c" + cid); };
    $("#copy").onclick = async () => { await navigator.clipboard.writeText(location.href); $("#copy").textContent = "✓ Tersalin"; };
    videos().then(all => $("#recs").innerHTML = all.filter(v => v.id !== id).sort(() => Math.random()-.5).slice(0,5).map(v =>
      `<a href="watch.html?v=${v.id}" class="flex gap-3"><div class="thumb shrink-0 !rounded-[10px]" style="width:110px;height:70px">${media(v)}<span class="absolute inset-0 grid text-[#4ade80]" style="place-items:center">▶</span></div><div class="min-w-0"><b class="text-sm line-clamp-2">${esc(v.title)}</b><span class="muted text-[11px]">${num(v.views)} views &nbsp; ${esc(v.duration)}</span></div></a>`).join("")).catch(fail);
    const name = localStorage.vname || (localStorage.vname = "Pengguna" + Math.floor(100 + Math.random()*900));
    $("#me").textContent = name[0];
    $("#cform").onsubmit = async e => { e.preventDefault(); const text = $("#ctext").value.trim(); if (!text || !loaded) return;
      const { error } = await sb.from("comments").insert({ video_id: id, name, text }); if (error) return fail(); $("#ctext").value = ""; loadComments(); };
  }
}

if (page === "upload") {
  let file, thumb;
  const send = (path, body, progress) => new Promise((ok, no) => {
    const x = new XMLHttpRequest(); x.open("POST", `${SB_URL}/storage/v1/object/videos/${path}`);
    x.setRequestHeader("apikey", SB_KEY); x.setRequestHeader("Authorization", "Bearer " + SB_KEY); x.setRequestHeader("Content-Type", body.type);
    if (progress) x.upload.onprogress = e => progress(e.loaded / e.total * 100);
    x.onload = () => x.status < 300 ? ok(sb.storage.from("videos").getPublicUrl(path).data.publicUrl) : no(new Error(`${x.status} ${x.responseText}`));
    x.onerror = () => no(new Error("Jaringan terputus")); x.send(body); });
  const probe = src => new Promise(res => {
    const v = document.createElement("video"); v.muted = true; v.preload = "auto"; thumb = null;
    const done = () => { clearTimeout(timer); res(); };
    const timer = setTimeout(done, 8000); v.onerror = done;
    v.onloadedmetadata = () => { $("#dur").value = clock(v.duration || 0); v.currentTime = Math.min(1, v.duration / 2); };
    v.onseeked = () => { if (!file) return done(); const c = document.createElement("canvas"); c.width = 480; c.height = 300;
      const k = Math.max(480 / v.videoWidth, 300 / v.videoHeight), w = v.videoWidth*k, h = v.videoHeight*k;
      c.getContext("2d").drawImage(v, (480-w)/2, (300-h)/2, w, h); c.toBlob(b => { thumb = b; done(); }, "image/jpeg", .75); };
    v.src = src; });
  let ready = Promise.resolve();
  const choose = f => { if (!f) return; if (!/^video\/(mp4|webm)$/.test(f.type) || f.size > 50*1024*1024) return $("#msg").textContent = "Gunakan MP4/WebM maksimal 50 MB.";
    file = f; $("#fname").textContent = f.name; $("#msg").textContent = ""; ready = probe(URL.createObjectURL(f)); };
  $("#file").onchange = e => choose(e.target.files[0]);
  $("#drop").ondragover = e => e.preventDefault();
  $("#drop").ondrop = e => { e.preventDefault(); choose(e.dataTransfer.files[0]); };
  $("#url").onchange = e => { if (!file && e.target.value) ready = probe(e.target.value); };
  $("#up").onsubmit = async e => {
    e.preventDefault();
    const title = $("#t").value.trim(); let url = $("#url").value.trim(), thumbUrl = "";
    if (!title || (!file && !url.startsWith("https://"))) return $("#msg").textContent = "Isi judul, lalu pilih file atau URL https://.";
    $("#send").disabled = true; $("#msg").textContent = "Mengunggah…";
    try {
      await ready;
      const key = crypto.randomUUID();
      if (file) {
        $("#bar").hidden = false;
        url = await send(`${key}.${file.type === "video/webm" ? "webm" : "mp4"}`, file, p => $("#bar").value = p);
        if (thumb) thumbUrl = await send(`${key}.jpg`, thumb);
      }
      const { data, error } = await sb.from("videos").insert({ title, url, thumb: thumbUrl, description: $("#d").value.trim(), uploader: $("#u").value.trim(), duration: $("#dur").value || "00:00" }).select("id").single();
      if (error) throw error;
      window.top.location.href = "watch.html?v=" + data.id;
    } catch (err) { $("#msg").textContent = "Upload gagal: " + (err.code || err.message); $("#send").disabled = false; }
  };
}
