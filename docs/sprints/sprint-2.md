# Sprint 2 — Seguridad: cifrado, claves, PIN y biometría

Estado: **completado en código y pruebas automáticas**. Pendiente: verificación en dispositivo (biometría, bloqueo de capturas y vista de recientes solo existen en el teléfono).

## Qué se añadió

### Bloqueo de la app (opcional)
- **PIN de 4 a 6 dígitos.** Se guarda solo un *hash* scrypt con sal aleatoria, en Android Keystore / iOS Keychain (`THIS_DEVICE_ONLY`). El PIN nunca se guarda ni se registra.
- **Se rechazan PIN fáciles** (1111, 1234, 4321, 1212…).
- **Huella o rostro (opcional)**, solo si hay PIN. Al activarla se pide una verificación biométrica. El PIN siempre sirve de respaldo.
- **Bloqueo automático:** al salir, 1 min (por defecto), 5 min o 15 min.
- **Límite de intentos:** 5 intentos libres; después pausas de 30 s, 1 min, 2 min… hasta 15 min. Las pausas se guardan en el almacén seguro, así que cerrar la app no las salta. **Nunca se borran datos automáticamente por fallos.**
- **Orden seguro:** con PIN activado, la base de datos **no se abre ni se lee** hasta desbloquear.
- **«¿Olvidaste tu PIN?»:** con biometría, se entra con la huella o el rostro y se cambia el PIN. Sin biometría, la única salida es borrar los datos del dispositivo (con confirmación). Se hace por **destrucción de la clave** (*crypto-shredding*): se elimina la clave del Keystore y después el archivo. Aunque el archivo quedara, sería ilegible.
- Cambiar o quitar el PIN exige el PIN actual.

### Protección de la pantalla (activada por defecto)
- Android: `FLAG_SECURE`, que impide capturas y grabación y deja en blanco la vista previa en apps recientes.
- iOS: bloqueo de grabación y desenfoque en el selector de apps.
- Además, una **cubierta de privacidad** propia tapa el contenido cuando la app no está en primer plano.

### Notificaciones
- **Discretas por defecto.** El recordatorio dice «Recordatorio · Tienes un momento para ti», sin mencionar Aero ni su contenido.
- Canal de Android con visibilidad **privada** en la pantalla de bloqueo.
- Corregido el error E2 de la auditoría: ahora hay manejador de notificaciones en primer plano y canal de Android configurado.

### Estado del almacenamiento
Ajustes muestra si los datos de este dispositivo están **cifrados** (SQLCipher activo) o no. Por ejemplo, en Expo Go o en el banco de pruebas web aparecen sin cifrar.

### Núcleo criptográfico (base para la sincronización del Sprint 4)
Archivo `src/security/crypto.ts`. Usa las bibliotecas auditadas `@noble/hashes` y `@noble/ciphers` en versiones fijadas (2.4.0).
- **Cifrado autenticado XChaCha20-Poly1305** con nonce aleatorio de 192 bits. Cada registro va ligado a su identificador (`aad`): un dato cifrado no puede moverse a otro registro ni modificarse sin que se detecte.
- **Código de recuperación:** 30 caracteres (unos 150 bits), sin letras confundibles, y tolerante a cómo lo escriba una persona (mayúsculas o minúsculas, guiones, O→0, I/L→1).
- **Envoltura de la clave de datos:** scrypt a partir del código de recuperación, más XChaCha20-Poly1305. El servidor podrá guardar la clave envuelta sin poder leerla.
- **El PIN y la biometría no son claves de cifrado ni sirven para recuperar datos**, como pide el plan. Solo controlan el acceso local.

La pantalla para mostrar y usar el código de recuperación llegará con las cuentas (Sprint 3) y la sincronización (Sprint 4), que es cuando tiene utilidad.

## Pruebas ejecutadas

`npm test` → **37 pruebas, 37 superadas** (5 suites):
- **Criptografía (13):**
  - base64 idéntico al estándar;
  - PIN: verificación, sal única, longitud válida y comparación en tiempo constante;
  - código de recuperación: formato y normalización;
  - cifrado: ida y vuelta, nonce único, y fallo con otra clave, otro registro o datos alterados;
  - recuperación de clave con el código correcto y fallo con uno incorrecto.
- **Política (6):** pausas por intentos, bloqueo automático (incluido el reloj que retrocede, que bloquea por seguridad) y PIN fáciles.
- **Sprint 1 (18):** siguen pasando.

**Comprobación de que las pruebas detectan errores:** se forzó la comparación de PIN para que aceptara cualquiera y 2 pruebas fallaron. Se restauró el código.

**Flujos de interfaz en el banco de pruebas web (17 comprobaciones, todas correctas):**
1. Se rechazan el PIN obvio y una confirmación distinta.
2. El PIN se activa, y no aparece en claro en el almacenamiento.
3. Al reabrir aparece el bloqueo y **los datos no se ven**.
4. Un PIN incorrecto avisa de los intentos restantes y el correcto desbloquea.
5. Con 5 fallos llega la pausa y el teclado queda desactivado.
6. «¿Olvidaste tu PIN?» borra los datos y vuelve a la bienvenida.
7. Quitar el PIN exige el actual, y sin PIN no hay bloqueo.

**Otras comprobaciones:**
- `tsc` sin errores.
- `expo export -p android`: el paquete incluye el almacén seguro, la protección de pantalla, la biometría y el cifrado, y no incluye el almacén web del bloqueo.
- El recorrido completo de pantallas sigue sin errores.

## Limitaciones conocidas
- **Biometría, `FLAG_SECURE`, la vista de recientes y el almacén seguro solo pueden probarse en un teléfono.** Este entorno no tiene emulador.
- El rendimiento de scrypt en Hermes no se ha medido en un dispositivo. Los parámetros son 8 MiB para el PIN y 16 MiB para la recuperación; si el desbloqueo pasara de un segundo en gama baja, se ajustarán.
- Con la app bloqueada tras un regreso (no en el arranque), los datos ya cargados siguen en memoria bajo la pantalla de bloqueo. Se valorará descargarlos tras bloqueos largos en el Sprint 7.

## Lista de comprobación en dispositivo
1. Ajustes › Seguridad › Bloqueo con PIN: crear un PIN y cerrar la app → al abrir pide el PIN.
2. Activar huella o rostro → al abrir, la huella desbloquea; «Usar PIN» funciona como alternativa.
3. Bloqueo «Al salir» → ir al inicio del teléfono y volver → pide el PIN.
4. Intentar una captura de pantalla → el sistema la impide. En apps recientes, Aero se ve en blanco (Android) o desenfocada (iOS).
5. Activar el recordatorio → la notificación dice «Recordatorio», y en la pantalla de bloqueo no muestra el texto.
6. Ajustes › Datos en este dispositivo → debe decir **Cifrados** en la app compilada.
7. «¿Olvidaste tu PIN?» sin biometría → borrar → la app vuelve a la bienvenida sin datos.
