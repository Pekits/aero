# Sprint 1 — Base de datos local, repositorios y migración

Estado: **completado en código y pruebas automáticas**. Pendiente: verificación en un dispositivo Android real (ver lista al final).

## Qué cambió

| Antes | Ahora |
|---|---|
| Todo el estado en un único JSON sin cifrar (AsyncStorage) | Base de datos SQLite **cifrada con SQLCipher** en Android/iOS |
| Se reescribía todo el estado en cada cambio (250 ms diferido) | Cada acción guarda solo lo que cambió, en **una transacción**, mediante una cola ordenada |
| Sin identificadores estables ni fechas de modificación | Cada registro tiene `id`, `created_at`, `updated_at` y `deleted_at` (borrado lógico), listo para sincronizar |
| Sin versiones de esquema | Migraciones versionadas (`PRAGMA user_version`) |
| Copia automática de Android activada | `allowBackup: false` |
| Inicio se redibujaba entero cada segundo | Solo el reloj se actualiza cada segundo; el resto cada 30 s |

### Archivos nuevos (`src/data/`)

- `types.ts`: tipos del dominio y operaciones de cambio (`Op`).
- `db.ts`: interfaz SQL mínima (la app usa expo-sqlite; las pruebas, SQLite de Node).
- `schema.ts`: esquema versionado (v1): `settings`, `journal_entries`, `streaks`, `reasons`, `lesson_progress`, `legacy_backups`.
- `repositories.ts`: acceso a datos por tipo, carga del estado y aplicación atómica de cambios.
- `legacy.ts`: validación e importación de los datos de versiones anteriores.
- `bootstrap.ts`: arranque (migraciones → importación → carga).
- `persistence.ts`: backend SQLite y backend JSON (solo banco de pruebas web y respaldo de emergencia).
- `keys.ts`: clave de 256 bits generada con el generador seguro del sistema y guardada en Android Keystore / iOS Keychain (`AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY`: nunca sale del dispositivo).
- `open.native.ts` / `open.ts`: apertura en móvil (SQLCipher) y en el banco de pruebas web.

Las pantallas no cambiaron: siguen usando las mismas acciones del `store`.

## Migración de datos existentes

1. Si existe el JSON antiguo, se **valida** (registros inválidos se descartan y se cuentan).
2. Se guarda una **copia completa** del JSON original dentro de la base cifrada (`legacy_backups`).
3. Se importan todos los datos en **una sola transacción**.
4. Se **vuelven a leer y se comparan** con lo esperado.
5. Solo si todo coincide se marca como migrado y **después** se borra el JSON antiguo sin cifrar.

Si algo falla en cualquier paso, la transacción se deshace, el JSON antiguo queda intacto y se reintenta en el siguiente arranque. Si la base de datos no puede abrirse, la app sigue funcionando con el formato anterior (no se pierde nada).

## Pruebas ejecutadas

`npm test` → **18 pruebas, 18 superadas** (3 suites), con un motor SQLite real (el integrado en Node), no simulado:

- Esquema: creación, idempotencia, rechazo de bases de versiones futuras, restricciones (intensidad 1–5, días 1–30).
- Repositorios: orden y borrado lógico del diario, filtrado de valores desconocidos, motivos que conservan sus ids, lecciones (borrador → completada, la fecha de finalización no cambia), ajustes, atomicidad de lotes (si un cambio falla, no se guarda ninguno), recaída, borrado total.
- Migración: importación completa de un JSON real de la versión 0.4, copia de respaldo, borrado del JSON solo tras verificar, no se repite, **fallo a mitad → nada escrito y JSON conservado**, instalación nueva.

Comprobación de que las pruebas detectan errores: se rompió a propósito la importación de lecciones y 3 pruebas fallaron (la verificación interna detectó la diferencia y deshizo todo). Se restauró el código.

Otras comprobaciones:

- `npx tsc --noEmit`: sin errores.
- `npx expo export -p android`: el paquete de Android compila (Hermes) e incluye la ruta cifrada (`PRAGMA key`, clave en almacén seguro) y no el código del banco web.
- Banco de pruebas web: recorrido completo de pantallas sin errores; tras recargar la página se conservan diario, recaída, motivos y lección.

## Limitaciones conocidas

- **No se ha ejecutado en un dispositivo.** Este entorno no tiene emulador. SQLCipher solo funciona en una compilación nativa (no en Expo Go). En Expo Go la base funciona pero **sin cifrar** (`encrypted: false` en `storage`).
- El JSON de respaldo dentro de la base cifrada se conserva; se decidirá cuándo eliminarlo en el Sprint 7.
- `node:sqlite` muestra un aviso de «experimental» al ejecutar las pruebas; no afecta a la app.

## Lista de comprobación en dispositivo (Android)

Con una compilación de desarrollo (EAS `development` o `apk`):

1. Instalar la versión **0.4** (actual) → completar bienvenida, registrar 2 impulsos, una recaída, completar la lección 1 con reflexión.
2. Instalar encima la nueva versión → abrir → comprobar que **todo sigue ahí** (Inicio, Diario, Programa, Progreso).
3. Cerrar la app a la fuerza, volver a abrir → los datos siguen.
4. Registrar un impulso y cerrar la app **inmediatamente** → al abrir, el registro está.
5. Ajustes › Borrar todos los datos → vuelve a la bienvenida y no queda nada.
6. (Técnico) Extraer el archivo `aero-*.db` con `adb` y comprobar que **no se puede abrir** con un lector SQLite normal (está cifrado).
