# Aero — Sprint 0: Auditoría técnica

Fecha: 1 de diciembre de 2026 · Rama: `ccr-75c24cf2-m57gme` (commit `46f404a`) · Versión: 0.4.0

Alcance: todo el código del repositorio (57 archivos versionados, unas 5 800 líneas en `src/`, `scripts/` y configuración). No se modificó código durante la auditoría.

---

## 0. Hallazgo urgente: el repositorio es público

El plan exige un **proyecto privado sin publicar código**. Hoy:

| Elemento | Estado actual | Conflicto con el plan |
|---|---|---|
| Repositorio `pekits/aero` | **Público** (confirmado por la API de GitHub) | Todo el código y su historial son visibles. |
| Pull request #1 | Abierta y pública | Expone el código de las fases 1 y 2. |
| `.github/workflows/pages.yml` | Publicaría la web en `pekits.github.io/aero` al fusionar | Publicación no deseada. |
| `LICENSE` (MIT) | Permite a cualquiera reutilizar el código | Incoherente con un proyecto privado. |
| `docs/perfil-github/` | README de perfil que enlaza al repo | Mostraría un repo privado (enlaces rotos para otros). |
| Vista previa en claude.ai | Compartida como «cualquiera con el enlace» | Contiene la app compilada. |

**Recomendación:** cambiar el repositorio a privado (Settings › General › Danger Zone › Change visibility). No fusionar la PR #1 hasta decidir qué hacer con Pages, la licencia y el perfil. Nota: lo ya publicado pudo ser copiado; hacerlo privado protege desde ahora en adelante. GitHub Pages en repositorios privados requiere un plan de pago.

---

## 1. Arquitectura y tecnologías

| Capa | Implementación actual |
|---|---|
| Framework | Expo SDK 58.1, React Native 0.88.1, React 19.3, TypeScript 6.0 (modo `strict`) |
| Navegación | Expo Router 58 con **pila JS** (`expo-router/js-stack`) y **pestañas JS** (`expo-router/js-tabs`); rutas en `src/app/` |
| Estado | Un único `StoreProvider` (React Context) con todo el estado en un objeto (`src/store/index.tsx`) |
| Persistencia | El objeto completo se guarda como **un JSON** (`aero:state:v1`) en AsyncStorage (nativo) o `localStorage` (web), con escritura diferida de 250 ms |
| Tema | `ThemeProvider` + `makeStyles` con paleta clara y oscura (`src/theme/`) |
| i18n | Diccionarios propios es/en (`src/i18n/`, `src/program/`) con plurales e interpolación |
| Animación | Reanimated 4 + Worklets; transiciones propias en `src/lib/transitions.ts` |
| Nativo | Haptics, notificaciones locales (recordatorio), portapapeles, blur, localización |
| Backend | **Ninguno**. Sin red salvo enlaces externos (Ko-fi, GitHub, `tel:`/`sms:`) |
| Autenticación | **No existe** |
| Pruebas | **No existen** (ni unitarias, ni de componentes, ni E2E automatizadas en el repo) |
| Lint | **No configurado** (`expo lint` no se ha ejecutado) |
| Build | Web: `scripts/build-preview.mjs`, `scripts/build-pages.mjs`. Android: perfil `apk` en `eas.json` (nunca ejecutado) |

Estructura actual razonable y pequeña, sin código muerto relevante. **No hay capa de repositorios ni de servicios**: las pantallas leen y escriben directamente el estado global.

---

## 2. Funcionalidades existentes

| Módulo | Qué hace hoy | Estado |
|---|---|---|
| Bienvenida | 4 pasos: bienvenida, privacidad, días que llevas, motivos | Completo |
| Hoy | Contador con anillo de meta, «Tengo un impulso», registrar impulso, respirar, lección del día, frase diaria, motivos, enlace de recaída | Completo |
| SOS | Respiración 4·4·6, «La ola» (10 min), minijuego Constelación, motivos, carta del día 29, acciones rápidas, llamar/escribir a la persona de confianza, «Superé el impulso» | Completo |
| Registro de impulso | Intensidad 1–5, desencadenantes, resultado, nota | Completo |
| Recaída | Mensaje sin culpa, racha anterior, desencadenantes, nota, reinicio del contador | Completo |
| Programa | 30 lecciones (4 etapas) es/en, idea clave, práctica, reflexión con autoguardado, desbloqueo secuencial | Completo |
| Diario | Lista agrupada por día, intensidad, etiquetas, borrar con confirmación | Parcial (no se puede editar un registro) |
| Progreso | Racha actual/mejor, 4 métricas, últimos 14 días, desencadenantes, franja horaria con sugerencia, metas | Parcial (sin vista semanal/mensual ni calendario) |
| Escudo | Guía DNS privado (Android) y Tiempo de uso (iPhone), copiar dirección, persona de confianza, consejos | Completo (el bloqueo integrado no existe) |
| Ajustes | Apariencia, idioma, recordatorio, apoyo (Ko-fi/GitHub), motivos, ayuda profesional, privacidad, borrar datos | Completo |

