import assert from "node:assert/strict";
import { test } from "node:test";
import jwt from "jsonwebtoken";
import request from "supertest";
import { app, testJwtSecret } from "./setup.ts";

// Tests del LOGIN y de la SESIÓN. No necesitan base de datos:
// comprueban las validaciones y que sin una sesión válida no se entra.

test("login sin datos responde 400 con el error de cada campo", async () => {
  try {
    const response = await request(app).post("/api/auth/login").send({});

    assert.equal(response.status, 400);
    const fields = response.body.errors.map((item: { field: string }) => item.field);
    assert.deepEqual(fields, ["email", "password"]);
  } catch (error) {
    console.error("Error en el test de login vacío:", (error as Error).message);
    throw error;
  }
});

test("login con un email mal escrito responde 400 sin repetir lo que se envió", async () => {
  try {
    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: "esto-no-es-un-email", password: "loquesea" });

    assert.equal(response.status, 400);
    assert.equal(response.body.errors[0].field, "email");
    assert.doesNotMatch(JSON.stringify(response.body), /esto-no-es-un-email/);
  } catch (error) {
    console.error("Error en el test de email no válido:", (error as Error).message);
    throw error;
  }
});

test("/api/auth/me sin cookie de sesión responde 401", async () => {
  try {
    const response = await request(app).get("/api/auth/me");

    assert.equal(response.status, 401);
  } catch (error) {
    console.error("Error en el test de /me sin sesión:", (error as Error).message);
    throw error;
  }
});

test("/api/auth/me con un token inventado responde 401", async () => {
  try {
    const response = await request(app).get("/api/auth/me").set("Cookie", "token=token.inventado.falso");

    assert.equal(response.status, 401);
  } catch (error) {
    console.error("Error en el test de token inventado:", (error as Error).message);
    throw error;
  }
});

test("/api/auth/me con un token firmado con OTRA clave responde 401", async () => {
  try {
    const token = jwt.sign({ id: 1, role: "admin" }, "otra-clave-distinta-de-al-menos-32-caracteres");
    const response = await request(app).get("/api/auth/me").set("Cookie", `token=${token}`);

    assert.equal(response.status, 401);
  } catch (error) {
    console.error("Error en el test de token con otra clave:", (error as Error).message);
    throw error;
  }
});

test("/api/auth/me con un token SIN firma (algoritmo none) responde 401", async () => {
  try {
    const token = jwt.sign({ id: 1, role: "admin" }, "", { algorithm: "none" });
    const response = await request(app).get("/api/auth/me").set("Cookie", `token=${token}`);

    assert.equal(response.status, 401);
  } catch (error) {
    console.error("Error en el test de token sin firma:", (error as Error).message);
    throw error;
  }
});

test("/api/auth/me con un token caducado responde 401", async () => {
  try {
    const expired = Math.floor(Date.now() / 1000) - 60;
    const token = jwt.sign({ id: 1, role: "admin", exp: expired }, testJwtSecret ?? "");
    const response = await request(app).get("/api/auth/me").set("Cookie", `token=${token}`);

    assert.equal(response.status, 401);
  } catch (error) {
    console.error("Error en el test de token caducado:", (error as Error).message);
    throw error;
  }
});
