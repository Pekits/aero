# Aero

App móvil (iOS y Android) para dejar la adicción a la pornografía. Combina acompañamiento en la recuperación con una guía para bloquear contenido para adultos en el propio sistema del teléfono. Interfaz en español e inglés.

Hecha con **Expo SDK 58**, React Native y Expo Router.

## Funciones

| Pestaña / pantalla | Qué hace |
| --- | --- |
| **Inicio** | Contador de racha en tiempo real (días y hh:mm:ss), progreso hacia la próxima meta, una frase motivadora distinta cada día y tus motivos. |
| **🆘 Tengo un impulso** | Respiración guiada animada (4 s inhalar, 4 s mantener, 6 s exhalar), cuenta atrás de 10 minutos, tus motivos, acciones inmediatas y botones para llamar o escribir a tu compañero de confianza. Al superarlo te lleva a registrar cómo fue. |
| **Diario** | Registro de impulsos con intensidad (1–5), detonantes, notas y resultado (superado o recaída). Mantén pulsado un registro para borrarlo. |
| **Bloqueo** | Guía paso a paso para activar un filtro de contenido para adultos a nivel de sistema (más abajo) y datos del compañero de confianza. |
| **Progreso** | Racha actual y mejor racha, impulsos superados, recaídas, tasa de éxito, logros (1 día → 1 año), detonantes más frecuentes y franjas horarias de riesgo. |
| **Ajustes** | Idioma (sistema, español o inglés), recordatorio diario, editar motivos, ayuda profesional, privacidad y borrado de datos. |
| **Recaída** | Mensaje sin culpa, registro de qué la provocó y qué harás distinto, y reinicio del contador. La mejor racha y los logros se conservan. |

**Privacidad:** todo se guarda solo en el teléfono (AsyncStorage). No hay cuentas, servidores, analítica ni anuncios.

## Cómo probarla en tu móvil

Necesitas [Node.js](https://nodejs.org) 20 o superior y la app **Expo Go** en tu teléfono.

```bash
npm ci
npx expo start
```

Escanea el código QR con la cámara (iPhone) o con Expo Go (Android). El teléfono y el ordenador tienen que estar en la misma red Wi‑Fi.

Otros comandos:

```bash
npm run typecheck   # comprobación de tipos
npm test            # pruebas de la lógica de rachas y estadísticas
```

## Cómo funciona el bloqueo

La versión actual no necesita código nativo propio: guía a la persona para activar filtros que ya trae el sistema operativo. Así funcionan en todas las apps y navegadores, aunque Aero esté cerrada.

- **Android (9 o superior):** *DNS privado* con un proveedor que filtra contenido para adultos. La app permite elegir el proveedor, copiar su dirección y abrir los ajustes de red.
  - Cloudflare Family: `family.cloudflare-dns.com`
  - CleanBrowsing Adult: `adult-filter-dns.cleanbrowsing.org`
- **iPhone:** *Tiempo de uso › Restricciones de contenido › Contenido web › Limitar sitios web para adultos*, protegido con un código que guarda el compañero de confianza.

El estado "configurado" lo marca la persona; la app no puede comprobarlo sin código nativo.

### Hoja de ruta: filtro integrado (fase 2)

Para que el bloqueo funcione dentro de la propia app hace falta código nativo, así que dejará de funcionar en Expo Go y habrá que usar un *development build* (`npx expo run:android` / `eas build --profile development`):

1. **Android – VPN local con filtro DNS.** Un módulo de Expo en Kotlin con `VpnService` que solo intercepta las consultas DNS y bloquea dominios de una lista (no envía tráfico fuera del teléfono). Google Play exige declarar el uso de `VpnService` y explicar su finalidad en la ficha.
2. **iOS – Screen Time API.** `FamilyControls` + `ManagedSettings` para bloquear webs y apps desde Aero. Apple debe aprobar el permiso *Family Controls (Distribution)* para la cuenta de desarrollador antes de publicar.
3. **Bloqueo protegido:** código o espera obligatoria para desactivar el filtro, gestionado por el compañero de confianza.

## Estructura

```
src/
  app/                 Pantallas (Expo Router)
    (tabs)/            Inicio, Diario, Bloqueo, Progreso, Ajustes
    onboarding.tsx     Bienvenida en 4 pasos
    sos.tsx            Pantalla de emergencia
    urge.tsx           Registrar impulso
    relapse.tsx        Registrar recaída
  components/          Componentes de interfaz reutilizables
  i18n/                Textos en español (es.ts) e inglés (en.ts)
  lib/                 Lógica pura (rachas, estadísticas), tipos y notificaciones
  state/AppState.tsx   Estado global y guardado en el dispositivo
```

Para añadir o cambiar textos, edita `src/i18n/es.ts` y `src/i18n/en.ts`: TypeScript avisa si falta alguna clave en inglés.

## Publicar en las tiendas

Con [EAS](https://docs.expo.dev/eas/): `npx eas-cli@latest build` y `npx eas-cli@latest submit`. Antes, añade `ios.bundleIdentifier` y `android.package` en `app.json`, y sustituye los iconos de `assets/`. Las apps sobre salud y conductas compulsivas deben dejar claro en la ficha que no sustituyen la ayuda profesional.
