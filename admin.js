import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";
import { firebaseConfig } from "./firebase-config.js";
const $=id=>document.getElementById(id);
const ready=!firebaseConfig.apiKey.startsWith("PASTE_");
if(!ready){$("setupNotice").textContent="Firebase is not configured yet. Open SETUP_GUIDE.txt and follow the setup steps."; $("loginBtn").disabled=true;}
let auth,db,storage;
if(ready){const app=initializeApp(firebaseConfig);auth=getAuth(app);db=getFirestore(app);storage=getStorage(app);}
if(ready){
 onAuthStateChanged(auth,user=>{
  if(user){$("loginBox").style.display="none";$("panel").style.display="block";$("setupNotice").style.display="none";}
  else{$("loginBox").style.display="block";$("panel").style.display="none";}
 });
}
$("loginBtn").addEventListener("click",async()=>{try{await signInWithEmailAndPassword(auth,$("email").value.trim(),$("password").value);$("status").textContent="Logged in. Select files and upload.";}catch(e){$("status").textContent="Login failed: "+e.message;}});
$("logoutBtn").addEventListener("click",async()=>{await signOut(auth);$("status").textContent="Logged out.";});
const preview=(inputId,imgId)=>$(inputId).addEventListener("change",()=>{const f=$(inputId).files[0];if(f){$(imgId).src=URL.createObjectURL(f);}});
preview("brideFile","bridePreview");preview("groomFile","groomPreview");
$("galleryFiles").addEventListener("change",()=>{$("galleryPreview").textContent=[...$("galleryFiles").files].map(f=>f.name).join(", ");});
async function upload(file,path){const r=ref(storage,path);await uploadBytes(r,file);return await getDownloadURL(r);}
$("saveBtn").addEventListener("click",async()=>{
 const user=auth.currentUser;if(!user){$("status").textContent="Please log in first.";return;}
 $("saveBtn").disabled=true;$("status").textContent="Uploading files…";
 try{
  const docRef=doc(db,"siteContent","wedding"),snap=await getDoc(docRef),data=snap.exists()?snap.data():{};
  const bride=$("brideFile").files[0],groom=$("groomFile").files[0],gallery=[...$("galleryFiles").files],music=$("musicFile").files[0];
  if(bride)data.bridePhoto=await upload(bride,"wedding-media/bride-"+Date.now()+"-"+bride.name);
  if(groom)data.groomPhoto=await upload(groom,"wedding-media/groom-"+Date.now()+"-"+groom.name);
  if(gallery.length){data.galleryPhotos=[];for(let i=0;i<gallery.length;i++)data.galleryPhotos.push(await upload(gallery[i],`wedding-media/gallery-${Date.now()}-${i}-${gallery[i].name}`));}
  if(music)data.musicUrl=await upload(music,"wedding-media/wedding-music-"+Date.now()+".mp3");
  data.updatedAt=new Date().toISOString();await setDoc(docRef,data);
  $("status").textContent="Success! Photos/music are uploaded. Refresh the public invitation website to see the changes. Music starts after a guest taps Enable music.";
 }catch(e){$("status").textContent="Upload error: "+e.message+"\nCheck Firebase setup and security rules in SETUP_GUIDE.txt.";}
 finally{$("saveBtn").disabled=false;}
});
