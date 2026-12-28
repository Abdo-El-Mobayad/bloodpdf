namespace BloodPdf;

/// <summary>
/// Exception thrown when <see cref="BloodPdfEngine"/> fails to initialize Wasm, register a font, or render a PDF.
/// </summary>
public sealed class BloodPdfException : Exception
{
    /// <summary>
    /// Native Wasm ABI error code (or <c>-1</c> for host-side validation errors).
    /// </summary>
    public int Code { get; }

    /// <summary>
    /// Diagnostic warnings collected before the failure, if any.
    /// </summary>
    public IReadOnlyList<string> Warnings { get; }

    /// <summary>
    /// Creates a new <see cref="BloodPdfException"/>.
    /// </summary>
    public BloodPdfException(
        string message,
        int code = -1,
        IReadOnlyList<string>? warnings = null,
        Exception? innerException = null)
        : base(message, innerException)
    {
        Code = code;
        Warnings = warnings ?? Array.Empty<string>();
    }
}
