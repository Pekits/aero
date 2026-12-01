# Aero

Aero es una app (iOS y Android, con Expo) para dejar la pornografía a tu ritmo: ayuda inmediata ante un impulso, diario de patrones, progreso sin culpa y barreras de bloqueo. Español e inglés. Los datos se guardan solo en el dispositivo.

## Fase 1 (esta versión)

- Diseño "Aire y calma": paleta de cielo al amanecer, Fraunces + Manrope, iconos Lucide.
- Bienvenida en 4 pasos (privacidad, días que llevas, motivos).
- **Hoy**: contador de días con anillo de próxima meta, botón de impulso, registrar, respirar, frase del día y motivos.
- **SOS**: respiración guiada 4·4·6 y "surfear la ola" (10 minutos), motivos, acciones rápidas, llamar o escribir a la persona de confianza.
- **Diario**, **Progreso** (rachas, últimos 14 días, desencadenantes, franja horaria, metas), **Escudo** (DNS privado / Tiempo de uso, persona de confianza) y **Ajustes** (motivos, recordatorio diario, idioma, borrar datos).
- Recaída tratada como aprendizaje: la racha pasa al historial, no se pierde.

## Desarrollo

```bash
npm install
npx expo start          # app en Expo Go / simulador / web
npx tsc --noEmit        # comprobación de tipos
npx expo export -p web  # build web en dist/
```

Estructura: rutas en `src/app/` (Expo Router), componentes en `src/components/`, estado local en `src/store/`, textos en `src/i18n/`, tokens de diseño en `src/theme/`.

## Próximas fases

2. Programa guiado (lecciones ACT / mindfulness).
3. Servidor (cuentas anónimas, compañero sincronizado, avisos).
4. Coach con IA.
5. Bloqueo integrado (VPN local en Android, Screen Time en iPhone).
6. Suscripciones y publicación en tiendas.
