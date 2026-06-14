using System.ComponentModel.DataAnnotations;

namespace YoutubeTimeline.Api.Models;

public class WatchEvent
{
    public int Id { get; set; }
    
    public int UserId { get; set; }
    public User User { get; set; } = null!;
    
    public int? CreatorId { get; set; }
    public Creator? Creator { get; set; }
    
    [Required]
    public string VideoId { get; set; } = string.Empty;
    
    [Required]
    public string VideoTitle { get; set; } = string.Empty;
    
    public string? VideoThumbnail { get; set; }
    
    public DateTime WatchedAt { get; set; }
}
