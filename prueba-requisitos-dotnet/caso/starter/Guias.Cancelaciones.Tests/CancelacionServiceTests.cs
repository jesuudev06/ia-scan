namespace Guias.Cancelaciones.Tests;

public class CancelacionServiceTests
{
    [Fact]
    public void Evaluar_GuiaProgramadaConAnticipacion_PermiteSinCobro()
    {
        var guia = new Guia
        {
            Id = "G-1001",
            Estado = EstadoGuia.Programada,
            TarifaBase = 12000m,
            FechaRecogidaProgramada = new DateTimeOffset(2026, 12, 30, 9, 0, 0, TimeSpan.FromHours(-5))
        };
        var solicitud = new SolicitudCancelacion(
            guia.Id,
            new DateTimeOffset(2026, 12, 28, 10, 0, 0, TimeSpan.FromHours(-5)));

        var resultado = new CancelacionService().Evaluar(guia, solicitud);

        Assert.True(resultado.Permitida);
        Assert.Equal(0m, resultado.Cobro);
    }
}
