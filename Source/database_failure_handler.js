
const incident = $('Extract Geocoding Results').first().json;

return [{
  json: {
    ...incident,

    database_success: false,
    database_status: "UNAVAILABLE",

    routing_success: false,
    routing_status: "NOT_EXECUTED",
    ranking_mode: "NOT_EXECUTED",

    hospitals_checked: 0,
    eligible_hospitals_count: 0,
    rejected_hospitals_count: 0,

    selected_hospital: null,
    alternative_hospitals: [],
    ranked_hospitals: [],
    rejected_hospitals: [],

    resource_search_status: "DATABASE_UNAVAILABLE",

    requires_immediate_escalation: true,
    next_action: "ESCALATE_TO_HUMAN",
    status: "MANUAL_REVIEW_REQUIRED",

    error_message: "Hospital database unavailable. Hospital availability could not be verified.",

    simulation_mode: true,
    dispatch_allowed: false
  }
}];
