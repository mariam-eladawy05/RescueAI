
const data = $input.first().json;

let message = "";

const header = "🚨 RescueAI | Educational Simulation\n";

const footer =
  "\n\n⚠️ Simulation only. No emergency services have been dispatched. For real emergencies, contact local emergency services.";

const report = String(data.original_report || "").trim();

const resources = Array.isArray(data.required_resources)
  ? data.required_resources.join(", ")
  : "";

const selected = data.selected_hospital || null;

const alternatives = Array.isArray(data.alternative_hospitals)
  ? data.alternative_hospitals
  : [];

const missing = Array.isArray(data.missing_information)
  ? data.missing_information
  : [];

// Format route information safely
function formatRoute(hospital) {

  const distance = hospital.distance_km;
  const time = hospital.travel_time_minutes;

  if (
    hospital.route_available === true &&
    Number.isFinite(distance) &&
    Number.isFinite(time) &&
    distance >= 0 &&
    time >= 0
  ) {
    return (
      "🛣 Distance: " + distance.toFixed(2) + " km\n" +
      "⏱ Estimated driving time: " +
      time.toFixed(2) + " min"
    );
  }

  return (
    "🛣 Distance: Unavailable\n" +
    "⏱ Estimated driving time: Unavailable"
  );
}

// Format ranking method
function formatRankingMode() {

  switch (data.ranking_mode) {

    case "ROUTE_BASED":
      return "Route-based ranking";

    case "LOCATION_FALLBACK":
      return "Location-based fallback";

    case "NOT_EXECUTED":
      return "Not executed";

    default:
      return "Database-based ranking";
  }
}

// Format hospital details
function formatHospital(hospital) {

  const specialties =
    Array.isArray(hospital.matched_specialties) &&
    hospital.matched_specialties.length > 0
      ? hospital.matched_specialties
          .map(s => String(s).replace(/_/g, " "))
          .join(", ")
      : "Not verified";

  return (
    "🏥 " + (hospital.hospital_name || "Unknown") + "\n" +
    "📍 Area: " + (hospital.area || "Unknown") + "\n" +
    "🛏 Available beds: " +
    (hospital.available_beds ?? "Unknown") + "\n" +
    "🚑 Ambulance available: " +
    (hospital.ambulance_available === true
      ? "Yes"
      : hospital.ambulance_available === false
        ? "No"
        : "Unknown") + "\n" +
    "🩺 Matched specialties: " + specialties + "\n" +
    formatRoute(hospital) + "\n" +
    "📊 Matching score: " + (hospital.score ?? "N/A")
  );
}

// Detect database failure
const databaseUnavailable =
  data.database_status === "UNAVAILABLE" ||
  data.resource_search_status === "DATABASE_UNAVAILABLE";

// Detect empty database
const databaseEmpty =
  data.database_status === "EMPTY" ||
  data.resource_search_status === "DATABASE_EMPTY";

// Detect invalid AI analysis
const aiAnalysisFailed =
  data.validation_status === "INVALID";

// Enforce safe response action
const nextAction =
  databaseUnavailable ||
  databaseEmpty ||
  data.database_success === false ||
  aiAnalysisFailed ||
  data.requires_immediate_escalation === true
    ? "ESCALATE_TO_HUMAN"
    : data.next_action;

