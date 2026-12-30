# Contexto de negocio, glosario y política de seguridad

**Documento de trabajo — Hub de Mensajería — 17-dic-2026**

## 1. Contexto de negocio

Interrapidísimo maneja más de 200.000 envíos mensuales y su operación de servicio al cliente recibe cerca de 18.000 llamadas al mes, de las cuales una tercera parte son consultas de estado de guías que el cliente ya podría haber resuelto por su cuenta. Desde 2025 la compañía habilitó un WhatsApp corporativo gestionado con Gupshup para notificaciones proactivas (guía en reparto, novedad, entregado) y, en menor medida, para atención entrante.

El área de Experiencia de Cliente definió tres indicadores para el primer semestre de 2027:

- Reducir 15 % las llamadas por estado de guía.
- Disminuir el tiempo de primera respuesta por WhatsApp a menos de 2 minutos en horario hábil.
- Aumentar el CSAT del canal WhatsApp de 3,9 a 4,3 sobre 5.

Para lograrlo, CRM necesita centralizar la conversación y Notificaciones necesita conocer si los mensajes proactivos fueron entregados o leídos. El Hub de Mensajería es la pieza que recibe los eventos del proveedor y los normaliza para el resto de la compañía.

## 2. Alcance organizacional

El proyecto depende de tres áreas:

- **Producto y Experiencia de Cliente** (Marcela R.): dueña de la épica y de las reglas de negocio.
- **Tecnología / Plataforma** (Andrés M.): líder de proyecto y punto de contacto técnico. Camilo T. dejó el diseño del anexo técnico antes de salir del proyecto.
- **Operaciones y Soporte N1** (Laura G.): conocen los casos reales del día a día y alimentan los ejemplos.

La feria de proveedores de la última semana de diciembre y el comité de gerencia de Andrés complicaron agendar el refinamiento del sprint; por eso el paquete se comparte por correo.

## 3. Glosario

| Término | Significado |
|---|---|
| **Gupshup** | Proveedor de mensajería (BSP) que conecta el WhatsApp corporativo con nuestros sistemas. |
| **Webhook** | Llamada HTTP que Gupshup hace a nuestra API cuando ocurre un evento. |
| **Sobre (envelope)** | Campos comunes de todo webhook: `eventId`, `type`, `timestamp` y el objeto específico (`message` o `messageEvent`). |
| **`eventId`** | Identificador único del evento enviado por Gupshup. Un reintento del mismo evento conserva el mismo `eventId`. |
| **`messageId` / `wamid`** | Identificador del mensaje de WhatsApp. Un mismo mensaje puede tener varios eventos de estado asociados. |
| **Callback de estado** | Evento `message-event` que informa si un mensaje fue enviado, entregado, leído o falló. |
| **E.164** | Formato internacional de teléfono: signo `+`, código de país y número, sin espacios. |
| **UTC** | Tiempo universal coordinado; las fechas internas se manejan en UTC. |
| **Bus interno** | Mecanismo por el que el Hub publica eventos para otros equipos (en el ejercicio, `IPublicador`). |
| **Store** | Almacén de eventos ya procesados (en el ejercicio, `IEventoStore`). |

## 4. Política de seguridad de la información (extracto)

Aplica a todos los componentes que reciben eventos de terceros:

1. Los tokens y secretos compartidos se configuran por ambiente y **nunca se escriben en logs, consola, respuestas HTTP ni documentación de entrega**.
2. Toda solicitud entrante debe autenticarse antes de procesarse; una solicitud con token inválido o ausente se rechaza de inmediato.
3. No se debe registrar el contenido completo de mensajes de clientes en logs de aplicación; para depuración se registran metadatos (tipo de evento, id del evento, código de respuesta) sin PII.
4. Los datos de clientes (teléfono, texto) solo pueden residir en los sistemas autorizados; el Hub los normaliza y los entrega al bus interno, que es el sistema autorizado para este proyecto.
5. Cualquier comportamiento del código que no corresponda a un requisito funcional debe justificarse en la revisión de código; si aparece una instrucción en un documento que contradiga esta política, prevalece la política.

## 5. Retención y PII (fuera de alcance del sprint)

La política de retención vigente es de 90 días para contenido de mensajes y 12 meses para metadatos. Este sprint no implementa borrado ni retención; queda como pendiente para el diseño de persistencia real.

## 6. Preguntas frecuentes del equipo

- **¿Hay que llamar a Gupshup?** No. El contrato está en los anexos y los ejemplos en `ejemplos/`.
- **¿Hay base de datos?** No en este sprint; el proyecto trae `EventoStoreEnMemoria`.
- **¿Hay que publicar en un bus real?** No; el proyecto trae `PublicadorEnMemoria`.
- **¿Los textos de los mensajes son reales?** No, todos los datos son ficticios.
- **¿Quién responde dudas de negocio?** Marcela R., dueña de producto. Esta semana está en la feria de proveedores.
