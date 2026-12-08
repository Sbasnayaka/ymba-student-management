import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword } from "./password";

describe("Password Utils", () => {
  it("should hash a password and verify it correctly", async () => {
    const plain = "SecurePassword123!";
    const hash = await hashPassword(plain);
    
    expect(hash).not.toBe(plain);
    expect(await verifyPassword(plain, hash)).toBe(true);
    expect(await verifyPassword("WrongPassword", hash)).toBe(false);
  });
});