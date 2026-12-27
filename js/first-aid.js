(() => {
  const $ = (id) => document.getElementById(id);
  const requested = new URLSearchParams(location.search).get("topic");
  let guides = {};
  let topic = "cpr";
  let step = 0;
  let audio = null;
  let timer = null;
  let beatFlashTimeout = null;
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

    $("prev-step").disabled = step <= 0;
    $("next-step").disabled = step >= g.steps.length - 1;

    document.querySelectorAll(".topic-btn").forEach((b) => {
      const isActive = b.dataset.topic === topic;
      b.classList.toggle("active", isActive);
      b.setAttribute("aria-pressed", String(isActive));
    });

    $("cpr-metronome-box").style.display = topic === "cpr" ? "block" : "none";
    speak(g.steps[step]);
  }

  function triggerBeat() {
    if (!audio) return;
    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(880, now);

    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain).connect(audio.destination);
    osc.start(now);
    osc.stop(now + 0.1);

    const indicator = $("beat-indicator");
    if (indicator) {
      indicator.classList.add("is-beating");
      clearTimeout(beatFlashTimeout);
      beatFlashTimeout = setTimeout(() => {
        indicator.classList.remove("is-beating");
      }, 140);
    }
  }

  function stopBeat() {
    clearInterval(timer);
    timer = null;
    clearTimeout(beatFlashTimeout);
    const indicator = $("beat-indicator");
    if (indicator) indicator.classList.remove("is-beating");
    const btn = $("toggle-metronome");
    if (btn) {
      btn.textContent = "Start Beat Guide";
      btn.setAttribute("aria-pressed", "false");
    }
  }

  $("toggle-metronome").addEventListener("click", () => {
    if (timer) return stopBeat();
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();

    triggerBeat();
    timer = setInterval(triggerBeat, 60000 / 110);
    $("toggle-metronome").textContent = "Stop Beat Guide";
    $("toggle-metronome").setAttribute("aria-pressed", "true");
  });

  $("prev-step").addEventListener("click", () => {
    if (step > 0) {
      step--;
      render();
    }
  });

  $("next-step").addEventListener("click", () => {
    const g = guides[topic];
    if (g && step < g.steps.length - 1) {
      step++;
      render();
    }
  });

  document.querySelectorAll(".topic-btn").forEach((b) =>
    b.addEventListener("click", () => {
      topic = b.dataset.topic;
      step = 0;
      stopBeat();
      const url = new URL(window.location.href);
      url.searchParams.set("topic", topic);
      history.replaceState(null, "", url);
      render();
    })
  );

  if (!canSpeak) {
    $("read-aloud").hidden = true;
  } else {
    $("read-aloud").addEventListener("click", (e) => {
      const on = e.currentTarget.getAttribute("aria-pressed") !== "true";
      e.currentTarget.setAttribute("aria-pressed", String(on));
      e.currentTarget.textContent = on ? "🔊 Reading aloud: On" : "🔈 Read steps aloud";
      if (on) speak($("step-text").textContent);
      else speechSynthesis.cancel();
    });
  }

  window.addEventListener("pagehide", () => {
    stopBeat();
    if (canSpeak) speechSynthesis.cancel();
  });

  fetch("data/first-aid-data.json")
    .then((r) => {
      if (!r.ok) throw new Error("Failed to load guides");
      return r.json();
    })
    .then((data) => {
      guides = data;
      if (requested && Object.hasOwn(guides, requested)) topic = requested;
      render();
    })
    .catch(() => {
      $("guide-warning").textContent =
        "Could not load all guides offline. Call 112 now. Basic CPR steps are shown below.";
    });
})();
