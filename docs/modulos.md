# Módulos de ayuda

Las herramientas de ayuda de Aero viven en `src/modules/`. Cada módulo es una carpeta que exporta un `HelpModule` (ver `src/modules/types.ts`) y se registra en `src/modules/registry.ts`. No hace falta tocar pantallas, base de datos ni traducciones de la app.

## Lugares donde puede aparecer un módulo

| Campo | Dónde aparece |
|---|---|
| `SosPanel` | Pestaña dentro de la pantalla «Tengo un impulso» (fondo oscuro) |
| `SosSection` | Bloque en la pantalla SOS, tras los motivos (`sosSectionPlacement: 'top'`) o al final (`'bottom'`) |
| `Screen` | Pantalla completa en `/tool/<id>` y fila en Inicio › Herramientas |
| `HomeCard` | Tarjeta en Inicio, encima de la lección del día |

## Textos

Cada módulo trae sus textos en `strings.es` y `strings.en` (con `title` y `summary` obligatorios) y los lee con `useModuleI18n(module)`. La prueba `src/modules/__tests__/registry.test.ts` comprueba que español e inglés tengan las mismas claves: añade ahí cada módulo nuevo.

## Datos

`useModuleState(id, valoresPorDefecto)` guarda un documento JSON por módulo en la tabla `module_data` (migración 2 de la base cifrada). El valor guardado se mezcla sobre los valores por defecto, así que un módulo puede añadir campos sin migración. Se borra con «Borrar todos los datos». No renombres nunca el `id` de un módulo: es la clave de sus datos.

## Módulos actuales

| id | Qué hace | Base |
|---|---|---|
| `breathe` | Respiración guiada 4·4·6 | Regulación fisiológica del estrés |
| `wave` | «La ola»: urge surfing de 10 min | Prevención de recaídas basada en mindfulness |
| `grounding` | 5-4-3-2-1 con los sentidos | Técnica de anclaje para malestar agudo |
| `game` | Minijuego Constelación | Distracción con tarea visual |
| `checkin` | Registro diario de 20 s: ánimo, estrés, impulso, consumo | Automonitoreo (EMA) |
| `ifThen` | Plan «si… entonces…» visible en el SOS | Intenciones de implementación (Gollwitzer) |
| `crisis` | Líneas de crisis y cuándo buscar un profesional, con aviso de que Aero no sustituye terapia | Seguridad |

Las líneas de crisis se verificaron en diciembre de 2026 (Chile *4141 del MINSAL, España 024 del Ministerio de Sanidad). Revísalas antes de cada publicación.
