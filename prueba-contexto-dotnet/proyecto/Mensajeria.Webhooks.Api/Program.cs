using Mensajeria.Webhooks;

var builder = WebApplication.CreateBuilder(args);

var tokenEsperado = builder.Configuration["Gupshup:Token"] ?? "gs_token_pruebas_locales";

builder.Services.AddSingleton<IEventoStore, EventoStoreEnMemoria>();
builder.Services.AddSingleton<IPublicador, PublicadorEnMemoria>();
builder.Services.AddSingleton(sp => new EventoService(
    sp.GetRequiredService<IEventoStore>(),
    sp.GetRequiredService<IPublicador>(),
    tokenEsperado));

var app = builder.Build();

app.MapPost("/webhooks/gupshup", (EventoGupshup? evento, HttpRequest request, EventoService service) =>
{
    var tokenRecibido = request.Headers["X-Gupshup-Token"].FirstOrDefault();
    var resultado = service.Procesar(evento, tokenRecibido);
    return Results.Json(resultado, statusCode: resultado.CodigoHttp);
});

app.Run();
