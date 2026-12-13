import express from "express";
import { Server } from "node:http";
import { AddressInfo } from "node:net";
import jwt from "jsonwebtoken";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { authRouter } from "./auth.routes";

// Reemplaza la base de datos por una lista en memoria
const users = vi.hoisted(() => [] as any[]);
vi.mock("../services/user.service", () => ({
  userServices: {
    create: async (user: object) => {
      const saved = { ...user, _id: "507f1f77bcf86cd799439011" };
      users.push(saved);
      return saved;
    },
    findByEmail: async (email: string) => users.find((u) => u.email === email) ?? null,
    findByEmailWithPassword: async (email: string) => users.find((u) => u.email === email) ?? null,
    findById: async (id: string) => users.find((u) => u._id === id) ?? null,
  },
}));

const newUser = {
  name: "Ana",
  lastname: "Pérez",
  email: " Ana@Mail.com ",
  phone: "11 2233-4455",
  password: "clave1234",
};

let server: Server;
let url: string;

const post = (path: string, body: object) =>
  fetch(`${url}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

const getMe = (token: string) =>
  fetch(`${url}/me`, { headers: { Authorization: `Bearer ${token}` } });

beforeAll(async () => {
  process.env.JWT_SECRET = "secreto-de-prueba";
  const app = express();
  app.use(express.json());
  app.use("/auth", authRouter);
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  url = `http://localhost:${(server.address() as AddressInfo).port}/auth`;
});

afterAll(() => {
  server.close();
});

describe("auth", () => {
  it("valida los campos del registro", async () => {
    const response = await post("/register", {});
    const body = (await response.json()) as { errors: { path: string }[] };
    expect(response.status).toBe(400);
    expect(body.errors.map((e) => e.path)).toEqual(["name", "lastname", "email", "phone", "password"]);
  });

  it("registra con la contraseña hasheada y sin devolverla", async () => {
    const response = await post("/register", newUser);
    expect(response.status).toBe(201);
    expect(await response.text()).not.toContain("password");
    expect(users[0].email).toBe("ana@mail.com");
    expect(users[0].password).toMatch(/^\$2/);
  });

  it("no permite correos repetidos", async () => {
    expect((await post("/register", newUser)).status).toBe(409);
  });

  it("devuelve un JWT con vencimiento que sirve en la ruta privada", async () => {
    const response = await post("/login", { email: "ana@mail.com", password: "clave1234" });
    const { token } = (await response.json()) as { token: string };
    const payload = jwt.decode(token) as { exp: number };
    expect(response.status).toBe(200);
    expect(payload.exp).toBeGreaterThan(Date.now() / 1000);
    expect((await getMe(token)).status).toBe(200);
  });

  it("rechaza tokens inválidos o vencidos", async () => {
    const expired = jwt.sign({ id: users[0]._id }, "secreto-de-prueba", { expiresIn: -10 });
    expect((await getMe("cualquiera")).status).toBe(401);
    expect((await getMe(expired)).status).toBe(401);
  });

  it("limita los intentos fallidos de login", async () => {
    const wrong = { email: "ana@mail.com", password: "incorrecta" };
    for (let i = 0; i < 5; i++) {
      expect((await post("/login", wrong)).status).toBe(401);
    }
    expect((await post("/login", wrong)).status).toBe(429);
  });
});
