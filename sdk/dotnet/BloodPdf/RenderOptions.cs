namespace BloodPdf;

/// <summary>
/// Options controlling a single HTML/CSS-to-PDF render call.
/// </summary>
public sealed class RenderOptions
{
    /// <summary>
    /// Optional extra CSS stylesheet applied in addition to document <c>&lt;style&gt;</c> tags.
    /// </summary>
    public string? Css { get; set; }

    /// <summary>
    /// Optional page size override (defaults to A4 or CSS <c>@page</c> size when <see langword="null"/>).
    /// </summary>
    public PageSize? PageSize { get; set; }

    /// <summary>
    /// When <see langword="true"/>, swaps page width and height for landscape orientation.
    /// </summary>
    public bool Landscape { get; set; }

    /// <summary>
    /// Optional page margin override (defaults to CSS <c>@page</c> rules or built-in engine margins when <see langword="null"/>).
    /// </summary>
    public PageMargin? Margin { get; set; }
}
