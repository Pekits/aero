# Guía para publicar Aero en Google Play

Tú haces los pasos marcados con 👤. Los demás ya están listos en el repo.

## 1. Cuentas (👤, una sola vez)
1. Crea una cuenta gratuita en https://expo.dev (para compilar en la nube con EAS).
2. Crea la cuenta de desarrollador en https://play.google.com/console (pago único de 25 USD). Elige **cuenta personal**. Google verifica tu identidad y puede pedirte confirmar un teléfono Android; tarda de horas a pocos días.

## 2. Compilar el archivo para Android (👤 con mi ayuda)
En una terminal, dentro de la carpeta del proyecto:
```
npm install
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest build -p android --profile production
```
EAS crea y guarda la llave de firma por ti (acepta cuando lo pregunte). Al terminar te da un enlace para bajar el archivo `.aab`.

## 3. Crear la app en Play Console (👤)
1. «Crear app»: nombre Aero, idioma español, tipo App, Gratis.
2. Completa «Configura tu app» con los textos de `ficha-de-la-tienda.md` y las respuestas de `seguridad-de-datos.md`.
3. Política de privacidad: usa el enlace público de `politica-de-privacidad.md` en GitHub.

## 4. Prueba cerrada (👤, 14 días)
1. Pruebas › Prueba cerrada › crea una pista y sube el `.aab`.
2. Agrega una lista de testers con **al menos 12 cuentas de Gmail**.
3. Envía la versión a revisión. Cuando Google la apruebe, comparte el enlace de inscripción.
4. Los 12 testers deben inscribirse, instalar la app y **seguir inscritos 14 días seguidos**. Pídeles que la abran de vez en cuando; Google pregunta después cómo fue la prueba.

## 5. Producción
Después de 14 días, en el panel aparece «Solicitar acceso a producción». Responde las preguntas sobre la prueba y espera la aprobación (normalmente unos días).

## Para cada actualización
Repite el paso 2 (el número de versión sube solo) y sube el nuevo `.aab` a la misma pista.
