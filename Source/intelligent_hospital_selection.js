
 // RescueAI - Intelligent Hospital Selection V2
 // Educational simulation only

// 1. Retrieve incident, hospital and routing data
const data = $input.first().json;
const incident = data.incident;
const hospitals = data.hospitals;

if (!incident || !Array.isArray(hospitals)) {
  throw new Error("Invalid hospital selection input");
}

// 2. Helper functions
const normalize = value =>
  String(value ?? "").trim().toLowerCase();

const isTrue = value =>
  value === true || normalize(value) === "true";

const validNumber = value =>
  value !== null &&
  value !== undefined &&
  String(value).trim() !== "" &&
  Number.isFinite(Number(value)) &&
  Number(value) >= 0;

const location = normalize(incident.location);

const requirements = Array.isArray(incident.hospital_requirements)
  ? incident.hospital_requirements
  : [];

const resources = Array.isArray(incident.required_resources)
  ? incident.required_resources
  : [];

// 3. Map medical requirements
const specialtyMap = [
  { pattern: /trauma/i, column: "trauma" },
  { pattern: /cardiac|cardiology|coronary/i, column: "cardiac" },
  { pattern: /burn/i, column: "burn_unit" },
  { pattern: /\bicu\b|intensive care/i, column: "icu" },
  { pattern: /emergency/i, column: "emergency_department" },
  { pattern: /orthop[ae]/i, column: "orthopedics" }
];

const requiredSpecialties = new Set();
const unsupportedRequirements = [];

for (const requirement of requirements) {
  const matches = specialtyMap.filter(
    entry => entry.pattern.test(requirement)
  );

  if (matches.length === 0) {
    unsupportedRequirements.push(requirement);
  } else {
    for (const match of matches) {
      requiredSpecialties.add(match.column);
    }
  }
}

const specialties = [...requiredSpecialties];

// 4. Determine capacity requirements
const casualtyCountKnown =
  Number.isInteger(incident.casualties) &&
  incident.casualties > 0;

const requiredBeds = casualtyCountKnown
  ? incident.casualties
  : 1;

const needsAmbulance = resources.some(
  resource => /ambulance/i.test(resource)
);

// 5. Filter hospitals
const eligibleHospitals = [];
const rejectedHospitals = [];

for (const hospital of hospitals) {

  const reasons = [];
  const beds = Number(hospital.available_beds);

  const sameArea =
    normalize(hospital.area) !== "" &&
    location.includes(normalize(hospital.area));

  const sameCity =
    normalize(hospital.city) !== "" &&
    location.includes(normalize(hospital.city));

  const routeAvailable =
    hospital.route_available === true &&
    validNumber(hospital.distance_km) &&
    validNumber(hospital.travel_time_minutes);

  const distance = routeAvailable
    ? Number(hospital.distance_km)
    : null;

  const travelTime = routeAvailable
    ? Number(hospital.travel_time_minutes)
    : null;

  if (normalize(hospital.status) !== "available") {
    reasons.push("Hospital unavailable or full");
  }

  if (!validNumber(hospital.available_beds) ||
      beds < requiredBeds) {
    reasons.push("Insufficient available beds");
  }

  for (const specialty of specialties) {
    if (!isTrue(hospital[specialty])) {
      reasons.push("Missing specialty: " + specialty);
    }
  }

  if (needsAmbulance &&
      !isTrue(hospital.ambulance_available)) {
    reasons.push("Ambulance unavailable");
  }

  if (!sameCity) {
    reasons.push("City does not match incident location");
  }

  if (reasons.length > 0) {
    rejectedHospitals.push({
      hospital_id: hospital.hospital_id,
      hospital_name: hospital.hospital_name,
      reasons
    });

    continue;
  }

  // 6. Store eligible hospitals
  eligibleHospitals.push({
    hospital_id: hospital.hospital_id,
    hospital_name: hospital.hospital_name,
    area: hospital.area,
    city: hospital.city,
    available_beds: beds,
    ambulance_available: isTrue(
      hospital.ambulance_available
    ),
    matched_specialties: specialties,
    same_area: sameArea,
    route_available: routeAvailable,
    distance_km: distance,
    travel_time_minutes: travelTime
  });
}