## 3. Funcionalidades del plan que faltan o están incompletas

- Cuenta opcional, sincronización y cifrado: **no existen**.
- PIN, biometría y bloqueo automático: **no existen**.
- Objetivos personales (hoy solo hay «motivos»).
- Registro emocional independiente (las emociones están mezcladas con los desencadenantes).
- Calendario de progreso y estadísticas semanales/mensuales.
- Plan personal de prevención como herramienta (hoy es solo el texto de la reflexión de la lección 28).
- Actividades alternativas personalizables (la lista del SOS es fija).
- Evaluación inicial y final del programa.
- Edición de registros del diario.
- Notificaciones discretas configurables (el texto actual ya es neutro, pero no es configurable).

## 4. Errores y defectos detectados

| # | Severidad | Descripción |
|---|---|---|
| E1 | Media | **Inicio se vuelve a dibujar entero cada segundo** (`useNow(1000)` en `src/app/(tabs)/index.tsx`) para actualizar el reloj. Gasto de batería innecesario; el reloj debería ser un componente aislado. |
| E2 | Media | Notificaciones: no hay `setNotificationHandler` (en primer plano no se muestran) ni canal de Android configurado. **El recordatorio nunca se ha probado en un dispositivo.** |
| E3 | Media | **Contraste insuficiente (WCAG AA)**: texto secundario `inkFaint` en modo claro 2,71:1 (mínimo 4,5:1); texto de ejemplo en campos `inkGhost` 1,64:1. Botones blancos sobre naranja (3,09:1) y verde (3,25:1) solo valen para texto grande. |
| E4 | Baja | Textos fuera de la traducción: «Cerrar», «Atrás» (etiquetas de accesibilidad) y la pantalla de error. |
| E5 | Baja | Vista previa web: recargar en una ruta interna muestra «no encontrado» (solo afecta al artefacto de vista previa, no a la app). |
| E6 | Baja | Tras una recaída el contador grande vuelve a 0 en Inicio; el total acumulado solo aparece en Progreso. El plan pide no presentar la recaída como pérdida de todo. |
| E7 | Baja | Persistencia: si dos escrituras ocurren durante el cierre de la app, puede perderse el último cambio (escritura diferida de 250 ms sin vaciado al pasar a segundo plano). |

## 5. Código duplicado

- Selector de desencadenantes repetido en `urge.tsx` y `relapse.tsx` → extraer componente.
- Lista de motivos con añadir/borrar en `onboarding.tsx` y `settings.tsx` → extraer componente.
- Estilos de «fila con icono» y «tarjeta de ajuste» repetidos en `settings.tsx`.
- Duplicación aceptable y deliberada: contenido es/en del programa (dos diccionarios con la misma forma, comprobada por TypeScript).

## 6. Riesgos de seguridad y privacidad

| # | Riesgo | Detalle | Prioridad |
|---|---|---|---|
| S1 | **Datos en texto plano en el dispositivo** | Diario, notas, reflexiones, motivos, carta y teléfono de la persona de confianza se guardan sin cifrar en AsyncStorage/`localStorage`. | Crítica |
| S2 | **Copia de seguridad del sistema** | Android hace copia automática (`allowBackup` no está desactivado): los datos sin cifrar pueden acabar en la copia de Google. | Alta |
| S3 | **Capturas y vista de recientes** | Sin protección (`FLAG_SECURE` en Android, ocultar contenido en el selector de apps de iOS). | Alta |
| S4 | Sin bloqueo de acceso | Cualquiera con el móvil desbloqueado abre Aero y lee el diario. | Alta |
| S5 | Repositorio y vista previa públicos | Ver sección 0. | Alta |
| S6 | Web | `localStorage` no se puede proteger con claves del sistema. Una versión web no puede cumplir el mismo nivel de seguridad que la app nativa. | Media |
| S7 | Dependencias | `npm audit`: 3 avisos moderados (minimatch → `@expo/fingerprint`, herramienta de compilación, no llega a la app). Sin avisos altos ni críticos. | Baja |
| S8 | Mensaje SMS | El texto prellenado a la persona de confianza menciona «un impulso». Es intencionado, pero debería poder personalizarse. | Baja |

