# Tests de los módulos críticos

Se ejecutan con `npm test` dentro de `backend/`. Usan el ejecutor de tests de Node (`node:test`) y `supertest`.
**No necesitan base de datos ni Internet**: comprueban validaciones, permisos y protecciones.
Resultado esperado: `# tests 19` y `# pass 19`.

## `test/auth.test.ts` — Login y sesión
| Test | Qué comprueba | Por qué importa |
|---|---|---|
| login sin datos → 400 | Que el login exige email y contraseña y dice qué falta | Nada llega al controlador sin validar |
| login con email mal escrito → 400 | Que el email se valida y la respuesta no repite lo enviado | Validación y no devolver datos del usuario |
| `/me` sin cookie → 401 | Que sin sesión no se entra | Toda ruta privada exige sesión |
| `/me` con token inventado → 401 | Que un token falso no vale | Nadie puede inventarse una sesión |
| `/me` con token de otra clave → 401 | Que solo valen los tokens firmados con nuestra clave | Si alguien fabrica un token con otra clave, se rechaza |
| `/me` con token sin firma (`none`) → 401 | Que no se aceptan tokens sin firma | Ataque conocido contra JWT |
| `/me` con token caducado → 401 | Que la sesión caduca de verdad | Las sesiones duran 2 horas |

## `test/security.test.ts` — Protecciones generales
| Test | Qué comprueba | Por qué importa |
|---|---|---|
| cabeceras de seguridad | `helmet`: sin `X-Powered-By`, `nosniff` y CSP que solo abre `tile.openstreetmap.org` | Guía de Ciber |
| `/api/docs/` sirve Swagger | Que la página carga y mantiene la CSP de helmet (scripts solo de nuestro servidor) | No se abre ningún hueco de seguridad por la documentación |
| ruta inexistente → 404 | Que responde con un mensaje propio | Formato de error único |
| JSON mal escrito → 400 | Que no se enseñan detalles internos | Errores sin stacktraces |
| cuerpo de más de 10 kB → 413 | Que se rechazan peticiones enormes | Evita tumbar el servidor |
| `/api/users` sin cookie → 401 | Que la gestión de usuarios exige sesión | Toda ruta privada exige sesión |
| `requireAdmin` | Que un vendedor recibe 403 y un admin pasa | Solo un admin gestiona usuarios |
| 11 intentos de login → 429 | El bloqueo por fuerza bruta | Máximo 10 intentos cada 15 minutos |

## `test/ssrfGuard.test.ts` — Guard anti-SSRF
| Test | Qué comprueba | Por qué importa |
|---|---|---|
| acepta dominios normales | Que limpia mayúsculas, espacios y el punto final | El escaneo recibirá lo que escriba el vendedor |
| rechaza lo que no es un dominio | IPs escritas a mano (también en decimal, octal o hexadecimal), `localhost`, protocolo, usuario, puerto, ruta... | Trucos típicos para llegar a direcciones internas |
| distingue IPs internas de públicas | IPv4, IPv6 e IPv4 dentro de IPv6 | Bloquear la red interna y `169.254.169.254` |
| dominio que resuelve a una IP interna | Se rechaza aunque tenga otra IP pública | Un dominio puede apuntar a una IP interna |
