import { describe, it, expect } from "vitest";

import {
  hashPassword,
  verifyPassword,
} from "../utils/password";

import {
  generateToken,
  verifyToken,
} from "../utils/jwt";

describe("Password security", () => {
  const password = "ExamplePassword123!";

  it("hashes and verifies a password", async () => {
    const hash = await hashPassword(password);

    expect(hash).not.toBe(password);

    expect(
      await verifyPassword(password, hash)
    ).toBe(true);
  });

  it("rejects an incorrect password", async () => {
    const hash = await hashPassword(password);

    expect(
      await verifyPassword("WrongPassword", hash)
    ).toBe(false);
  });

  it("generates different salted hashes", async () => {
    const first = await hashPassword(password);
    const second = await hashPassword(password);

    expect(first).not.toBe(second);
  });
});

describe("JWT authentication", () => {
  it("generates and verifies a valid token", () => {
    const token = generateToken("test-user");

    expect(verifyToken(token).userId)
      .toBe("test-user");
  });

  it("rejects an invalid token", () => {
    expect(() => verifyToken("invalid-token"))
      .toThrow();
  });

  it("rejects a modified token", () => {
    const token = generateToken("test-user");

    const [header, payload, signature] =
      token.split(".");

    const modifiedSignature =
      (signature[0] === "a" ? "b" : "a") +
      signature.slice(1);

    const modifiedToken =
      `${header}.${payload}.${modifiedSignature}`;

    expect(() => verifyToken(modifiedToken))
      .toThrow();
  });
});