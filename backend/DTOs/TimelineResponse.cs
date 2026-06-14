namespace YoutubeTimeline.Api.DTOs;

public record TimelineItemDto(
    int CreatorId,
    string ChannelId,
    string CreatorName,
    string? ThumbnailUrl,
    DateTime FirstWatched,
    int VideoCount
);

public record CreatorDetailDto(
    int Id,
    string ChannelId,
    string Name,
    string? Description,
    string? ThumbnailUrl,
    string? BannerUrl,
    long? SubscriberCount,
    long? VideoCount,
    List<WatchEventDto> RecentVideos
);

public record WatchEventDto(
    int Id,
    string VideoId,
    string VideoTitle,
    string? VideoThumbnail,
    DateTime WatchedAt
);

public record UserDto(
    long Id,
    string GoogleId,
    string Email,
    string Name,
    string? AvatarUrl
);

public record ImportResultDto(
    int TotalImported,
    int NewCreators,
    List<string> Errors
);

public record TimelineResponseDto(
    List<TimelineItemDto> Items,
    int Page,
    int TotalPages,
    int TotalItems
);
