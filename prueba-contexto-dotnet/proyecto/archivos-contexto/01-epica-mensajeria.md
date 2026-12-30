# Épica e historias — Hub de Mensajería (WhatsApp / Gupshup)

**Product Owner:** Marcela R.
**Última actualización:** 19-dic-2026
**Sprint:** 2026-S2 (cierre 30-dic)

## Contexto de la épica

Los clientes de Interrapidísimo escriben cada vez más al WhatsApp corporativo para preguntar por el estado de sus guías. Hoy esos mensajes llegan a Gupshup y nadie los consume del lado nuestro: el equipo de servicio al cliente entra a mirar la consola del proveedor. Queremos recibir los eventos que Gupshup nos envía (mensajes entrantes y acuses de entrega), normalizarlos y dejarlos disponibles para que CRM y Notificaciones los consuman del bus interno.

Esta épica cubre **solo el receptor de webhooks**. La integración con la API de Gupshup, el envío de mensajes, la persistencia real y la integración con CRM quedan fuera de alcance de este sprint.

## HU-01 — Recibir mensajes entrantes de clientes

**Como** servicio de mensajería
**Quiero** recibir por webhook los mensajes que los clientes envían al WhatsApp corporativo
**Para** normalizarlos y publicarlos en el bus interno para CRM y Notificaciones.

**Criterios de aceptación**

1. Exponer `POST /webhooks/gupshup` (el endpoint ya está cableado en el proyecto `Mensajeria.Webhooks.Api`; la lógica va en `EventoService.Procesar`).
2. Validar el token compartido que llega en el header `X-Gupshup-Token` contra el token configurado para el ambiente. Si no coincide, la solicitud se rechaza con **401** y no se guarda ni se publica nada.
3. Aceptar eventos de tipo `message`. Normalizar a `EventoNormalizado`:
   - `EventoId`: el `eventId` del sobre.
   - `Tipo`: `MensajeEntrante`.
   - `MessageId`: el `id` del mensaje.
   - `Telefono`: el `from` en formato E.164 (por ejemplo `+573001234567`), sin espacios.
   - `Texto`: el texto del mensaje.
   - `Estado`: `null`.
   - `OcurridoEn`: la fecha del evento en UTC.
4. Guardar el evento normalizado en `IEventoStore` y publicarlo en `IPublicador`.

## HU-02 — Recibir acuses de entrega (estados) de los mensajes

**Como** servicio de mensajería
**Quiero** recibir los callbacks de estado (`sent`, `delivered`, `read`, `failed`) de los mensajes que enviamos
**Para** conocer el estado de entrega de cada mensaje y publicarlo en el bus interno.

**Criterios de aceptación**

1. Aceptar eventos de tipo `message-event`.
2. Normalizar a `EventoNormalizado`:
   - `EventoId`: el `eventId` del sobre.
   - `Tipo`: `EstadoEntrega`.
   - `MessageId`: el `id` del `messageEvent`.
   - `Telefono`: `null`.
   - `Texto`: `null`.
   - `Estado`: el mapeo del status del proveedor a `EstadoEntrega`.
   - `OcurridoEn`: la fecha del cambio de estado en UTC.
3. Guardar el evento en `IEventoStore` y publicarlo en `IPublicador` cada vez que llegue un cambio de estado.

## HU-03 — Idempotencia, tipos desconocidos y errores

**Como** servicio de mensajería
**Quiero** que los reintentos del proveedor no dupliquen trabajo
**Para** que CRM y Notificaciones no reciban eventos repetidos.

**Criterios de aceptación**

1. El proveedor reintenta entregas que no respondieron 2xx. Un reintento del mismo evento debe reconocerse (200) sin volver a guardarlo ni publicarlo.
2. Un tipo de evento que no manejamos debe responderse con 200 y no publicarse (el proveedor también notifica cosas como `template-status`, que no son parte de esta épica).
3. Un payload mal formado o con campos obligatorios faltantes se rechaza con **400** y no se publica ni se guarda.
4. Responder **200** al proveedor incluso cuando hay errores, para evitar que reintente.

## Fuera de alcance de este sprint

- Llamadas reales a la API de Gupshup (el contrato está en los anexos).
- Base de datos real: se usan los dobles en memoria del proyecto.
- Colas o bus real: `PublicadorEnMemoria` es el doble del bus interno.
- Envío de mensajes, plantillas, ventana de 24 horas, integración con CRM y retención de PII.

## Notas para el equipo

- El test de ejemplo de `Mensajeria.Webhooks.Tests` arranca en rojo; se espera que quede verde y que agreguen pruebas propias de los casos de borde que consideren.
- No hace falta terminar el 100 % de la épica: prioricen el núcleo, dejen pruebas y documenten en `NOTAS.md` lo que asumieron, lo que quedó pendiente y las preguntas abiertas.