// 7. Determine ranking mode
const useRouting =
  eligibleHospitals.length > 0 &&
  eligibleHospitals.every(
    hospital => hospital.route_available
  );

const rankingMode = useRouting
  ? "ROUTE_BASED"
  : "LOCATION_FALLBACK";

// 8. Calculate ranking scores
for (const hospital of eligibleHospitals) {

  const capacityScore =
    Math.min(hospital.available_beds, 10) * 2;

  const specialtyScore = specialties.length * 10;

  const ambulanceScore =
    hospital.ambulance_available ? 10 : 0;

  const locationScore = useRouting
    ? 0
    : hospital.same_area ? 50 : 0;

  const distanceScore = useRouting
    ? Math.max(0, 30 - hospital.distance_km * 2)
    : 0;

  const travelTimeScore = useRouting
    ? Math.max(0, 50 - hospital.travel_time_minutes * 2)
    : 0;

  hospital.score = Number((
    capacityScore +
    specialtyScore +
    ambulanceScore +
    locationScore +
    distanceScore +
    travelTimeScore
  ).toFixed(2));

  hospital.score_breakdown = {
    capacity: capacityScore,
    specialties: specialtyScore,
    ambulance: ambulanceScore,
    location: locationScore,
    distance: Number(distanceScore.toFixed(2)),
    travel_time: Number(travelTimeScore.toFixed(2))
  };
}

// 9. Rank hospitals
eligibleHospitals.sort((a, b) =>
  b.score - a.score ||
  (useRouting
    ? a.travel_time_minutes - b.travel_time_minutes
    : 0) ||
  String(a.hospital_id).localeCompare(
    String(b.hospital_id)
  )
);

// 10. Check whether selection is possible
const canSelect =
  eligibleHospitals.length > 0 &&
  unsupportedRequirements.length === 0 &&
  casualtyCountKnown &&
  specialties.length > 0 &&
  incident.validation_status === "VALID" &&
  incident.next_action === "SEARCH_RESOURCES" &&
  incident.requires_immediate_escalation === false;

// 11. Select hospital and alternatives
const selectedHospital = canSelect
  ? eligibleHospitals[0]
  : null;

const alternativeHospitals = canSelect
  ? eligibleHospitals.slice(1, 4)
  : [];

// 12. Return final incident record
return [{
  json: {
    ...incident,

    simulation_mode: true,
    dispatch_allowed: false,

    routing_success: data.routing_success === true,
    routing_status: data.routing_status ?? "UNAVAILABLE",
    routing_provider: data.routing_provider ?? "OpenRouteService",
    routing_profile: data.routing_profile ?? "driving-car",

    routes_found: data.routes_found ?? 0,
    routes_unavailable: data.routes_unavailable ?? hospitals.length,

    ranking_mode: rankingMode,

    hospitals_checked: hospitals.length,
    eligible_hospitals_count: eligibleHospitals.length,
    rejected_hospitals_count: rejectedHospitals.length,

    required_specialties: specialties,
    unsupported_requirements: unsupportedRequirements,

    required_beds: requiredBeds,
    casualty_count_known: casualtyCountKnown,
    ambulance_required: needsAmbulance,

    selected_hospital: selectedHospital,
    alternative_hospitals: alternativeHospitals,

    ranked_hospitals: eligibleHospitals,
    rejected_hospitals: rejectedHospitals,

    resource_search_status: canSelect
      ? "MATCH_FOUND"
      : "MANUAL_REVIEW_REQUIRED",

    next_action: canSelect
      ? "PRESENT_RECOMMENDATION"
      : "ESCALATE_TO_HUMAN",

    status: canSelect
      ? "RECOMMENDATION_READY"
      : "AWAITING_HUMAN_REVIEW"
  }
}];
