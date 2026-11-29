import "dotenv/config";

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  port: Number(process.env.PORT ?? 4000),
  frontendUrl: process.env.FRONTEND_URL ?? "http://localhost:5173",

  db: {
    host: process.env.DB_HOST ?? "localhost",
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? "root",
    password: process.env.DB_PASSWORD ?? "",
    database: process.env.DB_NAME ?? "anvil",
  },

  jwt: {
    // Only enforced when the server actually boots, not at import time,
    // so tooling (e.g. running just the schema init script) doesn't
    // need a secret set.
    get secret() {
      return required("JWT_SECRET");
    },
    expiresIn: process.env.JWT_EXPIRES_IN ?? "7d",
  },
};
