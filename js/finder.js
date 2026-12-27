function calculateDistance(lat1, lng1, lat2, lng2) {
  const rad = (d) => (d * Math.PI) / 180;
  const a =
    Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
}

function filterAndSortResources(list, position, type, blood) {
  const out = list
    .filter((r) => type === "ALL" || r.type === type)
    .filter((r) => blood === "ALL" || (Array.isArray(r.bloodAvailable) && r.bloodAvailable.includes(blood)))
    .map((r) => ({
      ...r,
      km: position ? calculateDistance(position.lat, position.lng, r.lat, r.lng) : null
    }));
  return position ? out.sort((a, b) => a.km - b.km) : out;
}

if (typeof module !== "undefined") {
  module.exports = { calculateDistance, filterAndSortResources };
}

if (typeof document !== "undefined") {
  const $ = (id) => document.getElementById(id);
  let resources = [];
  let position = null;

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };

  function render() {
    const type = $("type-filter").value;
    const blood = $("blood-filter").value;
    const list = filterAndSortResources(resources, position, type, blood);

    const cards = list.map((r) => {
      const card = el("article", "card facility-card");
      card.append(el("h2", "", r.name), el("p", "facility-address", r.address));

      const metaRow = el("div", "badge-row");
      metaRow.append(el("span", "badge", r.type));
      if (r.km !== null) {
        metaRow.append(el("span", "badge badge-distance", `${r.km.toFixed(1)} km away`));
      }
      card.append(metaRow);

      if (Array.isArray(r.bloodAvailable) && r.bloodAvailable.length) {
        card.append(
          el("p", "badge badge-blood", `Blood (unverified): ${r.bloodAvailable.join(", ")}`)
        );
      }

      const row = el("div", "grid-buttons card-actions");

      const cleanPhone = String(r.phone || "").replace(/[^+\d]/g, "");
      const call = el("a", "btn btn-red", `📞 Call ${r.phone}`);
      call.href = `tel:${cleanPhone}`;

      const nav = el("a", "btn btn-blue", "🧭 Directions");
      nav.href = `https://www.google.com/maps/dir/?api=1&destination=${r.lat},${r.lng}`;
      nav.target = "_blank";
      nav.rel = "noopener noreferrer";

      row.append(call, nav);
      card.append(row);
      return card;
    });

    if (!cards.length) {
      $("resource-list").replaceChildren(
        el("p", "card empty-state", "No matching facilities in this list. Call 112 or 108 immediately.")
      );
    } else {
      $("resource-list").replaceChildren(...cards);
    }
  }

  function locate() {
    const status = $("location-status");
    const gpsBtn = $("refresh-gps");

    if (!navigator.geolocation) {
      status.textContent = "GPS not supported on this device. Showing all facilities.";
      return;
    }

    if (gpsBtn) gpsBtn.disabled = true;
    status.textContent = "Detecting your GPS location...";

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (gpsBtn) gpsBtn.disabled = false;
        position = { lat: coords.latitude, lng: coords.longitude };
        status.textContent = "Sorted by straight-line distance from your GPS.";
        render();
      },
      () => {
        if (gpsBtn) gpsBtn.disabled = false;
        status.textContent = "GPS location unavailable. Showing all facilities, unsorted.";
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 15000 }
    );
  }

  $("type-filter").addEventListener("change", render);
  $("blood-filter").addEventListener("change", render);
  $("refresh-gps").addEventListener("click", locate);

  fetch("data/resources-data.json")
    .then((r) => {
      if (!r.ok) throw new Error("Network error");
      return r.json();
    })
    .then((data) => {
      resources = data;
      render();
      locate();
    })
    .catch(() => {
      $("location-status").textContent = "Could not load facilities offline. Call 112 or 108.";
    });
}
