import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getStorage, ref, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";
import { firebaseConfig } from "./firebase-config.js";

const $ = id => document.getElementById(id);
const configReady = !firebaseConfig.apiKey.startsWith("PASTE_");
let db=null, storage=null;
if(configReady){const app=initializeApp(firebaseConfig);db=getFirestore(app);storage=getStorage(app);}

// Door opening then reveal the invitation
$("enterBtn").addEventListener("click",()=>{ $("opening").classList.add("open"); setTimeout(()=>{$("opening").style.display="none";},4600); });

// Countdown
function tick(){
 const d=new Date("2027-02-08T05:30:00+05:30").getTime()-Date.now();
 if(d<=0)return;
 $("days").textContent=String(Math.floor(d/86400000)).padStart(3,"0");
 $("hours").textContent=String(Math.floor(d/3600000)%24).padStart(2,"0");
 $("mins").textContent=String(Math.floor(d/60000)%60).padStart(2,"0");
 $("secs").textContent=String(Math.floor(d/1000)%60).padStart(2,"0");
}
tick();setInterval(tick,1000);

// Music: browsers block guaranteed audible autoplay. Try muted preload; enable sound on first tap.
const audio=$("bgMusic"), musicBtn=$("musicBtn");
let musicUrl="";
musicBtn.addEventListener("click",async()=>{
 try{if(!musicUrl){alert("Music file has not been added by the admin yet.");return;}
 if(audio.paused){audio.src=musicUrl;audio.muted=false;await audio.play();$("musicText").textContent="Music on";}
 else{audio.pause();$("musicText").textContent="Enable music";}
 }catch(e){alert("Tap the music button once more to allow playback.");}
});
document.addEventListener("pointerdown",async()=>{
 if(musicUrl && audio.paused){/* no forced audible autoplay; guest controls playback */}
},{once:true});

// Gallery controls
let photos=[],idx=0;
function renderGallery(){
 const img=$("galleryPhoto");
 if(!photos.length){img.src="assets/gallery-placeholder.svg";return;}
 img.src=photos[idx];
 $("dots").innerHTML=photos.map((_,i)=>`<button aria-label="Photo ${i+1}" style="opacity:${i===idx?1:.4}"></button>`).join("");
 [...$("dots").children].forEach((b,i)=>b.addEventListener("click",()=>{idx=i;renderGallery()}));
}
$("prev").addEventListener("click",()=>{if(photos.length){idx=(idx+photos.length-1)%photos.length;renderGallery()}});
$("next").addEventListener("click",()=>{if(photos.length){idx=(idx+1)%photos.length;renderGallery()}});
renderGallery();

// Public website reads current admin-managed photo/music URLs from Firestore.
async function loadAdminContent(){
 if(!configReady)return;
 try{
  const snap=await getDoc(doc(db,"siteContent","wedding"));
  if(!snap.exists())return;
  const data=snap.data();
  if(data.bridePhoto)$("bridePhoto").src=data.bridePhoto;
  if(data.groomPhoto)$("groomPhoto").src=data.groomPhoto;
  if(Array.isArray(data.galleryPhotos)&&data.galleryPhotos.length){photos=data.galleryPhotos;renderGallery();}
  if(data.musicUrl)musicUrl=data.musicUrl;
 }catch(err){console.warn("Could not load admin content",err);}
}
loadAdminContent();
