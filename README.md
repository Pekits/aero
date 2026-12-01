# Aero

Aero es una app (iOS y Android, con Expo) para dejar la pornografía a tu ritmo: ayuda inmediata ante un impulso, diario de patrones, progreso sin culpa y barreras de bloqueo. Español e inglés. Los datos se guardan solo en el dispositivo.

## Fase 1 (esta versión)

- Diseño "Aire y calma": paleta de cielo al amanecer, Fraunces + Manrope, iconos Lucide.
- Bienvenida en 4 pasos (privacidad, días que llevas, motivos).
- **Hoy**: contador de días con anillo de próxima meta, botón de impulso, registrar, respirar, frase del día y motivos.
- **SOS**: respiración guiada 4·4·6 y "surfear la ola" (10 minutos), motivos, acciones rápidas, llamar o escribir a la persona de confianza.
- **Diario**, **Progreso** (rachas, últimos 14 días, desencadenantes, franja horaria, metas), **Escudo** (DNS privado / Tiempo de uso, persona de confianza) y **Ajustes** (motivos, recordatorio diario, idioma, borrar datos).
- Recaída tratada como aprendizaje: la racha pasa al historial, no se pierde.

## Fase 2

- **Programa guiado**: 30 lecciones en 4 etapas (Entender, Observar, Proteger, Construir) basadas en ACT, mindfulness, surfear la ola, planes «si… entonces…» y autocompasión. Cada lección: lectura breve, idea clave, práctica y reflexión escrita que se guarda en el dispositivo. Una lección al día recomendada; la carta del día 29 aparece en la pantalla de ayuda.
- **Aero Plus**: días 1–7 gratis, 8–30 en Plus. Hasta la fase de pagos hay un «modo de prueba» en Ajustes.
- **Modo oscuro** «noche serena» (Ajustes › Apariencia: Sistema / Claro / Oscuro).
- **Transiciones**: pestañas con fundido y deslizamiento, páginas que entran de lado, hojas que suben, SOS con fundido lento; selector y barra de pestañas con indicador que se desliza.
- Ajustes pasa a un icono en Inicio; nueva pestaña Programa.

## Desarrollo

```bash
npm install
npx expo start          # app en Expo Go / simulador / web
npx tsc --noEmit        # comprobación de tipos
npx expo export -p web  # build web en dist/
node scripts/build-preview.mjs  # vista previa web autocontenida en preview-dist/
```

Estructura: rutas en `src/app/` (Expo Router), componentes en `src/components/`, estado local en `src/store/`, textos en `src/i18n/`, tokens de diseño en `src/theme/`.

## Próximas fases

3. Servidor (cuentas anónimas, compañero sincronizado, avisos).
4. Coach con IA.
5. Bloqueo integrado (VPN local en Android, Screen Time en iPhone).
6. Suscripciones y publicación en tiendas.
