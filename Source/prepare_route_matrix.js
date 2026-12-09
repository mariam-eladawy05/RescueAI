const incident = $('Extract Geocoding Results').first().json;

const hospitals = $input.all().map(item => item.json);

const validCoordinates = (lon, lat) =>
  Number.isFinite(lon) &&
  Number.isFinite(lat) &&
  Math.abs(lon) <= 180 &&
  Math.abs(lat) <= 90;

const validHospitals = hospitals.filter(hospital =>
  hospital.longitude != null &&
  hospital.latitude != null &&
  String(hospital.longitude).trim() !== "" &&
  String(hospital.latitude).trim() !== "" &&
  validCoordinates(
    Number(hospital.longitude),
    Number(hospital.latitude)
  )
);

const canRoute =
  incident.geocoding_success === true &&
  validCoordinates(
    incident.longitude,
    incident.latitude
  ) &&
  validHospitals.length > 0;

const locations = canRoute
  ? [
      [incident.longitude, incident.latitude],
      ...validHospitals.map(hospital => [
        Number(hospital.longitude),
        Number(hospital.latitude)
      ])
    ]
  : [];

const destinations = validHospitals.map(
  (_, index) => index + 1
);

return [{
  json: {
    incident,
    hospitals,

    routing_available: canRoute,

    hospitals_loaded: hospitals.length,
    hospitals_with_coordinates: validHospitals.length,

    hospital_ids: validHospitals.map(
      hospital => hospital.hospital_id
    ),

    matrix_request: canRoute
      ? {
          locations,
          sources: [0],
          destinations,
          metrics: ["distance", "duration"],
          units: "km"
        }
      : null
  }
}];