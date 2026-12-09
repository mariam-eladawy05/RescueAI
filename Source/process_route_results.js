const response = $input.first().json;
const prepared = $('Prepare Route Matrix').first().json;

const incident = prepared.incident;
const hospitals = prepared.hospitals;
const hospitalIds = prepared.hospital_ids;

const distances = response.distances?.[0] ?? [];
const durations = response.durations?.[0] ?? [];

const validMetric = value =>
  typeof value === "number" &&
  Number.isFinite(value) &&
  value >= 0;

const validMatrix =
  distances.length === hospitalIds.length &&
  durations.length === hospitalIds.length;

const routeMap = new Map();

if (validMatrix) {
  hospitalIds.forEach((id, index) => {
    const distance = distances[index];
    const duration = durations[index];

    const available =
      validMetric(distance) &&
      validMetric(duration);

    routeMap.set(id, {
      route_available: available,

      distance_km: available
        ? Number(distance.toFixed(2))
        : null,

      travel_time_seconds: available
        ? duration
        : null,

      travel_time_minutes: available
        ? Number((duration / 60).toFixed(2))
        : null
    });
  });
}

const enrichedHospitals = hospitals.map(hospital => ({
  ...hospital,
  ...(routeMap.get(hospital.hospital_id) ?? {
    route_available: false,
    distance_km: null,
    travel_time_seconds: null,
    travel_time_minutes: null
  })
}));

const routesFound = enrichedHospitals.filter(
  hospital => hospital.route_available
).length;

return [{
  json: {
    incident,
    hospitals: enrichedHospitals,

    routing_success: routesFound > 0,

    routing_status:
      routesFound === hospitals.length && routesFound > 0
        ? "SUCCESS"
        : routesFound > 0
          ? "PARTIAL_SUCCESS"
          : "UNAVAILABLE",

    hospitals_loaded: hospitals.length,
    routes_found: routesFound,
    routes_unavailable: hospitals.length - routesFound,

    routing_provider: "OpenRouteService",
    routing_profile: "driving-car",
    simulation_mode: true,
    dispatch_allowed: false
  }
}];