# Final workflow update

Import Workflows/RescueAI.shared.json into a new workflow, not over the live workflow. It is intentionally inactive.

- Reconnect Gemini, Telegram, Google Sheets and HTTP Header Auth credentials in the relevant nodes. Use a separate Telegram bot for testing.
- In Emergency Input, replace the authorized sender ID sentinel `0` with your own numeric Telegram user ID. Manual input remains enabled.
- Select your spreadsheet in Read Hospital Database and Log Incident; select Hospitals and Incident_Log respectively. Preserve the 12 logging mappings.
- Verify configuration before publishing. Source JavaScript and system prompt are extracted unchanged from the export.
- Model configured in export: models/gemini-3.5-flash-lite, temperature 0.1, max output tokens 2048.

## Limitations
Educational simulation only. No dispatch. Static-data deduplication is best effort and persistence requires successful active trigger executions; manual tests do not prove persistence or concurrency safety. Empty Sheets results may stop the workflow before the empty-database handling because Always Output Data is false. Approximate location warning checks centroid accuracy only. These behaviors are unchanged from the export. The sanitized import has not been executed in n8n.