// Welcome message
if (/^\/start(?:@\w+)?$/i.test(report)) {

  message =
    "👋 Welcome to RescueAI!\n\n" +
    "This is an educational emergency coordination agent.\n\n" +
    "Send a simulated emergency report including:\n" +
    "• Emergency description\n" +
    "• Location\n" +
    "• Number of affected people, if known.";

} else {

  switch (nextAction) {

    // Human escalation
    case "ESCALATE_TO_HUMAN":

      message =
        "🔴 HUMAN REVIEW REQUIRED\n\n" +
        "Incident ID: " + (data.incident_id || "Unknown") + "\n" +
        "Type: " + (data.emergency_type || "Unknown") + "\n" +
        "Priority: " + (data.urgency || "Unknown") + "\n" +
        "Location: " + (data.location || "Not provided") + "\n" +
        "Affected people: " + (data.casualties ?? "Unknown") + "\n" +
        "Suggested resources: " +
        (resources || "Pending review");

      // AI analysis failure
      if (aiAnalysisFailed) {

        message +=
          "\n\n⚠️ AI ANALYSIS UNAVAILABLE\n\n" +
          "The AI analysis failed or returned invalid data.\n" +
          "The incident could not be reliably analyzed.\n" +
          "No hospital recommendation has been generated.";

      }

      // Hospital database failure
      else if (databaseUnavailable) {

        message +=
          "\n\n⚠️ HOSPITAL DATABASE UNAVAILABLE\n\n" +
          "The hospital database could not be accessed.\n" +
          "Hospital availability and suitability could not be verified.\n" +
          "No hospital recommendation has been generated.\n" +
          "Routing and hospital ranking were not executed.";

      }

      // Empty hospital database
      else if (databaseEmpty) {

        message +=
          "\n\n⚠️ HOSPITAL DATABASE EMPTY\n\n" +
          "No hospital records were returned by the simulated database.\n" +
          "No hospital recommendation has been generated.";

      }

      // Other database failure
      else if (data.database_success === false) {

        message +=
          "\n\n⚠️ DATABASE VERIFICATION FAILED\n\n" +
          "Hospital information could not be verified.\n" +
          "No hospital recommendation has been generated.";

      }

      // No suitable hospital
      else if (
        data.resource_search_status === "MANUAL_REVIEW_REQUIRED"
      ) {

        message +=
          "\n\n⚠️ No suitable hospital was verified in the simulated database." +
          "\nHospitals checked: " +
          (data.hospitals_checked ?? 0) +
          "\nEligible hospitals: " +
          (data.eligible_hospitals_count ?? 0) +
          "\nRejected hospitals: " +
          (data.rejected_hospitals_count ?? 0);

      }

      message +=
        "\n\nStatus: Awaiting simulated human review.";

      if (!data.location) {
        message += "\nPlease provide the incident location.";
      }

      break;

    // Missing emergency details
    case "REQUEST_EMERGENCY_DETAILS":

      message =
        "📝 More information required.\n\n" +
        "Please describe the simulated emergency, " +
        "its location and what happened.";

      break;

    // Missing location
    case "REQUEST_LOCATION":

      message =
        "📍 Location required.\n\n" +
        "Please provide the incident location.";

      break;

    // Hospital recommendation
    case "PRESENT_RECOMMENDATION":

      if (
        !selected ||
        data.resource_search_status !== "MATCH_FOUND" ||
        data.requires_immediate_escalation === true ||
        databaseUnavailable ||
        databaseEmpty ||
        data.database_success === false ||
        aiAnalysisFailed
      ) {

        message =
          "⚠️ No verified recommendation can be presented.\n\n" +
          "Simulated human review is required.";

        break;
      }

      message =
        "🟢 HOSPITAL RECOMMENDATION\n\n" +
        "Incident ID: " + (data.incident_id || "Unknown") + "\n" +
        "Emergency type: " +
        (data.emergency_type || "Unknown") + "\n" +
        "Priority: " + (data.urgency || "Unknown") + "\n" +
        "Location: " + (data.location || "Unknown") + "\n" +
        "Affected people: " +
        (data.casualties ?? "Unknown") + "\n\n" +

        "━━━━━━━━━━━━━━━━━━\n" +
        "⭐ RECOMMENDED HOSPITAL\n\n" +
        formatHospital(selected) + "\n\n" +

        "━━━━━━━━━━━━━━━━━━\n" +
        "🔄 ALTERNATIVE HOSPITALS\n\n";

      if (alternatives.length > 0) {

        alternatives.slice(0, 3).forEach((hospital, index) => {

          message +=
            (index + 1) + ". " +
            formatHospital(hospital) + "\n\n";

        });

      } else {

        message +=
          "No verified alternatives available.\n\n";
      }

      // Routing information
      message +=
        "━━━━━━━━━━━━━━━━━━\n" +
        "🌐 ROUTING INFORMATION\n\n" +
        "Provider: " +
        (data.routing_provider || "Unavailable") + "\n" +
        "Ranking method: " +
        formatRankingMode() + "\n" +
        "Routing status: " +
        (data.routing_status || "UNAVAILABLE") + "\n" +
        "Routes found: " +
        (data.routes_found ?? 0) + "\n" +
        "Routes unavailable: " +
        (data.routes_unavailable ?? 0) + "\n";

      // Routing failure warning
      if (data.routing_success !== true) {

        message +=
          "\n⚠️ Routing data is unavailable. " +
          "Hospital selection uses available database " +
          "and location information. " +
          "Distances and travel times are not verified.\n";

      } else {

        message +=
          "\nRoute estimates use simulated hospital coordinates " +
          "and do not represent live traffic conditions.\n";

        if ((data.routes_unavailable ?? 0) > 0) {
          message +=
            "⚠️ Some hospital routes are unavailable.\n";
        }
      }

      // Approximate location warning
      if (data.geocoding_accuracy === "centroid") {

        message +=
          "\n📍 The incident location is approximate.";

        if (data.routing_success === true) {

          message +=
            " Route estimates use the area center, " +
            "not an exact incident address.\n";

        } else {

          message +=
            " Location-based selection uses general area information, " +
            "not an exact incident address.\n";
        }
      }

      // Resource search summary
      message +=
        "\n━━━━━━━━━━━━━━━━━━\n" +
        "📋 RESOURCE SEARCH SUMMARY\n\n" +
        "Hospitals checked: " +
        (data.hospitals_checked ?? 0) + "\n" +
        "Eligible hospitals: " +
        (data.eligible_hospitals_count ?? 0) + "\n" +
        "Rejected hospitals: " +
        (data.rejected_hospitals_count ?? 0) + "\n" +
        "Suggested resources: " +
        (resources || "Not specified") + "\n";

      if (missing.length > 0) {

        message +=
          "\n📝 Additional information needed:\n" +
          missing.join("\n") + "\n";
      }

      message +=
        "\nStatus: Simulated recommendation ready." +
        "\nHospital data is fictional and must not be used for real emergencies.";

      break;

    // Resource search incomplete
    case "SEARCH_RESOURCES":

      message =
        "🔎 Incident analyzed.\n\n" +
        "Incident ID: " + (data.incident_id || "Unknown") + "\n" +
        "Type: " + (data.emergency_type || "Unknown") + "\n" +
        "Priority: " + (data.urgency || "Unknown") + "\n" +
        "Location: " + (data.location || "Unknown") + "\n\n" +
        "Resource search has not produced a verified recommendation.";

      break;

    // Default fallback
    default:

      message =
        "⚠️ This report requires manual review.";
  }
}

// Protect Telegram message length
const maxBodyLength =
  4000 - header.length - footer.length - 1;

if (message.length > maxBodyLength) {

  const notice =
    "\n\n[Additional details omitted due to message length.]";

  message =
    message.slice(0, maxBodyLength - notice.length) +
    notice;
}

// Keep response and incident status consistent
const forceManualReview =
  !/^\/start(?:@\w+)?$/i.test(report) &&
  nextAction === "ESCALATE_TO_HUMAN" &&
  (
    databaseUnavailable ||
    databaseEmpty ||
    data.database_success === false ||
    aiAnalysisFailed
  );

// Final output
return [{
  json: {
    ...data,

    ...(forceManualReview ? {
      next_action: "ESCALATE_TO_HUMAN",
      status: "MANUAL_REVIEW_REQUIRED",
      requires_immediate_escalation: true,
      selected_hospital: null,
      alternative_hospitals: [],
      ranked_hospitals: []
    } : {}),

    simulation_mode: true,
    dispatch_allowed: false,
    response_message: header + "\n" + message + footer
  }
}];
