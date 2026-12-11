const test = require("node:test");
const assert = require("node:assert/strict");
const { calculateDistance, filterAndSortResources } = require("../js/finder.js");

const mockResources = [
  {
    id: 1,
    name: "Far Trauma Hospital",
    type: "Trauma Center",
    lat: 22.6500,
    lng: 88.4000,
    bloodAvailable: ["O+", "A+"]
  },
  {
    id: 2,
    name: "Near Blood Bank",
    type: "Blood Bank",
    lat: 22.5730,
    lng: 88.3645,
    bloodAvailable: ["O-", "B+"]
  },
  {
    id: 3,
    name: "Mid Trauma Center",
    type: "Trauma Center",
    lat: 22.5900,
    lng: 88.3700,
    bloodAvailable: ["O-", "O+", "AB+"]
  }
];

test("calculateDistance returns 0 km for identical coordinates", () => {
  const dist = calculateDistance(22.5726, 88.3639, 22.5726, 88.3639);
  assert.equal(dist, 0);
});

test("calculateDistance computes accurate distance between two points", () => {
  const dist = calculateDistance(22.5726, 88.3639, 22.5830, 88.3420);
  assert.ok(dist > 2.4 && dist < 2.7, `Expected ~2.53 km, got ${dist}`);
});

test("filterAndSortResources sorts nearest facility first", () => {
  const userCoords = { lat: 22.5726, lng: 88.3639 };
  const results = filterAndSortResources(mockResources, userCoords, "ALL", "ALL");

  assert.equal(results.length, 3);
  assert.equal(results[0].name, "Near Blood Bank");
  assert.equal(results[1].name, "Mid Trauma Center");
  assert.equal(results[2].name, "Far Trauma Hospital");
});

test("filterAndSortResources filters by blood group and facility type", () => {
  const userCoords = { lat: 22.5726, lng: 88.3639 };
  const results = filterAndSortResources(mockResources, userCoords, "Trauma Center", "O-");

  assert.equal(results.length, 1);
  assert.equal(results[0].name, "Mid Trauma Center");
});