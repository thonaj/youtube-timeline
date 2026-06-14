using Microsoft.EntityFrameworkCore;
using YoutubeTimeline.Api.Data;
using YoutubeTimeline.Api.DTOs;
using YoutubeTimeline.Api.Models;

namespace YoutubeTimeline.Api.Services;

public class ImportService
{
    private readonly AppDbContext _db;
    private readonly TakeoutParserService _parser;
    private readonly ILogger<ImportService> _logger;
    
    public ImportService(AppDbContext db, TakeoutParserService parser, ILogger<ImportService> logger)
    {
        _db = db;
        _parser = parser;
        _logger = logger;
    }
    
    public async Task<ImportResultDto> ImportTakeoutAsync(int userId, string htmlContent)
    {
        // Ensure the user exists (create a default one if not)
        var user = await _db.Users.FindAsync(userId);
        if (user == null)
        {
            user = new User
            {
                GoogleId = $"import_{userId}",
                Email = $"import_{userId}@local",
                Name = $"Import User {userId}"
            };
            _db.Users.Add(user);
            await _db.SaveChangesAsync();
            userId = user.Id;
            _logger.LogInformation("Created default user with Id={UserId} for import", userId);
        }
        
        // Step 1: Parse the entire file into memory
        var (parsedEvents, errors) = _parser.ParseWatchHistory(htmlContent);
        
        _logger.LogInformation("Parsed {Count} events from file with {ErrorCount} errors", 
            parsedEvents.Count, errors.Count);
        
        // Log first 5 parsed events with their dates for debugging
        for (int i = 0; i < Math.Min(5, parsedEvents.Count); i++)
        {
            var e = parsedEvents[i];
            _logger.LogInformation("PARSED EVENT {Idx}: VideoId={VideoId}, Title='{Title}', WatchedAt={WatchedAt:O}, ChannelName={Channel}", 
                i, e.VideoId, e.VideoTitle, e.WatchedAt, e.ChannelName);
        }
        
        // Step 2: Filter out events without channel info and log warnings
        var validEvents = new List<ParsedWatchEvent>();
        var skippedNoChannel = 0;
        var skippedNoVideoId = 0;
        
        foreach (var evt in parsedEvents)
        {
            if (string.IsNullOrWhiteSpace(evt.VideoId))
            {
                skippedNoVideoId++;
                continue;
            }
            
            if (string.IsNullOrWhiteSpace(evt.ChannelName))
            {
                skippedNoChannel++;
                continue;
            }
            
            validEvents.Add(evt);
        }
        
        if (skippedNoVideoId > 0)
            _logger.LogInformation("Skipped {Count} events with no video ID", skippedNoVideoId);
        
        if (skippedNoChannel > 0)
            _logger.LogInformation("Skipped {Count} events with no channel info", skippedNoChannel);
        
        // Step 3: Deduplicate creators by ChannelId
        var creatorMap = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        foreach (var evt in validEvents)
        {
            var channelId = evt.ChannelId ?? evt.ChannelName!.ToLower().Replace(" ", "");
            // First name wins for each channel
            if (!creatorMap.ContainsKey(channelId))
            {
                creatorMap[channelId] = evt.ChannelName!;
            }
        }
        
        _logger.LogInformation("Found {Count} unique creators", creatorMap.Count);
        
        // Step 4: Find existing creators and insert new ones
        var existingCreators = await _db.Creators
            .Where(c => creatorMap.Keys.Contains(c.ChannelId))
            .ToListAsync();
        
        var existingChannelIds = new HashSet<string>(existingCreators.Select(c => c.ChannelId), StringComparer.OrdinalIgnoreCase);
        var creatorsToInsert = new List<Creator>();
        
        foreach (var (channelId, name) in creatorMap)
        {
            if (!existingChannelIds.Contains(channelId))
            {
                creatorsToInsert.Add(new Creator
                {
                    ChannelId = channelId,
                    Name = name,
                    ThumbnailUrl = null // Let frontend fallback to ui-avatars.com
                });
            }
        }
        
        if (creatorsToInsert.Count > 0)
        {
            _db.Creators.AddRange(creatorsToInsert);
            await _db.SaveChangesAsync();
            _logger.LogInformation("Inserted {Count} new creators", creatorsToInsert.Count);
        }
        else
        {
            _logger.LogInformation("No new creators to insert, all {Count} already exist", existingCreators.Count);
        }
        
        // Build channelId -> Creator lookup from all creators (existing + new)
        var channelIdToCreator = new Dictionary<string, Creator>(StringComparer.OrdinalIgnoreCase);
        foreach (var creator in existingCreators)
        {
            channelIdToCreator[creator.ChannelId] = creator;
        }
        foreach (var creator in creatorsToInsert)
        {
            channelIdToCreator[creator.ChannelId] = creator;
        }
        
        // Step 5: Build all watch events (keep all watches, no dedup)
        var watchEvents = new List<WatchEvent>();
        var missingCreatorCount = 0;
        foreach (var evt in validEvents)
        {
            var channelId = evt.ChannelId ?? evt.ChannelName!.ToLower().Replace(" ", "");
            
            if (!channelIdToCreator.TryGetValue(channelId, out var creator))
            {
                missingCreatorCount++;
                _logger.LogWarning("Event '{Title}' has channelId '{ChannelId}' not found in creator map", 
                    evt.VideoTitle, channelId);
                continue;
            }
            
            watchEvents.Add(new WatchEvent
            {
                UserId = userId,
                CreatorId = creator.Id,
                VideoId = evt.VideoId,
                VideoTitle = evt.VideoTitle,
                VideoThumbnail = $"https://img.youtube.com/vi/{evt.VideoId}/mqdefault.jpg",
                WatchedAt = evt.WatchedAt
            });
        }
        
        if (missingCreatorCount > 0)
            _logger.LogWarning("Skipped {Count} events with missing creator mapping", missingCreatorCount);
        
        // Step 6: Insert all watch events using EF Core
        _logger.LogInformation("Inserting {Count} watch events...", watchEvents.Count);
        
        // Log first 3 events with full details to debug FK issues
        for (int i = 0; i < Math.Min(3, watchEvents.Count); i++)
        {
            var evt = watchEvents[i];
            _logger.LogInformation("Event {Idx}: CreatorId={CreatorId}, UserId={UserId}, VideoId={VideoId}, Title='{Title}'", 
                i, evt.CreatorId, evt.UserId, evt.VideoId, evt.VideoTitle);
        }
        
        _db.WatchEvents.AddRange(watchEvents);
        await _db.SaveChangesAsync();
        _logger.LogInformation("Inserted {Count} watch events", watchEvents.Count);
        
        _logger.LogInformation("Import complete: {Imported} events imported, {Creators} creators, {Errors} errors",
            watchEvents.Count, creatorsToInsert.Count, errors.Count);
        
        return new ImportResultDto(watchEvents.Count, creatorsToInsert.Count, errors);
    }
}
