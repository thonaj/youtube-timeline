using System.IO.Compression;
using Microsoft.AspNetCore.Mvc;
using YoutubeTimeline.Api.DTOs;
using YoutubeTimeline.Api.Services;

namespace YoutubeTimeline.Api.Controllers;

[ApiController]
[Route("api/import")]
public class ImportController : ControllerBase
{
    private readonly ILogger<ImportController> _logger;
    private readonly ImportService _importService;
    private readonly TakeoutParserService _parser;
    
    public ImportController(ImportService importService, TakeoutParserService parser, ILogger<ImportController> logger)
    {
        _importService = importService;
        _parser = parser;
        _logger = logger;
    }
    
    /// <summary>
    /// Debug endpoint: parse a file and return raw results without importing to DB.
    /// </summary>
    [HttpPost("debug-parse")]
    [RequestSizeLimit(100_000_000)]
    public async Task<ActionResult> DebugParse(IFormFile file)
    {
        if (file == null || file.Length == 0)
            return BadRequest(new { error = "No file uploaded" });
        
        _logger.LogInformation("Debug-parse: {FileName}, Size: {Size}", file.FileName, file.Length);
        
        string content;
        if (file.FileName.EndsWith(".zip", StringComparison.OrdinalIgnoreCase))
        {
            var tempDir = Path.Combine(Path.GetTempPath(), "yt_debug_" + Guid.NewGuid().ToString("N"));
            try
            {
                Directory.CreateDirectory(tempDir);
                var zipPath = Path.Combine(tempDir, "debug.zip");
                await using (var fs = new FileStream(zipPath, FileMode.Create))
                    await file.CopyToAsync(fs);
                ZipFile.ExtractToDirectory(zipPath, tempDir);
                
                var files = Directory.GetFiles(tempDir, "*", SearchOption.AllDirectories);
                var results = new List<object>();
                foreach (var f in files)
                {
                    var fc = await System.IO.File.ReadAllTextAsync(f);
                    var (events, errors) = _parser.ParseWatchHistory(fc);
                    results.Add(new
                    {
                        file = Path.GetFileName(f),
                        path = f.Replace(tempDir, ""),
                        size = fc.Length,
                        eventsParsed = events.Count,
                        sampleEvents = events.Take(3).Select(e => new { e.VideoId, e.VideoTitle, e.ChannelName, e.WatchedAt }),
                        errors
                    });
                }
                return Ok(new { files = results });
            }
            finally
            {
                try { Directory.Delete(tempDir, true); } catch { }
            }
        }
        else
        {
            using var reader = new StreamReader(file.OpenReadStream());
            content = await reader.ReadToEndAsync();
            var (events, errors) = _parser.ParseWatchHistory(content);
            return Ok(new
            {
                fileName = file.FileName,
                contentLength = content.Length,
                contentPreview = content.Length > 500 ? content[..500] : content,
                eventsParsed = events.Count,
                sampleEvents = events.Take(5).Select(e => new { e.VideoId, e.VideoTitle, e.ChannelName, e.WatchedAt }),
                errors
            });
        }
    }
    
    [HttpPost("takeout")]
    [RequestSizeLimit(100_000_000)] // 100MB
    public async Task<ActionResult<ImportResultDto>> ImportTakeout(IFormFile file, [FromQuery] int userId = 1)
    {
        if (file == null || file.Length == 0)
            return BadRequest(new { error = "No file uploaded" });
        
        _logger.LogInformation("Importing file: {FileName}, Size: {Size} bytes, Type: {ContentType}",
            file.FileName, file.Length, file.ContentType);

        // Check if it's a zip file
        if (file.FileName.EndsWith(".zip", StringComparison.OrdinalIgnoreCase) ||
            file.ContentType == "application/zip" ||
            file.ContentType == "application/x-zip-compressed")
        {
            _logger.LogInformation("Detected zip file, extracting...");
            return await ImportZipFile(file, userId);
        }
        
        // Plain text (JSON or HTML)
        using var reader = new StreamReader(file.OpenReadStream());
        var content = await reader.ReadToEndAsync();
        
        var result = await _importService.ImportTakeoutAsync(userId, content);
        return Ok(result);
    }

    private async Task<ActionResult<ImportResultDto>> ImportZipFile(IFormFile file, int userId)
    {
        var totalImported = 0;
        var totalNewCreators = 0;
        var totalErrors = new List<string>();
        var tempDir = Path.Combine(Path.GetTempPath(), "yt_timeline_" + Guid.NewGuid().ToString("N"));
        
        try
        {
            Directory.CreateDirectory(tempDir);
            var zipPath = Path.Combine(tempDir, "upload.zip");
            
            // Save the zip to disk
            await using (var fs = new FileStream(zipPath, FileMode.Create))
            {
                await file.CopyToAsync(fs);
            }
            
            // Extract
            ZipFile.ExtractToDirectory(zipPath, tempDir);
            _logger.LogInformation("Extracted zip to: {TempDir}", tempDir);
            
            // Find all watch-history files (JSON and HTML)
            var watchFiles = Directory.GetFiles(tempDir, "watch-history*", SearchOption.AllDirectories);
            _logger.LogInformation("Found {Count} watch-history files", watchFiles.Length);
            
            foreach (var watchFile in watchFiles)
            {
                _logger.LogInformation("Processing: {File}", watchFile);
                var content = await System.IO.File.ReadAllTextAsync(watchFile);
                var result = await _importService.ImportTakeoutAsync(userId, content);
                totalImported += result.TotalImported;
                totalNewCreators += result.NewCreators;
                totalErrors.AddRange(result.Errors);
            }
            
            // Also search for Takeout/YouTube/data/ pattern
            var allJsonFiles = Directory.GetFiles(tempDir, "*.json", SearchOption.AllDirectories);
            foreach (var jsonFile in allJsonFiles)
            {
                if (watchFiles.Contains(jsonFile)) continue; // already processed
                var fileName = Path.GetFileName(jsonFile).ToLowerInvariant();
                if (fileName.Contains("watch") || fileName.Contains("history"))
                {
                    _logger.LogInformation("Processing additional JSON: {File}", jsonFile);
                    var content = await System.IO.File.ReadAllTextAsync(jsonFile);
                    var result = await _importService.ImportTakeoutAsync(userId, content);
                    totalImported += result.TotalImported;
                    totalNewCreators += result.NewCreators;
                    totalErrors.AddRange(result.Errors);
                }
            }
            
            _logger.LogInformation("Import complete: {Imported} events, {NewCreators} new creators, {Errors} errors", 
                totalImported, totalNewCreators, totalErrors.Count);
            return Ok(new ImportResultDto(totalImported, totalNewCreators, totalErrors));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to process zip file");
            return BadRequest(new { error = $"Failed to process zip file: {ex.Message}" });
        }
        finally
        {
            // Clean up temp directory
            try { Directory.Delete(tempDir, true); } catch { }
        }
    }
}
