function calculateDistance(lat1, lng1, lat2, lng2) {
  const rad = (d) => (d * Math.PI) / 180;
  const a = Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
}

function filterAndSortResources(list, position, type, blood) {
  const out = list
    .filter((r) => type === "ALL" || r.type === type)
    .filter((r) => blood === "ALL" || r.bloodAvailable.includes(blood))
    .map((r) => ({ ...r, km: position ? calculateDistance(position.lat, position.lng, r.lat, r.lng) : null }));
  return position ? out.sort((a, b) => a.km - b.km) : out;
}

if (typeof module !== "undefined") module.exports = { calculateDistance, filterAndSortResources };

if (typeof document !== "undefined") {
  const $ = (id) => document.getElementById(id);
  let resources = [], position = null;

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };

  function render() {
    const list = filterAndSortResources(resources, position, $("type-filter").value, $("blood-filter").value);
    $("resource-list").replaceChildren(...list.map((r) => {
      const card = el("div", "card");
      card.append(el("h2", "", r.name), el("p", "", r.address));
      card.append(el("span", "badge", r.type));
      if (r.km !== null) card.append(el("span", "badge", `${r.km.toFixed(1)} km (straight line)`));
      card.append(el("p", "badge badge-blood", "Blood (unverified): " + r.bloodAvailable.join(", ")));
      const row = el("div", "grid-buttons card-actions");
      const call = el("a", "btn btn-red", `📞 Call ${r.phone}`);
      call.href = `tel:${r.phone}`;
      const nav = el("a", "btn btn-blue", "🧭 Directions");
      nav.href = `https://www.google.com/maps/dir/?api=1&destination=${r.lat},${r.lng}`;
      row.append(call, nav);
      card.append(row);
      return card;
    }));
    if (!list.length) $("resource-list").append(el("p", "card", "No match in this list. Call 112."));
  }

  function locate() {
    const status = $("location-status");
    if (!navigator.geolocation) { status.textContent = "GPS not supported. Showing all facilities."; return; }
    status.textContent = "Detecting your GPS location...";
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        position = { lat: coords.latitude, lng: coords.longitude };
        status.textContent = "Sorted by distance from you.";
        render();
      },
      () => { status.textContent = "Location unavailable. Showing all facilities, unsorted."; },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  $("type-filter").addEventListener("change", render);
  $("blood-filter").addEventListener("change", render);
  $("refresh-gps").addEventListener("click", locate);
  fetch("data/resources-data.json")
    .then((r) => r.json())
    .then((data) => { resources = data; render(); locate(); })
    .catch(() => { $("location-status").textContent = "Could not load facilities. Call 112."; });
}

