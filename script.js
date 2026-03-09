const START = 0;            // 12:00 AM
const END = 23 * 60 + 59;   // 11:59 PM
const RANGE = END - START;

const balloon = document.getElementById("balloon");
const stringEl = document.getElementById("string");
const sky = document.getElementById("sky");
const micro = document.getElementById("micro");
const ticksBox = document.getElementById("ticks");

let p = 0;
let running = false;
let popped = false;
let last = 0;

function formatTime(m){
  const h24 = Math.floor(m / 60);
  const mm = m % 60;
  const ap = h24 >= 12 ? "PM" : "AM";
  const h12 = ((h24 + 11) % 12) + 1;
  return h12 + ":" + String(mm).padStart(2,"0") + " " + ap;
}

function buildTicks(){
  // simple: 25 ticks total (every 4%).
  // every 5th tick is a "major" tick.
  ticksBox.innerHTML = "";

  const H = ticksBox.clientHeight;
  const count = 25;

  for(let i = 0; i < count; i++){
    const tick = document.createElement("div");
    tick.className = "tick " + (i % 5 === 0 ? "major" : "minor");

    const t = i / (count - 1);         // 0..1
    const y = (1 - t) * H;             // top is 1, bottom is 0 visually
    tick.style.top = Math.round(y) + "px";

    ticksBox.appendChild(tick);
  }
}

function layout(){
  const H = sky.clientHeight;
  const bH = balloon.offsetHeight;

  const topPad = 10;
  const bottomPad = 10;

  const minY = topPad;
  const maxY = H - bottomPad - bH;

  const y = maxY - (maxY - minY) * p;

  balloon.style.top = y + "px";

  stringEl.style.top = (y + bH - 2) + "px";
  stringEl.style.height = (H - (y + bH) - 6) + "px";
}

function tick(ts){
  if(!running) return;
  if(!last) last = ts;

  p = Math.min(1, p + (ts - last) / 9000);
  last = ts;

  layout();

  if(p < 1){
    requestAnimationFrame(tick);
  }
}

function popBalloon(){
  if(popped) return;

  popped = true;
  running = false;

  const time = formatTime(START + Math.round(p * RANGE));

  balloon.style.opacity = "0.2";
  stringEl.style.display = "none";
  micro.textContent = "Alarm set!";

  alert("Alarm set for " + time);
}

function resetAll(){
  p = 0;
  running = false;
  popped = false;
  last = 0;

  balloon.style.opacity = "1";
  stringEl.style.display = "block";
  micro.textContent = "Pop your time.";

  layout();
}

document.getElementById("start").onclick = function(){
  if(popped) resetAll();
  running = true;
  last = 0;
  requestAnimationFrame(tick);
};

document.getElementById("pop").onclick = popBalloon;
document.getElementById("reset").onclick = resetAll;

resetAll();
buildTicks();

// rebuild ticks if the box size changes (basic)
window.addEventListener("resize", buildTicks);