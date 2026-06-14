using Microsoft.AspNetCore.Mvc;
using YoutubeTimeline.Api.DTOs;
using YoutubeTimeline.Api.Services;

namespace YoutubeTimeline.Api.Controllers;

[ApiController]
[Route("api/timeline")]
public class TimelineController : ControllerBase
{
    private readonly TimelineService _timelineService;
    
    public TimelineController(TimelineService timelineService)
    {
        _timelineService = timelineService;
    }
    
    [HttpGet]
    public async Task<ActionResult<TimelineResponseDto>> GetTimeline([FromQuery] int userId = 1, [FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] int? year = null)
    {
        var result = await _timelineService.GetTimelineAsync(userId, page, pageSize, year);
        return Ok(result);
    }
    
    [HttpGet("creator/{id}")]
    public async Task<ActionResult<CreatorDetailDto>> GetCreatorDetail(int id, [FromQuery] int userId = 1)
    {
        var detail = await _timelineService.GetCreatorDetailAsync(id, userId);
        if (detail == null) return NotFound();
        return Ok(detail);
    }
}
