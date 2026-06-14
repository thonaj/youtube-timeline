using Microsoft.EntityFrameworkCore;
using Serilog;
using Serilog.Events;
using YoutubeTimeline.Api.Data;
using YoutubeTimeline.Api.Services;

var builder = WebApplication.CreateBuilder(args);

// Configure Serilog for file + console logging
Log.Logger = new LoggerConfiguration()
    .MinimumLevel.Information()
    .MinimumLevel.Override("Microsoft.AspNetCore", LogEventLevel.Warning)
    .MinimumLevel.Override("YoutubeTimeline", LogEventLevel.Debug)
    .WriteTo.Console()
    .WriteTo.File(
        Path.Combine(AppContext.BaseDirectory, "logs", "youtube-timeline-.log"),
        rollingInterval: RollingInterval.Day,
        retainedFileCountLimit: 7,
        outputTemplate: "{Timestamp:yyyy-MM-dd HH:mm:ss.fff zzz} [{Level:u3}] {Message:lj}{NewLine}{Exception}")
    .CreateLogger();

builder.Host.UseSerilog();

// Load .env file
DotNetEnv.Env.Load();

// Add services
builder.Services.AddControllers();
builder.Services.AddHttpClient();

// Database
var dbPath = Path.Combine(AppContext.BaseDirectory, "youtube_timeline.db");
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite($"Data Source={dbPath}"));

// Services
builder.Services.AddScoped<TimelineService>();
builder.Services.AddScoped<TakeoutParserService>();
builder.Services.AddScoped<ImportService>();

// CORS
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

var app = builder.Build();

// Auto-migrate database
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
}

app.UseCors();
app.MapControllers();

try
{
    Log.Information("Starting YouTube Timeline API");
    app.Run();
}
catch (Exception ex)
{
    Log.Fatal(ex, "Application terminated unexpectedly");
}
finally
{
    Log.CloseAndFlush();
}
