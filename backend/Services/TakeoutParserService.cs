using System.Globalization;
using System.Text.RegularExpressions;
using System.Text.Json;
using YoutubeTimeline.Api.DTOs;
using YoutubeTimeline.Api.Models;

namespace YoutubeTimeline.Api.Services;

public class TakeoutParserService
{
    private readonly ILogger<TakeoutParserService> _logger;

    private static readonly Regex VideoLinkRegex = new(
        @"<a\s+href=""https?://(?:www\.)?youtube\.com/watch\?v=([^""&]+)[^""]*""[^>]*>(.*?)</a>",
        RegexOptions.IgnoreCase | RegexOptions.Compiled);

    private static readonly Regex ChannelLinkRegex = new(
        @"<a\s+href=""https?://(?:www\.)?youtube\.com/channel/([^""]+)""[^>]*>(.*?)</a>",
        RegexOptions.IgnoreCase | RegexOptions.Compiled);

    private static readonly Regex DateRegex = new(
        @"(\w+[\s\u00A0\u202F]+\d{1,2},[\s\u00A0\u202F]+\d{4},[\s\u00A0\u202F]+\d{1,2}:\d{2}:\d{2}[\s\u00A0\u202F]+(?:AM|PM)[\s\u00A0\u202F]+\w+)",
        RegexOptions.IgnoreCase | RegexOptions.Compiled);

    private static readonly string[] DateFormats =
    [
        "MMM d, yyyy, h:mm:ss tt UTC",
        "MMM d, yyyy, h:mm:ss tt EDT",
        "MMM d, yyyy, h:mm:ss tt EST",
        "MMM d, yyyy, h:mm:ss tt PDT",
        "MMM d, yyyy, h:mm:ss tt PST",
        "MMM d, yyyy, h:mm:ss tt GMT",
        "MMM d, yyyy, h:mm:ss tt"
    ];

