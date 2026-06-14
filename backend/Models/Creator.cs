using System.ComponentModel.DataAnnotations;

namespace YoutubeTimeline.Api.Models;

public class Creator
{
    public int Id { get; set; }
    
    [Required]
    public string ChannelId { get; set; } = string.Empty;
    
    [Required]
    public string Name { get; set; } = string.Empty;
    
    public string? Description { get; set; }
    
    public string? ThumbnailUrl { get; set; }
    
    public string? BannerUrl { get; set; }
    
    public long? SubscriberCount { get; set; }
    
    public long? VideoCount { get; set; }
    
    public List<WatchEvent> WatchEvents { get; set; } = new();
}
