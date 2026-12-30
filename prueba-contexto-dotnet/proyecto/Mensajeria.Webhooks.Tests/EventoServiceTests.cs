namespace Mensajeria.Webhooks.Tests;

public class EventoServiceTests
{
    private const string Token = "token-de-prueba";

    [Fact]
    public void Procesar_MensajeEntranteConTokenValido_LoNormalizaYPublica()
    {
        var store = new EventoStoreEnMemoria();
        var publicador = new PublicadorEnMemoria();
        var service = new EventoService(store, publicador, Token);

        var evento = new EventoGupshup
        {
            EventoId = "evt-7c1a9e20",
            Tipo = "message",
            Timestamp = 1797861600000, // 2026-12-21T14:00:00Z
            Mensaje = new MensajeGupshup
            {
                Id = "wamid.1",
                De = "573001234567",
                Tipo = "text",
                Texto = "Hola"
            }
        };

        var resultado = service.Procesar(evento, Token);

        Assert.Equal(ResultadoEstado.Aceptado, resultado.Estado);
        Assert.Equal(200, resultado.CodigoHttp);

        var publicado = Assert.Single(publicador.Publicados);
        Assert.Equal("evt-7c1a9e20", publicado.EventoId);
        Assert.Equal(TipoEvento.MensajeEntrante, publicado.Tipo);
        Assert.Equal("wamid.1", publicado.MessageId);
        Assert.Equal("+573001234567", publicado.Telefono);
        Assert.Equal("Hola", publicado.Texto);
        Assert.Null(publicado.Estado);
        Assert.Equal(new DateTimeOffset(2026, 12, 21, 14, 0, 0, TimeSpan.Zero), publicado.OcurridoEn);
    }
}
