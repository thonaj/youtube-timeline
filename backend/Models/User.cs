using System.ComponentModel.DataAnnotations;

namespace YoutubeTimeline.Api.Models;

public class User
{
    public int Id { get; set; }
    
    [Required]
    public string GoogleId { get; set; } = string.Empty;
    
    [Required]
    public string Email { get; set; } = string.Empty;
    
    [Required]
    public string Name { get; set; } = string.Empty;
    
    public string? AvatarUrl { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public List<WatchEvent> WatchEvents { get; set; } = new();
}
