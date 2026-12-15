const $ = id => document.getElementById(id);
const DB_NAME = "tokosurvey-db", DB_VERSION = 1;
let stores = [], selectedId = null, gps = null, gpsAllowed = false, userLocation = null, nearbyActive = false, map = null, markerLayer = null, markers = new Map(), userMarker = null, deferredInstall = null, photoNameMode = "plain", photoLens = "1", cameraStream = null, rearCameras = [], mainRearCameraId = null;
const STORE_TYPES = `JARINGAN NASIONAL / Minimarket (1-2 Kasir, Cth: Indomaret/Alfamart)
JARINGAN NASIONAL / Supermarket (3-5 Kasir, Ada daging/sayur)
JARINGAN NASIONAL / Hypermarket (>5 Kasir, Sangat Luas)
JARINGAN NASIONAL / Perkulakan / Grosir Modern (Lotte/Indogrosir)
JARINGAN NASIONAL / General Merchandising
JARINGAN NASIONAL / Health & Beauty
JARINGAN NASIONAL / Home Product Specialist
JARINGAN NASIONAL / Covenience Store
MTI / MTI Minimarket (1-2 Kasir)
MTI / MTI Supermarket (3-5 Kasir)
MTI / MTI Hypermarket (>5 Kasir)
SPECIALTY - JASA KENDARAAN / Bengkel
SPECIALTY - JASA DIRI / Salon & Barber Shop
SPECIALTY - KESEHATAN / Apotek
SPECIALTY - KESEHATAN / Toko Obat Tradisional
SPECIALTY - KESEHATAN / Toko Jamu
SPECIALTY - KESEHATAN / Optik
SPECIALTY - MAKMIN KHUSUS / Toko Susu
SPECIALTY - MAKMIN KHUSUS / Toko Buah
SPECIALTY - MAKMIN KHUSUS / Toko Kue & Roti
SPECIALTY - MAKMIN KHUSUS / Toko Snack Kiloan
SPECIALTY - MAKMIN KHUSUS / Toko Frozen Food
SPECIALTY - MAKMIN KHUSUS / Agen Air Galon
SPECIALTY - MAKMIN KHUSUS / Liquor Shop
SPECIALTY - NON FOOD / Toko Bahan Bangunan (Bahan bangunan dan cat)
SPECIALTY - NON FOOD / Toko Lampu & Listrik (Lampu & kabel)
SPECIALTY - NON FOOD / Toko Furniture / Mebel (Kursi lemari, dll)
SPECIALTY - NON FOOD / Toko Perabot Rumah Tangga (Pecah Belah)
SPECIALTY - NON FOOD / Toko Elektronik (TV, Kulkas, dll)
SPECIALTY - NON FOOD / Toko Handphone & Pulsa (Hp/pulsa/aksesoris)
SPECIALTY - NON FOOD / Toko Foto & Cuci Cetak Film (Cuci cetak foto)
SPECIALTY - NON FOOD / Toko Kosmetik (Makeup/skincare)
SPECIALTY - NON FOOD / Toko Mainan
SPECIALTY - NON FOOD / Toko Musik & Sport (Gitar, bola, jersey, dll)
SPECIALTY - NON FOOD / Toko ATK & Fotocopy
SPECIALTY - NON FOOD / Toko Pakaian & Fashion (Baju dewasa / umum)
SPECIALTY - NON FOOD / Toko Baju Anak & Bayi (Baju bayi / anak)
SPECIALTY - NON FOOD / Toko Plastik & Dus (Ember, kantong plastik, dll)
SEMBAKO - SEMI PERMANEN / Rombong
SEMBAKO - GUDANG / Trader
SEMBAKO - PERMANEN ECERAN / Warung Madura
SEMBAKO - PERMANEN ECERAN / Koperasi
SEMBAKO - PERMANEN ECERAN / Kelontong
SEMBAKO - PERMANEN GROSIR / Grosir Swalayan
SEMBAKO - PERMANEN GROSIR / Grosir Mix
SEMBAKO - PERMANEN GROSIR / Grosir Makanan
SEMBAKO - PERMANEN GROSIR / Grosir Minuman
SEMBAKO - PERMANEN GROSIR / Grosir Non Food
SEMBAKO - PERMANEN GROSIR / Perusahaan Besar Farmasi (PBF)
TEMPAT MAKAN / Warung Makan
TEMPAT MAKAN / Rumah Makan
TEMPAT MAKAN / Kantin
HIBURAN / Bar Dangdut
HIBURAN / Male Spa
FOOD DINING / Casual Restaurant
FOOD DINING / Chinese Restaurant
FOOD DINING / Jepang & Korea Restaurant
FOOD DINING / Fine Dining
FOOD DINING / Kiosk
FOOD DINING / Café
BAR & NIGHTLIFE / Bar & Lounge
BAR & NIGHTLIFE / Self Service Bar
BAR & NIGHTLIFE / Night Club
BAR & NIGHTLIFE / Beach Club
BAR & NIGHTLIFE / KTV Adult
BAR & NIGHTLIFE / KTV Family
SPORT & HEALTH / Golf Course
SPORT & HEALTH / Bilyard
SPORT & HEALTH / Padel
SPORT & HEALTH / Sports Centre
SPORT & HEALTH / Spa & Yoga
SPORT & HEALTH / Reflexology
ENTERTAINMENT / Game Zone
ENTERTAINMENT / Game Centre
ENTERTAINMENT / Bioskop
HOSPITALITY / Resort & Villa,
HOSPITALITY / Hotel Bintang 1 & Melati
HOSPITALITY / Hotel Bintang 2
HOSPITALITY / Hotel Bintang 3
HOSPITALITY / Hotel Bintang 4
HOSPITALITY / Hotel Bintang 5
GEDUNG INSTITUSI / Institusi Sekolah
GEDUNG INSTITUSI / Institusi Universitas
GEDUNG INSTITUSI / Institusi Rumah Sakit
GEDUNG INSTITUSI / Institusi Kantor
GEDUNG INSTITUSI / Institusi Pabrik
GEDUNG INSTITUSI / Institusi Bank
GEDUNG INSTITUSI / Institusi BUMN
GEDUNG INSTITUSI / Institusi Transportasi & Travel
GEDUNG INSTITUSI / Institusi Airport
GEDUNG INSTITUSI / Institusi Pelabuhan
GEDUNG INSTITUSI / Institusi Terminal Bus
GEDUNG INSTITUSI / Institusi SPBU
GEDUNG INSTITUSI / Institusi Rumah Duka
GEDUNG INSTITUSI / Institusi Catering
ONLINE / DIGITAL / Jual ke Konsumen (Shopee/Tokped) → Output: B2C
ONLINE / DIGITAL / Jual ke Toko Lain (Grosir Online) → Output: B2B
ONLINE / DIGITAL / Web/App Sendiri → Output: Website / Apps`.split("\n");
const EQUIPMENT_FIELDS = [
  ["freezerPersonal", "Freezer pribadi", "personal"], ["freezerBrand", "Freezer brand", "brand"],
  ["iceCreamPersonal", "Es krim pribadi", "personal"], ["iceCreamBrand", "Es krim brand", "brand"],
  ["chillerPersonal", "Chiller pribadi", "personal"], ["chillerBrand", "Chiller brand", "brand"]
];
const PROBLEM_STORE_OPTIONS=["Tutup Permanen","Tidak Potensi","Alih Usaha","Double Customer"];

