import dns from "node:dns";
import { BlockList, isIP } from "node:net";
import { HttpError } from "./httpError.ts";

// Guard anti-SSRF: todo dominio que escriba un usuario pasa por aquí ANTES de
// hacer cualquier petición de red. Evita que alguien use nuestro servidor para
// llegar a direcciones internas (localhost, la red de Render, 169.254.169.254...).
// Lo usará el escaneo de dominios cuando Ciberseguridad apruebe qué se puede consultar.

// ---------- 1. Validar el texto que escribe el usuario ----------

// Cada parte del dominio: letras, números y guiones (sin guion al principio ni al final)
const labelPattern = /^(?!-)[a-z0-9-]{1,63}(?<!-)$/;
// La terminación (.es, .com...): solo letras, o la forma "xn--" de los dominios con tildes
const tldPattern = /^(?:[a-z]{2,63}|xn--[a-z0-9-]{1,59})$/;

// Devuelve el dominio limpio (minúsculas, sin espacios ni punto final) o lanza un error 400
export function normalizeDomain(input: string): string {
  const invalid = new HttpError(400, "El dominio no tiene un formato válido.");
  const domain = input.trim().toLowerCase().replace(/\.$/, "");

  if (domain.length === 0 || domain.length > 253) throw invalid;
  // Una IP escrita directamente no es un dominio
  if (isIP(domain) !== 0) throw invalid;

  const labels = domain.split(".");
  if (labels.length < 2) throw invalid;
  if (!labels.every((label) => labelPattern.test(label))) throw invalid;

  // Terminación con letras: descarta formas raras de IP como 127.1 o 0x7f.0.0.1
  const tld = labels[labels.length - 1] ?? "";
  if (!tldPattern.test(tld)) throw invalid;

  return domain;
}

// ---------- 2. Saber si una IP es pública ----------

const blocked = new BlockList();
// Rangos privados, locales y reservados de IPv4
blocked.addSubnet("0.0.0.0", 8, "ipv4");
blocked.addSubnet("10.0.0.0", 8, "ipv4");
blocked.addSubnet("100.64.0.0", 10, "ipv4");
blocked.addSubnet("127.0.0.0", 8, "ipv4"); // localhost
blocked.addSubnet("169.254.0.0", 16, "ipv4"); // incluye 169.254.169.254 (datos internos de la nube)
blocked.addSubnet("172.16.0.0", 12, "ipv4");
blocked.addSubnet("192.0.0.0", 24, "ipv4");
blocked.addSubnet("192.0.2.0", 24, "ipv4");
blocked.addSubnet("192.168.0.0", 16, "ipv4");
blocked.addSubnet("198.18.0.0", 15, "ipv4");
blocked.addSubnet("198.51.100.0", 24, "ipv4");
blocked.addSubnet("203.0.113.0", 24, "ipv4");
blocked.addSubnet("224.0.0.0", 3, "ipv4"); // multicast y reservadas (224.0.0.0 - 255.255.255.255)
// Rangos equivalentes de IPv6
blocked.addSubnet("::", 128, "ipv6");
blocked.addSubnet("::1", 128, "ipv6"); // localhost
blocked.addSubnet("64:ff9b::", 96, "ipv6");
blocked.addSubnet("100::", 64, "ipv6");
blocked.addSubnet("2001::", 23, "ipv6");
blocked.addSubnet("2001:db8::", 32, "ipv6");
blocked.addSubnet("2002::", 16, "ipv6");
blocked.addSubnet("fc00::", 7, "ipv6"); // red privada
blocked.addSubnet("fe80::", 10, "ipv6"); // red local
blocked.addSubnet("ff00::", 8, "ipv6"); // multicast

// Convierte "::ffff:127.0.0.1" o "::ffff:7f00:1" (IPv4 dentro de IPv6) en "127.0.0.1"
function unwrapMappedIpv4(ip: string): string | null {
  const dotted = /^::ffff:(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})$/i.exec(ip);
  if (dotted?.[1]) return dotted[1];

  const hex = /^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/i.exec(ip);
  if (hex?.[1] && hex[2]) {
    const high = parseInt(hex[1], 16);
    const low = parseInt(hex[2], 16);
    return [high >> 8, high & 0xff, low >> 8, low & 0xff].join(".");
  }
  return null;
}

// true solo si la IP es pública
export function isPublicAddress(ip: string): boolean {
  const version = isIP(ip);
  if (version === 0) return false;
  if (version === 4) return !blocked.check(ip, "ipv4");

  const mapped = unwrapMappedIpv4(ip);
  if (mapped !== null) return isPublicAddress(mapped);
  // Cualquier otra forma de IPv4 dentro de IPv6 que no sepamos leer: se rechaza
  if (/^::ffff:/i.test(ip)) return false;
  return !blocked.check(ip, "ipv6");
}

// ---------- 3. Resolver el dominio y comprobar TODAS sus IPs ----------

export type Resolver = (hostname: string) => Promise<Array<{ address: string }>>;

// Resolver real (DNS del sistema). Los tests le pasan uno falso para no salir a Internet.
const systemResolver: Resolver = async (hostname) => {
  try {
    return await dns.promises.lookup(hostname, { all: true, verbatim: true });
  } catch (error) {
    throw error;
  }
};

// Si una sola IP del dominio no es pública, se rechaza (422).
// No se le dice al usuario a qué IP resolvió: no damos pistas de la red.
export async function resolvePublicAddresses(
  domain: string,
  resolver: Resolver = systemResolver,
): Promise<string[]> {
  try {
    const cleanDomain = normalizeDomain(domain);

    let addresses: Array<{ address: string }>;
    try {
      addresses = await resolver(cleanDomain);
    } catch {
      throw new HttpError(422, "No se pudo resolver el dominio.");
    }

    if (addresses.length === 0) {
      throw new HttpError(422, "No se pudo resolver el dominio.");
    }
    if (!addresses.every((item) => isPublicAddress(item.address))) {
      throw new HttpError(422, "Ese dominio no se puede analizar.");
    }
    return addresses.map((item) => item.address);
  } catch (error) {
    throw error;
  }
}
