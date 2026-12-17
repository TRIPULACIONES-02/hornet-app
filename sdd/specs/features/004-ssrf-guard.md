## Feature 004: Guard anti-SSRF

### Qué necesita el vendedor
Nada visible todavía. Es la protección que necesitará el **escaneo de dominios**: sin ella, alguien podría escribir un "dominio" que apunte a la red interna del servidor y usar la app para atacar por dentro (SSRF).

### Qué se hace
- **Backend:** `src/utils/ssrfGuard.ts` con tres funciones:
  - `normalizeDomain`: limpia el texto y rechaza todo lo que no sea un dominio normal.
  - `isPublicAddress`: dice si una IP es pública (bloquea redes privadas, localhost, 169.254.169.254, IPv6...).
  - `resolvePublicAddresses`: resuelve el dominio y lo rechaza si **alguna** IP no es pública.
- Todavía no lo usa ninguna ruta: el escaneo espera la respuesta de Ciber (C3) sobre qué se puede consultar. Cuando se haga, se añadirán también: conectar contra la IP ya comprobada, sin seguir redirecciones, con tiempo y tamaño máximos.

### Cómo se comprueba
- [x] Tests de `test/ssrfGuard.test.ts`.
