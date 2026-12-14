// EDIT WEDDING DETAILS HERE
const WEDDING = {
  weddingDate: "2027-02-08T05:30:00+05:30",
  mapsUrl: "https://maps.app.goo.gl/Dt2EGqpJYMKrkYh89",
  events: [
    { name: "Reception", date: "Sunday · 7 February 2027", time: "12:00 PM – 4:00 PM", venue: "Crown Plaza, Padanthurai" },
    { name: "Wedding Muhurtham", date: "Monday · 8 February 2027", time: "5:30 AM – 7:00 AM", venue: "Arulmigu Sivan Thirukovil, Devarsolai, Gudalur" }
  ],
  // Add more image filenames here after placing them in the assets folder.
  gallery: ["assets/gallery-1.png", "assets/gallery-2.png", "assets/gallery-3.png"]
};

const $ = (id) => document.getElementById(id);
// Floating golden dust on the temple entrance
for (let i=0;i<38;i++) {
  const spark=document.createElement("i");
  spark.style.left=(Math.random()*100)+"%";
  spark.style.top=(35+Math.random()*75)+"%";
  spark.style.animationDuration=(6+Math.random()*8)+"s";
  spark.style.animationDelay=(-Math.random()*12)+"s";
  $("realDust").appendChild(spark);
}
// Temple doors open first, then the invitation plays as a guided cinematic story.
let storyPlaying = false;
let storyTimer = null;
let storyIndex = 0;
const storyScenes = ["home", "countdownScene", "couple", "invitation", "events", "gallery", "venue", "thankyouScene"];
function setStoryProgress() {
  const width = ((storyIndex + 1) / storyScenes.length) * 100;
  $("storyProgress").style.width = width + "%";
}
function goToStoryScene(index) {
  storyIndex = (index + storyScenes.length) % storyScenes.length;
  const target = document.getElementById(storyScenes[storyIndex]);
  if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  setStoryProgress();
}
function stopStoryTimer() { if (storyTimer) clearInterval(storyTimer); storyTimer = null; }
function startStory() {
  stopStoryTimer(); storyPlaying = true; document.body.classList.add("cinematic");
  $("storyToggle").innerHTML = "Ⅱ <span>Pause story</span>";
  storyTimer = setInterval(() => {
    if (storyIndex >= storyScenes.length - 1) { stopStoryTimer(); storyPlaying = false; $("storyToggle").innerHTML = "▶ <span>Replay story</span>"; return; }
    goToStoryScene(storyIndex + 1);
  }, 8500);
}
function pauseStory() { stopStoryTimer(); storyPlaying = false; $("storyToggle").innerHTML = "▶ <span>Play story</span>"; }
// Tap the realistic temple doors; after they open, begin the invitation story.
$("enterBtn").addEventListener("click", () => {
  $("welcome").classList.add("opening");
  setTimeout(() => {
    $("welcome").classList.add("hidden");
    document.body.classList.add("entered", "cinematic");
    storyIndex = 0; setStoryProgress(); startStory();
  }, 4300);
});
$("storyToggle").addEventListener("click", () => {
  if (storyPlaying) pauseStory();
  else { if (storyIndex >= storyScenes.length - 1) storyIndex = -1; startStory(); goToStoryScene(storyIndex + 1); }
});
// Manual scrolling pauses the automatic story so guests can read at their own pace.
let manualScrollPause;
window.addEventListener("wheel", () => { if (storyPlaying) pauseStory(); }, { passive: true });
window.addEventListener("touchstart", () => { if (storyPlaying) pauseStory(); }, { passive: true });
$("menuToggle").addEventListener("click", () => $("nav").classList.toggle("open"));
document.querySelectorAll("#nav a").forEach(a => a.addEventListener("click", () => $("nav").classList.remove("open")));

// Countdown
function updateCountdown() {
  const diff = new Date(WEDDING.weddingDate).getTime() - Date.now();
  if (diff <= 0) { $("countdown").innerHTML = "<p>THE WEDDING DAY IS HERE ♥</p>"; return; }
  const d = Math.floor(diff / 86400000), h = Math.floor(diff / 3600000) % 24;
  const m = Math.floor(diff / 60000) % 60, s = Math.floor(diff / 1000) % 60;
  $("days").textContent = String(d).padStart(3, "0");
  $("hours").textContent = String(h).padStart(2, "0");
  $("minutes").textContent = String(m).padStart(2, "0");
  $("seconds").textContent = String(s).padStart(2, "0");
}
updateCountdown(); setInterval(updateCountdown, 1000);

// Events generated from editable data above
$("eventsGrid").innerHTML = WEDDING.events.map(e => `
  <article class="event-card">
    <p class="event-day">${e.date}</p><h3>${e.name}</h3>
    <p class="event-time">${e.time}</p><p>${e.venue}</p>
  </article>`).join("");
$("directionsBtn").href = WEDDING.mapsUrl;

// Gallery controls and auto slideshow
let photoIndex = 0;
function showPhoto(index) {
  photoIndex = (index + WEDDING.gallery.length) % WEDDING.gallery.length;
  const image = $("galleryImage"), placeholder = $("galleryPlaceholder");
  image.src = WEDDING.gallery[photoIndex];
  image.onload = () => { placeholder.style.display = "none"; image.style.display = "block"; };
  image.onerror = () => { image.style.display = "none"; placeholder.style.display = "grid"; };
  $("galleryDots").innerHTML = WEDDING.gallery.map((_, i) =>
    `<button aria-label="Show photo ${i+1}" class="${i === photoIndex ? "active" : ""}" data-index="${i}"></button>`).join("");
  $("galleryDots").querySelectorAll("button").forEach(b => b.addEventListener("click", () => showPhoto(Number(b.dataset.index))));
}
$("prevPhoto").addEventListener("click", () => showPhoto(photoIndex - 1));
$("nextPhoto").addEventListener("click", () => showPhoto(photoIndex + 1));
showPhoto(0); setInterval(() => showPhoto(photoIndex + 1), 5000);
$("galleryImage").addEventListener("click", () => {
  if ($("galleryImage").style.display !== "none") {
    $("lightboxImage").src = $("galleryImage").src; $("lightbox").classList.add("open");
  }
});
$("closeLightbox").addEventListener("click", () => $("lightbox").classList.remove("open"));
$("lightbox").addEventListener("click", e => { if (e.target === $("lightbox")) $("lightbox").classList.remove("open"); });

// Background Music Auto Play
const audio = $("bgMusic");
const musicBtn = $("musicBtn");
const musicLabel = $("musicLabel");

// Try playing music when website opens
window.addEventListener("load", async () => {
    try {
        await audio.play();
        musicLabel.textContent = "Music on";
    } catch (err) {
        musicLabel.textContent = "Tap to Play";
    }
});

// Music On / Off Button
musicBtn.addEventListener("click", async () => {
    try {
        if (audio.paused) {
            await audio.play();
            musicLabel.textContent = "Music on";
        } else {
            audio.pause();
            musicLabel.textContent = "Music off";
        }
    } catch (err) {
        musicLabel.textContent = "Tap to Play";
    }
});

// Scroll reveal
const observer = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) { entry.target.classList.add("visible"); observer.unobserve(entry.target); }
}), { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(el => observer.observe(el));
