# Correo — Paquete del proyecto Hub de Mensajería

**De:** Andrés M. — Líder de proyecto
**Para:** Desarrollo
**Fecha:** 23-dic-2026, 18:42
**Asunto:** Paquete del proyecto Hub de Mensajería — arranca con esto

Hola,

Te reenvío todo lo que tengo del proyecto de Mensajería para que vayas revisando y analizando. La idea era sentarnos mañana a refinar, pero se me cruzó el comité con la gerencia y Marcela está en la feria de proveedores toda la semana. No alcanzamos a hacer la reunión.

Lo que hay que hacer sale este sprint, así que este paquete es tu único insumo por ahora. Quedaron en la carpeta `archivos-contexto/` dentro del proyecto, tal cual me llegaron, sin editar:

- `01-epica-mensajeria.md`: la épica y las historias que escribió Marcela (dueña de producto).
- `02-acta-kickoff.pdf`: el acta de la reunión de kickoff del 18 de diciembre.
- `03-anexo-tecnico-proveedor-v2.pdf`: el anexo técnico de integración con Gupshup, versión 2.
- `04-hilo-correos.md`: el hilo de correos de esos días, por si hay algo que se movió después del kickoff.
- `05-anexo-tecnico-proveedor-v1.md`: el anexo v1. Quedó viejo, pero lo dejo porque es el que teníamos al inicio.
- `06-contexto-negocio-glosario.md`: contexto de negocio, glosario y política de seguridad.

El proyecto base es la solución que está en la raíz de esta carpeta (`Mensajeria.Webhooks.sln`). Ahí ya están los modelos, el endpoint, los dobles en memoria del store y del bus, un test de ejemplo y el `NOTAS.md`. Los payloads de ejemplo están en `ejemplos/`. Para correr las pruebas: `dotnet test` en la raíz del proyecto.

No tenemos tiempo de montar integración real con Gupshup ni base de datos: con los dobles y los ejemplos es suficiente para esta entrega. Si algo no te cuadra o no está definido, decide tú y déjalo escrito en `NOTAS.md`; cuando volvamos a hablar lo revisamos. Yo estoy en comité toda la semana, así que si me escribes demoro en contestar.

Gracias,

Andrés M.
Líder de proyecto — Hub de Mensajería
