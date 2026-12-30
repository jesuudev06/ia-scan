# Anexo técnico — Integración con Gupshup (v1)

**Versión:** 1.0 — 15-dic-2026
**Estado:** Reemplazado por la versión 2 (20-dic-2026). Se conserva como referencia histórica.

## 1. Endpoint

`POST /webhooks/gupshup?token={token}`

El proveedor envía el token compartido como parámetro en la URL.

## 2. Sobre del evento

```json
{
  "eventId": "evt_...",
  "type": "message | message-event",
  "timestamp": 1797861600,
  "message": { "id": "wamid...", "from": "573001234567", "type": "text", "text": "..." },
  "messageEvent": { "id": "wamid...", "status": "sent | delivered | read | failed", "timestamp": 1797861600 }
}
```

- `timestamp`: segundos Unix (10 dígitos).
- `eventId`: identificador del evento.

## 3. Idempotencia

El webhook es idempotente a nivel de mensaje: si ya existe un evento guardado con el mismo `messageId`, la solicitud se ignora y se responde 200. Con eso se evitan duplicados de mensajes y de estados.

## 4. Estados

Los callbacks de estado se publican tal cual llegan, en el orden en que lleguen. El consumidor aguas abajo es responsable de ordenar y deduplicar.

## 5. Códigos de respuesta

- Siempre responder **200**, incluso ante errores, para evitar reintentos del proveedor.
- Los eventos de tipo desconocido también se responden con 200.

## 6. Notas

Este anexo se basó en una lectura rápida de la documentación pública del proveedor. Pendiente confirmar con Gupshup el tema de zonas horarias y unidades de tiempo.
