<p align="center">
  <img src="docs/banner.png" alt="Aero" width="100%">
</p>

# Aero

Aplicación gratuita, privada y sin publicidad para acompañar a personas que quieren dejar el consumo de pornografía: ayuda inmediata ante impulsos, programa guiado de 30 días, diario, progreso y herramientas de prevención.

> **Proyecto privado.** Código propiedad de Pekits. No publicar el repositorio, el código ni compilaciones de desarrollo. Ver [LICENSE](LICENSE).

## Principios

- **Local primero:** todo funciona sin cuenta y sin conexión. La cuenta y la sincronización son opcionales.
- **Privacidad por diseño:** los datos personales se cifran en el dispositivo; a la nube solo llegan datos cifrados de extremo a extremo.
- **Sin culpa:** una recaída es aprendizaje, no la pérdida del progreso.
- **Gratis:** sin suscripciones ni anuncios. Donaciones opcionales (Ko-fi).

## Estado

| Sprint | Contenido | Estado |
|---|---|---|
| 0 | Auditoría ([informe](docs/auditoria/sprint-0.md)) | Hecho |
| 1 | Base de datos local cifrada, repositorios y migración ([informe](docs/sprints/sprint-1.md)) | Hecho (falta prueba en dispositivo) |
| 2 | Seguridad: PIN, biometría, protección de pantalla, núcleo criptográfico ([informe](docs/sprints/sprint-2.md)) | Hecho (falta prueba en dispositivo) |
| 3 | Cuentas opcionales y backend Supabase ([informe](docs/sprints/sprint-3.md)) | Hecho (falta tu proyecto de Supabase) |
| 4 | Sincronización cifrada | Pendiente |
| 5 | Mejoras funcionales | Pendiente |
| 6 | Diseño y accesibilidad | Pendiente |
| 7 | Pruebas y auditoría de seguridad | Pendiente |
| 8 | Publicación en Google Play | Pendiente |

Plataformas: **Android** primero, iOS preparado para más adelante. No hay versión web para usuarios.

## Tecnología

Expo SDK 58 · React Native 0.88 · Expo Router (pila y pestañas JS) · TypeScript estricto · Reanimated 4.

```
src/app/         pantallas (Expo Router)
src/components/  componentes de interfaz y minijuego
src/data/        base de datos local cifrada, esquema, migraciones y repositorios
src/security/    PIN, biometría, bloqueo, protección de pantalla y criptografía
src/cloud/       cuenta opcional (Supabase) y sesión cifrada
supabase/        esquema del servidor, seguridad por usuario (RLS) y sus pruebas
src/program/     contenido del programa de 30 días (es / en)
src/i18n/        textos de la interfaz (es / en)
src/theme/       paleta, tipografía y modo oscuro
src/store/       estado de la interfaz
```

## Desarrollo

```bash
npm install
npm test                  # pruebas automáticas de la app
npm run test:db           # pruebas de seguridad del servidor (Postgres local)
npm run typecheck         # comprobación de tipos
npx expo run:android      # compilación nativa local (requiere Android SDK)
npm run build:apk         # APK con EAS (cuenta de Expo del propietario)
```

`npm run build:preview` genera una compilación web **solo para pruebas internas** de pantallas. No se publica.

Identificador de la app: `cl.pekits.aero`.
