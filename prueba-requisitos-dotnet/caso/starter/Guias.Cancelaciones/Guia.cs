namespace Guias.Cancelaciones;

public sealed class Guia
{
    public string Id { get; set; } = string.Empty;
    public EstadoGuia Estado { get; set; }
    public DateTimeOffset FechaRecogidaProgramada { get; set; }
    public decimal TarifaBase { get; set; }
    public bool EsClienteCorporativo { get; set; }
    public bool YaFuePagada { get; set; }
    public bool Cancelada { get; set; }
}
