using Microsoft.EntityFrameworkCore;
using YoutubeTimeline.Api.Data;
using YoutubeTimeline.Api.DTOs;

namespace YoutubeTimeline.Api.Services;

public class TimelineService
{
    private readonly AppDbContext _db;
    
    public TimelineService(AppDbContext db)
    {
        _db = db;
    }
    
    public async Task<TimelineResponseDto> GetTimelineAsync(int userId, int page = 1, int pageSize = 20, int? year = null)
    {
        // Use raw SQL to do the grouping efficiently at the database level
        // SQLite supports GROUP BY but EF Core can't translate complex GroupBy with joins
        var whereClause = year.HasValue
            ? "WHERE w.UserId = @p0 AND w.WatchedAt >= @p1 AND w.WatchedAt < @p2"
            : "WHERE w.UserId = @p0";
        
        var sql = $@"
            SELECT c.Id AS CreatorId, c.ChannelId, c.Name AS CreatorName, c.ThumbnailUrl,
                   MIN(w.WatchedAt) AS FirstWatched,
                   COUNT(*) AS VideoCount
            FROM WatchEvents w
            INNER JOIN Creators c ON w.CreatorId = c.Id
            {whereClause}
            GROUP BY c.Id, c.ChannelId, c.Name, c.ThumbnailUrl
            ORDER BY FirstWatched";
        
        // Use raw ADO.NET to avoid record constructor issues with SqlQueryRaw
        var rawResults = new List<TimelineItemDto>();
        var conn = _db.Database.GetDbConnection();
        await conn.OpenAsync();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = sql;
        cmd.Parameters.Add(new Microsoft.Data.Sqlite.SqliteParameter("@p0", userId));
        if (year.HasValue)
        {
            cmd.Parameters.Add(new Microsoft.Data.Sqlite.SqliteParameter("@p1", new DateTime(year.Value, 1, 1, 0, 0, 0, DateTimeKind.Utc)));
            cmd.Parameters.Add(new Microsoft.Data.Sqlite.SqliteParameter("@p2", new DateTime(year.Value + 1, 1, 1, 0, 0, 0, DateTimeKind.Utc)));
        }
        using var reader = await cmd.ExecuteReaderAsync();
        while (await reader.ReadAsync())
        {
            rawResults.Add(new TimelineItemDto(
                reader.GetInt32(0),   // CreatorId
                reader.GetString(1),  // ChannelId
                reader.GetString(2),  // CreatorName
                reader.IsDBNull(3) ? null : reader.GetString(3), // ThumbnailUrl
                reader.GetDateTime(4), // FirstWatched
                reader.GetInt32(5)    // VideoCount
            ));
        }
        await conn.CloseAsync();
        
        var totalItems = rawResults.Count;
        var totalPages = (int)Math.Ceiling(totalItems / (double)pageSize);
        
        var items = rawResults
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToList();
        
        return new TimelineResponseDto(items, page, totalPages, totalItems);
    }
    
    public async Task<CreatorDetailDto?> GetCreatorDetailAsync(int creatorId, int userId)
    {
        var creator = await _db.Creators
            .FirstOrDefaultAsync(c => c.Id == creatorId);
        
        if (creator == null) return null;
        
        var watchEvents = await _db.WatchEvents
            .Where(w => w.CreatorId == creatorId && w.UserId == userId)
            .OrderByDescending(w => w.WatchedAt)
            .Take(50)
            .ToListAsync();
        
        var recentVideos = watchEvents
            .Select(w => new WatchEventDto(w.Id, w.VideoId, w.VideoTitle, w.VideoThumbnail, w.WatchedAt))
            .ToList();
        
        return new CreatorDetailDto(
            creator.Id,
            creator.ChannelId,
            creator.Name,
            creator.Description,
            creator.ThumbnailUrl,
            creator.BannerUrl,
            creator.SubscriberCount,
            creator.VideoCount,
            recentVideos
        );
    }
}