Aspectos correctos: sin `console.log` en el código, sin claves ni credenciales, sin analíticas ni terceros, enlaces externos solo por acción del usuario.

## 7. Dependencias

Todas en la línea compatible con Expo SDK 58. Actualizaciones de parche disponibles (sin urgencia): `react-dom` 19.3.1, `react-native-reanimated` 4.8.0, `react-native-svg` 15.16.2, `react-native-worklets` 0.13.2. **No** conviene subir AsyncStorage 3.x, gesture-handler 3.5 ni TypeScript 7 sin que Expo lo indique.

Nota de entorno: `expo install` y `expo-doctor` necesitan acceder a servidores de Expo que están bloqueados en este entorno; las versiones se fijaron con la lista oficial incluida en el paquete `expo`.

## 8. Compatibilidad Android / iOS

- El código usa APIs multiplataforma y no tiene nada exclusivo de web en las pantallas (los ajustes web están protegidos con `Platform.OS`).
- **Nunca se ha compilado ni ejecutado en Android ni iOS.** Todas las pruebas hasta ahora se hicieron en navegador. Riesgos a verificar en dispositivo: pila JS con gestos, rendimiento de Reanimated 4 en gama baja, notificaciones, teclado en formularios.
- Este entorno no puede ejecutar un emulador (sin virtualización) ni tiene el SDK de Android. Para compilar: EAS Build (cuenta gratuita de Expo) y pruebas en tu teléfono.
- Identificador `app.aero.recovery` es provisional; para Google Play conviene uno propio y definitivo (p. ej. `cl.pekits.aero`). **Se fija una vez y no se puede cambiar después de publicar.**

## 9. Cambios de arquitectura recomendados (con justificación)

1. **Base de datos local SQLite cifrada** (`expo-sqlite` con SQLCipher) en lugar de un único JSON.
   *Por qué:* cifra todo en reposo (S1), permite registros individuales con `id`, `updated_at`, `version` y borrado lógico, que la sincronización necesita, y evita reescribir todo el estado en cada cambio (E7). *Coste:* migración de datos (sección 8 del plan) y SQLCipher solo funciona en compilación nativa (no en Expo Go ni en web).
2. **Capa de repositorios y servicios** (`src/data/`) entre pantallas y almacenamiento, para que la sincronización sea independiente de la interfaz.
3. **Cifrado de extremo a extremo para la nube** con una clave de datos aleatoria por usuario, protegida por: (a) el almacén seguro del sistema (`expo-secure-store`: Keystore/Keychain) y (b) un **código de recuperación** que el usuario guarda. El PIN y la biometría solo desbloquean el acceso local a esa clave. Biblioteca propuesta: `@noble/ciphers` y `@noble/hashes` (auditadas, sin dependencias, funcionan en RN).
4. **Supabase** (Auth + Postgres con Row Level Security) guardando solo bloques cifrados. A documentar antes de instalar: en el plan gratuito el proyecto **se pausa tras 7 días sin actividad** y tiene límites de uso; la clave pública (`anon`) va en la app, la de servicio nunca.
5. **Protección del sistema**: desactivar `allowBackup`, `expo-screen-capture` para capturas y recientes, `expo-local-authentication` para biometría.
6. **Pruebas**: `jest-expo` + Testing Library para lógica, cifrado, migración y sincronización; pruebas manuales en dispositivo con lista de comprobación.
7. **Web**: no puede ofrecer el mismo nivel de seguridad (S6). Recomiendo mantenerla solo como demo sin datos reales, o abandonarla.

No se recomienda reescribir la app: interfaz, navegación, tema, contenido y componentes se conservan. El cambio se concentra en almacenamiento, seguridad y sincronización.

## 10. Decisiones pendientes del propietario

1. Visibilidad del repositorio y destino de la PR #1, GitHub Pages, licencia MIT y README de perfil.
2. Versión web: demo sin datos o eliminarla.
3. Base de datos local: SQLite cifrada (recomendado) o mantener JSON cifrado.
4. Identificador definitivo de la app para Google Play.
5. Cuenta de Supabase y cuenta de Expo (EAS) a nombre del propietario.
6. Recuperación: aceptar que, con cifrado de extremo a extremo, sin el código de recuperación **nadie** (ni tú) puede recuperar los datos de un usuario que pierda su dispositivo.

## 11. Propuesta de siguiente paso (Sprint 1)

Sin tocar la interfaz: crear `src/data/` (esquema SQLite versionado, repositorios, migración desde el JSON actual con copia previa y verificación), pruebas automáticas de la migración, y reloj aislado (E1). Requiere decidir los puntos 2 y 3.
