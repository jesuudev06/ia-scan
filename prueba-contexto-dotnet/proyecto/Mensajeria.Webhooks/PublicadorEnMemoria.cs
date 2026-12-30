namespace Mensajeria.Webhooks;

/// <summary>Doble en memoria del bus interno: registra lo publicado para inspección en pruebas.</summary>
public sealed class PublicadorEnMemoria : IPublicador
{
    private readonly List<EventoNormalizado> _publicados = new();

    public IReadOnlyList<EventoNormalizado> Publicados => _publicados;

    public void Publicar(EventoNormalizado evento) => _publicados.Add(evento);
}
