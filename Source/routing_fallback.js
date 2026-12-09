const prepared = $input.first().json;

const hospitals = prepared.hospitals.map(hospital => ({
  ...hospital,
  route_available: false,
  distance_km: null,
  travel_time_seconds: null,
  travel_time_minutes: null
}));

return [{
  json: {
    incident: prepared.incident,
    hospitals,

    routing_success: false,
    routing_status: "UNAVAILABLE",

    hospitals_loaded: hospitals.length,
    routes_found: 0,
    routes_unavailable: hospitals.length,

    routing_provider: "OpenRouteService",
    routing_profile: "driving-car",

    fallback_reason: "Valid routing coordinates unavailable",

    simulation_mode: true,
    dispatch_allowed: false
  }
}];