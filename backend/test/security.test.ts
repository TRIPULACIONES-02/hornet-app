import assert from "node:assert/strict";
import { test } from "node:test";
import type { NextFunction, Request, Response } from "express";
import request from "supertest";
import { requireAdmin } from "../src/middlewares/requireAdmin.ts";
import { app } from "./setup.ts";

// Tests de las PROTECCIONES generales de la API (lo que pide la guía de Ciberseguridad).

test("las respuestas llevan cabeceras de seguridad y no dicen que usamos Express", async () => {
  try {
    const response = await request(app).get("/api/ruta-inventada");

    assert.equal(response.headers["x-powered-by"], undefined);
    assert.equal(response.headers["x-content-type-options"], "nosniff");
    // El único sitio externo permitido para imágenes es el de las teselas del mapa
    assert.match(response.headers["content-security-policy"] ?? "", /img-src 'self' data: https:\/\/tile\.openstreetmap\.org/);
  } catch (error) {
    console.error("Error en el test de cabeceras:", (error as Error).message);
    throw error;
  }
});

test("GET /api/docs/ sirve Swagger con la misma política de seguridad que el resto", async () => {
  try {
    const response = await request(app).get("/api/docs/");

    assert.equal(response.status, 200);
    assert.match(response.text, /swagger-ui/);
    // No se desactiva helmet para Swagger: los scripts solo pueden venir de nuestro servidor
    assert.match(response.headers["content-security-policy"] ?? "", /script-src 'self'/);
  } catch (error) {
    console.error("Error en el test de Swagger:", (error as Error).message);
    throw error;
  }
});

test("una ruta que no existe responde 404 con un mensaje", async () => {
  try {
    const response = await request(app).get("/api/ruta-inventada");

    assert.equal(response.status, 404);
    assert.equal(typeof response.body.message, "string");
  } catch (error) {
    console.error("Error en el test de ruta inexistente:", (error as Error).message);
    throw error;
  }
});

test("un JSON mal escrito responde 400 sin enseñar detalles internos", async () => {
  try {
    const response = await request(app)
      .post("/api/ruta-inventada")
      .set("Content-Type", "application/json")
      .send('{"roto":');

    assert.equal(response.status, 400);
    // Ni rutas de archivos ni trazas de error en la respuesta
    assert.doesNotMatch(JSON.stringify(response.body), /\.ts|\.js|at /);
  } catch (error) {
    console.error("Error en el test de JSON roto:", (error as Error).message);
    throw error;
  }
});

test("un cuerpo de más de 10 kB responde 413", async () => {
  try {
    const response = await request(app)
      .post("/api/ruta-inventada")
      .send({ relleno: "x".repeat(11 * 1024) });

    assert.equal(response.status, 413);
  } catch (error) {
    console.error("Error en el test de cuerpo grande:", (error as Error).message);
    throw error;
  }
});

test("la gestión de usuarios exige sesión: sin cookie responde 401", async () => {
  try {
    const list = await request(app).get("/api/users");
    const create = await request(app).post("/api/users").send({ email: "a@b.es", password: "x", role: "admin" });

    assert.equal(list.status, 401);
    assert.equal(create.status, 401);
  } catch (error) {
    console.error("Error en el test de usuarios sin sesión:", (error as Error).message);
    throw error;
  }
});

test("requireAdmin: un vendedor recibe 403 y un admin pasa", () => {
  try {
    let status = 0;
    let passed = false;
    const res = {
      status(code: number) {
        status = code;
        return this;
      },
      json() {
        return this;
      },
    } as unknown as Response;
    const next: NextFunction = () => {
      passed = true;
    };

    const seller = { user: { id: 2, email: "v@e.es", role: "sales", isActive: true } } as Request;
    requireAdmin(seller, res, next);
    assert.equal(status, 403);
    assert.equal(passed, false);

    const admin = { user: { id: 1, email: "a@e.es", role: "admin", isActive: true } } as Request;
    requireAdmin(admin, res, next);
    assert.equal(passed, true);
  } catch (error) {
    console.error("Error en el test de requireAdmin:", (error as Error).message);
    throw error;
  }
});

// Va el último: agota los intentos de login de este proceso
test("el login bloquea con 429 al undécimo intento en 15 minutos (fuerza bruta)", async () => {
  try {
    for (let attempt = 1; attempt <= 10; attempt += 1) {
      const response = await request(app).post("/api/auth/login").send({});
      assert.equal(response.status, 400);
    }
    const blocked = await request(app).post("/api/auth/login").send({});

    assert.equal(blocked.status, 429);
  } catch (error) {
    console.error("Error en el test de fuerza bruta:", (error as Error).message);
    throw error;
  }
});
