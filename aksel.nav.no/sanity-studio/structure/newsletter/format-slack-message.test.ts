import { describe, expect, test } from "vitest";
import { formatSlackMessage, toSlackHtml } from "./format-slack-message";

const period = { from: new Date(2026, 10, 16), to: new Date(2026, 10, 20) };

describe("formatSlackMessage", () => {
  test("groups articles and changelog entries into sections with links", () => {
    const message = formatSlackMessage(
      {
        articles: [
          {
            _id: "1",
            _type: "komponent_artikkel",
            heading: "Dialog",
            slug: { current: "komponenter/core/dialog" },
            date: "2026-11-17T10:00:00Z",
          },
        ],
        changelog: [
          {
            _id: "2",
            _type: "ds_endringslogg_artikkel",
            heading: "ds-react 8.1.0",
            slug: { current: "ds-react-8-1-0" },
            endringstype: "kode",
            date: "2026-11-18T10:00:00Z",
          },
          {
            _id: "3",
            _type: "gp_endringslogg_artikkel",
            heading: "Oppdatert skjemaveiledning",
            slug: { current: "skjema" },
            date: "2026-11-19T10:00:00Z",
          },
        ],
      },
      period,
    );

    expect(message).toContain("Nytt fra Aksel (uke 47)");
    expect(message).toContain(
      "## Designsystemkomponenter\n- [Dialog](https://aksel.nav.no/komponenter/core/dialog)",
    );
    expect(message).toContain(
      "### Kode\n- [ds-react 8.1.0](https://aksel.nav.no/grunnleggende/endringslogg/ds-react-8-1-0)",
    );
    expect(message).toContain(
      "### Endringer i dokumentasjonen\n- [Oppdatert skjemaveiledning](https://aksel.nav.no/god-praksis/endring/skjema)",
    );
    expect(message).not.toContain("### Design\n");
  });

  test("puts the summary before the link, dropping sentences that go past the limit", () => {
    const message = formatSlackMessage(
      {
        articles: [
          {
            _id: "1",
            _type: "aksel_artikkel",
            heading: "Skjema",
            slug: { current: "god-praksis/artikler/skjema" },
            summary: "Slik lager du\nskjema som er enkle å fylle ut.",
            date: "2026-11-17T10:00:00Z",
          },
        ],
        changelog: [
          {
            _id: "2",
            _type: "ds_endringslogg_artikkel",
            heading: "Dialog",
            slug: { current: "dialog" },
            endringstype: "design",
            summary: `Første setning. ${"Andre setning er lang. ".repeat(10)}`,
            date: "2026-11-18T10:00:00Z",
          },
        ],
      },
      period,
    );

    expect(message).toContain(
      "- **Skjema**: Slik lager du skjema som er enkle å fylle ut. [Les mer](https://aksel.nav.no/god-praksis/artikler/skjema)",
    );
    expect(message).toContain(
      `- **Dialog**: Første setning. ${"Andre setning er lang. ".repeat(8).trim()} [Les mer](https://aksel.nav.no/grunnleggende/endringslogg/dialog)`,
    );
  });

  test("uses full dates when the period spans more than one week", () => {
    expect(
      formatSlackMessage(
        { articles: [], changelog: [] },
        { from: new Date(2026, 5, 1), to: new Date(2026, 10, 25) },
      ),
    ).toContain("Nytt fra Aksel (01.06.2026–25.11.2026)");
  });

  test("says so when nothing was published", () => {
    expect(
      formatSlackMessage({ articles: [], changelog: [] }, period),
    ).toContain("Ingen nye publiseringer");
  });
});

describe("toSlackHtml", () => {
  test("converts headings, bold text, lists, links and line breaks, and escapes HTML", () => {
    expect(
      toSlackHtml(
        "## Komponenter\n- [Dialog <ny>](https://aksel.nav.no/a?b=1&c=2) er **ny**",
      ),
    ).toBe(
      '<b>Komponenter</b><br>• <a href="https://aksel.nav.no/a?b=1&amp;c=2">Dialog &lt;ny&gt;</a> er <b>ny</b>',
    );
  });
});
