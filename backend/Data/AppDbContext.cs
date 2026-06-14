using Microsoft.EntityFrameworkCore;
using YoutubeTimeline.Api.Models;

namespace YoutubeTimeline.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }
    
    public DbSet<User> Users => Set<User>();
    public DbSet<Creator> Creators => Set<Creator>();
    public DbSet<WatchEvent> WatchEvents => Set<WatchEvent>();
    
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasIndex(u => u.GoogleId).IsUnique();
            entity.HasMany(u => u.WatchEvents)
                  .WithOne(w => w.User)
                  .HasForeignKey(w => w.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
        
        modelBuilder.Entity<Creator>(entity =>
        {
            entity.HasIndex(c => c.ChannelId).IsUnique();
            entity.HasMany(c => c.WatchEvents)
                  .WithOne(w => w.Creator)
                  .HasForeignKey(w => w.CreatorId)
                  .OnDelete(DeleteBehavior.SetNull);
        });
        
        modelBuilder.Entity<WatchEvent>(entity =>
        {
            entity.HasIndex(w => w.WatchedAt);
            entity.HasIndex(w => w.VideoId);
        });
    }
}
