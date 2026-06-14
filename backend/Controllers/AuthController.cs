using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using YoutubeTimeline.Api.Data;
using YoutubeTimeline.Api.DTOs;
using YoutubeTimeline.Api.Models;

namespace YoutubeTimeline.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly ILogger<AuthController> _logger;
    private readonly AppDbContext _db;
    private readonly HttpClient _httpClient;
    private readonly string _googleClientId;
    private readonly string _googleClientSecret;

    public AuthController(AppDbContext db, IHttpClientFactory httpClientFactory, ILogger<AuthController> logger)
    {
        _db = db;
        _httpClient = httpClientFactory.CreateClient();
        _logger = logger;
        _googleClientId = Environment.GetEnvironmentVariable("GOOGLE_CLIENT_ID") ?? "";
        _googleClientSecret = Environment.GetEnvironmentVariable("GOOGLE_CLIENT_SECRET") ?? "";
        _logger.LogInformation("AuthController initialized. GOOGLE_CLIENT_ID set: {HasClientId}, GOOGLE_CLIENT_SECRET set: {HasSecret}",
            !string.IsNullOrEmpty(_googleClientId),
            !string.IsNullOrEmpty(_googleClientSecret));
    }

    [HttpGet("me")]
    public async Task<ActionResult<UserDto>> GetCurrentUser([FromQuery] string? userId = null)
    {
        _logger.LogInformation("GET /api/auth/me called with userId: {UserId}", userId ?? "null");

        if (string.IsNullOrEmpty(userId))
        {
            _logger.LogWarning("GET /api/auth/me - No userId provided, returning 401");
            return Unauthorized(new { error = "Not authenticated" });
        }

        var user = await _db.Users.FirstOrDefaultAsync(u => u.GoogleId == userId);
        if (user == null)
        {
            _logger.LogWarning("GET /api/auth/me - User not found for googleId: {GoogleId}", userId);
            return Unauthorized(new { error = "User not found" });
        }

        _logger.LogInformation("GET /api/auth/me - Found user: {UserId} ({Email})", user.Id, user.Email);
        return Ok(new UserDto(user.Id, user.GoogleId, user.Email, user.Name, user.AvatarUrl));
    }

    [HttpPost("logout")]
    public IActionResult Logout()
    {
        _logger.LogInformation("POST /api/auth/logout called");
        return Ok(new { message = "Logged out" });
    }

    [HttpPost("google")]
    public async Task<ActionResult<object>> GoogleLogin([FromBody] GoogleCodeRequest request)
    {
        _logger.LogInformation("POST /api/auth/google called - code received (length: {CodeLength})", request.Code?.Length ?? 0);

        try
        {
            _logger.LogInformation("Exchanging Google auth code for tokens...");
            _logger.LogDebug("Token request params - client_id length: {ClientIdLen}, client_secret length: {ClientSecretLen}, redirect_uri: postmessage, grant_type: authorization_code",
                _googleClientId.Length, _googleClientSecret.Length);

            // Exchange the authorization code for tokens
            var tokenResponse = await _httpClient.PostAsync("https://oauth2.googleapis.com/token", new FormUrlEncodedContent(new[]
            {
                new KeyValuePair<string, string>("code", request.Code),
                new KeyValuePair<string, string>("client_id", _googleClientId),
                new KeyValuePair<string, string>("client_secret", _googleClientSecret),
                new KeyValuePair<string, string>("redirect_uri", "postmessage"),
                new KeyValuePair<string, string>("grant_type", "authorization_code"),
            }));

            _logger.LogInformation("Google token endpoint responded with status: {StatusCode}", (int)tokenResponse.StatusCode);

            tokenResponse.EnsureSuccessStatusCode();
            var tokenJson = await tokenResponse.Content.ReadAsStringAsync();
            _logger.LogInformation("Token response body (first 100 chars): {Body}", tokenJson[..Math.Min(tokenJson.Length, 100)]);

            var tokenData = JsonSerializer.Deserialize<GoogleTokenResponse>(tokenJson);

            if (tokenData?.IdToken == null)
            {
                _logger.LogWarning("Google token response missing IdToken. AccessToken present: {HasAccess}, RefreshToken present: {HasRefresh}",
                    tokenData?.AccessToken != null,
                    tokenData?.RefreshToken != null);
                return Unauthorized(new { error = "Failed to get ID token" });
            }

            _logger.LogInformation("Successfully obtained ID token (length: {TokenLength})", tokenData.IdToken.Length);

            // Decode the ID token to get user info (it's a JWT, we can parse the payload)
            var payload = tokenData.IdToken.Split('.')[1];
            var remainder = payload.Length % 4;
            var padded = remainder switch
            {
                2 => payload + "==",
                3 => payload + "=",
                _ => payload
            };
            var jsonBytes = Convert.FromBase64String(padded);
            var userInfo = JsonSerializer.Deserialize<GoogleUserInfo>(jsonBytes);

            _logger.LogInformation("Decoded user info - Sub: {Sub}, Email: {Email}, Name: {Name}, Picture: {HasPicture}",
                userInfo?.Sub ?? "null",
                userInfo?.Email ?? "null",
                userInfo?.Name ?? "null",
                userInfo?.Picture != null);

            if (userInfo?.Sub == null)
            {
                _logger.LogWarning("Failed to parse user info from ID token - Sub is null");
                return Unauthorized(new { error = "Failed to parse user info" });
            }

            // Find or create user
            _logger.LogInformation("Looking up user by GoogleId: {GoogleId}", userInfo.Sub);
            var user = await _db.Users.FirstOrDefaultAsync(u => u.GoogleId == userInfo.Sub);

            if (user == null)
            {
                _logger.LogInformation("User not found, creating new user with GoogleId: {GoogleId}", userInfo.Sub);
                user = new User
                {
                    GoogleId = userInfo.Sub,
                    Email = userInfo.Email ?? "",
                    Name = userInfo.Name ?? "Unknown",
                    AvatarUrl = userInfo.Picture
                };
                _db.Users.Add(user);
                await _db.SaveChangesAsync();
                _logger.LogInformation("Created new user with Id: {UserId}", user.Id);
            }
            else
            {
                _logger.LogInformation("Found existing user Id: {UserId}, updating info", user.Id);
                user.Email = userInfo.Email ?? user.Email;
                user.Name = userInfo.Name ?? user.Name;
                user.AvatarUrl = userInfo.Picture ?? user.AvatarUrl;
                await _db.SaveChangesAsync();
                _logger.LogInformation("Updated user Id: {UserId}", user.Id);
            }

            _logger.LogInformation("Returning successful auth response for user: {UserId} ({Email})", user.Id, user.Email);
            return Ok(new
            {
                user = new UserDto(user.Id, user.GoogleId, user.Email, user.Name, user.AvatarUrl),
                token = tokenData.IdToken
            });
        }
        catch (HttpRequestException ex)
        {
            _logger.LogError(ex, "HTTP error during Google token exchange");
            return Unauthorized(new { error = $"Google token exchange failed: {ex.Message}" });
        }
        catch (JsonException ex)
        {
            _logger.LogError(ex, "JSON parsing error during auth");
            return Unauthorized(new { error = $"Failed to parse response: {ex.Message}" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected error during Google login");
            return Unauthorized(new { error = $"Authentication failed: {ex.Message}" });
        }
    }
}

public record GoogleCodeRequest(string Code);

public class GoogleTokenResponse
{
    [System.Text.Json.Serialization.JsonPropertyName("access_token")]
    public string? AccessToken { get; set; }

    [System.Text.Json.Serialization.JsonPropertyName("id_token")]
    public string? IdToken { get; set; }

    [System.Text.Json.Serialization.JsonPropertyName("expires_in")]
    public int ExpiresIn { get; set; }

    [System.Text.Json.Serialization.JsonPropertyName("refresh_token")]
    public string? RefreshToken { get; set; }

    [System.Text.Json.Serialization.JsonPropertyName("scope")]
    public string? Scope { get; set; }

    [System.Text.Json.Serialization.JsonPropertyName("token_type")]
    public string? TokenType { get; set; }
}

public class GoogleUserInfo
{
    [System.Text.Json.Serialization.JsonPropertyName("sub")]
    public string? Sub { get; set; }

    [System.Text.Json.Serialization.JsonPropertyName("name")]
    public string? Name { get; set; }

    [System.Text.Json.Serialization.JsonPropertyName("email")]
    public string? Email { get; set; }

    [System.Text.Json.Serialization.JsonPropertyName("picture")]
    public string? Picture { get; set; }
}