    public TakeoutParserService(ILogger<TakeoutParserService> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Parses a Google Takeout watch-history file (HTML or JSON) and returns watch events.
    /// </summary>
    public (List<ParsedWatchEvent> Events, List<string> Errors) ParseWatchHistory(string content)
    {
        if (string.IsNullOrEmpty(content))
        {
            _logger.LogWarning("ParseWatchHistory called with empty content");
            return ([], ["Empty content"]);
        }

        _logger.LogInformation("ParseWatchHistory: content length={Length}, first 200 chars={First200}", 
            content.Length, content[..Math.Min(200, content.Length)]);

        // Try JSON format first (newer Takeout exports)
        var trimmed = content.AsSpan().TrimStart();
        if (trimmed.Length > 0 && trimmed[0] == '[')
        {
            _logger.LogInformation("Detected JSON format");
            return ParseJsonFormat(content);
        }

        _logger.LogInformation("Detected HTML format");
        return ParseHtmlFormat(content);
    }

    private (List<ParsedWatchEvent> Events, List<string> Errors) ParseHtmlFormat(string html)
    {
        var events = new List<ParsedWatchEvent>();
        var errors = new List<string>();

        // Split by content-cell divs - each entry is in its own div
        var cellMatches = Regex.Split(html, @"<div\s+class=""content-cell[^""]*""[^>]*>")
            .Skip(1) // Skip everything before the first content-cell
            .ToArray();

        _logger.LogInformation("HTML parser: found {Count} content-cell divs", cellMatches.Length);

        foreach (var cell in cellMatches)
        {
            try
            {
                // Find the closing </div> to get just this cell's content
                var closeDiv = cell.IndexOf("</div>", StringComparison.Ordinal);
                var cellContent = closeDiv >= 0 ? cell[..closeDiv] : cell;

                // Extract video link - the first <a> tag linking to youtube.com/watch
                var videoMatch = VideoLinkRegex.Match(cellContent);
                if (!videoMatch.Success)
                {
                    // Log first few non-matching cells for debugging
                    if (events.Count == 0 && errors.Count < 3)
                    {
                        var snippet = cellContent.Length > 200 ? cellContent[..200] : cellContent;
                        _logger.LogDebug("No video link match in cell: {Snippet}", snippet);
                    }
                    continue;
                }

                var videoId = videoMatch.Groups[1].Value;
                var title = System.Net.WebUtility.HtmlDecode(videoMatch.Groups[2].Value.Trim());

                if (string.IsNullOrWhiteSpace(title))
                    continue;

                // Extract channel link - look for a channel link in the cell
                string? channelName = null;
                string? channelId = null;

                var channelMatch = ChannelLinkRegex.Match(cellContent);
                if (channelMatch.Success)
                {
                    channelId = channelMatch.Groups[1].Value;
                    channelName = System.Net.WebUtility.HtmlDecode(channelMatch.Groups[2].Value.Trim());
                }

                // Extract date - "Watched on <date>"
                DateTime? watchedAt = null;
                var dateMatch = DateRegex.Match(cellContent);
                if (dateMatch.Success)
                {
                    var dateStr = dateMatch.Groups[1].Value;
                    watchedAt = ParseDate(dateStr);
                    if (watchedAt == null)
                    {
                        _logger.LogDebug("Failed to parse date '{DateStr}' from cell: {Snippet}", 
                            dateStr, cellContent.Length > 150 ? cellContent[..150] : cellContent);
                    }
                }
                else
                {
                    // Log first few cells without dates to debug
                    if (events.Count < 5)
                    {
                        _logger.LogDebug("No date match in cell: {Snippet}", 
                            cellContent.Length > 200 ? cellContent[..200] : cellContent);
                    }
                }

                events.Add(new ParsedWatchEvent
                {
                    VideoId = videoId,
                    VideoTitle = title,
                    ChannelName = channelName,
                    ChannelId = channelId,
                    WatchedAt = watchedAt ?? DateTime.UtcNow
                });
            }
            catch (Exception ex)
            {
                errors.Add($"Error parsing entry: {ex.Message}");
            }
        }

        _logger.LogInformation("HTML parser: parsed {Count} events, {ErrorCount} errors", events.Count, errors.Count);
        return (events, errors);
    }

    private (List<ParsedWatchEvent> Events, List<string> Errors) ParseJsonFormat(string json)
    {
        var events = new List<ParsedWatchEvent>();
        var errors = new List<string>();

        try
        {
            using var doc = JsonDocument.Parse(json);
            var totalElements = 0;
            
            foreach (var element in doc.RootElement.EnumerateArray())
            {
                totalElements++;
                try
                {
                    // Skip non-YouTube entries
                    if (element.TryGetProperty("header", out var headerEl))
                    {
                        var header = headerEl.GetString() ?? "";
                        if (!header.Contains("YouTube", StringComparison.OrdinalIgnoreCase))
                            continue;
                    }

                    var title = "";
                    var videoId = "";
                    string? channelName = null;
                    string? channelId = null;
                    DateTime? watchedAt = null;

                    if (element.TryGetProperty("title", out var titleEl))
                        title = titleEl.GetString() ?? "";

                    if (element.TryGetProperty("titleUrl", out var urlEl))
                    {
                        var url = urlEl.GetString() ?? "";
                        var match = Regex.Match(url, @"v=([^&]+)");
                        if (match.Success)
                            videoId = match.Groups[1].Value;
                    }

                    if (element.TryGetProperty("subtitles", out var subs) && subs.GetArrayLength() > 0)
                    {
                        var sub = subs[0];
                        if (sub.TryGetProperty("name", out var nameEl))
                            channelName = nameEl.GetString();
                        if (sub.TryGetProperty("url", out var urlEl2))
                        {
                            var url = urlEl2.GetString() ?? "";
                            var match = Regex.Match(url, @"channel/([^/]+)");
                            if (match.Success)
                                channelId = match.Groups[1].Value;
                        }
                    }

                    if (element.TryGetProperty("time", out var timeEl))
                    {
                        var timeStr = timeEl.GetString();
                        if (!string.IsNullOrEmpty(timeStr))
                        {
                            if (DateTime.TryParse(timeStr, null, DateTimeStyles.RoundtripKind, out var parsed))
                                watchedAt = parsed;
                        }
                    }

                    // Skip entries without a video ID (ads, searches, etc.)
                    if (string.IsNullOrEmpty(videoId))
                        continue;

                    events.Add(new ParsedWatchEvent
                    {
                        VideoId = videoId,
                        VideoTitle = title,
                        ChannelName = channelName,
                        ChannelId = channelId,
                        WatchedAt = watchedAt ?? DateTime.UtcNow
                    });
                }
                catch (Exception ex)
                {
                    errors.Add($"Error parsing JSON entry: {ex.Message}");
                }
            }

            _logger.LogInformation("JSON parser: {Total} total elements, {Events} events parsed, {Errors} errors", 
                totalElements, events.Count, errors.Count);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to parse JSON");
            errors.Add($"Error parsing JSON: {ex.Message}");
        }

        return (events, errors);
    }

    private static DateTime? ParseDate(string dateStr)
    {
        // Normalize non-breaking spaces and narrow no-break spaces to regular spaces
        dateStr = dateStr.Replace('\u00A0', ' ').Replace('\u202F', ' ');
        
        foreach (var fmt in DateFormats)
        {
            if (DateTime.TryParseExact(dateStr, fmt,
                    CultureInfo.InvariantCulture,
                    DateTimeStyles.AssumeUniversal,
                    out var parsed))
            {
                return parsed;
            }
        }

        // Fallback to flexible parsing
        if (DateTime.TryParse(dateStr, CultureInfo.InvariantCulture, DateTimeStyles.AssumeUniversal, out var fallback))
            return fallback;

        return null;
    }
}

public class ParsedWatchEvent
{
    public string VideoId { get; set; } = string.Empty;
    public string VideoTitle { get; set; } = string.Empty;
    public string? ChannelName { get; set; }
    public string? ChannelId { get; set; }
    public DateTime WatchedAt { get; set; }
}