function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2800)}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function norm(s){return String(s??"").trim().toLowerCase().replace(/[^a-z0-9]/g,"")}
function codeClean(v){let s=String(v??"").trim();if(/^\d+\.0$/.test(s))s=s.slice(0,-2);s=s.replace(/\s/g,"");if(/^\d{1,7}$/.test(s))s=s.padStart(8,"0");return s}
function photoCode(s){const direct=String(s?.code??"").trim();if(direct&&!/^nama-/i.test(direct)){const m=direct.match(/\d{8}/);if(m)return m[0];const clean=codeClean(direct).replace(/[^a-zA-Z0-9]/g,"");if(clean)return clean}for(const value of [s?.id,s?.name,s?.storeId,s?.storeName,s?.filename]){const m=String(value??"").match(/\d{8}/);if(m)return m[0]}return ""}
function pick(obj,keys){const entries=Object.keys(obj);for(const k of keys){const found=entries.find(x=>norm(x)===norm(k));if(found && obj[found]!==undefined && obj[found]!==null && String(obj[found]).trim()!=="")return obj[found]}return ""}
function parseCoord(v){if(typeof v==="number")return Number.isFinite(v)?v:null;const n=parseFloat(String(v??"").trim().replace(",","."));return Number.isFinite(n)?n:null}
function parseGPS(v){if(v===undefined||v===null)return null;const s=String(v).trim();const m=s.match(/^(-?\d+(?:\.\d+)?)\s*[,;]\s*(-?\d+(?:\.\d+)?)$/);if(!m)return null;const lat=Number(m[1]),lng=Number(m[2]);if(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180)return null;return {lat,lng}}
function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB_NAME,DB_VERSION);r.onupgradeneeded=()=>{const db=r.result;if(!db.objectStoreNames.contains("photos")){const s=db.createObjectStore("photos",{keyPath:"id",autoIncrement:true});s.createIndex("storeId","storeId")}};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function allPhotos(){const db=await openDB();return new Promise((res,rej)=>{const r=db.transaction("photos").objectStore("photos").getAll();r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function addPhoto(photo){const db=await openDB();return new Promise((res,rej)=>{const r=db.transaction("photos","readwrite").objectStore("photos").add(photo);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function removePhoto(id){const db=await openDB();return new Promise((res,rej)=>{const r=db.transaction("photos","readwrite").objectStore("photos").delete(id);r.onsuccess=()=>res();r.onerror=()=>rej(r.error)})}
async function clearAllPhotos(){const db=await openDB();return new Promise((res,rej)=>{const tx=db.transaction("photos","readwrite");tx.objectStore("photos").clear();tx.oncomplete=()=>{db.close();res()};tx.onerror=()=>{const error=tx.error;db.close();rej(error)};tx.onabort=()=>{const error=tx.error||new Error("Penghapusan foto dibatalkan.");db.close();rej(error)}})}
function saveStores(){localStorage.setItem("tokosurvey-stores",JSON.stringify(stores))}
function loadStores(){try{stores=JSON.parse(localStorage.getItem("tokosurvey-stores")||"[]")}catch{stores=[]}}
function parseCSV(text){const lines=text.replace(/^\uFEFF/,"").split(/\r?\n/).filter(x=>x.trim());if(!lines.length)return[];function split(line){let out=[],cur="",q=false;for(let i=0;i<line.length;i++){let c=line[i];if(c==='"'){if(q&&line[i+1]==='"'){cur+='"';i++}else q=!q}else if(c===","&&!q){out.push(cur);cur=""}else cur+=c}out.push(cur);return out}const h=split(lines.shift()).map(x=>x.trim());return lines.map(l=>{const a=split(l),o={};h.forEach((k,i)=>o[k]=a[i]??"");return o})}
function normalizeRows(rows){
  const result=[],seen=new Set();let invalidGPS=0,missingCode=0;
  for(const r of rows){
    const code=codeClean(pick(r,["KODE CUSTOMER","KODE_CUSTOMER","CUSTOMER CODE","KODE","ID CUSTOMER"]));
    const name=String(pick(r,["NAMA TOKO","NAMA_TOKO","NAMA CUSTOMER","NAMA","CUSTOMER NAME","TOKO"])||"").trim();
    if(!code&&!name)continue;
    if(!code)missingCode++;
    const combined=parseGPS(pick(r,["GPS","KOORDINAT","COORDINATES","LOKASI GPS"]));
    const lat=combined?.lat??parseCoord(pick(r,["LATITUDE","LAT","LINTANG"]));
    const lng=combined?.lng??parseCoord(pick(r,["LONGITUDE","LON","LNG","BUJUR"]));
    const valid=lat!==null&&lng!==null&&Math.abs(lat)<=90&&Math.abs(lng)<=180;
    if(!valid)invalidGPS++;
    const id=code||("nama-"+norm(name));
    if(seen.has(id)){continue}seen.add(id);
    result.push({id,code,name:name||("Customer "+code),origin:String(pick(r,["DAFTAR ASAL","ASAL","SOURCE"])||""),address:String(pick(r,["ALAMAT","ADDRESS"])||""),district:String(pick(r,["KECAMATAN","DISTRICT"])||""),village:String(pick(r,["KELURAHAN","VILLAGE"])||""),lat:valid?lat:null,lng:valid?lng:null,photos:0});
  }
  return {result,invalidGPS,missingCode};
}
async function importExcel(file){
  let rows=[];
  if(file.name.toLowerCase().endsWith(".csv")){rows=parseCSV(await file.text())}
  else{
    if(!window.XLSX)throw Error("Library Excel belum termuat. Pastikan koneksi internet aktif.");
    const wb=XLSX.read(await file.arrayBuffer(),{type:"array",cellDates:false});
    const sheet=wb.Sheets[wb.SheetNames[0]];
    rows=XLSX.utils.sheet_to_json(sheet,{defval:"",raw:false});
  }
  if(!rows.length)throw Error("Tidak ada baris data yang terbaca dari file.");
  const parsed=normalizeRows(rows);
  if(!parsed.result.length)throw Error("Kolom KODE CUSTOMER/NAMA TOKO tidak ditemukan. Periksa format Excel.");
  const oldByCode=new Map(stores.map(s=>[s.id,s]));
  stores=parsed.result.map(s=>({...s,...(oldByCode.get(s.id)||{}),...s,photos:oldByCode.get(s.id)?.photos||0}));
  saveStores();
  await refreshCounts();renderList();renderMap();
  await renderReview();
  $("selectedPanel").hidden=true;selectedId=null;gps=null;gpsAllowed=false;
  const valid=stores.filter(s=>s.lat!==null&&s.lng!==null).length;
  $("importStatus").textContent=`Berhasil membaca ${stores.length} toko. ${valid} koordinat GPS valid; ${parsed.invalidGPS} baris tanpa GPS valid; ${parsed.missingCode} baris tanpa kode customer. Pin dan KML/KMZ dibuat otomatis dari data ini.`;
  $("exportKml").disabled=valid===0;$("exportKmz").disabled=valid===0;
  $("pinCount").textContent=valid+" pin";
  toast(`Excel berhasil dimuat: ${stores.length} toko, ${valid} pin.`);
  if(valid>0)findNearbyStores();
}
function initMap(){
  if(!window.L){$("map").innerHTML='<div class="mapfallback">Pustaka peta belum termuat. Daftar toko dan ekspor KML/KMZ tetap dapat digunakan setelah koneksi tersedia.</div>';return}
  map=L.map("map",{scrollWheelZoom:false}).setView([-7.9,112.5],10);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap"}).addTo(map);
  markerLayer=window.L.markerClusterGroup?L.markerClusterGroup({chunkedLoading:true}):L.layerGroup();
  map.addLayer(markerLayer);
  setTimeout(()=>map.invalidateSize(),250);
}
function renderMap(){
  if(!map||!markerLayer)return;
  markerLayer.clearLayers();markers.clear();userMarker=null;
  const valid=getVisibleGeoStores();
  for(const s of valid){
    const color=s.photos>0?"#278c68":"#2379a5";
    const marker=L.circleMarker([s.lat,s.lng],{radius:7,color:"#fff",weight:1.5,fillColor:color,fillOpacity:.95});
    marker.bindPopup(`<b>${escapeHtml(s.name)}</b><br>Kode: ${escapeHtml(s.code)}<br>${escapeHtml(s.district)}<br><button type="button" onclick="window.pickStoreFromMap('${encodeURIComponent(s.id)}')">Pilih toko</button>`);
    marker.on("click",()=>{});
    markerLayer.addLayer(marker);markers.set(s.id,marker);
  }
  const boundsPoints=valid.map(s=>[s.lat,s.lng]);
  if(userLocation){userMarker=L.circleMarker([userLocation.lat,userLocation.lng],{radius:9,color:"#fff",weight:2,fillColor:"#e45e48",fillOpacity:1});userMarker.bindTooltip("Posisi saya");markerLayer.addLayer(userMarker);boundsPoints.push([userLocation.lat,userLocation.lng])}
  if(boundsPoints.length){const bounds=L.latLngBounds(boundsPoints);map.fitBounds(bounds.pad(.06),{maxZoom:14})}
}
window.pickStoreFromMap=(encoded)=>{const id=decodeURIComponent(encoded);selectStore(id,true)}
function getNearbyStores(){
  if(!userLocation)return[];
  const radius=Number($("nearbyRadius").value)*1000;
  return stores.filter(s=>s.lat!==null&&s.lng!==null).map(s=>({...s,distanceFromUser:distanceMeters(userLocation.lat,userLocation.lng,s.lat,s.lng)})).filter(s=>s.distanceFromUser<=radius).sort((a,b)=>a.distanceFromUser-b.distanceFromUser);
}
function getVisibleGeoStores(){return nearbyActive?getNearbyStores():stores.filter(s=>s.lat!==null&&s.lng!==null)}
function formatDistance(m){return m<1000?`${Math.round(m)} m`:`${(m/1000).toFixed(m<10000?1:0)} km`}
function renderList(){
  const q=norm($("searchBox").value);const source=nearbyActive?getNearbyStores():stores;const arr=source.filter(s=>!q||norm(s.name).includes(q)||norm(s.code).includes(q)||norm(s.address).includes(q));
  const el=$("storeList");el.innerHTML="";
  $("listCount").textContent=nearbyActive?`${arr.length} toko sekitar`:`${arr.length} toko`;
  if(!arr.length){el.innerHTML=nearbyActive?(q?'<div class="empty">Tidak ada toko yang cocok dengan pencarian dalam radius ini.</div>':'<div class="empty">Belum ada toko dengan koordinat valid dalam radius ini. Perbesar radius pencarian.</div>'):'<div class="empty">Tidak ada toko yang cocok.</div>';return}
  arr.forEach(s=>{
    const b=document.createElement("button");b.className="storeitem"+(selectedId===s.id?" active":"");
    b.innerHTML=`<span class="statusdot ${s.photos?'done':''}"></span><span class="storetext"><b></b><small></small></span><span class="count">${nearbyActive?formatDistance(s.distanceFromUser):`${s.photos} foto`} ›</span>`;
    b.querySelector("b").textContent=s.name;b.querySelector("small").textContent=nearbyActive?`${s.code||"Kode belum ada"} · ${[s.address,s.district].filter(Boolean).join(" · ")||"Alamat tidak tersedia"}`:`${s.code||"Kode belum ada"} · ${s.lat!==null&&s.lng!==null?"GPS tersedia":"GPS tidak tersedia"}`;
    b.onclick=()=>selectStore(s.id,false);el.appendChild(b);
  });
}
function findNearbyStores(){
  if(!stores.length){toast("Upload Excel daftar toko terlebih dahulu.");return}
  if(!navigator.geolocation){$("nearbyStatus").textContent="Browser ini tidak mendukung GPS.";return}
  $("nearbyBtn").disabled=true;$("nearbyStatus").textContent="Membaca posisi GPS perangkat…";
  navigator.geolocation.getCurrentPosition(pos=>{
    userLocation={lat:pos.coords.latitude,lng:pos.coords.longitude,accuracy:pos.coords.accuracy,time:Date.now()};nearbyActive=true;
    $("nearbyBtn").disabled=false;$("nearbyBtn").textContent="⌖ Perbarui posisi saya";$("allStoresBtn").hidden=false;
    const matches=getNearbyStores();$("nearbyStatus").textContent=`Lokasi ditemukan (akurasi ±${Math.round(userLocation.accuracy)} m). ${matches.length} toko berkoordinat valid dalam radius ${$("nearbyRadius").value} km, diurutkan dari yang terdekat.`;
    renderList();renderMap();if(userLocation&&map)map.setView([userLocation.lat,userLocation.lng],Math.min(map.getZoom(),13));
  },err=>{$("nearbyBtn").disabled=false;$("nearbyStatus").textContent=`GPS tidak berhasil dibaca: ${err.message}. Pastikan izin lokasi aktif lalu coba lagi.`},{enableHighAccuracy:true,timeout:30000,maximumAge:30000});
}
function showAllStores(){nearbyActive=false;userLocation=null;$("nearbyBtn").textContent="⌖ Cari toko di sekitar saya";$("allStoresBtn").hidden=true;$("nearbyStatus").textContent="Daftar menampilkan semua toko. Tekan pencarian GPS untuk mengurutkan toko dari lokasi kamu.";renderList();renderMap()}
async function refreshCounts(){
  const photos=await allPhotos();
  for(const s of stores)s.photos=photos.filter(p=>p.storeId===s.id).length;
  renderSurveyDatePanel(photos);
  saveStores();
  $("totalCount").textContent=stores.length;$("doneCount").textContent=stores.filter(s=>s.photos>0).length;$("todoCount").textContent=stores.filter(s=>s.photos===0).length;
}
async function selectStore(id,fromMap=false){
  selectedId=id;gps=null;gpsAllowed=false;const s=stores.find(x=>x.id===id);if(!s)return;
  $("selectedPanel").hidden=false;$("selectedName").textContent=s.name;$("selectedCode").textContent="Kode customer: "+(s.code||"KODE BELUM TERSEDIA");
  $("selectedCoords").textContent=s.lat!==null&&s.lng!==null?`Pin GPS: ${s.lat}, ${s.lng}`:"Koordinat GPS tidak tersedia.";
  $("selectedAddress").textContent=[s.address,s.village,s.district].filter(Boolean).join(" · ");
  $("gpsText").textContent="Tekan tombol untuk membaca lokasi HP.";$("gpsBadge").textContent="GPS belum dicek";$("gpsBadge").className="pill neutral";
  setCaptureEnabled(true);renderList();await renderPhotos();
  if(s.lat!==null&&s.lng!==null&&map){map.setView([s.lat,s.lng],17);const m=markers.get(s.id);if(m)m.openPopup()}
  $("selectedPanel").scrollIntoView({behavior:"smooth",block:"start"});
}
function setCaptureEnabled(enabled){$("galleryInput").disabled=!enabled;$("galleryLabel").classList.toggle("disabled",!enabled);document.querySelectorAll(".photoModeBtn").forEach(b=>b.disabled=!enabled)}
function distanceMeters(a,b,c,d){const R=6371000,rad=x=>x*Math.PI/180;const dLat=rad(c-a),dLon=rad(d-b);const x=Math.sin(dLat/2)**2+Math.cos(rad(a))*Math.cos(rad(c))*Math.sin(dLon/2)**2;return 2*R*Math.asin(Math.sqrt(x))}
function checkGPS(){
  const s=stores.find(x=>x.id===selectedId);if(!s)return;
  if(!navigator.geolocation){toast("Browser tidak mendukung GPS.");return}
  $("gpsText").textContent="Mengambil lokasi GPS dengan akurasi tinggi…";
  navigator.geolocation.getCurrentPosition(pos=>{
    gps={lat:pos.coords.latitude,lng:pos.coords.longitude,accuracy:pos.coords.accuracy,time:Date.now()};
    const dist=s.lat!==null&&s.lng!==null?distanceMeters(s.lat,s.lng,gps.lat,gps.lng):null;gpsAllowed=true;
    $("gpsBadge").textContent="GPS tercatat";$("gpsBadge").className="pill";
    $("gpsText").textContent=`${dist===null?"Koordinat pin toko tidak tersedia. ":`Jarak dari pin: ${Math.round(dist)} m · `}Akurasi GPS HP: ±${Math.round(gps.accuracy)} m. Foto tetap bisa diambil atau dipilih dari galeri.`;
    setCaptureEnabled(true);
    toast("GPS tercatat. Foto dapat diambil tanpa batas jarak.");
  },err=>{
    gpsAllowed=false;setCaptureEnabled(true);$("gpsText").textContent="GPS tidak tersedia: "+err.message+" Foto tetap bisa diambil atau dipilih dari galeri.";$("gpsBadge").textContent="GPS opsional";$("gpsBadge").className="pill neutral";
  },{enableHighAccuracy:true,timeout:25000,maximumAge:0});
}
function extFromFile(f){const map={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/heic":"heic","image/heif":"heif"};return map[f.type]||((f.name.split(".").pop()||"jpg").toLowerCase().replace(/[^a-z0-9]/g,"")||"jpg")}
async function optimizePhoto(blob,maxSide=1600,quality=.76){
  if(typeof createImageBitmap!=="function")return {blob,ext:null,optimized:false};
  let bitmap;try{bitmap=await createImageBitmap(blob)}catch{return {blob,ext:null,optimized:false}}
  const scale=Math.min(1,maxSide/Math.max(bitmap.width,bitmap.height));
  const width=Math.max(1,Math.round(bitmap.width*scale)),height=Math.max(1,Math.round(bitmap.height*scale));
  const canvas=document.createElement("canvas");canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext("2d");if(!ctx){bitmap.close?.();return {blob,ext:null,optimized:false}}
  ctx.fillStyle="#fff";ctx.fillRect(0,0,width,height);ctx.drawImage(bitmap,0,0,width,height);bitmap.close?.();
  const compressed=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",quality));
  if(!compressed||compressed.size>=blob.size)return {blob,ext:null,optimized:false};
  return {blob:compressed,ext:"jpg",optimized:true};
}
async function handlePhotos(files,cameraCaptured=false){
  const s=stores.find(x=>x.id===selectedId);if(!s){toast("Pilih toko terlebih dahulu.");return}
  const existing=(await allPhotos()).filter(p=>p.storeId===s.id);let seq=existing.reduce((m,p)=>Math.max(m,p.seq),0)+1;let saved=0;const usedNames=new Set(existing.map(p=>p.filename.toLowerCase()));const mode=photoNameMode;
  const prefix=photoCode(s);if(!prefix){toast("Kode customer tidak ditemukan. Periksa kolom KODE CUSTOMER di Excel.");return}
  for(const f of files){
    if(!f.type.startsWith("image/"))continue;
    const stem=mode==="plain"?prefix:`${prefix}${mode}`;const ext=extFromFile(f);let filename=`${stem}.${ext}`;let duplicate=2;while(usedNames.has(filename.toLowerCase())){filename=`${stem}${String(duplicate).padStart(2,"0")}.${ext}`;duplicate++}usedNames.add(filename.toLowerCase());
    const distance=gps&&s.lat!==null&&s.lng!==null?distanceMeters(s.lat,s.lng,gps.lat,gps.lng):null;
    await addPhoto({storeId:s.id,code:prefix,storeName:s.name,seq,filename,nameMode:mode,optimized:false,blob:f,lat:gps?.lat??null,lng:gps?.lng??null,accuracy:gps?.accuracy??null,distance,capturedAt:new Date().toISOString(),cameraLens:cameraCaptured?photoLens:null});
    seq++;saved++;
  }
  toast(`${saved} foto berhasil disimpan untuk ${s.name}.`);await renderPhotos();renderMap();await renderReview();
}
async function renderPhotos(){
  const grid=$("photoGrid");grid.innerHTML="";if(!selectedId)return;
  const photos=(await allPhotos()).filter(p=>p.storeId===selectedId).sort((a,b)=>a.seq-b.seq);
  for(const p of photos){
    const d=document.createElement("div");d.className="photo";
    const img=document.createElement("img");img.src=URL.createObjectURL(p.blob);img.alt=p.filename;
    const tag=document.createElement("span");tag.textContent=p.filename;
    const del=document.createElement("button");del.type="button";del.textContent="×";del.title="Hapus foto";
    del.onclick=async()=>{if(confirm("Hapus "+p.filename+"?")){await removePhoto(p.id);await renderPhotos();renderMap();await renderReview();toast("Foto dihapus.")}};
    d.append(img,tag,del);grid.appendChild(d);
  }
  const s=stores.find(x=>x.id===selectedId);if(s)s.photos=photos.length;
  await refreshCounts();renderList();
}
const EMPTY_REVIEW={storeType:"",problemStatus:"",gpsImprovement:"",freezerPersonal:0,freezerBrand:0,iceCreamPersonal:0,iceCreamBrand:0,chillerPersonal:0,chillerBrand:0};
function reviewValues(s,date=localDateKey()){return s.reviewByDate?.[date]||(date===localDateKey()&&s.review)||EMPTY_REVIEW}
function saveReviewValue(s,date,key,value){const next={...reviewValues(s,date),[key]:value};s.reviewByDate={...(s.reviewByDate||{}),[date]:next};if(date===localDateKey())s.review=next;saveStores()}
function renderReviewDateOptions(photos){
  const select=$("reviewSurveyDate"),today=localDateKey(),current=select.value||today;
  const counts=new Map();for(const p of photos){const day=localDateKey(p.capturedAt);if(day)counts.set(day,(counts.get(day)||0)+1)}
  const days=[...new Set([today,...counts.keys()])].sort((a,b)=>b.localeCompare(a));
  select.innerHTML=days.map(day=>`<option value="${day}">${day===today?"Hari ini · ":""}${dateLabel(day)} (${counts.get(day)||0} foto)</option>`).join("");
  select.value=days.includes(current)?current:today;
  return {date:select.value||today,count:counts.get(select.value||today)||0};
}
function categoryOrder(){
  let usage={};try{usage=JSON.parse(localStorage.getItem("tokosurvey-type-usage")||"{}")}catch{}
  const last=localStorage.getItem("tokosurvey-last-store-type")||"";
  return [...STORE_TYPES].sort((a,b)=>{
    if(a===last)return -1;if(b===last)return 1;
    const ua=usage[a]||{},ub=usage[b]||{};return (ub.count||0)-(ua.count||0)||(ub.lastUsed||0)-(ua.lastUsed||0)||a.localeCompare(b,"id");
  });
}
async function renderReview(){
  const host=$("reviewStoreList"),q=norm($("reviewSearch").value),photos=await allPhotos();host.innerHTML="";
  const {date,count}=renderReviewDateOptions(photos),dayPhotos=photos.filter(p=>localDateKey(p.capturedAt)===date);
  const dateStores=stores.filter(s=>dayPhotos.some(p=>p.storeId===s.id));
  const filtered=dateStores.filter(s=>!q||norm(s.name).includes(q)||norm(s.code).includes(q));
  const classified=dateStores.filter(s=>reviewValues(s,date).storeType).length;
  $("reviewCount").textContent=`${filtered.length} customer`;
  $("reviewDateSummary").textContent=`${dateLabel(date)} · ${count} foto pada ${dateStores.length} customer.`;
  $("reviewStatus").textContent=`${classified} dari ${dateStores.length} customer pada tanggal ini sudah dikategorikan.`;
  if(!filtered.length){host.innerHTML=`<div class="empty">${dateStores.length?"Tidak ada customer yang cocok dengan pencarian.":`Belum ada foto survei pada ${dateLabel(date)}.`}</div>`;return}
  const sortedTypes=categoryOrder();let cardIndex=0;
  for(const s of filtered){
    const ps=dayPhotos.filter(p=>p.storeId===s.id).sort((a,b)=>Number(a.seq||0)-Number(b.seq||0)),review=reviewValues(s,date),categoryListId=`review-categories-${cardIndex++}`;
    const details=document.createElement("details");details.className=`reviewCustomer${review.storeType||review.problemStatus?" reviewCustomerFilled":""}`;
    const summary=document.createElement("summary");summary.className="reviewSummaryMain";
    summary.innerHTML=`<span><b>${escapeHtml(s.code||"Tanpa kode")} · ${escapeHtml(s.name)}</b><small>${ps.length} foto · <span class="reviewSummaryType">${escapeHtml(review.storeType||"Jenis toko belum dipilih")}</span></small></span>`;
    details.appendChild(summary);
    const body=document.createElement("div");body.className="reviewBody";
    const photoGrid=document.createElement("div");photoGrid.className="reviewPhotoGrid";
    if(ps.length){for(const p of ps){const button=document.createElement("button");button.type="button";button.className="reviewPhotoLink";button.title="Lihat foto pas di layar";button.innerHTML=`<img alt="${escapeHtml(p.filename)}"><span>${escapeHtml(p.filename)}</span>`;const imageUrl=URL.createObjectURL(p.blob);button.querySelector("img").src=imageUrl;button.addEventListener("click",()=>{const dialog=$("reviewPhotoDialog");$("reviewPhotoFull").src=imageUrl;$("reviewPhotoFull").alt=p.filename;$("reviewPhotoCaption").textContent=p.filename;dialog.showModal()});photoGrid.appendChild(button)}}else photoGrid.innerHTML='<div class="reviewNoPhotos">Belum ada foto untuk customer ini.</div>';
    body.appendChild(photoGrid);
    const typeLabel=document.createElement("label");typeLabel.className="reviewField";typeLabel.innerHTML="<span>Jenis toko</span>";
    const select=document.createElement("input");select.className="radiusselect reviewTypeSelect";select.type="search";select.setAttribute("list",categoryListId);select.placeholder="Cari atau pilih kategori…";select.value=review.storeType||"";const list=document.createElement("datalist");list.id=categoryListId;list.innerHTML=sortedTypes.map(t=>`<option value="${escapeHtml(t)}"></option>`).join("");typeLabel.append(select,list);typeLabel.classList.toggle("reviewFieldFilled",!!select.value.trim());select.addEventListener("input",()=>{typeLabel.classList.toggle("reviewFieldFilled",!!select.value.trim());details.classList.toggle("reviewCustomerFilled",!!(select.value.trim()||review.problemStatus))});body.appendChild(typeLabel);
    const issueLabel=document.createElement("label");issueLabel.className="reviewField reviewExtraField";issueLabel.innerHTML="<span>Toko Bermasalah</span>";const issueSelect=document.createElement("select");issueSelect.className="radiusselect";issueSelect.innerHTML='<option value="">Tidak ada / pilih jika bermasalah</option>'+PROBLEM_STORE_OPTIONS.map(x=>`<option value="${escapeHtml(x)}">${escapeHtml(x)}</option>`).join("");issueSelect.value=review.problemStatus||"";issueLabel.classList.toggle("reviewFieldFilled",!!issueSelect.value);issueSelect.addEventListener("change",()=>{issueLabel.classList.toggle("reviewFieldFilled",!!issueSelect.value);details.classList.toggle("reviewCustomerFilled",!!(select.value.trim()||issueSelect.value));saveReviewValue(s,date,"problemStatus",issueSelect.value)});issueLabel.appendChild(issueSelect);body.appendChild(issueLabel);
    const gpsLabel=document.createElement("label");gpsLabel.className="reviewField reviewExtraField";gpsLabel.innerHTML='<span>Pembenahan GPS</span><input type="text" class="radiusselect" maxlength="300" placeholder="Catatan atau koordinat GPS yang benar">';const gpsInput=gpsLabel.querySelector("input");gpsInput.value=review.gpsImprovement||"";gpsInput.addEventListener("change",()=>saveReviewValue(s,date,"gpsImprovement",gpsInput.value.trim()));body.appendChild(gpsLabel);
    const equipment=document.createElement("div");equipment.className="equipmentGrid";
    for(const [key,label,assetClass] of EQUIPMENT_FIELDS){const wrap=document.createElement("div");wrap.className=`equipmentField ${assetClass}Asset`;wrap.innerHTML=`<span>${label}</span><div class="equipmentCounter"><button type="button" class="countStep" aria-label="Kurangi ${label}">−</button><input type="number" min="0" step="1" inputmode="numeric" value="${Math.max(0,Number(review[key])||0)}" aria-label="${label}"><button type="button" class="countStep" aria-label="Tambah ${label}">+</button></div>`;const input=wrap.querySelector("input"),buttons=wrap.querySelectorAll("button");const save=()=>{const value=Math.max(0,Math.floor(Number(input.value)||0));input.value=value;saveReviewValue(s,date,key,value)};buttons[0].addEventListener("click",()=>{input.value=Math.max(0,(Number(input.value)||0)-1);save()});buttons[1].addEventListener("click",()=>{input.value=(Number(input.value)||0)+1;save()});input.addEventListener("change",save);equipment.appendChild(wrap)}
    body.appendChild(equipment);details.appendChild(body);host.appendChild(details);
    select.addEventListener("change",()=>{const value=select.value,prev=reviewValues(s,date).storeType;if(value&&!STORE_TYPES.includes(value)){toast("Pilih kategori dari daftar yang tersedia.");select.value=prev||"";typeLabel.classList.toggle("reviewFieldFilled",!!select.value.trim());return}saveReviewValue(s,date,"storeType",value);if(value){let usage={};try{usage=JSON.parse(localStorage.getItem("tokosurvey-type-usage")||"{}")}catch{};usage[value]={count:(usage[value]?.count||0)+(prev===value?0:1),lastUsed:Date.now()};localStorage.setItem("tokosurvey-type-usage",JSON.stringify(usage));localStorage.setItem("tokosurvey-last-store-type",value)}renderReview()});
  }
}
function makeReviewWorkbook(photos){
  const wb=XLSX.utils.book_new();
  const assetExportFields=[["freezerPersonal","FREEZER"],["iceCreamPersonal","ES KRIM"],["chillerPersonal","CHILLER"],["freezerBrand","FREEZER"],["iceCreamBrand","ES KRIM"],["chillerBrand","CHILLER"]];
  const code8=(s,fallback="")=>{for(const rawValue of [s?.code,fallback,s?.id,s?.name]){const raw=String(rawValue??"").trim().replace(/\.0$/,"");const match=raw.match(/(?:^|\D)(\d{8})(?:\D|$)/);if(match)return match[1];if(/^\d{1,7}$/.test(raw))return raw.padStart(8,"0")}return ""};
  const makeGroupedSheet=(beforeHeaders,afterHeaders,rows)=>{
    const top=[...beforeHeaders,"PRIBADI","","","BRAND","","",...afterHeaders];
    const sub=[...beforeHeaders.map(()=>""),...assetExportFields.map(([,label])=>label),...afterHeaders.map(()=>"")];
    const sheet=XLSX.utils.aoa_to_sheet([top,sub,...rows]);
    const assetStart=beforeHeaders.length,assetEnd=assetStart+assetExportFields.length-1,afterStart=assetEnd+1;
    sheet["!merges"]=[];
    for(let col=0;col<beforeHeaders.length;col++)sheet["!merges"].push({s:{r:0,c:col},e:{r:1,c:col}});
    sheet["!merges"].push({s:{r:0,c:assetStart},e:{r:0,c:assetStart+2}},{s:{r:0,c:assetStart+3},e:{r:0,c:assetEnd}});
    for(let col=0;col<afterHeaders.length;col++)sheet["!merges"].push({s:{r:0,c:afterStart+col},e:{r:1,c:afterStart+col}});
    return sheet;
  };
  const customerRows=[];
  const days=[...new Set(photos.map(p=>localDateKey(p.capturedAt)).filter(Boolean))].sort();
  for(const date of days)for(const s of stores){const count=photos.filter(p=>p.storeId===s.id&&localDateKey(p.capturedAt)===date).length;if(!count)continue;const r=reviewValues(s,date);customerRows.push([date,code8(s),s.name,r.storeType||"",r.problemStatus||"",r.gpsImprovement||"",...assetExportFields.map(([key])=>Number(r[key])||0),count,s.origin,s.address,s.district,s.village,s.lat!==null?`${s.lat},${s.lng}`:""])}
  XLSX.utils.book_append_sheet(wb,makeGroupedSheet(["TANGGAL SURVEI","KODE CUSTOMER","NAMA TOKO","JENIS TOKO","TOKO BERMASALAH","PEMBENAHAN GPS"],["JUMLAH FOTO TEREKSPOR","DAFTAR ASAL","ALAMAT","KECAMATAN","KELURAHAN","GPS"],customerRows),"Review Customer");
  const photoRows=[];
  for(const p of photos){const s=stores.find(x=>x.id===p.storeId)||{},date=localDateKey(p.capturedAt),r=reviewValues(s,date);photoRows.push([date,code8(s,p.code),s.name||"",p.filename||"",r.storeType||"",r.problemStatus||"",r.gpsImprovement||"",...assetExportFields.map(([key])=>Number(r[key])||0),p.capturedAt||"",p.lat??"",p.lng??"",Math.round(p.accuracy||0)])}
  XLSX.utils.book_append_sheet(wb,makeGroupedSheet(["TANGGAL SURVEI","KODE CUSTOMER","NAMA TOKO","NAMA FILE FOTO","JENIS TOKO","TOKO BERMASALAH","PEMBENAHAN GPS"],["WAKTU FOTO","LATITUDE FOTO","LONGITUDE FOTO","AKURASI GPS (m)"],photoRows),"Foto Survei");
  return XLSX.write(wb,{bookType:"xlsx",type:"array"});
}
function xmlEscape(s){return String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;")}
function buildKML(){
  const valid=stores.filter(s=>s.lat!==null&&s.lng!==null);
  const groups=new Map();for(const s of valid){const key=s.origin||"Daftar Toko";if(!groups.has(key))groups.set(key,[]);groups.get(key).push(s)}
  let body="";
  for(const [group,items] of groups){
    body+=`<Folder><name>${xmlEscape(group)}</name>`;
    for(const s of items){
      const desc=[`Kode Customer: ${s.code}`,`Nama Toko: ${s.name}`,`Daftar Asal: ${s.origin}`,`Alamat: ${s.address}`,`Kecamatan: ${s.district}`,`Kelurahan: ${s.village}`,`GPS: ${s.lat}, ${s.lng}`].join("\n");
      body+=`<Placemark><name>${xmlEscape(s.code+" - "+s.name)}</name><description><![CDATA[${desc.replace(/\]\]>/g,"] ]>")}]]></description><Style><IconStyle><scale>0.8</scale><Icon><href>https://maps.google.com/mapfiles/kml/paddle/blu-circle.png</href></Icon></IconStyle></Style><ExtendedData>`;
      for(const [k,v] of [["KODE CUSTOMER",s.code],["NAMA TOKO",s.name],["DAFTAR ASAL",s.origin],["ALAMAT",s.address],["KECAMATAN",s.district],["KELURAHAN",s.village]])body+=`<Data name="${xmlEscape(k)}"><value>${xmlEscape(v)}</value></Data>`;
      body+=`</ExtendedData><Point><coordinates>${s.lng},${s.lat},0</coordinates></Point></Placemark>`;
    }
    body+="</Folder>";
  }
  return `<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>TokoSurvey - Daftar Customer</name><description>Dibuat otomatis dari Excel TokoSurvey. Total pin: ${valid.length}.</description>${body}</Document></kml>`;
}
function download(blob,name){const a=document.createElement("a");const u=URL.createObjectURL(blob);a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}
function localDateKey(value=new Date()){const d=value instanceof Date?value:new Date(value);if(Number.isNaN(d.getTime()))return "";return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}
function dateLabel(key){const [y,m,d]=key.split("-");return `${d}-${m}-${y}`}
function dateStamp(value=new Date()){return localDateKey(value).replace(/-/g,"")}
function renderSurveyDatePanel(photos){
  const select=$("exportSurveyDate");if(!select)return;
  const counts=new Map();for(const p of photos){const key=localDateKey(p.capturedAt);if(key)counts.set(key,(counts.get(key)||0)+1)}
  const keys=[...counts.keys()].sort((a,b)=>b.localeCompare(a));const previous=select.value;select.innerHTML="";
  const all=document.createElement("option");all.value="all";all.textContent=`Semua tanggal (${photos.length} foto)`;select.appendChild(all);
  for(const key of keys){const option=document.createElement("option");option.value=key;option.textContent=`${dateLabel(key)} (${counts.get(key)} foto)`;select.appendChild(option)}
  select.value=counts.has(previous)?previous:(keys[0]||"all");
  $("surveyDateCounts").textContent=keys.length?keys.map(key=>`${dateLabel(key)}: ${counts.get(key)} foto`).join(" · "):"Belum ada foto tersimpan.";
}
function exportKML(){const kml=buildKML();download(new Blob([kml],{type:"application/vnd.google-earth.kml+xml;charset=utf-8"}),`TOKOSURVEY_${dateStamp()}.kml`);toast("File KML berhasil dibuat.")}
async function exportKMZ(){if(!window.JSZip){toast("Library ZIP belum termuat. Pastikan internet aktif.");return}const zip=new JSZip();zip.file("doc.kml",buildKML());const blob=await zip.generateAsync({type:"blob",compression:"DEFLATE"});download(blob,`TOKOSURVEY_${dateStamp()}.kmz`);toast("File KMZ berhasil dibuat.")}
function makeCSV(photos){
  const rows=[["KODE CUSTOMER","NAMA TOKO","DAFTAR ASAL","ALAMAT","KECAMATAN","KELURAHAN","GPS","JUMLAH FOTO","STATUS","NAMA FILE FOTO","LATITUDE FOTO","LONGITUDE FOTO","AKURASI GPS (m)","JARAK DARI PIN (m)","WAKTU FOTO"]];
  for(const s of stores){
    const ps=photos.filter(p=>p.storeId===s.id);
    if(!ps.length)rows.push([s.code,s.name,s.origin,s.address,s.district,s.village,s.lat!==null?`${s.lat},${s.lng}`:"",0,"Belum difoto","","","","","",""]);
    else for(const p of ps)rows.push([s.code,s.name,s.origin,s.address,s.district,s.village,s.lat!==null?`${s.lat},${s.lng}`:"",ps.length,"Sudah difoto",p.filename,p.lat,p.lng,Math.round(p.accuracy),Math.round(p.distance),p.capturedAt]);
  }
  return "\uFEFF"+rows.map(r=>r.map(v=>`"${String(v??"").replace(/"/g,'""')}"`).join(",")).join("\r\n");
}
async function exportZIP(){
  if(!window.JSZip){toast("Library ZIP belum termuat. Pastikan internet aktif.");return}
  if(!window.XLSX){toast("Library Excel belum termuat. Pastikan koneksi internet aktif.");return}
  const all=await allPhotos();if(!all.length){toast("Belum ada foto untuk diekspor.");return}
  const selectedDate=$("exportSurveyDate").value||"all";
  const sizeMode=$("exportPhotoSize")?.value||"compressed";
  const photos=all.filter(p=>selectedDate==="all"||localDateKey(p.capturedAt)===selectedDate);
  if(!photos.length){toast("Tidak ada foto pada tanggal tersebut.");return}
  const folderName=selectedDate==="all"?"SURVEY_SEMUA_TANGGAL":`SURVEY_${dateStamp(new Date(`${selectedDate}T12:00:00`))}`;
  const zip=new JSZip(),root=zip.folder(folderName),usedNames=new Set(),ordered=[...photos].sort((a,b)=>String(a.capturedAt||"").localeCompare(String(b.capturedAt||""))||Number(a.seq||0)-Number(b.seq||0));
  const preset=sizeMode==="original"?null:sizeMode==="medium"?{maxSide:2000,quality:.88}:{maxSide:1600,quality:.76};
  for(let i=0;i<ordered.length;i++){
    const p=ordered[i];let output={blob:p.blob,ext:null};
    if(preset){$("exportStatus").textContent=`Mengatur ukuran foto ${i+1} dari ${ordered.length}…`;output=await optimizePhoto(p.blob,preset.maxSide,preset.quality)}
    const ext=output.ext||String(p.filename||"foto.jpg").split(".").pop().toLowerCase();
    const code=photoCode(p)||String(p.filename||"").match(/\d{8}/)?.[0]||"";
    const mode=["X","C","F","FF"].includes(p.nameMode)?p.nameMode:"";
    const stem=code?`${code}${mode}`:String(p.filename||"foto").replace(/\.[^.]+$/i,"").replace(/^nama-/i,"");
    let filename=`${stem}.${ext}`,n=2;
    while(usedNames.has(filename.toLowerCase())){filename=`${stem}${String(n++).padStart(2,"0")}.${ext}`}
    usedNames.add(filename.toLowerCase());root.file(filename,output.blob);
  }
  root.file("REKAP_SURVEI.csv",makeCSV(photos));
  root.file("REVIEW_SURVEI.xlsx",makeReviewWorkbook(photos));
  $("exportStatus").textContent="Menyusun ZIP…";
  const blob=await zip.generateAsync({type:"blob",compression:"STORE"},meta=>{$("exportStatus").textContent=`Menyusun ZIP… ${Math.round(meta.percent)}%`});
  download(blob,`${folderName}.zip`);
  const sizeLabel=sizeMode==="original"?"ukuran asli":sizeMode==="medium"?"ukuran sedang":"ukuran kecil";
  $("exportStatus").textContent=`ZIP siap: ${folderName}, ${photos.length} foto (${sizeLabel}).`;
}
async function exportCSV(){const photos=await allPhotos();download(new Blob([makeCSV(photos)],{type:"text/csv;charset=utf-8"}),`REKAP_TOKOSURVEY_${dateStamp()}.csv`);toast("Rekap CSV diunduh.")}
async function deleteAllPhotos(){
  const photos=await allPhotos();
  if(!photos.length){toast("Tidak ada foto tersimpan untuk dihapus.");return}
  $("clearPhotoCount").textContent=`${photos.length} foto tersimpan akan dihapus dari perangkat ini.`;
  $("clearPhotoPin").value="";$("clearPhotoError").textContent="";
  $("clearPhotosDialog").showModal();$("clearPhotoPin").focus();
}
async function backupAll(){
  if(!window.JSZip){toast("Library ZIP belum termuat. Pastikan koneksi internet aktif.");return}
  const photos=await allPhotos(),zip=new JSZip();
  zip.file("manifest.json",JSON.stringify({app:"TokoSurvey",backupVersion:1,createdAt:new Date().toISOString(),storeCount:stores.length,photoCount:photos.length},null,2));
  zip.file("stores.json",JSON.stringify(stores.map(({photos,...s})=>s),null,2));
  const photoIndex=[];
  for(const p of photos){const path=`photos/${encodeURIComponent(p.code||p.storeId)}/${p.filename}`;zip.file(path,p.blob);const {blob,id,...meta}=p;photoIndex.push({...meta,path})}
  zip.file("photos.json",JSON.stringify(photoIndex,null,2));
  $("exportStatus").textContent="Sedang membuat cadangan lengkap…";
  const blob=await zip.generateAsync({type:"blob",compression:"DEFLATE"});
  download(blob,`CADANGAN_TOKOSURVEY_${dateStamp()}.zip`);
  $("exportStatus").textContent=`Cadangan siap: ${stores.length} toko dan ${photos.length} foto.`;
}
async function restoreAll(file){
  if(!window.JSZip)throw Error("Library ZIP belum termuat. Pastikan koneksi internet aktif.");
  const zip=await JSZip.loadAsync(file),mf=zip.file("manifest.json"),sf=zip.file("stores.json"),pf=zip.file("photos.json");
  if(!mf||!sf||!pf)throw Error("ZIP ini bukan cadangan lengkap TokoSurvey.");
  const manifest=JSON.parse(await mf.async("text"));
  if(manifest.app!=="TokoSurvey"||manifest.backupVersion!==1)throw Error("Format atau versi cadangan tidak didukung.");
  const incomingStores=JSON.parse(await sf.async("text")),photoIndex=JSON.parse(await pf.async("text"));
  if(!Array.isArray(incomingStores)||!Array.isArray(photoIndex))throw Error("Isi cadangan tidak valid.");
  const merged=new Map(stores.map(s=>[s.id,s]));let storeAdded=0,photoAdded=0;
  for(const s of incomingStores){if(!s||!s.id)continue;if(!merged.has(s.id)){merged.set(s.id,{...s,photos:0});storeAdded++}else{const old=merged.get(s.id);merged.set(s.id,{...s,...old,photos:old.photos||0})}}
  stores=[...merged.values()];saveStores();
  const existing=await allPhotos(),keys=new Set(existing.map(p=>`${p.storeId}\u0000${p.filename}`));
  for(const meta of photoIndex){if(!meta||!meta.path||!meta.storeId||!meta.filename)continue;const key=`${meta.storeId}\u0000${meta.filename}`;if(keys.has(key))continue;const entry=zip.file(meta.path);if(!entry)continue;const blob=await entry.async("blob");await addPhoto({...meta,blob});keys.add(key);photoAdded++}
  await refreshCounts();renderList();renderMap();
  const valid=stores.filter(s=>s.lat!==null&&s.lng!==null).length;
  $("pinCount").textContent=valid+" pin";$("exportKml").disabled=valid===0;$("exportKmz").disabled=valid===0;
  $("importStatus").textContent=`Cadangan digabungkan: ${storeAdded} toko baru dan ${photoAdded} foto baru.`;
  $("exportStatus").textContent=`Pemulihan selesai: ${storeAdded} toko baru, ${photoAdded} foto baru.`;
  toast(`Cadangan dipulihkan: ${storeAdded} toko, ${photoAdded} foto baru.`);
}
$("excelFile").addEventListener("change",async e=>{try{if(e.target.files[0])await importExcel(e.target.files[0])}catch(err){toast(err.message)}e.target.value=""});
$("searchBox").addEventListener("input",renderList);
$("reviewSearch").addEventListener("input",()=>renderReview());
$("reviewSurveyDate").addEventListener("change",()=>renderReview());
$("closeReviewPhoto").onclick=()=>$("reviewPhotoDialog").close();
$("reviewPhotoDialog").addEventListener("click",e=>{if(e.target===$("reviewPhotoDialog"))$("reviewPhotoDialog").close()});
$("nearbyBtn").onclick=findNearbyStores;$("allStoresBtn").onclick=showAllStores;
$("nearbyRadius").addEventListener("change",()=>{if(nearbyActive){const matches=getNearbyStores();$("nearbyStatus").textContent=`${matches.length} toko berkoordinat valid dalam radius ${$("nearbyRadius").value} km, diurutkan dari yang terdekat.`;renderList();renderMap()}});
$("gpsBtn").onclick=checkGPS;$("refreshGps").onclick=checkGPS;
document.querySelectorAll(".photoModeBtn").forEach(button=>button.addEventListener("click",async()=>{photoNameMode=button.dataset.mode;document.querySelectorAll(".photoModeBtn").forEach(b=>{b.classList.toggle("primarybtn",b===button);b.classList.toggle("secondary",b!==button);b.setAttribute("aria-pressed",b===button?"true":"false")});await openCamera()}));
function stopCamera(){if(cameraStream){cameraStream.getTracks().forEach(track=>track.stop());cameraStream=null}$("cameraVideo").srcObject=null}
async function startCamera(lens){
  stopCamera();const status=$("cameraLensStatus");status.textContent="Mengaktifkan kamera…";
  const wide=rearCameras.find(d=>/(ultra.?wide|0[,.]6|0[,.]5|wide.?angle)/i.test(d.label));
  const main=rearCameras.find(d=>d.deviceId===mainRearCameraId)||rearCameras.find(d=>/(back|rear|environment|main)/i.test(d.label)&&!/(front|user|selfie)/i.test(d.label))||rearCameras.find(d=>d!==wide);
  const alternate=rearCameras.find(d=>d!==main&&d!==wide&&/(back|rear|environment)/i.test(d.label)&&!/(front|user|selfie)/i.test(d.label));
  const target=lens==="0.6"?(wide||alternate||main):main;
  let constraints={audio:false,video:target?{deviceId:{exact:target.deviceId}}:{facingMode:{ideal:"environment"}}};
  try{cameraStream=await navigator.mediaDevices.getUserMedia(constraints)}catch(err){if(constraints.video.deviceId){constraints={audio:false,video:{facingMode:{ideal:"environment"}}};cameraStream=await navigator.mediaDevices.getUserMedia(constraints)}else throw err}
  $("cameraVideo").srcObject=cameraStream;await $("cameraVideo").play().catch(()=>{});
  const track=cameraStream.getVideoTracks()[0],cap=track?.getCapabilities?.()||{};
  if(lens==="0.6"&&target&&target!==main&&constraints.video.deviceId?.exact===target.deviceId){status.textContent=wide?"Lensa ultrawide dipilih. Atur tampilan, lalu tekan tombol foto.":"Kamera belakang alternatif dipilih. Pastikan bidang pandang tampak lebih lebar sebelum memotret.";return true}
  if(lens==="0.6"){
    try{await track.applyConstraints({zoom:0.6});const applied=track.getSettings?.().zoom;if(applied!==undefined&&applied<=0.61){status.textContent="Zoom 0,6× diterapkan oleh kamera. Atur tampilan, lalu ambil foto.";return true}}catch{}
  }
  if(lens==="0.6"){
    photoLens="1";updateCameraLensButtons();status.textContent="Android/browser hanya mengekspos lensa belakang 1× ke aplikasi. Lensa 0,6× tidak tersedia di pratinjau ini.";
    return false;
  }
  status.textContent="Lensa 1× aktif. Atur tampilan, lalu tekan tombol foto.";return true;
}
function updateCameraLensButtons(){for(const [id,value] of [["cameraLens1","1"],["cameraLens06","0.6"]]){const b=$(id);b.classList.toggle("activeLens",photoLens===value);b.setAttribute("aria-pressed",photoLens===value?"true":"false")}}
async function openCamera(){
  if(!navigator.mediaDevices?.getUserMedia){toast("Kamera langsung tidak tersedia. Buka TokoSurvey melalui HTTPS di Chrome Android.");return}
  const dialog=$("cameraDialog");dialog.showModal();$("cameraStatus").textContent="Membuka kamera belakang…";
  try{rearCameras=[];await startCamera("1");mainRearCameraId=cameraStream?.getVideoTracks()[0]?.getSettings?.().deviceId||null;rearCameras=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==="videoinput");$("cameraStatus").textContent="Kamera aktif · pilih 1× atau 0,6× sebelum memotret.";if(photoLens==="0.6")await startCamera("0.6");else{$("cameraLensStatus").textContent="Lensa 1× aktif. Pilih lensa sebelum mengambil foto.";updateCameraLensButtons()}}
  catch(err){dialog.close();toast("Tidak bisa membuka kamera: "+(err.message||"izin kamera belum diberikan"))}
}
$("cameraLens1").onclick=async()=>{photoLens="1";updateCameraLensButtons();try{await startCamera("1")}catch(err){toast("Gagal mengubah kamera: "+err.message)}};
$("cameraLens06").onclick=async()=>{photoLens="0.6";updateCameraLensButtons();try{await startCamera("0.6")}catch(err){photoLens="1";updateCameraLensButtons();$("cameraLensStatus").textContent="Gagal membuka lensa 0,6×. Kamera tetap di 1×.";toast("Lensa 0,6× tidak dapat dibuka: "+err.message)}};
$("capturePhoto").onclick=async()=>{const video=$("cameraVideo");if(!cameraStream||!video.videoWidth){toast("Tunggu pratinjau kamera siap.");return}const canvas=document.createElement("canvas");canvas.width=video.videoWidth;canvas.height=video.videoHeight;canvas.getContext("2d").drawImage(video,0,0);const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",.94));if(!blob){toast("Gagal mengambil foto.");return}const file=new File([blob],`camera-${Date.now()}.jpg`,{type:"image/jpeg",lastModified:Date.now()});$("cameraDialog").close();try{await handlePhotos([file],true)}catch(err){toast("Gagal menyimpan foto: "+err.message)}};
$("closeCamera").onclick=()=>$("cameraDialog").close();$("cameraDialog").addEventListener("close",stopCamera);$("cameraDialog").addEventListener("click",e=>{if(e.target===$("cameraDialog"))$("cameraDialog").close()});
$("galleryInput").addEventListener("change",async e=>{try{if(e.target.files?.length)await handlePhotos([...e.target.files])}catch(err){toast("Gagal menyimpan foto: "+err.message)}e.target.value=""});
$("exportKml").onclick=exportKML;$("exportKmz").onclick=exportKMZ;$("exportZip").onclick=exportZIP;$("exportCsv").onclick=exportCSV;
$("clearPhotosBtn").onclick=()=>deleteAllPhotos().catch(err=>toast("Gagal membaca foto: "+err.message));
$("clearPhotosForm").addEventListener("submit",async e=>{
  e.preventDefault();
  if($("clearPhotoPin").value!=="000"){$("clearPhotoError").textContent="PIN salah. Masukkan PIN 000.";$("clearPhotoPin").select();return}
  const photos=await allPhotos();
  if(!photos.length){$("clearPhotosDialog").close();toast("Tidak ada foto tersimpan untuk dihapus.");return}
  if(!confirm(`Hapus permanen ${photos.length} foto tersimpan? Daftar toko tetap ada.`))return;
  try{
    await clearAllPhotos();
    for(const s of stores)s.photos=0;
    saveStores();await refreshCounts();renderList();renderMap();await renderReview();
    if(selectedId)await renderPhotos();
    $("clearPhotosDialog").close();$("exportStatus").textContent=`Semua foto tersimpan (${photos.length}) sudah dihapus. Daftar toko tetap tersimpan.`;toast(`${photos.length} foto dihapus. Daftar toko tetap tersimpan.`);
  }catch(err){$("clearPhotoError").textContent="Gagal menghapus foto: "+err.message}
});
$("backupBtn").onclick=()=>backupAll().catch(err=>toast("Gagal membuat cadangan: "+err.message));
$("restoreFile").addEventListener("change",async e=>{try{const f=e.target.files?.[0];if(f){if(!confirm("Data dari cadangan akan digabungkan dengan data yang ada. Lanjutkan?"))return;await restoreAll(f)}}catch(err){toast("Gagal memulihkan cadangan: "+err.message)}finally{e.target.value=""}});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;$("installBtn").hidden=false});
$("installBtn").onclick=async()=>{if(!deferredInstall)return;deferredInstall.prompt();deferredInstall=null};
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js").catch(()=>{});
loadStores();
initMap();
refreshCounts().then(()=>{renderList();renderReview();if(stores.length){renderMap();const valid=stores.filter(s=>s.lat!==null&&s.lng!==null).length;$("pinCount").textContent=valid+" pin";$("exportKml").disabled=valid===0;$("exportKmz").disabled=valid===0;if(valid>0)findNearbyStores()}});
