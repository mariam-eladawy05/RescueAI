
const data = $input.first().json;
const incident = $('Validate Emergency Data').first().json;

// Normalize location names
function normalize(value) {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

// Extract requested area and region
const locationParts = String(incident.location ?? "")
  .split(",")
  .map(normalize)
  .filter(Boolean);

const requestedArea = locationParts[0] ?? "";

const requestedRegion = locationParts
  .slice(1)
  .find(name => !["egypt", "egy", "مصر"].includes(name)) ?? "";

// Support common spelling variations
const aliases = {
  roushdy: ["roushdy", "rushdy", "roshdy", "roshdi", "رشدي"],
  smouha: ["smouha", "smoha", "سموحة"],
  stanley: ["stanley", "ستانلي"],
  miami: ["miami", "ميامي"],
  alexandria: ["alexandria", "الإسكندرية", "اسكندرية"]
};

function getAliases(name) {
  return Object.values(aliases).find(
    names => names.includes(name)
  ) ?? [name];
}

const acceptedNames = getAliases(requestedArea);
const acceptedRegions = getAliases(requestedRegion);

const features = Array.isArray(data.features)
  ? data.features
  : [];

// Validate returned candidates
const validFeatures = features.filter(feature => {
  const coordinates = feature.geometry?.coordinates;
  const properties = feature.properties ?? {};

  const validCoordinates =
    Array.isArray(coordinates) &&
    coordinates.length === 2 &&
    coordinates.every(Number.isFinite) &&
    Math.abs(coordinates[0]) <= 180 &&
    Math.abs(coordinates[1]) <= 90;

  const validCountry =
    properties.country_a === "EGY" ||
    normalize(properties.country) === "egypt";

  const locationNames = [
    properties.name
  ].map(normalize);

  const locationMatches =
    requestedArea !== "" &&
    acceptedNames.some(name =>
      locationNames.includes(normalize(name))
    );

  const regionNames = [
    properties.region,
    properties.county,
    properties.locality,
    properties.localadmin
  ].map(normalize);

  const regionMatches =
    requestedRegion === "" ||
    acceptedRegions.some(name =>
      regionNames.includes(normalize(name))
    );

  const confidence = properties.confidence;

  // Standard reliable match
  const standardMatch =
    typeof confidence === "number" &&
    confidence >= 0.7 &&
    properties.match_type !== "fallback";

  // Allow approximate area matches only
  // when the area and region both match
  const approximateMatch =
    typeof confidence === "number" &&
    confidence >= 0.6 &&
    requestedRegion !== "" &&
    regionMatches &&
    locationMatches &&
    ["locality", "neighbourhood", "borough"]
      .includes(properties.layer);

  return (
    validCoordinates &&
    validCountry &&
    locationMatches &&
    regionMatches &&
    (standardMatch || approximateMatch)
  );
});

// Prefer reliable matches, then higher confidence
validFeatures.sort((a, b) => {
  const aFallback = a.properties.match_type === "fallback";
  const bFallback = b.properties.match_type === "fallback";

  return Number(aFallback) - Number(bFallback) ||
    b.properties.confidence - a.properties.confidence;
});

const feature = validFeatures[0];

// Activate fallback if no suitable match exists
if (!feature) {
  return [{
    json: {
      ...incident,
      geocoding_success: false,
      longitude: null,
      latitude: null,
      geocoded_location: null,
      geocoding_precision: "UNAVAILABLE",
      geocoding_is_approximate: null,
      geocoding_error: features.length === 0
        ? "No geocoding results found"
        : "No reliable geographic match found",
      geocoding_candidates_checked: features.length,
      geocoding_candidates_accepted: 0,
      routing_available: false
    }
  }];
}

const [longitude, latitude] =
  feature.geometry.coordinates;

const properties = feature.properties;

const approximate =
  properties.match_type === "fallback" ||
  properties.accuracy !== "point" ||
  !["address", "venue"].includes(properties.layer);

// Return validated geographic information
return [{
  json: {
    ...incident,
    geocoding_success: true,
    geocoded_location: properties.label ?? null,
    longitude,
    latitude,
    geocoding_confidence: properties.confidence,
    geocoding_accuracy: properties.accuracy ?? null,
    geocoding_match_type: properties.match_type ?? null,
    geocoding_country: properties.country ?? null,
    geocoding_precision: approximate
      ? "APPROXIMATE"
      : "POINT_LEVEL",
    geocoding_is_approximate: approximate,
    geocoding_candidates_checked: features.length,
    geocoding_candidates_accepted: validFeatures.length,
    geocoding_error: null,
    routing_available: true
  }
}];
