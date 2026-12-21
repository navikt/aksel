import { describe, expect, test } from "vitest";
import { formatSlackMessage, toSlackHtml } from "./format-slack-message";

const period = { from: new Date(2026, 10, 16), to: new Date(2026, 10, 20) };

describe("formatSlackMessage", () => {
  test("groups new articles and changes by area, with code releases as one line at the end", () => {
    const message = formatSlackMessage(
      {
        articles: [
          {
            _id: "1",
            _type: "komponent_artikkel",
            heading: "Dialog",
            slug: { current: "komponenter/core/dialog" },
            summary: "Dialog er et vindu som legger seg over siden.",
            date: "2026-11-17T10:00:00Z",
          },
        ],
        changelog: [
          {
            _id: "3",
            _type: "ds_endringslogg_artikkel",
            heading: "Versjon 8.0.1",
            slug: { current: "8-0-1" },
            endringstype: "kode",
            date: "2026-11-17T10:00:00Z",
          },
          {
            _id: "4",
            _type: "ds_endringslogg_artikkel",
            heading: "HelpText",
            slug: { current: "helptext" },
            endringstype: "dokumentasjon",
            date: "2026-11-18T10:00:00Z",
          },
          {
            _id: "5",
            _type: "ds_endringslogg_artikkel",
            heading: "Versjon 8.1.0",
            slug: { current: "8-1-0" },
            endringstype: "kode",
            date: "2026-11-18T10:00:00Z",
          },
          {
            _id: "6",
            _type: "gp_endringslogg_artikkel",
            heading: "Oppdatert skjemaveiledning",
            slug: { current: "skjema" },
            date: "2026-11-19T10:00:00Z",
          },
          {
            _id: "7",
            _type: "gp_endringslogg_artikkel",
            heading: "Oppdatert lenkeveiledning",
            slug: { current: "lenker" },
            date: "2026-11-20T10:00:00Z",
          },
        ],
        previousCodeVersion: "Versjon 8.0.0",
      },
      period,
    );

    expect(message).toBe(
      [
        "# 📰 Nytt fra Aksel\n📅 16. november 2026–20. november 2026",
        "---",
        "## 💡 God praksis",
        "**✏️ Oppdatert**",
        "**[Oppdatert skjemaveiledning](https://aksel.nav.no/god-praksis/endring/skjema)**",
        "**[Oppdatert lenkeveiledning](https://aksel.nav.no/god-praksis/endring/lenker)**",
        "---",
        "## 🧩 Designsystemet",
        "**[Dialog](https://aksel.nav.no/komponenter/core/dialog)**\nDialog er et vindu som legger seg over siden.",
        "✏️ Oppdatert: **[HelpText](https://aksel.nav.no/grunnleggende/endringslogg/helptext)**",
        "---",
        "## 📝 Endringslogg fra designsystemet – kode",
        "[Oppdatert fra versjon 8.0.0 til 8.1.0](https://aksel.nav.no/grunnleggende/endringslogg?semver=true&fritekst=%3E%3D8.0.1+%3C%3D8.1.0)",
      ].join("\n\n"),
    );
  });

  test("drops sentences that go past the summary limit", () => {
    const message = formatSlackMessage(
      {
        articles: [
          {
            _id: "1",
            _type: "aksel_artikkel",
            heading: "Skjema",
            slug: { current: "god-praksis/artikler/skjema" },
            summary: `Første\nsetning. ${"Andre setning er lang. ".repeat(10)}`,
            date: "2026-11-17T10:00:00Z",
          },
        ],
        changelog: [],
        previousCodeVersion: null,
      },
      period,
    );

    expect(message.split("\n")).toContain(
      `Første setning. ${"Andre setning er lang. ".repeat(5).trim()}`,
    );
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
        "---\n## Komponenter\n- [Dialog <ny>](https://aksel.nav.no/a?b=1&c=2) er **ny**",
      ),
    ).toBe(
      '──────────<br><b>Komponenter</b><br>• <a href="https://aksel.nav.no/a?b=1&amp;c=2">Dialog &lt;ny&gt;</a> er <b>ny</b>',
    );
  });
});
