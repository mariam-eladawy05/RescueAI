# RescueAI — Emergency Coordination Agent

Educational simulation only. No actual dispatch, medical assessment, or live hospital availability. All eight hospitals and their coordinates are fictional.

## Architecture
```mermaid
flowchart TD
 A[Telegram or manual input] --> B[Authorization and duplicate detection]
 B --> C[Gemini agent and Think tool]
 C --> D[Validate structured data]
 D --> E{Decision router}
 E -->|Escalate or clarify| J[Generate response]
 E -->|Search| F[Geocode and read Sheets]
 F --> G[Prepare route matrix]
 G --> H[ORS routes or location fallback]
 H --> I[Filter and rank hospitals]
 I --> J
 F -->|Database error| J
 J --> K[Telegram response]
 J --> L[Incident log]
```
## Repository
- `Workflows/RescueAI.shared.json`: inactive sanitized 27-node export; reconnect credentials before running.
- `Source/`: original n8n JavaScript snippets, not standalone Node programs.
- `Prompts/`: actual agent system prompt and team assignments.
- `Data/`: eight fictional hospital rows and 35 reviewed simulation log rows.
- `Documentation/`: technical notes and testing status.
- `Notebooks/`, `Presentation/`: teammate deliverables.

## Setup
Import shared JSON into n8n. Configure Gemini, Telegram, Google Sheets OAuth and HTTP Header Auth for ORS. Model configured in export: `models/gemini-3.5-flash-lite`, temperature 0.1, max output 2048; verify availability in your account. Replace the sheet ID placeholder in both Sheets nodes, select Hospitals and Incident_Log tabs, and verify mappings. Import CSVs into your own sheets. In Emergency Input replace authorization comparison `=== 0` with your own numeric Telegram user ID locally; never commit it. Keep private-chat restriction. Manual input is allowed. Use a separate test bot and private credentials. Activate only after configuration. Do not commit configured exports or secrets.

## Ranking
Filter by AVAILABLE status, sufficient beds, every recognized required specialty, ambulance if requested, and matching city. Selection additionally requires known positive casualty count, at least one recognized specialty, no unsupported requirements, valid analysis, SEARCH_RESOURCES, and no immediate escalation. Score = 2×min(beds,10) + 10×specialty count + 10 if ambulance available. If all eligible hospitals have routes, add max(0,30−2×km) + max(0,50−2×minutes); otherwise add 50 for same area. Sort descending score, then ascending travel time in route mode, then hospital ID. Select first and up to three alternatives. ORS durations converted from seconds to minutes; no live traffic.

## Collaboration
Main is integration branch. Work on feature/n8n-workflow, feature/notebook, feature/documentation, feature/presentation. Pull latest main into your branch before starting and open a pull request when ready. Deadline December 19, 2026; internal target five-hour sprint.
