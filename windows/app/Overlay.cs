using System;
using System.Collections.Generic;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Interop;
using System.Windows.Media;
using Microsoft.Win32;

namespace FreeCorrector
{
    // The underlines: a transparent window over all the monitors that lets
    // every click through to the applications below.
    sealed class Overlay : Window
    {
        readonly Canvas canvas = new();

        public Overlay()
        {
            WindowStyle = WindowStyle.None;
            AllowsTransparency = true;
            Background = Brushes.Transparent;
            Topmost = true;
            ShowInTaskbar = false;
            ShowActivated = false;
            Content = canvas;
            SourceInitialized += (_, _) =>
            {
                var hwnd = new WindowInteropHelper(this).Handle;
                Native.AddExStyle(hwnd, Native.WS_EX_TRANSPARENT | Native.WS_EX_LAYERED | Native.WS_EX_TOOLWINDOW | Native.WS_EX_NOACTIVATE);
                Native.CoverVirtualScreen(hwnd);
                // A monitor plugged in or out, another resolution.
                SystemEvents.DisplaySettingsChanged += (_, _) => Dispatcher.BeginInvoke(() => Native.CoverVirtualScreen(hwnd));
            };
        }

        // The line and its width are those of "Apparence du soulignement" (Theme).
        public void Draw(List<Mark> marks)
        {
            canvas.Children.Clear();
            var width = Theme.Width;
            foreach (var mark in marks)
            {
                var brush = Theme.Category(mark.Match.Category);
                foreach (var box in mark.Boxes)
                {
                    // Screen pixels to this window's units (they differ when Windows scales).
                    var a = PointFromScreen(new Point(box.Left, box.Bottom));
                    var b = PointFromScreen(new Point(box.Right, box.Bottom));
                    canvas.Children.Add(Theme.Line == "wavy" ? Wave(a, b, brush, width) : Straight(a, b, brush, width, Theme.Line));
                }
            }
        }

        // A zigzag along the bottom of the box: 2 pixels high and 1.4 thick at
        // the normal width, as before the setting existed.
        static UIElement Wave(Point a, Point b, Brush brush, double width)
        {
            var step = width > 2 ? 3 : 2;
            var wave = new StreamGeometry();
            using (var ctx = wave.Open())
            {
                var y = a.Y - 1;
                ctx.BeginFigure(new Point(a.X, y), false, false);
                var up = true;
                for (var x = a.X + step; x < b.X + step; x += step, up = !up)
                    ctx.LineTo(new Point(Math.Min(x, b.X), up ? y - step : y), true, true);
            }
            wave.Freeze();
            return new System.Windows.Shapes.Path { Data = wave, Stroke = brush, StrokeThickness = Math.Max(1, 0.7 * width) };
        }

        // A continuous, dotted or dashed line, its bottom on the bottom of the box.
        static UIElement Straight(Point a, Point b, Brush brush, double width, string line)
        {
            var y = a.Y - width / 2;
            var shape = new System.Windows.Shapes.Line { X1 = a.X, Y1 = y, X2 = b.X, Y2 = y, Stroke = brush, StrokeThickness = width };
            if (line == "dotted")
            {
                // Round dots as wide as the line, one width apart (dash lengths count in widths).
                shape.StrokeDashArray = new DoubleCollection { 0, 2 };
                shape.StrokeDashCap = shape.StrokeStartLineCap = shape.StrokeEndLineCap = PenLineCap.Round;
                shape.X1 += width / 2;
                shape.X2 -= width / 2;
            }
            else if (line == "dashed") shape.StrokeDashArray = new DoubleCollection { 3, 2 };
            return shape;
        }
    }
}
