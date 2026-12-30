# Correo de invitación a la prueba técnica

**Asunto:** Prueba técnica — Ingeniero(a) Senior .NET | Interrapidísimo

Versión HTML lista para copiar y pegar en el cliente de correo: `04-correo-invitacion.html`.

Notas:

- El saludo usa **"Hola Miguel:"** por defecto. Si el aspirante tiene otro nombre, cámbialo (también en el HTML).
- La fecha límite es la misma del PDF: **lunes 4 de enero de 2027, 11:59 p.m. (hora Colombia)**. Si cambias la fecha, edita también `prueba-tecnica.md` y regenera el PDF.
- Adjuntar siempre `prueba-tecnica.pdf` (vive solo en este repo del evaluador; no está en `test`).
- El enlace del repositorio es `https://github.com/jesuudev06/test`.

---

## Cuerpo del correo

**Hola Miguel:**

Gracias por tu interés en formar parte del proceso de selección de **Interrapidísimo** para el cargo de **Ingeniero(a) Senior .NET**.

Como siguiente paso, te invitamos a realizar una prueba técnica. No es un examen de memoria ni de trivia: es un caso práctico basado en un sistema real, en el que queremos conocer cómo analizas un problema, cómo priorizas, cómo decides y cómo sustentas lo que haces. Puedes usar las herramientas de IA que prefieras.

**¿En qué consiste?**
Te compartimos un repositorio con **Torre de Notificaciones**, un servicio que encola mensajes de WhatsApp y los envía mediante un proceso en segundo plano. Allí encontrarás el código, documentación y métricas de operación, dos Pull Requests abiertos con propuestas de otros desarrolladores y la plantilla para tu entrega.

**¿Qué debes hacer?**

1. Revisa el proyecto, su contexto y los dos Pull Requests abiertos.
2. Clona el repositorio que te compartimos y, en una rama con tu nombre, implementa los ajustes que consideres prioritarios para resolver el problema. **Es la parte central de la prueba.**
3. Completa `ENTREGA.md` en la raíz del repositorio con:
   - tu diagnóstico del problema, sustentado con evidencia;
   - tu veredicto sobre cada PR (¿lo aprobarías, pedirías cambios o lo rechazarías? ¿por qué?);
   - los cambios que realizaste, tus supuestos y lo que dejarías para después;
   - si utilizaste IA: cuéntanos muy brevemente cuál usaste y cómo fue tu forma de trabajar con ella para resolver la prueba.

El detalle completo está en el documento **prueba-tecnica.pdf** adjunto.

**Tiempo y entrega**

- Tendrás **5 días calendario** desde el envío de este correo. Fecha límite: **lunes 4 de enero de 2027 a las 11:59 p.m. (hora Colombia)**.
- Sube tu solución a tu cuenta de Git como **repositorio público** (puedes hacer fork del repositorio de la prueba o crear uno nuevo), en una rama con tu nombre, con tus commits y `ENTREGA.md` en la raíz. **No se aceptan archivos zip.** Responde este correo con el enlace.

**Después de la entrega**
Una vez recibida tu implementación, el equipo la revisará y te citaremos a un **meet de 30 a 45 minutos** para que nos cuentes qué encontraste, qué decidiste, qué implementaste y sustentes tu veredicto sobre los PRs.

**Repositorio:** https://github.com/jesuudev06/test

Si algún detalle del proyecto no está definido, puedes asumirlo y dejarlo documentado en `ENTREGA.md`.

¡Muchos éxitos! Esperamos conocer tu enfoque.

**Equipo de Atracción de Talento**
Interrapidísimo

---

## Checklist antes de enviar

- [ ] Asunto: `Prueba técnica — Ingeniero(a) Senior .NET | Interrapidísimo`.
- [ ] Saludo con el nombre del aspirante (por defecto: "Hola Miguel:").
- [ ] `prueba-tecnica.pdf` adjunto al correo.
- [ ] Fecha límite del correo igual a la del PDF (por defecto: lunes 4 de enero de 2027). Si cambia, editar `prueba-tecnica.md` y regenerar el PDF con `herramientas/generar-pdf-prueba-tecnica.mjs`.
- [ ] El repo `https://github.com/jesuudev06/test` está público y tiene los PRs #1 y #2 abiertos.
- [ ] Si quieres, agrega tu nombre a la firma antes de "Equipo de Atracción de Talento".
- [ ] Si copias desde el HTML (`04-correo-invitacion.html`), verifica que las negritas, listas y el enlace se conserven.
