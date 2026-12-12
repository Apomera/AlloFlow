# AlloFlowANTI extraction candidates

December 11 snapshot on staging. AlloFlowANTI.txt measured 3,619,405 bytes. The last isolated production build measured 754,922 gzip bytes for main JavaScript. The host and production measurements cover different artifacts.

## Larger groups

These seven groups occupy 346,669 source bytes in non-overlapping ranges. Counts include comments, state, hooks and dependency wiring. They describe the code to inspect. Actual savings require a rebuilt host and measurements of any new requests.

| Area | Source bytes | Lines in this snapshot | First boundary to investigate |
| --- | ---: | --- | --- |
| Voice controls | 73,689 | 44986–46493 | 34 voice control objects and the registration effect. Consolidate repeated registration and cleanup in AlloCommands. Preserve synchronous microphone activation, access to current state and unregister behavior. |
| Live session and quiz routing | 58,165 | 27555–28137, 36134–36359 | Separate quiz routing rules from subscription handling. Keep session ownership, reconnection and cleanup together. |
| Guided tours and Help Mode | 57,397 | 23981–24904 | Move tour definitions, step lookup, positioning and help styling first. Retain stable React hooks, early activation and keyboard focus. Check Guided Mode and AlloBot consumers. |
| PDF repair monitoring | 44,071 | 32306–32517, 33164–33320, 33448–33582, 40699–40926 | Share timeout logic, progress processing and post-repair checks. Keep owner and cancellation checks available before the first event. |
| STEM, SEL and Arcade | 41,731 | 19131–19911 | Split plugin lists from the common loader. Retain trusted URL and integrity decisions in the host. Check cold deep links, concurrent opens and retry. |
| Mailbox live exchange | 39,338 | 30897–31387, 43388–43515 | Separate resource and image transfer from React lifecycle. Preserve peer cleanup and delivery ordering. |
| Offline history | 32,278 | 28430–28680, 28684–28944 | Isolate serialization first. Keep restore-before-save, role checks and write sequencing intact. |

The plugin group is part of the 161,620-byte module initialization effect. The voice group includes the 25,620-byte registration effect, and the tour group includes the 8 KB step list. Avoid adding those twice. The 108,660-byte trusted manifest and 76,698-byte HostHandlers dependency object are infrastructure. Moving either wholesale would introduce trust or state-management risks.

## Earlier candidates still worth tracking

- Packet export handlers cover 24,214 bytes at lines 29533–30002. Keep user-initiated window opening and clipboard operations responsive. Adjacent dictation processing adds about 4.8 KB.
- Mailbox Lite codec covers about 19.5 KB. Preserve compatibility with the server and never fall back to plaintext.
- Project save dialog and PDF project saving each cover about 12–13 KB. Check focus trapping, password clearing and interrupted-project recovery separately.
- Translation and workspace recovery cover about 34 KB and 21 KB. Both are needed early.

Start with tours for on-demand delivery. For host maintainability, consolidate voice registration separately and measure the cost of the always-loaded AlloCommands module as well as the host.
