
const input = $input.first().json;

const incident = $('Generate Incident Response').first().json;

const errorMessage =
  typeof input.error === "string"
    ? input.error
    : input.error?.message ||
      input.message ||
      "Unknown incident logging error";

return [{
  json: {
    incident_id: incident.incident_id,
    timestamp: incident.timestamp,
    failure_timestamp: new Date().toISOString(),

    logging_success: false,
    logging_status: "FAILED",
    failed_component: "Google Sheets Incident Log",

    error_message: errorMessage,

    emergency_type: incident.emergency_type || "Unknown",
    urgency: incident.urgency || "UNKNOWN",
    next_action: incident.next_action,
    incident_status: incident.status,

    requires_manual_logging: true,
    retry_attempted: false,

    simulation_mode: true,
    dispatch_allowed: false,

    warning:
      "Incident logging failed. The independent Telegram response branch can continue."
  }
}];
