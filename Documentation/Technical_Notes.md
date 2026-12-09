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

# Project status — December 9, 2026
Export reviewed, not executed in this environment. 27 nodes, 8 fictional hospitals, 35 historical log records. Historical records are not 35 independent passing tests.

## Confirmed from log
- Normal recommendation: RES-1796816324674, Hospital A.
- Alternative: RES-1796816692226, Hospital D.
- No eligible hospital: RES-1796817166910, human review, no hospital.
- Critical: RES-1796817608206 and RES-1796817641267, two casualties, human review, no hospital.

## Pending live verification
Critical branch bypass screenshot; geocoding fallback; missing location/details; unauthorized access; /start no log; matrix HTTP failure; database failure; duplicate update replay; final evidence.

## Known limitations / fixes
- Calculate Hospital Routes lacks onError continuation. Set On Error to Continue (regular output), then test HTTP failure through Process Route Results. Shared export intentionally preserves original behavior.
- Duplicate detection uses Telegram update/message IDs, not identical text. Static data persistence depends on successful production executions; concurrency/retries not guaranteed. Repeated text sent as a new message is not a duplicate.
- Empty Sheets output may appear as an empty item rather than explicit DATABASE_EMPTY; verify before claiming handling.
- English keyword safety check is simplistic, not clinical triage. Location matching is substring based. Approximate warning currently checks centroid only; broaden to geocoding_is_approximate if needed.
- Team size four differs from original three-person brief; confirm instructor approval.

Historical log action counts: {'PRESENT_RECOMMENDATION': 24, 'ESCALATE_TO_HUMAN': 11}
