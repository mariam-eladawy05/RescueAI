# RescueAI — Intelligent Emergency Coordination Agent

**AI-powered emergency analysis, hospital recommendation, and incident logging using n8n.**

**Educational simulation only.** RescueAI does not dispatch emergency services, provide professional medical assessment, or access live hospital availability. All eight hospitals and their coordinates are fictional.

## Project Overview

RescueAI is an agentic AI system developed using n8n, Google Gemini, Telegram, Google Sheets, and OpenRouteService (ORS).

It analyzes emergency reports, classifies the incident, determines urgency, and selects an appropriate next action. When suitable, it evaluates simulated hospitals based on medical requirements, available resources, distance, and estimated travel time.

The system can request missing information, recommend alternative hospitals, escalate emergencies for human review, and log incidents automatically.

## System Architecture

```mermaid
flowchart TD
    A[Telegram or Manual Input] --> B[Authorization and Duplicate Detection]
    B --> C[Gemini AI Agent and Think Tool]
    C --> D[Structured Data Validation]
    D --> E{Emergency Decision Router}
    E -->|Escalate or Clarify| J[Generate Incident Response]
    E -->|Search Resources| F[Geocoding and Hospital Database]
    F --> G[Prepare Route Matrix]
    G --> H[ORS Routing or Fallback]
    H --> I[Intelligent Hospital Selection]
    I --> J
    F -->|Database Failure| J
    J --> K[Telegram Notification]
    J --> L[Google Sheets Incident Log]
```

## Main Features

- AI-based emergency classification and urgency assessment.
- Structured extraction and validation of emergency information.
- Decision routing for escalation, clarification, and resource search.
- Telegram integration with authorization checks.
- Duplicate-message detection.
- Google Sheets hospital database integration.
- Hospital filtering based on availability, capacity, specialties, and ambulance support.
- Geographic analysis using OpenRouteService.
- Route-based hospital ranking and alternative recommendations.
- Automatic incident logging.
- Error handling and fallback responses.
- Safety warnings and explicit simulation-mode labeling.

## Technologies

| Technology | Purpose |
|---|---|
| n8n | Workflow orchestration |
| Google Gemini | AI emergency analysis |
| Telegram Bot API | Emergency report input and responses |
| Google Sheets | Hospital database and incident logging |
| OpenRouteService | Geocoding, distance, and estimated travel time |
| JavaScript | Validation, filtering, ranking, and error handling |
| Python / Jupyter | Independent notebook implementation and analysis |

## Repository Structure

- `Workflows/RescueAI.shared.json` — sanitized, inactive 27-node n8n workflow export.
- `Source/` — JavaScript code extracted from the n8n workflow.
- `Prompts/` — AI agent system prompt and team assignments.
- `Data/hospitals.csv` — eight fictional hospital records.
- `Data/incident_log_final.csv` — 45 simulated incident records.
- `Testing/` — 136 screenshots across 10 testing categories.
- `Documentation/` — technical documentation and project report.
- `Notebooks/` — Jupyter notebook deliverables.
- `Presentation/` — final presentation and demonstration materials.
- `FINAL_WORKFLOW_SETUP.md` — detailed workflow configuration instructions.
- `PROJECT_STATUS.md` — implementation progress and remaining tasks.

## Hospital Selection

Hospitals are filtered using availability, bed capacity, required specialties, ambulance support when requested, and location compatibility.

For eligible hospitals, RescueAI calculates a score using capacity, specialty coverage, ambulance availability, and geographic information.

When routing succeeds, the score includes distance and estimated driving time. Otherwise, the workflow uses its location-based fallback.

The system selects the highest-ranked hospital and provides up to three alternatives.

Travel times are estimates and do not include live traffic conditions.

## Testing and Validation

RescueAI was tested using simulated scenarios covering:

- Medical emergencies and road accidents.
- Critical emergency escalation.
- Missing location and incomplete reports.
- Invalid AI responses.
- Unavailable hospitals and alternative recommendations.
- No suitable hospital available.
- Geocoding and routing failures.
- Database and Telegram error handling.
- Duplicate-message detection.
- Incident logging and end-to-end workflow execution.

The `Testing/` directory contains the supporting screenshots.

**Testing limitations:** Duplicate rejection was tested in a controlled workflow; reliable deduplication under concurrent production executions has not been established. Hospital availability is simulated, and geographic estimates may use approximate coordinates.

## Setup Instructions

1. Install or access n8n.
2. Import `Workflows/RescueAI.shared.json`.
3. Configure Google Gemini, Telegram, Google Sheets OAuth, and OpenRouteService credentials.
4. Configure the fictional hospital database and incident log sheets.
5. Replace the placeholder Telegram authorization ID locally.
6. Review all node mappings and external API settings.
7. Test the workflow using simulated emergency reports.
8. Activate the workflow only after successful configuration.

See `FINAL_WORKFLOW_SETUP.md` for detailed instructions.

The exported AI model configuration is `models/gemini-3.5-flash-lite`, with temperature `0.1` and maximum output tokens `2048`. Verify model availability before importing.

Never commit credentials, bot tokens, private workflow exports, or configured authorization identifiers.

## Team Collaboration

The `main` branch is used for integration. Team members should work on dedicated feature branches and submit pull requests.

Suggested branches:

- `feature/n8n-workflow`
- `feature/notebook`
- `feature/documentation`
- `feature/presentation`

All team members should understand the complete system and be prepared to explain or modify their implementation during the project discussion.

## Project Status

The core n8n workflow, integrations, routing, hospital ranking, incident logging, and main testing activities have been completed.

The notebook, academic report, presentation, demo, and final team integration are tracked separately in `PROJECT_STATUS.md`.

**Final submission deadline: December 19, 2026, at 11:59 PM.**

## Disclaimer

RescueAI is an educational prototype and simulation. It must not be used for real emergency response, medical triage, ambulance dispatch, or operational hospital selection.