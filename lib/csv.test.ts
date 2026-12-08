import { describe, it, expect } from "vitest";
import { escapeCsv, generateCsv } from "./csv";

describe("CSV Utils", () => {
  it("should prevent formula injection", () => {
    expect(escapeCsv("=SUM(A1:A2)")).toBe("'=SUM(A1:A2)");
    expect(escapeCsv("@cmd")).toBe("'@cmd");
  });

  it("should escape quotes and commas", () => {
    expect(escapeCsv('Hello, "World"')).toBe('"Hello, ""World"""');
  });

  it("should generate valid CSV", () => {
    const csv = generateCsv(["Name", "Age"], [["Alice", 30], ["Bob", 25]]);
    expect(csv).toBe("Name,Age\nAlice,30\nBob,25");
  });
});