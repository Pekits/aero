# Guía: perfil de GitHub y publicación de Aero

Pasos que tienes que hacer tú en GitHub (desde aquí no tengo permiso para cambiar la configuración de tus repositorios). Tardas unos 10 minutos en total.

## 1. Publicar la web de Aero (GitHub Pages)

1. Une la rama de trabajo con `main` (con una *pull request* o desde GitHub).
2. En el repositorio **aero**: **Settings › Pages › Build and deployment › Source** y elige **GitHub Actions**.
3. Ve a la pestaña **Actions**: verás «Publicar web (GitHub Pages)». Cuando termine (unos 2–3 minutos), la app estará en **https://pekits.github.io/aero/**.

Cada vez que actualices `main`, la web se vuelve a publicar sola.

## 2. Ficha del repositorio «aero»

En la página principal del repositorio, pulsa el engranaje ⚙️ junto a **About** y pega:

- **Description:** `Aero: app gratuita y privada para dejar la pornografía a tu ritmo. Ayuda ante impulsos, programa de 30 días, diario y minijuego. Sin cuentas ni anuncios.`
- **Website:** `https://pekits.github.io/aero/`
- **Topics:** `recovery` `quit-porn` `mental-health` `wellbeing` `habit-tracker` `mindfulness` `expo` `react-native` `pwa` `privacy` `open-source` `spanish`

Imagen al compartir el enlace: **Settings › General › Social preview › Edit** y sube `docs/banner.png`.

## 3. README de tu perfil

1. Crea un repositorio **público** llamado exactamente **`Pekits`** (igual que tu usuario). GitHub te dirá que es un repositorio especial ✨.
2. Sube los dos archivos de esta carpeta: `README.md` y `cabecera.png`.
3. Si quieres, ajusta el texto de «Sobre mí» o añade tus próximos proyectos (están marcados con «EDITA»).
4. En tu perfil, pulsa **Customize your pins** y fija **aero** (y tus próximos proyectos).

Consejos para el perfil:

- Foto y nombre: **Settings › Public profile**. Una bio corta, por ejemplo: «Creo apps gratuitas, privadas y de código abierto».
- Usa la misma estructura en todos tus proyectos: README con portada, capturas, instalación, privacidad y licencia MIT. Así tu perfil se ve coherente.

## 4. Donaciones con Ko-fi

Ya está conectado a **ko-fi.com/pekits** en la app (Ajustes › Apoya Aero), en el README y en el botón **Sponsor** de GitHub (`.github/FUNDING.yml`). Solo asegúrate de tener PayPal o Stripe conectado en Ko-fi para recibir los pagos.

## 5. APK de Android (opcional)

1. Crea una cuenta gratuita en [expo.dev](https://expo.dev).
2. En tu ordenador, dentro del proyecto: `npm install` y después `npm run build:apk`. EAS compila la app en la nube y te da un enlace para descargar el `.apk`.
3. En GitHub: **Releases › Draft a new release**, crea la etiqueta `v0.4.0` y adjunta el `.apk`.

Otras plataformas donde puedes publicarla gratis: **itch.io** (acepta la web y el APK, con «paga lo que quieras») y **Uptodown** (tienda de APK muy usada en español).
