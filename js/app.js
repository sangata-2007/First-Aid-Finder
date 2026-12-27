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
const shareBtn = document.getElementById("share-location");
const shareStatus = document.getElementById("share-status");

if (shareBtn) {
  shareBtn.addEventListener("click", () => {
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const separator = isIOS ? "&" : "?";

    const openSMS = (where) => {
      shareBtn.disabled = false;
      const message = `EMERGENCY: I need help. ${where}`;
      window.location.href = `sms:${separator}body=${encodeURIComponent(message)}`;
    };

    if (!navigator.geolocation) {
      if (shareStatus) shareStatus.textContent = "GPS unavailable. Type your location in the message.";
      return openSMS("I am at: ");
    }

    shareBtn.disabled = true;
    if (shareStatus) shareStatus.textContent = "Getting your GPS location...";

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const lat = coords.latitude.toFixed(5);
        const lon = coords.longitude.toFixed(5);
        if (shareStatus) shareStatus.textContent = "Opening SMS — choose a contact and press Send.";
        openSMS(`My GPS: ${lat}, ${lon} (https://maps.google.com/?q=${lat},${lon})`);
      },
      () => {
        if (shareStatus) shareStatus.textContent = "Location unavailable. Type where you are in the message.";
        openSMS("I am at: ");
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 15000 }
    );
  });
}
