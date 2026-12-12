if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch((e) => console.warn("Offline mode unavailable:", e));
  });
}

// One-tap "send my location" by SMS (works without mobile data)
document.querySelectorAll("#share-location").forEach((button) => {
  const status = document.getElementById("share-status");
  button.addEventListener("click", () => {
    const send = (where) => {
      location.href = "sms:?body=" + encodeURIComponent("EMERGENCY: I need help. " + where);
    };
    if (!navigator.geolocation) return send("I could not get my GPS location.");
    status.textContent = "Getting your location...";
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        status.textContent = "Choose a contact and press send.";
        send(`My location: https://maps.google.com/?q=${coords.latitude.toFixed(5)},${coords.longitude.toFixed(5)}`);
      },
      () => {
        status.textContent = "Location not available. Type where you are in the message.";
        send("I am at: ");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  });
});

