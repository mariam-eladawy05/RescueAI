
const input = $input.first().json;

const incident =
  $('Generate Incident Response').first().json;

// Extract the Telegram error
const rawError = input.error;

const errorMessage =
  typeof rawError === "string"
    ? rawError
    : rawError?.message ||
      input.message ||
      "Unknown Telegram delivery error";

// Return structured failure information
return [{
  json: {
    incident_id: incident.incident_id,
    timestamp: incident.timestamp,
    failure_timestamp: new Date().toISOString(),

    delivery_success: false,
    delivery_status: "FAILED",
    failed_component: "Telegram",

    error_message: errorMessage,

    chat_id: incident.chat_id,
    emergency_type: incident.emergency_type,
    urgency: incident.urgency,

    next_action: incident.next_action,
    incident_status: incident.status,

    requires_manual_delivery: true,
    retry_attempted: false,

    simulation_mode: true,
    dispatch_allowed: false,

    warning:
      "Telegram delivery failed. The independent incident logging branch can continue."
  }
}];
