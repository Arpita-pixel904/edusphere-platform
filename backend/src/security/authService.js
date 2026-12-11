import crypto from "node:crypto";

const JWT_SECRET = process.env.JWT_SECRET || "edusphere-dev-jwt-secret-2026";
const TOKEN_TTL_SECONDS = 60 * 60 * 8;

function base64UrlEncode(input) {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecode(input) {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  return Buffer.from(padded, "base64").toString("utf8");
}

export function hashPassword(plainPassword) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(plainPassword, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(plainPassword, storedHash) {
  const [salt, key] = String(storedHash).split(":");
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(plainPassword, salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function signJwt(payload) {
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const now = Math.floor(Date.now() / 1000);
  const body = base64UrlEncode(
    JSON.stringify({
      ...payload,
      iat: now,
      exp: now + TOKEN_TTL_SECONDS
    })
  );
  const signature = crypto
    .createHmac("sha256", JWT_SECRET)
    .update(`${header}.${body}`)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  return `${header}.${body}.${signature}`;
}

export function verifyJwt(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [header, body, signature] = parts;
  const expectedSig = crypto
    .createHmac("sha256", JWT_SECRET)
    .update(`${header}.${body}`)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  if (signature !== expectedSig) return null;

  try {
    const claims = JSON.parse(base64UrlDecode(body));
    const now = Math.floor(Date.now() / 1000);
    if (claims.exp && claims.exp < now) return null;
    return claims;
  } catch {
    return null;
  }
}

const seedUsers = [
  {
    id: "usr-learner-01",
    name: "Arpita Gupta",
    email: "arpita@edusphere.io",
    role: "learner",
    passwordHash: hashPassword("Learner@123")
  },
  {
    id: "usr-instructor-01",
    name: "Dr. Meera Kulkarni",
    email: "meera@edusphere.io",
    role: "instructor",
    passwordHash: hashPassword("Instructor@123")
  },
  {
    id: "usr-admin-01",
    name: "Platform Admin",
    email: "admin@edusphere.io",
    role: "admin",
    passwordHash: hashPassword("Admin@123")
  }
];

export const userStore = {
  users: structuredClone(seedUsers)
};

export function resetUsers() {
  userStore.users = structuredClone(seedUsers);
}