# Portfolio content evidence

Updated December 15, 2026. Earlier source checks are dated below. Repository inspection establishes what the code implements. Browser tests cover the portfolio and its bundled demos.

| Project | Reviewed source | Public claim and limits |
| --- | --- | --- |
| VitalityVista | [`main` at `92b0c66`](https://github.com/EnmaSantos/vitality_vista/tree/92b0c669446bda776c32da8cfac1f0e2c1f26f2e) | README documents dashboards, workout and nutrition workflows, auth, PostgreSQL, and import review. Public screenshot uses representative demo data. Earlier résumé research identified camera and import tests. This portfolio check covered only the portfolio. [Date correction](https://github.com/EnmaSantos/vitality_vista/commit/cd2d78a8ff43dc2c3d8588f0147269a0a4d6680a) documents the code changes. Enmanuel is the only consistent user, per his September 24 clarification. |
| VibeMatch | [`main` at `40654dc`](https://github.com/EnmaSantos/vibematch/tree/40654dcd17786bfdba7079379c81d50935f1741a), [mobile guide](https://github.com/EnmaSantos/vibematch/tree/40654dcd17786bfdba7079379c81d50935f1741a/mobile) and [first Figma design pass](https://www.figma.com/design/kJktYujehpxaF0fxFif8ia) | The project thumbnail shows the public landing page. The four early Figma frames were approved for use on September 30. The web source documents voting, session handling and movie metadata. The native SwiftUI and Kotlin clients include a solo demo. Authenticated two-person sessions and native apps were outside the portfolio test suite. |
| Kairo | [`main` at `0994380`](https://github.com/EnmaSantos/kairo/tree/09943805bf821943723990ec0d5e464409af4600) | README and source document browser recording, journal views, FastAPI, Whisper, emotion analysis, and embeddings/FAISS. The project is a local demo. Do not claim a public live deployment, a 1,000+ entry count, or PostgreSQL as the demo's actual database. |
| F1 Season Review | [Season review at `76f416f`](https://github.com/EnmaSantos/f1-race-predictions/tree/76f416f9fea96a2588e991d56b0bc9a8e6fa55c4/season-review) | The December 8 project checks recorded 506 driver-weekend rows across 23 GPs and six Sprints, checked against Formula1.com and FastF1. Eight project tests passed on that date. The portfolio embeds the interactive static report at `/f1-2026/`. The 15-race chronological evaluation compares grid-only predictions with recent form added. |
| CoachLens | [Public demo at `0f8f725`](https://github.com/EnmaSantos/CoachLens/tree/0f8f7257bfd74ffca6e4920c3831ee0e02ddb954/demo) | Enmanuel confirmed on September 24, 2026 that the university system supports 70+ coaches and 1,500+ students. The portfolio demo uses 20 fictional students and 60 courses. It stores changes in the visitor’s browser. |
| Course provisioning | Resume source and Enmanuel's professional experience | The Trello setup workflow supports 25 staff members and approximately 375 courses per semester. |
| Madison Fire Department | Owner-selected public PDF | The résumé lists an April–July 2024 team inventory project with SQLite, status tracking and replacement alerts. |

## Links checked

- [VitalityVista public deployment](https://vitalityvista.enmasantos.dev/) — HTTP 200 on September 30, 2026.
- [VibeMatch public homepage](https://vibematch.enmasantos.dev/) — HTTP 200 on September 30, 2026.
- [Portfolio domain](https://enmasantos.dev/) — GitHub Pages active before this revision.
- [LinkedIn](https://www.linkedin.com/in/enmsan/) and [GitHub](https://github.com/EnmaSantos) use the canonical resume destinations.

These HTTP checks only confirm the public pages responded.

## Follow-up evidence

- Keep the VitalityVista example focused on the documented date correction unless further investigation details become available.
- Refresh project status and links when the underlying apps change.
