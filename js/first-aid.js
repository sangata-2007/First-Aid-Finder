let guidesData = {};
let currentTopic = "cpr";
let currentStepIndex = 0;
let metronomeInterval = null;
let audioCtx = null;

// Read ?topic= from the URL (defaults to "cpr")
function getInitialTopic() {
  const params = new URLSearchParams(window.location.search);
  return params.get("topic") || "cpr";
}

async function initFirstAid() {
  try {
    const response = await fetch("data/first-aid-data.json");
    guidesData = await response.json();
    currentTopic = guidesData[getInitialTopic()] ? getInitialTopic() : "cpr";
    renderGuide();
  } catch (error) {
    document.getElementById("guide-title").textContent = "Error loading guide";
    document.getElementById("step-text").textContent =
      "Please check that data/first-aid-data.json is present.";
  }
}

function renderGuide() {
  const guide = guidesData[currentTopic];
  if (!guide) return;

  // Highlight active topic button
  document.querySelectorAll(".topic-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.topic === currentTopic);
  });

  document.getElementById("guide-title").textContent = guide.title;
  document.getElementById("guide-warning").textContent = "⚠️ " + guide.warning;

  const totalSteps = guide.steps.length;
  document.getElementById("step-counter").textContent = `Step ${currentStepIndex + 1} of ${totalSteps}`;
  document.getElementById("step-text").textContent = guide.steps[currentStepIndex];

  document.getElementById("prev-step").disabled = currentStepIndex === 0;
  document.getElementById("next-step").textContent =
    currentStepIndex === totalSteps - 1 ? "Done ✓" : "Next Step ➡";

  // Show CPR metronome only when viewing CPR
  const cprBox = document.getElementById("cpr-metronome-box");
  if (currentTopic === "cpr") {
    cprBox.style.display = "block";
  } else {
    cprBox.style.display = "none";
    stopMetronome();
  }
}

// Simple beep using Web Audio API (no external MP3 file needed)
function playBeep() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.frequency.value = 800;
  gain.gain.value = 0.2;
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.08);
}

function toggleMetronome() {
  const btn = document.getElementById("toggle-metronome");
  const indicator = document.getElementById("beat-indicator");

  if (metronomeInterval) {
    stopMetronome();
    return;
  }

  btn.textContent = "Stop Beat Guide";
  // 110 beats per minute = ~545ms per beat
  metronomeInterval = setInterval(() => {
    playBeep();
    indicator.style.background = "#d32f2f";
    setTimeout(() => {
      indicator.style.background = "#ccc";
    }, 150);
  }, 545);
}

function stopMetronome() {
  if (metronomeInterval) {
    clearInterval(metronomeInterval);
    metronomeInterval = null;
  }
  const btn = document.getElementById("toggle-metronome");
  if (btn) btn.textContent = "Start Beat Guide";
}

// Event Listeners
document.querySelectorAll(".topic-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    currentTopic = btn.dataset.topic;
    currentStepIndex = 0;
    renderGuide();
  });
});

document.getElementById("prev-step").addEventListener("click", () => {
  if (currentStepIndex > 0) {
    currentStepIndex--;
    renderGuide();
  }
});

document.getElementById("next-step").addEventListener("click", () => {
  const totalSteps = guidesData[currentTopic]?.steps.length || 0;
  if (currentStepIndex < totalSteps - 1) {
    currentStepIndex++;
    renderGuide();
  }
});

document.getElementById("toggle-metronome").addEventListener("click", toggleMetronome);

initFirstAid();