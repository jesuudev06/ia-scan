# Correo de invitación a la prueba técnica

Variables a reemplazar antes de enviar:

- `{Nombre}`: nombre del aspirante.
- `{fecha}`: fecha límite de entrega, p. ej. "lunes 4 de enero de 2027" (la misma que aparece en `prueba-tecnica.pdf`).
- `{URL_REPO}`: `https://github.com/jesuudev06/test`
- `{Remitente}`: nombre de quien firma (atracción de talento / líder técnico).

Adjuntar: `prueba-tecnica.pdf`.

---

**Asunto:** Invitación a prueba técnica — Ingeniero(a) Senior .NET | Interrapidísimo

```text
Hola {Nombre}:

Gracias por tu interés en formar parte del proceso de selección de
Interrapidísimo para el cargo de Ingeniero(a) Senior .NET.

Como siguiente paso, te invitamos a realizar una prueba técnica. No es un
examen de memoria ni de trivia: es un caso práctico basado en un sistema
real, en el que queremos conocer cómo analizas un problema, cómo priorizas,
cómo decides y cómo sustentas lo que haces. Puedes usar las herramientas de
IA que prefieras.

¿En qué consiste?
Te compartimos un repositorio con "Torre de Notificaciones", un servicio que
encola mensajes de WhatsApp y los envía mediante un proceso en segundo
plano. Allí encontrarás el código, documentación y métricas de operación,
dos Pull Requests abiertos con propuestas de otros desarrolladores y la
plantilla para tu entrega.

¿Qué debes hacer?
1. Revisa el proyecto, su contexto y los dos Pull Requests abiertos.
2. Clona el repositorio que te compartimos y, en una rama con tu nombre,
   implementa los ajustes que consideres prioritarios para resolver el
   problema. Es la parte central de la prueba.
3. Completa ENTREGA.md en la raíz del repositorio con:
   - tu diagnóstico del problema, sustentado con evidencia;
   - tu veredicto sobre cada PR (¿lo aprobarías, pedirías cambios o lo
     rechazarías? ¿por qué?);
   - los cambios que realizaste, tus supuestos y lo que dejarías para
     después;
   - si utilizaste IA: cuéntanos muy brevemente cuál usaste y cómo fue tu
     forma de trabajar con ella para resolver la prueba.

El detalle completo está en el documento prueba-tecnica.pdf adjunto.

Tiempo y entrega
- Tendrás 5 días calendario desde el envío de este correo.
  Fecha límite: {fecha} a las 11:59 p.m. (hora Colombia).
- Sube tu solución a tu cuenta de Git como repositorio público (puedes hacer
  fork del repositorio de la prueba o crear uno nuevo), con tu rama y tus
  commits, y con ENTREGA.md en la raíz. No se aceptan archivos zip.
  Responde este correo con el enlace.

Después de la entrega
Una vez recibida tu implementación, el equipo la revisará y te citaremos a un
meet de 30 a 45 minutos para que nos cuentes qué encontraste, qué decidiste,
qué implementaste y sustentes tu veredicto sobre los PRs.

Repositorio: {URL_REPO}

Si tienes dudas sobre el alcance del ejercicio, responde este correo. Si
algún detalle del proyecto no está definido, puedes asumirlo y dejarlo
documentado en ENTREGA.md.

¡Muchos éxitos! Esperamos conocer tu enfoque.

{Remitente}
Equipo de Atracción de Talento
Interrapidísimo
```

---

## Checklist antes de enviar

- [ ] `prueba-tecnica.pdf` adjunto al correo.
- [ ] `{Nombre}`, `{fecha}`, `{URL_REPO}` y `{Remitente}` reemplazados.
- [ ] El repo `https://github.com/jesuudev06/test` está público y tiene los PRs #1 y #2 abiertos.
- [ ] Confirmar que la fecha límite son 5 días calendario desde el envío.
- [ ] La fecha del correo coincide con la del PDF (por defecto: lunes 4 de enero de 2027). Si la cambias, edita `prueba-tecnica.md` y regenera el PDF con `herramientas/generar-pdf-prueba-tecnica.mjs`.
