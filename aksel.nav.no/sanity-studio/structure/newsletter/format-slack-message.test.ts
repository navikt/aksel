import { describe, expect, test } from "vitest";
import { formatSlackMessage, toSlackHtml } from "./format-slack-message";

const period = { from: new Date(2026, 10, 16), to: new Date(2026, 10, 20) };

describe("formatSlackMessage", () => {
  test("groups articles and changelog entries into sections with links, and code releases into one line", () => {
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
            heading: "Versjon 8.0.1",
            slug: { current: "8-0-1" },
            endringstype: "kode",
            date: "2026-11-17T10:00:00Z",
          },
          {
            _id: "4",
            _type: "ds_endringslogg_artikkel",
            heading: "Versjon 8.1.0",
            slug: { current: "8-1-0" },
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
        previousCodeVersion: "Versjon 8.0.0",
      },
      period,
    );

    expect(message).toContain("Nytt fra Aksel (uke 47)");
    expect(message).toContain(
      "## Nytt i designsystemet\n- [Dialog](https://aksel.nav.no/komponenter/core/dialog)",
    );
    expect(message).toContain(
      "### Designsystemet – kode\n- [Oppdatert fra versjon 8.0.0 til 8.1.0](https://aksel.nav.no/grunnleggende/endringslogg?semver=true&fritekst=%3E%3D8.0.1+%3C%3D8.1.0)\n\n",
    );
    expect(message).toContain(
      "### God praksis\n- [Oppdatert skjemaveiledning](https://aksel.nav.no/god-praksis/endring/skjema)",
    );
    expect(message).not.toContain("### Designsystemet – design\n");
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
        previousCodeVersion: null,
      },
      period,
    );

    expect(message).toContain(
      "- [Skjema](https://aksel.nav.no/god-praksis/artikler/skjema): Slik lager du skjema som er enkle å fylle ut.",
    );
    expect(message.split("\n")).toContain(
      `- [Dialog](https://aksel.nav.no/grunnleggende/endringslogg/dialog): Første setning. ${"Andre setning er lang. ".repeat(8).trim()}`,
    );
  });

  test("uses full dates when the period spans more than one week", () => {
    expect(
      formatSlackMessage(
        { articles: [], changelog: [], previousCodeVersion: null },
        { from: new Date(2026, 5, 1), to: new Date(2026, 10, 25) },
      ),
    ).toContain("Nytt fra Aksel (01.06.2026–25.11.2026)");
  });

  test("says so when nothing was published", () => {
    expect(
      formatSlackMessage(
        { articles: [], changelog: [], previousCodeVersion: null },
        period,
      ),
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
