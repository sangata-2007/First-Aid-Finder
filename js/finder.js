let allResources = [];
// Fallback coordinates if GPS permission is denied
let userLocation = { lat: 22.5726, lng: 88.3639 };

/**
 * Pure Helper 1: Haversine formula to compute distance in km between two coordinates
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in km
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(2));
}

/**
 * Pure Helper 2: Filters by facility type & blood group, attaches distance, and sorts nearest first
 */
function filterAndSortResources(resources, coords, typeFilter = "ALL", bloodFilter = "ALL") {
  return resources
    .filter((item) => {
      const matchesType = typeFilter === "ALL" || item.type === typeFilter;
      const matchesBlood =
        bloodFilter === "ALL" || (item.bloodAvailable && item.bloodAvailable.includes(bloodFilter));
      return matchesType && matchesBlood;
    })
    .map((item) => ({
      ...item,
      distanceKm: calculateDistance(coords.lat, coords.lng, item.lat, item.lng)
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

function renderResources() {
  const typeVal = document.getElementById("type-filter").value;
  const bloodVal = document.getElementById("blood-filter").value;
  const listEl = document.getElementById("resource-list");

  const results = filterAndSortResources(allResources, userLocation, typeVal, bloodVal);

  if (results.length === 0) {
    listEl.innerHTML = `<div class="card"><p>No matching facilities found for the selected filters.</p></div>`;
    return;
  }

  listEl.innerHTML = results
    .map((place) => {
      const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`;
      const bloodBadges = place.bloodAvailable
        .map((bg) => `<span class="badge badge-blood">${bg}</span>`)
        .join("");

      return `
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span class="badge">${place.type} ${place.traumaLevel !== "N/A" ? "• " + place.traumaLevel : ""}</span>
            <strong>${place.distanceKm} km away</strong>
          </div>
          <h3 style="margin: 8px 0 4px;">${place.name}</h3>
          <p style="color: var(--muted); font-size: 0.95rem;">${place.address}</p>
          <div style="margin: 8px 0 12px;">${bloodBadges}</div>
          <div class="grid-buttons" style="margin-bottom:0;">
            <a href="tel:${place.phone}" class="btn btn-red" style="padding:12px;">📞 Call (${place.phone})</a>
            <a href="${mapsUrl}" target="_blank" rel="noopener" class="btn btn-blue" style="padding:12px;">🗺️ Directions</a>
          </div>
        </div>
      `;
    })
    .join("");
}

function detectGPS() {
  const statusEl = document.getElementById("location-status");
  if (!navigator.geolocation) {
    statusEl.textContent = "GPS not supported on this browser. Showing default area.";
    renderResources();
    return;
  }

  statusEl.textContent = "Requesting GPS permission...";
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      userLocation = {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude
      };
      statusEl.textContent = `Showing nearest results from your current GPS (${userLocation.lat.toFixed(3)}, ${userLocation.lng.toFixed(3)})`;
      renderResources();
    },
    () => {
      statusEl.textContent = "Location permission denied. Showing results using default city center.";
      renderResources();
    },
    { enableHighAccuracy: true, timeout: 8000 }
  );
}

async function initFinder() {
  try {
    const res = await fetch("data/resources-data.json");
    allResources = await res.json();
    detectGPS();
  } catch (err) {
    document.getElementById("location-status").textContent = "Failed to load resource data.";
  }
}

// Export functions if running in Node.js for unit tests
if (typeof module !== "undefined" && module.exports) {
  module.exports = { calculateDistance, filterAndSortResources };
} else {
  document.getElementById("type-filter").addEventListener("change", renderResources);
  document.getElementById("blood-filter").addEventListener("change", renderResources);
  document.getElementById("refresh-gps").addEventListener("click", detectGPS);
  initFinder();
}