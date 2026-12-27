// Register Service Worker for offline access
if ("serviceWorker" in navigator) {
  const registerSW = () => {
    navigator.serviceWorker
      .register("sw.js")
      .catch((e) => console.warn("Offline mode unavailable:", e));
  };

  if (document.readyState === "complete") {
    registerSW();
  } else {
    window.addEventListener("load", registerSW);
  }
}

// One-tap "send my location" by SMS (works without mobile data)
function initShareLocation() {
  const shareBtn = document.getElementById("share-location");
  const shareStatus = document.getElementById("share-status");
  if (!shareBtn) return;

  shareBtn.addEventListener("click", () => {
    let settled = false;

    const openSMS = (where) => {
      if (settled) return;
      settled = true;
      shareBtn.disabled = false;
      const message = `EMERGENCY: I need help. ${where}`;
      window.location.href = `sms:?body=${encodeURIComponent(message)}`;
    };

    if (!navigator.geolocation) {
      if (shareStatus) shareStatus.textContent = "GPS unavailable. Type your location in the message.";
      openSMS("I am at: ");
      return;
    }

    shareBtn.disabled = true;
    if (shareStatus) shareStatus.textContent = "Getting your GPS location...";

    // Safety fallback in case mobile browser ignores geolocation timeout
    const fallbackTimer = setTimeout(() => {
      if (shareStatus) shareStatus.textContent = "GPS timed out. Type where you are in the message.";
      openSMS("I am at: ");
    }, 8500);

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        clearTimeout(fallbackTimer);
        const lat = coords.latitude.toFixed(5);
        const lon = coords.longitude.toFixed(5);
        if (shareStatus) shareStatus.textContent = "Choose a contact and press Send.";
        openSMS(`My location: https://maps.google.com/?q=${lat},${lon}`);
      },
      () => {
        clearTimeout(fallbackTimer);
        if (shareStatus) shareStatus.textContent = "Location unavailable. Type where you are in the message.";
        openSMS("I am at: ");
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 15000 }
    );
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initShareLocation);
} else {
  initShareLocation();
}
