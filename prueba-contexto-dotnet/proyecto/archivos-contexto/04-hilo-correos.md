# Hilo de correos — Hub de Mensajería (19 a 23 de diciembre)

---

**19-dic-2026, 16:40**
**De:** Marcela R. (Product Owner)
**Para:** Andrés M.; Equipo Hub de Mensajería
**Asunto:** RE: Alcance de publicación en el sprint 2

Equipo, buena tarde.

Hablé hoy con el líder de CRM. Me confirmaron que ellos no van a leer los eventos desde nuestro store: necesitan consumirlos del bus interno. Entonces, para cerrar el sprint, cada evento válido (mensaje entrante o cambio de estado) debe quedar guardado en `IEventoStore` **y** publicado en `IPublicador`.

En el acta del kickoff quedó escrito "solo guardar, publicar se revisa en enero"; eso era antes de esta conversación. Actualicen el alcance con esto. No tenemos que integrar CRM aquí: el equipo de CRM se encarga de consumir del bus.

Gracias,
Marcela.

---

**19-dic-2026, 17:05**
**De:** Comité de convivencia
**Para:** Todos
**Asunto:** Recordatorio — novena y amigo secreto

Recuerden traer el regalo del amigo secreto el viernes 26. La novena es a las 5:30 p.m. en la sala 3. Por favor confirmar asistencia a la organizadora.

---

**20-dic-2026, 09:15**
**De:** Andrés M.
**Para:** Equipo Hub de Mensajería
**Asunto:** Timestamps de Gupshup

Buenos días.

Gupshup nos confirmó que las marcas de tiempo de sus webhooks vienen en **milisegundos** (13 dígitos, por ejemplo `1797861600000` = 2026-12-21 14:00:00 UTC). El anexo v1 decía que venían en segundos; eso quedó obsoleto. Para cualquier duda de formato, usen el anexo v2 y los JSON de ejemplo.

Cualquier cosa me dicen, aunque hoy tengo comité casi todo el día.

---

**20-dic-2026, 11:02**
**De:** Camilo T. (Arquitecto)
**Para:** Andrés M.; Equipo Hub de Mensajería
**Asunto:** RE: Anexo técnico v2

Muchachos, ayer fue mi último día en el proyecto, pero alcancé a dejar el anexo v2 con el contrato resumido de Gupshup y el detalle de los eventos. Con eso y el proyecto tienen para arrancar sin depender del proveedor. Cualquier tema de arquitectura lo ven con Andrés.

Éxitos,
Camilo.

---

**21-dic-2026, 08:50**
**De:** Marcela R. (Product Owner)
**Para:** Andrés M.; Equipo Hub de Mensajería
**Asunto:** Estados que llegan desordenados

Equipo, Operaciones levantó un caso incómodo: a veces los callbacks de estado llegan desordenados (por ejemplo, un `sent` después de un `delivered`) o se repite un estado que ya teníamos.

Quedamos en que **el estado de entrega nunca retrocede**. Si llega un callback con un estado anterior al último que ya conocemos para ese mensaje, no se actualiza el último estado y no se publica nada. Preferimos perdernos un estado intermedio que mostrarle al cliente uno viejo.

Si el callback repetido es exactamente el mismo evento (mismo `eventId`), aplica la regla normal de idempotencia.

---

**22-dic-2026, 10:05**
**De:** Soporte N1
**Para:** Equipo Hub de Mensajería
**Asunto:** Ejemplos reales de callbacks

Buenos días, equipo.

Les comparto dos callbacks reales de un mismo mensaje que ya están en `ejemplos/` para que los tengan en cuenta: `estado-entregado.json` y `estado-leido-mismo-mensaje.json`. Fíjense que los dos traen el mismo `id` de mensaje (`wamid...`) y `eventId` distinto. Un reintento del mismo callback es el archivo `reintento-mismo-evento.json`.

El caso que nos pasó ayer fue con el `estado-retroceso-sent.json`: el mensaje ya estaba `delivered` y llegó un `sent`.

---

**22-dic-2026, 14:20**
**De:** Comunicaciones internas
**Para:** Todos
**Asunto:** Reunión de enero — cambio de fecha

La reunión general de enero se mueve del lunes 11 al martes 12, misma hora y mismo enlace.

---

**23-dic-2026, 15:30**
**De:** Marcela R. (Product Owner)
**Para:** Andrés M.; Equipo Hub de Mensajería
**Asunto:** Códigos de respuesta del webhook

Equipo, aclaro el punto que quedó suelto en la épica sobre "responder 200 a todo".

Lo que acordamos con Soporte es:

- Token inválido o ausente: **401**, no se guarda ni se publica nada.
- JSON mal formado o evento sin los campos obligatorios: **400**, no se guarda ni se publica nada.
- Tipo de evento desconocido (por ejemplo `template-status`): **200** y se ignora.
- Evento duplicado (mismo `eventId`): **200** sin volver a guardar ni publicar.
- Evento válido procesado: **200** y se publica.

El "200 a todo" del acta era para no generar tormentas de reintentos cuando se cae nuestro servicio (5xx o timeout). Para solicitudes inválidas está bien devolver 400/401; son errores de configuración o de payload y es útil verlos en el log del proveedor.

Gracias,
Marcela.

---

**23-dic-2026, 16:12**
**De:** Andrés M.
**Para:** Marcela R.
**Asunto:** RE: Códigos de respuesta del webhook

Perfecto, Marcela. ¿El token de pruebas cambia en enero? Si sí, avísame para actualizar el `appsettings` del proyecto.

---

**23-dic-2026, 17:48**
**De:** Marcela R.
**Para:** Andrés M.
**Asunto:** RE: Códigos de respuesta del webhook

No que yo sepa. Queda el mismo.

---

**23-dic-2026, 18:10**
**De:** Andrés M.
**Para:** Equipo Hub de Mensajería
**Asunto:** RE: Códigos de respuesta del webhook

Equipo, les reenvío el hilo completo. Quedo pendiente de lo que necesiten; esta semana estoy en comité.

Saludos,
Andrés.
