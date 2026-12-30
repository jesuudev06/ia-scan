namespace Mensajeria.Webhooks;

public class EventoService
{
    private readonly IEventoStore _store;
    private readonly IPublicador _publicador;
    private readonly string _tokenEsperado;

    public EventoService(IEventoStore store, IPublicador publicador, string tokenEsperado)
    {
        _store = store;
        _publicador = publicador;
        _tokenEsperado = tokenEsperado;
    }

    /// <summary>
    /// Procesa un evento recibido de Gupshup y devuelve la decisión con su código HTTP.
    /// Puedes modificar los modelos o agregar lo que necesites.
    /// </summary>
    public ResultadoProcesamiento Procesar(EventoGupshup? evento, string? tokenRecibido)
    {
        throw new NotImplementedException("Implementa el procesamiento de eventos de Gupshup");
    }
}
