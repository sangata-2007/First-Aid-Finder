(() => {
  const $ = (id) => document.getElementById(id);
  const requested = new URLSearchParams(location.search).get("topic");
  let guides = {}, topic = "cpr", step = 0, audio = null, timer = null;
  const canSpeak = "speechSynthesis" in window;

  function speak(text) {
    if (!canSpeak) return;
    speechSynthesis.cancel();
    if ($("read-aloud").getAttribute("aria-pressed") !== "true") return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-IN";
    u.rate = 0.95;
    speechSynthesis.speak(u);
  }

  function render() {
    const g = guides[topic];
    if (!g) return;
    $("guide-title").textContent = g.title;
    $("guide-warning").textContent = g.warning;
    $("step-counter").textContent = `Step ${step + 1} of ${g.steps.length}`;
    $("step-text").textContent = g.steps[step];
    $("prev-step").disabled = step === 0;
    $("next-step").disabled = step === g.steps.length - 1;
    document.querySelectorAll(".topic-btn").forEach((b) => b.classList.toggle("active", b.dataset.topic === topic));
    $("cpr-metronome-box").style.display = topic === "cpr" ? "block" : "none";
    speak(g.steps[step]);
  }

  function beat() {
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.5, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.1);
    osc.connect(gain).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + 0.1);
    $("beat-indicator").style.background = "#d32f2f";
    setTimeout(() => ($("beat-indicator").style.background = "#ccc"), 150);
  }

  function stopBeat() {
    clearInterval(timer);
    timer = null;
    $("toggle-metronome").textContent = "Start Beat Guide";
  }

  $("toggle-metronome").addEventListener("click", () => {
    if (timer) return stopBeat();
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    beat();
    timer = setInterval(beat, 60000 / 110);
    $("toggle-metronome").textContent = "Stop Beat Guide";
  });

  $("prev-step").addEventListener("click", () => { step--; render(); });
  $("next-step").addEventListener("click", () => { step++; render(); });
  document.querySelectorAll(".topic-btn").forEach((b) =>
    b.addEventListener("click", () => { topic = b.dataset.topic; step = 0; stopBeat(); render(); })
  );
  if (!canSpeak) $("read-aloud").hidden = true;
  $("read-aloud").addEventListener("click", (e) => {
    const on = e.currentTarget.getAttribute("aria-pressed") !== "true";
    e.currentTarget.setAttribute("aria-pressed", on);
    e.currentTarget.textContent = on ? "🔊 Reading aloud: On" : "🔈 Read steps aloud";
    if (on) speak($("step-text").textContent); else speechSynthesis.cancel();
  });

  fetch("data/first-aid-data.json")
    .then((r) => r.json())
    .then((data) => {
      guides = data;
      if (Object.hasOwn(guides, requested)) topic = requested;
      render();
    })
    .catch(() => {
      $("guide-warning").textContent = "Could not load all guides. Call 112 now. Basic CPR steps are shown below.";
    });
})();
