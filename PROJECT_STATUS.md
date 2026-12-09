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
