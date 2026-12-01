<p align="center">
  <img src="docs/banner.png" alt="Aero: una app gratuita y privada para dejar la pornografía a tu ritmo" width="100%">
</p>

<p align="center">
  <b>Gratis · Sin anuncios · Sin cuentas · Tus datos solo en tu móvil · Código abierto</b><br>
  <img alt="Licencia MIT" src="https://img.shields.io/badge/licencia-MIT-3F6BD8">
  <img alt="Plataformas" src="https://img.shields.io/badge/Android%20%C2%B7%20iOS%20%C2%B7%20Web-Expo-18223A">
  <img alt="Idiomas" src="https://img.shields.io/badge/idiomas-espa%C3%B1ol%20%C2%B7%20ingl%C3%A9s-3E9F7E"><br>
  <a href="https://pekits.github.io/aero/">Abrir la app web</a> ·
  <a href="#instalar">Instalar</a> ·
  <a href="https://ko-fi.com/pekits">Apoyar en Ko-fi</a>
</p>

---

**Aero** es una app para dejar la pornografía a tu ritmo, sin juicios. Te acompaña en el momento del impulso, te ayuda a entender tus patrones y te guía con un programa de 30 días basado en enfoques con respaldo psicológico.

Nace de una idea sencilla: quien busca ayuda con esto no debería tener que pagar una suscripción ni entregar sus datos a nadie.

## Qué incluye

| | |
|---|---|
| **Ayuda inmediata** | Botón «Tengo un impulso» con respiración guiada (4·4·6), «La ola» (10 minutos para observar cómo el impulso sube y baja), un minijuego para ocupar la mente, tus motivos y una llamada rápida a tu persona de confianza. |
| **Programa de 30 días** | Lecciones cortas en 4 etapas (Entender, Observar, Proteger, Construir), cada una con una idea clave, una práctica y una reflexión escrita. |
| **Diario y patrones** | Registra impulsos en 20 segundos: intensidad, qué los provocó y cómo acabó. Aero te muestra tus desencadenantes y a qué horas aparecen. |
| **Progreso sin culpa** | Racha actual y mejor racha, metas, gráfica de 14 días. Una recaída se trata como aprendizaje: la racha pasa al historial, no se borra. |
| **Escudo** | Guía paso a paso para activar el filtro de contenido adulto del propio sistema (DNS privado en Android, Tiempo de uso en iPhone). |
| **Constelación** | Minijuego visual de enganche rápido: toca las estrellas en orden para unir la constelación. Las tareas visuoespaciales cortas pueden restar fuerza a un deseo intenso. |
| **Modo claro y oscuro** | Diseño «Aire y calma»: cielo al amanecer de día, noche serena de noche. |
| **Español e inglés** | Según el idioma del teléfono o el que elijas. |

## Capturas

<p align="center">
  <img src="docs/screenshots/inicio.png" width="24%" alt="Inicio">
  <img src="docs/screenshots/sos.png" width="24%" alt="Ayuda ante un impulso">
  <img src="docs/screenshots/juego.png" width="24%" alt="Minijuego Constelación">
  <img src="docs/screenshots/programa.png" width="24%" alt="Programa de 30 días">
</p>
<p align="center">
  <img src="docs/screenshots/leccion.png" width="24%" alt="Lección">
  <img src="docs/screenshots/progreso.png" width="24%" alt="Progreso">
  <img src="docs/screenshots/inicio-oscuro.png" width="24%" alt="Modo oscuro">
</p>

## Privacidad

- No hay cuentas, registro ni email.
- Todo lo que escribes se guarda **solo en tu dispositivo**. No hay servidores, analíticas ni anuncios.
- Puedes borrarlo todo desde Ajustes en cualquier momento.

## Instalar

- **Web (cualquier móvil u ordenador):** abre [pekits.github.io/aero](https://pekits.github.io/aero/). En el móvil, usa «Añadir a pantalla de inicio» para tenerla como una app.
- **Android (APK):** descárgala desde la sección [Releases](https://github.com/pekits/aero/releases) cuando esté disponible.
- **iPhone:** de momento, a través de la versión web.

## Sobre el contenido

Aero se apoya en técnicas usadas en psicología: terapia de aceptación y compromiso (ACT), mindfulness, «surfear el impulso» (*urge surfing*), planes «si… entonces…» y autocompasión. Evita el lenguaje de vergüenza y las promesas milagrosas.

> **Aero no sustituye la ayuda profesional.** Si sientes que no puedes parar o te causa mucho malestar, un psicólogo especializado en conductas compulsivas puede ayudarte. Si alguna vez tienes pensamientos de hacerte daño, llama a los servicios de emergencia de tu país.

## Apoya el proyecto

Aero es y seguirá siendo gratuita. Si te ayuda, puedes:

- Darle una ⭐ al repositorio para que llegue a más gente.
- Compartirla con quien la necesite.
- [Invitarme a un café en Ko-fi](https://ko-fi.com/pekits).
- Proponer mejoras o avisar de errores en [Issues](https://github.com/pekits/aero/issues).

## Desarrollo

Hecha con [Expo](https://expo.dev) (React Native) y Expo Router. Funciona en Android, iOS y web desde el mismo código.

```bash
npm install
npx expo start             # abrir en Expo Go, simulador o navegador
npm run typecheck          # comprobación de tipos
npm run build:web          # versión web para GitHub Pages (en dist/)
npm run build:apk          # APK de Android con EAS (requiere cuenta gratuita de Expo)
```

Estructura:

```
src/app/         pantallas (Expo Router)
src/components/  componentes de interfaz, minijuego, barra de pestañas
src/program/     contenido del programa de 30 días (es / en)
src/i18n/        textos de la interfaz (es / en)
src/theme/       paleta, tipografía y modo oscuro
src/store/       estado local (se guarda en el dispositivo)
```

La web se publica sola en GitHub Pages con cada cambio en `main` (`.github/workflows/pages.yml`).

## Hoja de ruta

- [x] Ayuda inmediata, diario, progreso y escudo
- [x] Programa guiado de 30 días
- [x] Modo oscuro y transiciones
- [x] Minijuego para desviar la atención
- [ ] Persona de confianza sincronizada (opcional y anónima)
- [ ] Bloqueo de contenido integrado en la app
- [ ] Más minijuegos y ejercicios

## Licencia

[MIT](LICENSE) © 2026 Pekits. Puedes usar, modificar y compartir el código citando la autoría.

---

<sub>**English:** Aero is a free, private, open-source app to quit pornography at your own pace: urge support (breathing, urge surfing, a quick visual game), a 30-day program, journal and progress. No accounts, no ads, data stays on your device. Available in Spanish and English.</sub>
