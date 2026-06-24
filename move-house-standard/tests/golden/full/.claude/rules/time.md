# Time & date (A8)

- DO store and transmit every datetime as an aware UTC instant (`timestamptz`, ISO-8601 `Z`).
- DON'T use naive datetime anywhere. DON'T convert timezone at the BE boundary — receive
  UTC, store UTC, send UTC.
- DON'T call `datetime.now()` in domain code — get the current time from an injected clock
  (UTC aware). (See domain-purity rules / C2.)
- DO perform all KST<->UTC conversion in the frontend only (both input and display).
- DO display in app-fixed `Asia/Seoul` (KST) via a single app-level constant. DON'T follow
  the viewer's browser timezone; DON'T re-specify the timezone per component.
- DO convert KST wall-clock input to a UTC instant before sending (payload is already UTC).

> Reasoning: see `.claude/house-standard.md` (A8).
