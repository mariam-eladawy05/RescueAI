const input = $input.first().json;

const report = String(
  $('Emergency Input').first().json.emergency_report || ''
);

const emergencyTypes = [
  "Road Accident",
  "Medical Emergency",
  "Fire",
  "Natural Disaster",
  "Other",
  "Unknown"
];

const urgencyLevels = [
  "CRITICAL", "HIGH", "MEDIUM", "LOW", "UNKNOWN"
];

// Independent safety check for our English demo cases
const criticalSigns =
  /\b(unconscious|collapsed|difficulty breathing|severe bleeding|trapped)\b/i;

const criticalFlag = criticalSigns.test(report);

const base = {
  incident_id: "RES-" + Date.now(),
  timestamp: new Date().toISOString(),
  original_report: report,
  chat_id: $('Emergency Input').first().json.chat_id,
  simulation_mode: true,
  dispatch_allowed: false
};

try {
  // 1. Parse the AI response
  let data = input.output;

  if (typeof data === "string") {
    data = data.trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "");

    data = JSON.parse(data);
  }

  // 2. Validate required fields
  if (
    !data ||
    !emergencyTypes.includes(data.emergency_type) ||
    !urgencyLevels.includes(data.urgency) ||
    typeof data.requires_immediate_escalation !== "boolean"
  ) {
    throw new Error("Invalid emergency analysis");
  }

  const cleanArray = value =>
    Array.isArray(value)
      ? value.filter(x => typeof x === "string")
      : [];

  const location =
    typeof data.location === "string" &&
    data.location.trim()
      ? data.location.trim()
      : null;

  const casualties =
    Number.isInteger(data.casualties) &&
    data.casualties >= 0
      ? data.casualties
      : null;

  let urgency = data.urgency;

  // 3. Enforce independent safety rules
  if (criticalFlag) {
    urgency = "CRITICAL";
  } else if (data.emergency_type === "Unknown") {
    urgency = "UNKNOWN";
  }

  const escalation =
    criticalFlag ||
    urgency === "CRITICAL" ||
    data.requires_immediate_escalation;

  // 4. Determine the next workflow action
  let nextAction;

  if (escalation) {
    nextAction = "ESCALATE_TO_HUMAN";
  } else if (data.emergency_type === "Unknown") {
    nextAction = "REQUEST_EMERGENCY_DETAILS";
  } else if (!location) {
    nextAction = "REQUEST_LOCATION";
  } else {
    nextAction = "SEARCH_RESOURCES";
  }

  // 5. Return structured, validated data
  return [{
    json: {
      ...base,
      validation_status: "VALID",
      emergency_type: data.emergency_type,
      urgency: urgency,
      location: location,
      casualties: casualties,
      required_resources:
        cleanArray(data.required_resources),
      hospital_requirements:
        cleanArray(data.hospital_requirements),
      missing_information:
        cleanArray(data.missing_information),
      requires_immediate_escalation: escalation,
      requires_location: location === null,
      next_action: nextAction,
      reasoning_summary:
        String(data.reasoning_summary || ""),
      status: "AWAITING_HUMAN_REVIEW"
    }
  }];

} catch (error) {

  // 6. Handle invalid AI responses safely
  return [{
    json: {
      ...base,
      validation_status: "INVALID",
      error_message: error.message,
      urgency: criticalFlag ? "CRITICAL" : "UNKNOWN",
      requires_immediate_escalation: true,
      next_action: "ESCALATE_TO_HUMAN",
      status: "MANUAL_REVIEW_REQUIRED"
    }
  }];
}