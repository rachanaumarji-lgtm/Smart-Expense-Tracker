import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../app";

describe("API security", () => {
  it("returns a successful health response", async () => {
    const response = await request(app)
      .get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it("rejects unauthenticated requests", async () => {
    const response = await request(app)
      .get("/api/transactions");

    expect(response.status).toBe(401);
  });

  it("rejects invalid JWT tokens", async () => {
    const response = await request(app)
      .get("/api/transactions")
      .set("Authorization", "Bearer invalid-token");

    expect(response.status).toBe(401);
  });

  it("rejects invalid registration data", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "",
        email: "invalid-email",
        password: "123",
      });

    expect(response.status).toBe(400);
  });

  it("allows trusted CORS origins", async () => {
    const response = await request(app)
      .get("/api/health")
      .set("Origin", "http://localhost:5173");

    expect(
      response.headers["access-control-allow-origin"]
    ).toBe("http://localhost:5173");
  });

  it("does not allow untrusted CORS origins", async () => {
    const response = await request(app)
      .get("/api/health")
      .set("Origin", "https://untrusted.example");

    expect(
      response.headers["access-control-allow-origin"]
    ).toBeUndefined();
  });

  it("prevents caching of API responses", async () => {
    const response = await request(app)
      .get("/api/health");

    expect(response.headers["cache-control"])
      .toContain("no-store");
  });
});