# Sanity sync

Scripts som synker data fra repoet til Sanity-datasettet for [aksel.nav.no](https://aksel.nav.no/). Kjøres automatisk ved deploy til prod.

| Kommando                  | Beskrivelse                                                                                                       |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `yarn validate:eksempler` | Typesjekker eksempler og templates slik de vises på nettsiden. Skriver ikke til Sanity.                           |
| `yarn update:metadata`    | Oppdaterer komponent-metadata. Krever at `yarn docgen:meta` er kjørt først.                                       |
| `yarn update:eksempler`   | Oppdaterer eksempler og templates fra `apps/website/pages`.                                                       |
| `yarn update:changelog`   | Oppdaterer endringsloggen med de tre siste versjonene fra `CHANGELOG.md`.                                         |
| `yarn update:stats`       | Oppdaterer statistikk fra BigQuery. Bruker `GCP_CREDENTIALS`, eller `service-account.json` i denne mappen lokalt. |
| `yarn update:sanity`      | Kjører alle `update:*`-kommandoene over.                                                                          |

`update:*` skriver til Sanity og krever `SANITY_WRITE`. Lokalt leses miljøvariabler fra `apps/website/.env`.
