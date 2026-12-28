namespace BloodPdf;

/// <summary>
/// Page margin specification in PDF points. Negative side values defer to CSS <c>@page</c> rules or engine defaults.
/// </summary>
public readonly record struct PageMargin
{
    /// <summary>Top margin in PDF points (negative defers to CSS <c>@page</c> / engine default).</summary>
    public double TopPt { get; }

    /// <summary>Right margin in PDF points (negative defers to CSS <c>@page</c> / engine default).</summary>
    public double RightPt { get; }

    /// <summary>Bottom margin in PDF points (negative defers to CSS <c>@page</c> / engine default).</summary>
    public double BottomPt { get; }

    /// <summary>Left margin in PDF points (negative defers to CSS <c>@page</c> / engine default).</summary>
    public double LeftPt { get; }

    /// <summary>Sentinel value instructing the engine to use CSS <c>@page</c> or built-in default margins.</summary>
    public static readonly PageMargin Default = new(-1, -1, -1, -1);

    /// <summary>Creates a uniform margin on all four sides in PDF points.</summary>
    public PageMargin(double allPt)
        : this(allPt, allPt, allPt, allPt)
    {
    }

    /// <summary>Creates vertical/horizontal margins in PDF points.</summary>
    public PageMargin(double verticalPt, double horizontalPt)
        : this(verticalPt, horizontalPt, verticalPt, horizontalPt)
    {
    }

    /// <summary>Creates explicit margins for each side in PDF points.</summary>
    public PageMargin(double topPt, double rightPt, double bottomPt, double leftPt)
    {
        TopPt = ValidateFinite(topPt, nameof(topPt));
        RightPt = ValidateFinite(rightPt, nameof(rightPt));
        BottomPt = ValidateFinite(bottomPt, nameof(bottomPt));
        LeftPt = ValidateFinite(leftPt, nameof(leftPt));
    }

    /// <summary>Creates a uniform margin in millimeters.</summary>
    public static PageMargin FromMillimeters(double allMm) => new(allMm * 72.0 / 25.4);

    /// <summary>
    /// Parses CSS margin shorthand strings such as <c>"15mm"</c>, <c>"20mm,15mm"</c>, or <c>"10mm 15mm 20mm 15mm"</c>.
    /// </summary>
    public static PageMargin Parse(string margin)
    {
        if (string.IsNullOrWhiteSpace(margin))
            return Default;

        var tokens = margin.Split(new[] { ' ', '\t', '\r', '\n', ',' }, StringSplitOptions.RemoveEmptyEntries);
        var values = new double[tokens.Length];
        for (var i = 0; i < tokens.Length; i++)
            values[i] = PageSize.ParseLengthPt(tokens[i]);

        return values.Length switch
        {
            1 => new PageMargin(values[0]),
            2 => new PageMargin(values[0], values[1]),
            3 => new PageMargin(values[0], values[1], values[2], values[1]),
            4 => new PageMargin(values[0], values[1], values[2], values[3]),
            _ => throw new FormatException($"Invalid margin specification: \"{margin}\"."),
        };
    }

    /// <summary>Implicitly parses a CSS margin shorthand string (e.g. <c>"15mm"</c>).</summary>
    public static implicit operator PageMargin(string margin) => Parse(margin);

    /// <summary>Implicitly creates a uniform margin from PDF points.</summary>
    public static implicit operator PageMargin(double allPt) => new(allPt);

    private static double ValidateFinite(double value, string paramName)
    {
        if (!double.IsFinite(value))
            throw new ArgumentOutOfRangeException(paramName, "Margin value must be finite.");
        return value;
    }
}
