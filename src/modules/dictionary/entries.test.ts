import { describe, expect, it } from "vite-plus/test";

import { CHORDS, entriesOf, NOTES } from "#/modules/dictionary/entries.ts";

const addresses = (names: readonly string[]) =>
  Object.fromEntries(
    entriesOf([...NOTES, ...CHORDS])
      .filter(({ name }) => names.includes(name))
      .map(({ address, name }) => [name, address])
  );

describe("dictionary addresses", () => {
  it("spells them so that a person can read them", () => {
    expect(
      addresses(["Mi2", "Ré♯4", "Do", "Lam", "Fa♯m7", "Résus4"])
    ).toStrictEqual({
      Do: "do",
      "Fa♯m7": "fa-diese-m7",
      Lam: "la-m",
      Mi2: "mi-2",
      "Ré♯4": "re-diese-4",
      Résus4: "re-sus4",
    });
  });

  it.each([
    { count: 44, families: NOTES, kind: "note" },
    { count: 96, families: CHORDS, kind: "chord" },
  ])("gives each $kind its own, safe in a message", ({ count, families }) => {
    const all = [...new Set(entriesOf(families).map(({ address }) => address))];

    expect(all).toHaveLength(count);
    expect(
      all.filter((address) => !/^[a-z0-9-]+$/u.test(address))
    ).toStrictEqual([]);
  });
});
