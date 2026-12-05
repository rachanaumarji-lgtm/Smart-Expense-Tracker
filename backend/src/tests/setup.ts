process.env.NODE_ENV = "test";

process.env.JWT_SECRET =
  "test-only-secret-".repeat(5);

process.env.BCRYPT_ROUNDS = "12";

process.env.CORS_ORIGINS =
  "http://localhost:5173";

process.env.TRUST_PROXY_HOPS = "0";

process.env.DATABASE_URL =
  "postgresql://test:test@localhost:5432/test";