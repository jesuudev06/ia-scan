# Requerimiento — Cancelación de guías

**Para:** equipo de desarrollo
**De:** Marcela R. — Dueña de producto
**Asunto:** Cancelación de guías — sale este sprint

Hola,

Necesitamos que los clientes puedan cancelar una guía desde la app. Estas son las reglas que acordamos con Operaciones y Comercial:

1. Se puede cancelar cualquier guía que no esté en estado `ENTREGADO`.
2. Si la guía ya fue recogida, solo se puede cancelar si está en `EN_BODEGA`; en ese caso se cobra un recargo del 20 % sobre la tarifa.
3. La cancelación es gratuita si el cliente la solicita antes de las 6:00 p.m. del día hábil anterior a la fecha programada de recogida.
4. El endpoint debe ser idempotente: si el cliente hace dos veces clic no se le puede cobrar dos veces. Pero cada solicitud de cancelación debe quedar registrada en auditoría.
5. El endpoint debe responder en menos de 150 ms (p95). Antes de confirmar la cancelación, valida en línea la dirección de recogida contra el proveedor externo GeoValida (la consulta tarda ~400 ms).
6. A los clientes corporativos se les aplica la tarifa preferencial (ver tabla adjunta).
7. Al cancelar, notifica al cliente por correo y, si la guía ya fue pagada, devuelve el dinero.

Con eso pueden arrancar. Cualquier duda me escriben.

---

El proyecto base está en la carpeta `starter/`. Para correr las pruebas: `dotnet test` dentro de `starter/`.
