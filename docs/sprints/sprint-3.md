# Sprint 3 — Cuentas opcionales y backend

Estado: **completado en código y pruebas**. Pendiente: crear el proyecto de Supabase del propietario y probar contra él (pasos al final).

## Decisiones

| Tema | Decisión | Por qué |
|---|---|---|
| Inicio de sesión | **Código de 6 dígitos por correo**, sin contraseña | No hay contraseñas que olvidar, reutilizar o filtrar. «Recuperar el acceso» es pedir otro código. |
| Qué guarda el servidor | Correo (Supabase Auth), la **clave de datos envuelta** y **registros cifrados** con metadatos mínimos | Lo exige el plan: solo lo necesario para autenticar y sincronizar. |
| Aislamiento | **Row Level Security** en todas las tablas; sin acceso para visitantes sin cuenta | Cada usuario solo puede ver y tocar lo suyo, aunque la clave pública esté dentro de la app. |
| Sesión en el teléfono | Tokens **cifrados** (XChaCha20-Poly1305) con una clave en Keystore/Keychain | Plan, sección 9: gestión segura de tokens. |
| Cerrar sesión | Solo en este dispositivo; los datos locales se conservan | Plan: la app sigue funcionando sin cuenta. |
| Eliminar cuenta | Función en el servidor que borra al usuario y, en cascada, su clave y sus registros | Plan: eliminación permanente de la cuenta y de los datos de la nube. |
| Sin proyecto configurado | La app funciona igual y la pantalla de cuenta explica que la sincronización aún no está disponible | No se bloquea nada por falta de nube. |

## Qué se añadió

**Backend** (`supabase/migrations/20261201000000_aero_init.sql`):
- `vaults`: clave de datos envuelta con el código de recuperación (ilegible sin él).
- `records`: elementos cifrados (`ciphertext` con formato `v1.…`), con borrado lógico, `version` controlada por el servidor, `client_updated_at` y `server_updated_at` para la sincronización incremental (Sprint 4).
- El servidor rechaza contenido sin formato cifrado y colecciones desconocidas. Las columnas de identidad no se pueden cambiar.
- RLS: «solo tus filas» en ambas tablas. Se retiran los permisos a `anon`.
- `delete_my_account()`: borra la cuenta y todo lo asociado. Solo puede llamarla un usuario con sesión.

**App:**
- `src/cloud/account.ts`: enviar código, verificar, cerrar sesión, eliminar cuenta; validación y mensajes de error claros (código caducado, demasiados intentos, sin conexión…).
- `src/cloud/encryptedStorage.ts`: sesión cifrada.
- `src/cloud/client.ts`, `config.ts`, `AccountProvider.tsx`: cliente de Supabase (2.119.0, versión fijada), renovación de sesión solo con la app abierta.
- Pantalla **Ajustes › Cuenta y sincronización**: explica qué se sincroniza, cómo se protege, qué pasa si pierdes el teléfono, cómo desactivarla y cómo borrar los datos de la nube; inicio con código, reenvío con espera de 60 s, cerrar sesión y eliminar cuenta con confirmación.

## Pruebas ejecutadas

**Base de datos (Postgres 16 real + réplica mínima de Supabase): 22 comprobaciones superadas** (`npm run test:db`):
- **Usuario A:** ve lo suyo; el dueño de cada fila se asigna desde la sesión; la versión la controla el servidor; borrado lógico; se rechazan contenido sin cifrar y colecciones desconocidas; no puede escribir a nombre de B ni pasarle sus registros.
- **Usuario B:** no ve, ni modifica, ni borra nada de A, tampoco su clave.
- **Sin cuenta:** no puede leer nada ni borrar cuentas.
- **Eliminar cuenta:** borra el usuario, sus registros y su clave, sin tocar a otros.
- La tabla de registros no tiene columnas con contenido en claro.
- **Comprobación de que la prueba detecta fallos:** al desactivar RLS a propósito, la prueba falló («A pudo escribir un registro a nombre de B»). Se restauró.

**App: 52 pruebas automáticas superadas** (`npm test`), 15 de ellas nuevas:
- Validación de correo y código.
- Traducción de los errores de Supabase.
- Contrato con un cliente simulado: qué se envía (correo normalizado, OTP de tipo email, cierre de sesión solo local, borrar cuenta y después cerrar sesión, y no cerrar sesión si el borrado falla).
- Sesión cifrada: sin tokens en claro; con otra clave se descarta; un valor no se puede mover a otra clave.

**Flujo completo en el banco de pruebas, con la biblioteca real de Supabase contra un servidor local que imita su API: 14 comprobaciones superadas:**
1. Ajustes muestra la cuenta y la pantalla explica la sincronización.
2. Un correo inválido muestra aviso; el código se envía al correo normalizado y el reenvío espera 60 s.
3. Un código incorrecto muestra aviso; con el correcto, la cuenta queda conectada.
4. La sesión se guarda cifrada y sobrevive a reabrir la app.
5. Al cerrar sesión se vuelve a pedir el correo y los datos locales siguen ahí.
6. Eliminar la cuenta llega al servidor con la sesión y deja la app desconectada.

**Además:**
- `tsc` sin errores.
- El paquete de Android compila y no contiene ninguna clave `service_role`.
- Los recorridos de pantallas y de bloqueo de los sprints anteriores siguen sin errores.

**Importante:** el servidor local imita la API de Supabase Auth; no es Supabase. Falta la prueba contra tu proyecto real.

## Implicaciones de usar Supabase (documentadas antes de instalar, como pide el plan)

- **Plan gratuito:** el proyecto se **pausa tras 7 días sin actividad**. Se reactiva desde el panel, pero mientras tanto nadie podrá entrar ni sincronizar; la app sigue funcionando en local. Para producción conviene el plan Pro o un sistema que mantenga el proyecto activo.
- **Correos:** el servicio de correo incluido en Supabase solo permite **unos pocos correos por hora** y es para pruebas. Para publicar hay que conectar un proveedor SMTP (por ejemplo Resend o Brevo, que tienen plan gratuito).
- **Región:** elige la más cercana a tus usuarios, por ejemplo São Paulo (`sa-east-1`) para Chile.
- **Qué ve Supabase:** el correo de cada usuario, las direcciones IP en sus registros técnicos y datos cifrados que no puede leer.
- **Claves:** en la app solo van la URL y la clave pública `anon`. La clave `service_role` **nunca** debe ir en la app ni en el repositorio.

## Pasos para el propietario

1. Crear el proyecto en [supabase.com](https://supabase.com) (región cercana) y guardar la contraseña de la base de datos en un gestor de contraseñas.
2. **SQL Editor** › pegar y ejecutar `supabase/migrations/20261201000000_aero_init.sql`.
3. **Authentication › Sign In / Providers › Email**: activado; **desactivar «Confirm email»** (el código ya confirma el correo); longitud del código: 6.
4. **Authentication › Email Templates › Magic Link**: el texto debe incluir `{{ .Token }}`, que es el código. Por ejemplo: «Tu código para entrar en Aero es {{ .Token }}. Caduca en 1 hora.»
5. **Project Settings › API**: copiar la **Project URL** y la clave **anon public** en un archivo `.env` (ver `.env.example`). El `.env` no se sube a GitHub.
6. Compilar la app con EAS y probar: entrar con tu correo, cerrar sesión, volver a entrar y eliminar la cuenta.
