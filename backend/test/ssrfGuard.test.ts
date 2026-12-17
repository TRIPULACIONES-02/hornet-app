import assert from "node:assert/strict";
import { test } from "node:test";
import { isPublicAddress, normalizeDomain, resolvePublicAddresses, type Resolver } from "../src/utils/ssrfGuard.ts";

// Tests del GUARD ANTI-SSRF: el filtro que impedirá usar el escaneo de dominios
// para llegar a direcciones internas. Usan un DNS falso: nunca salen a Internet.

// DNS falso: cada dominio de la tabla "resuelve" a las IPs indicadas
function fakeResolver(entries: Record<string, string[]>): Resolver {
  const table = new Map(Object.entries(entries));
  return async (hostname) => {
    const ips = table.get(hostname);
    if (!ips) throw new Error("ENOTFOUND");
    return ips.map((address) => ({ address }));
  };
}

test("acepta dominios normales y los deja limpios", () => {
  try {
    assert.equal(normalizeDomain("  Empresa.TEST  "), "empresa.test");
    assert.equal(normalizeDomain("sub.empresa-ejemplo.es."), "sub.empresa-ejemplo.es");
  } catch (error) {
    console.error("Error en el test de dominios válidos:", (error as Error).message);
    throw error;
  }
});

test("rechaza todo lo que no es un dominio normal", () => {
  try {
    const invalid = [
      "", // vacío
      "localhost", // sin terminación
      "127.0.0.1", // IP escrita directamente
      "169.254.169.254", // datos internos de la nube
      "::1", // IPv6 de localhost
      "2130706433", // IP escrita como un número
      "0177.0.0.1", // IP en octal
      "0x7f.0.0.1", // IP en hexadecimal
      "127.1", // IP abreviada
      "http://empresa.test", // con protocolo
      "usuario@empresa.test", // con usuario
      "empresa.test:8080", // con puerto
      "empresa.test/admin", // con ruta
      "-empresa.test", // empieza por guion
      "españa.es", // con letras no permitidas (sin convertir)
    ];
    for (const input of invalid) {
      assert.throws(() => normalizeDomain(input), /formato válido/, `debería rechazar ${JSON.stringify(input)}`);
    }
  } catch (error) {
    console.error("Error en el test de dominios no válidos:", (error as Error).message);
    throw error;
  }
});

test("distingue IPs internas de IPs públicas (IPv4 e IPv6)", () => {
  try {
    const internal = [
      "10.0.0.1", "172.16.5.4", "192.168.1.1", "127.0.0.1", "0.0.0.0",
      "169.254.169.254", "100.64.0.1", "224.0.0.1", "255.255.255.255",
      "::1", "::ffff:127.0.0.1", "::ffff:7f00:1", "fd12:3456::1", "fe80::1", "no-es-ip",
    ];
    for (const ip of internal) {
      assert.equal(isPublicAddress(ip), false, `${ip} no debería ser pública`);
    }
    for (const ip of ["8.8.8.8", "1.1.1.1", "2606:4700:4700::1111", "::ffff:8.8.8.8"]) {
      assert.equal(isPublicAddress(ip), true, `${ip} debería ser pública`);
    }
  } catch (error) {
    console.error("Error en el test de IPs:", (error as Error).message);
    throw error;
  }
});

test("rechaza un dominio que resuelve a una IP interna, aunque tenga otra pública", async () => {
  try {
    const resolver = fakeResolver({
      "publica.test": ["93.184.216.34"],
      "privada.test": ["192.168.0.10"],
      "mixta.test": ["93.184.216.34", "10.0.0.5"],
    });

    assert.deepEqual(await resolvePublicAddresses("publica.test", resolver), ["93.184.216.34"]);
    await assert.rejects(resolvePublicAddresses("privada.test", resolver), { status: 422 });
    await assert.rejects(resolvePublicAddresses("mixta.test", resolver), { status: 422 });
    await assert.rejects(resolvePublicAddresses("noexiste.test", resolver), { status: 422 });
  } catch (error) {
    console.error("Error en el test de resolución:", (error as Error).message);
    throw error;
  }
});
