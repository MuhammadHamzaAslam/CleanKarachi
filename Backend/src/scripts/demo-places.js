// Invented sample points around known Karachi areas. They are not real facilities:
// names and addresses say so, and every one is stored with isDemo: true.
const AREAS = [
  { area: "Gulshan-e-Iqbal", lat: 24.93, lng: 67.11 },
  { area: "Saddar", lat: 24.8607, lng: 67.0104 },
  { area: "Clifton", lat: 24.8138, lng: 67.03 },
  { area: "North Nazimabad", lat: 24.942, lng: 67.0366 },
  { area: "Korangi", lat: 24.833, lng: 67.125 },
];

const POINTS = [
  { type: "WATER", label: "Demo Water Point 1", dLat: 0.0025, dLng: 0.0015 },
  { type: "SHADE", label: "Demo Shade Point 1", dLat: -0.003, dLng: 0.0035 },
  { type: "WATER", label: "Demo Water Point 2", dLat: -0.006, dLng: -0.005 },
  { type: "SHADE", label: "Demo Shade Point 2", dLat: 0.008, dLng: -0.0065 },
];

// A fixed id is what makes the seed repeatable: _id is always unique.
const demoId = (number) => `5eed${String(number).padStart(20, "0")}`;
const round = (value) => Number(value.toFixed(6));

const demoPlaces = AREAS.flatMap(({ area, lat, lng }, areaIndex) =>
  POINTS.map(({ type, label, dLat, dLng }, pointIndex) => ({
    _id: demoId(areaIndex * POINTS.length + pointIndex + 1),
    name: `${label}, ${area}`,
    address: `Sample data, ${area}`,
    type,
    location: { type: "Point", coordinates: [round(lng + dLng), round(lat + dLat)] },
    isActive: true,
    isDemo: true,
  })),
);

module.exports = { demoPlaces };
