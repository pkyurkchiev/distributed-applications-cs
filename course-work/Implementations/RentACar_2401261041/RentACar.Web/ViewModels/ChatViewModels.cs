namespace RentACar.Web.ViewModels;

/// <summary>Едно съобщение в разговора ("user" или "assistant").</summary>
public class ChatMessageDto
{
    public string Role { get; set; } = "user";
    public string Content { get; set; } = string.Empty;
}

/// <summary>Заявката от чат прозореца – цялата история на разговора.</summary>
public class ChatRequest
{
    public List<ChatMessageDto> Messages { get; set; } = new();
}
