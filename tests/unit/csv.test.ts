import { describe, expect, it } from "vitest";
import { csvCell } from "@/lib/csv";
describe("CSV safety", () => {
  it("neutralizes spreadsheet formulas", () => {
    for (const value of ["=SUM(A1)", "+1", "-1", "@cmd"])
      expect(csvCell(value)).toMatch(/^"'/);
    expect(csvCell("normal")).toBe('"normal"');
  });
});
