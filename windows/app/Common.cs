using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Windows;
using System.Windows.Media;
using Microsoft.Win32;

namespace FreeCorrector
{
    // One finding of the engines, as engine/host.js returns it.
    sealed class Match
    {
        [JsonPropertyName("offset")] public int Offset { get; set; }
        [JsonPropertyName("length")] public int Length { get; set; }
        [JsonPropertyName("word")] public string Word { get; set; } = "";
        [JsonPropertyName("message")] public string Message { get; set; } = "";
        [JsonPropertyName("category")] public string Category { get; set; } = "";
        [JsonPropertyName("ruleId")] public string RuleId { get; set; } = "";
        [JsonPropertyName("replacements")] public List<string> Replacements { get; set; } = new();
        // A conjugation mistake: the verb's infinitive, for the conjugator ("" otherwise).
        [JsonPropertyName("verb")] public string Verb { get; set; } = "";
        // The language of the text that was checked: "fr" or "en".
        [JsonPropertyName("lang")] public string Lang { get; set; } = "";
    }

    // A match as shown: its boxes are in screen pixels, one per line.
    sealed record Mark(Match Match, Rect[] Boxes);

    // The badge at the bottom right of the field being watched, as in the
    // extension: the number of mistakes, grey while the text waits for its
    // check, a green tick when there is nothing to fix. `Field` is in screen pixels.
    sealed record Badge(Rect Field, int Count, bool OnlyMinor, bool Checking);

    // The interface follows Windows' language: French, or English for anything
    // else. FREECORRECTOR_LANG=fr or en chooses (the Store's screenshots).
    static class L
    {
        public static readonly bool French = (Environment.GetEnvironmentVariable("FREECORRECTOR_LANG") ?? CultureInfo.CurrentUICulture.TwoLetterISOLanguageName) == "fr";
        public static string T(string french, string english) => French ? french : english;
    }

    static class Theme
    {
        // The "theme" setting of the options page: "light", "dark", or "auto" for
        // Windows' app mode (Settings > Personalization > Colors), read each time so
        // that a change there shows on the next bubble. Set at start and whenever
        // the settings change (App.cs).
        public static string Mode
        {
            get => mode;
            set { if (value != mode) { mode = value; Changed?.Invoke(); } }
        }
        static string mode = "auto";

        // The setting changed: open windows follow (PageWindow).
        public static event Action? Changed;

        public static bool Dark => Mode == "dark" || (Mode != "light" && Registry.GetValue(
            @"HKEY_CURRENT_USER\Software\Microsoft\Windows\CurrentVersion\Themes\Personalize", "AppsUseLightTheme", 1) is int light && light == 0);

        // "Apparence du soulignement" (options): the colour of each category, the
        // line ("solid", "wavy", "dotted", "dashed") and its width (1 to 3), from
        // the engines' fcUnderlineLook (engine/bridge.js). Set at start and whenever
        // the settings change (App.cs); the overlay then draws again.
        public static Brush Category(string category) => category switch
        {
            "spelling" => spelling,
            "grammar" => grammar,
            _ => style,
        };
        public static string Line { get; private set; } = "solid";
        public static double Width { get; private set; } = 2;
        public static event Action? UnderlineChanged;
        static Brush spelling = Freeze("#e5484d"), grammar = Freeze("#f5a524"), style = Freeze("#3b82f6");
        // "Afficher la pastille" (the settings window: engine/options-app.js), on
        // unless turned off; a change draws again too (UnderlineChanged).
        public static bool ShowBadge { get; private set; } = true;
        public static readonly Brush Ok = Freeze("#2fa86b"), Checking = Freeze("#6b7280");

        public static void Underline(JsonElement settings)
        {
            ShowBadge = !(settings.TryGetProperty("appBadge", out var badge) && badge.ValueKind == JsonValueKind.False);
            if (!settings.TryGetProperty("underlineLook", out var look) || look.ValueKind != JsonValueKind.Object) return;
            try
            {
                var colors = look.GetProperty("colors");
                spelling = Freeze(colors.GetProperty("spelling").GetString()!);
                grammar = Freeze(colors.GetProperty("grammar").GetString()!);
                style = Freeze(colors.GetProperty("style").GetString()!);
                Line = look.GetProperty("line").GetString() ?? "solid";
                Width = Math.Clamp(look.GetProperty("width").GetDouble(), 1, 3);
            }
            catch (Exception e) when (e is KeyNotFoundException or InvalidOperationException or FormatException) { }
            UnderlineChanged?.Invoke();
        }

        public static Brush Background => Dark ? DarkBackground : LightBackground;
        public static Brush Border => Dark ? DarkBorder : LightBorder;
        public static Brush Text => Dark ? DarkText : LightText;
        public static Brush Muted => Dark ? DarkMuted : LightMuted;
        // The main button: white text on it, whatever the theme.
        public static readonly Brush Accent = Freeze("#2563eb");
        // A link: lighter on a dark background, as in the extension.
        public static Brush Link => Dark ? DarkLink : Accent;

        static readonly Brush LightBackground = Freeze("#ffffff"), DarkBackground = Freeze("#1f2329");
        static readonly Brush LightBorder = Freeze("#d0d5dd"), DarkBorder = Freeze("#3a404a");
        static readonly Brush LightText = Freeze("#1f2329"), DarkText = Freeze("#e6e8eb");
        static readonly Brush LightMuted = Freeze("#667085"), DarkMuted = Freeze("#9aa3ad");
        static readonly Brush DarkLink = Freeze("#60a5fa");

        static Brush Freeze(string color)
        {
            var brush = new SolidColorBrush((Color)ColorConverter.ConvertFromString(color));
            brush.Freeze();
            return brush;
        }
    }

    // %LOCALAPPDATA%\FreeCorrector\freecorrector.log: what was checked (never the text).
    static class Log
    {
        public static readonly string Folder = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "FreeCorrector");
        static readonly string file = Path.Combine(Folder, "freecorrector.log");
        static readonly object gate = new();

        public static void Write(string line)
        {
            lock (gate)
            {
                try
                {
                    Directory.CreateDirectory(Folder);
                    if (File.Exists(file) && new FileInfo(file).Length > 1_000_000) File.Delete(file);
                    File.AppendAllText(file, DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss.fff ") + line + Environment.NewLine);
                }
                catch (IOException) { }
            }
        }
    }
}
