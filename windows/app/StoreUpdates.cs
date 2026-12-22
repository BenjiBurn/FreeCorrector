using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Linq;
using System.Runtime.InteropServices;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Interop;
using System.Windows.Threading;
using Microsoft.Win32;
using Windows.Services.Store;

namespace FreeCorrector
{
    // The Store's copy updates itself (the copy from the site has Updates.cs).
    // The Store's own automatic updates fail while the app runs (Windows does
    // not replace the files of a running package: 0x80073D02, "Error" in the
    // Store's library), and the app runs all the time. So once a day, while the
    // user is away from the keyboard, the app asks the Store for its updates and
    // installs them silently: Windows closes it, updates it and starts it again
    // (RegisterApplicationRestart). Where the Store cannot do it silently
    // (automatic updates turned off in the Store, metered connection), the tray
    // menu and one notification offer it, and one click installs it. Nothing
    // goes anywhere but to the Store, which Windows asks anyway.
    static class StoreUpdates
    {
        const string Key = @"Software\LaPigeonnerie\FreeCorrector";
        static readonly TimeSpan Every = TimeSpan.FromHours(23);
        // Silent installs wait for the user to be away this long: the app closes for a few seconds.
        static readonly TimeSpan Away = TimeSpan.FromMinutes(3);
        static DispatcherTimer? timer;
        static bool busy;

        public static bool Available => Startup.Packaged;

        // An update that needs a click; Found tells the tray menu.
        public static string? Newer { get; private set; }
        public static event Action? Found;

        public static void Start()
        {
            if (!Available) return;
            // Started again by Windows once updated (not after a crash or a hang:
            // no loop; not after a reboot: the startup task does it).
            var hr = RegisterApplicationRestart("", RESTART_NO_CRASH | RESTART_NO_HANG | RESTART_NO_REBOOT);
            if (hr != 0) Log.Write($"store update: restart not registered ({hr:X8})");
            timer = new DispatcherTimer { Interval = TimeSpan.FromMinutes(2) };
            timer.Tick += async (_, _) =>
            {
                timer.Interval = TimeSpan.FromMinutes(15);
                await CheckAsync();
            };
            timer.Start();
        }

        static async Task CheckAsync()
        {
            if (busy || Newer != null) return;
            var last = Read("StoreCheck") is string s && long.TryParse(s, out var t) ? DateTimeOffset.FromUnixTimeSeconds(t) : DateTimeOffset.MinValue;
            if (DateTimeOffset.UtcNow - last < Every || IdleFor() < Away) return;
            busy = true;
            try
            {
                var context = StoreContext.GetDefault();
                var updates = await context.GetAppAndOptionalStorePackageUpdatesAsync();
                Write("StoreCheck", DateTimeOffset.UtcNow.ToUnixTimeSeconds().ToString());
                if (updates.Count == 0) { Log.Write("store update: none"); return; }
                var version = VersionOf(updates);
                if (context.CanSilentlyDownloadStorePackageUpdates)
                {
                    Log.Write($"store update: installing {version} silently");
                    // Windows closes the app here when it installs; it starts again by itself.
                    var result = await context.TrySilentDownloadAndInstallStorePackageUpdatesAsync(updates);
                    Log.Write($"store update: {result.OverallState}");
                    if (result.OverallState == StorePackageUpdateState.Completed) return;
                }
                else Log.Write($"store update: {version} available, cannot install silently");
                Newer = version;
                Found?.Invoke();
            }
            // No Store, no network, Store service busy: tomorrow.
            catch (Exception e) { Log.Write("store update check: " + e.Message); }
            finally { busy = false; }
        }

        // The click on the menu item or the notification: the Store's own dialog,
        // which downloads and installs (Windows closes the app and starts it
        // again). Should it fail, the Store's downloads page.
        public static async Task InstallAsync()
        {
            if (busy) return;
            busy = true;
            var owner = new Window
            {
                Width = 1, Height = 1, WindowStyle = WindowStyle.None, AllowsTransparency = true, Opacity = 0,
                ResizeMode = ResizeMode.NoResize, ShowInTaskbar = false, Topmost = true,
                WindowStartupLocation = WindowStartupLocation.CenterScreen,
            };
            try
            {
                owner.Show();
                var context = StoreContext.GetDefault();
                WinRT.Interop.InitializeWithWindow.Initialize(context, new WindowInteropHelper(owner).Handle);
                var updates = await context.GetAppAndOptionalStorePackageUpdatesAsync();
                if (updates.Count == 0) { Newer = null; return; }
                var result = await context.RequestDownloadAndInstallStorePackageUpdatesAsync(updates);
                Log.Write($"store update (click): {result.OverallState}");
                if (result.OverallState is not (StorePackageUpdateState.Completed or StorePackageUpdateState.Canceled)) OpenStore();
            }
            catch (Exception e)
            {
                Log.Write("store update install: " + e.Message);
                OpenStore();
            }
            finally
            {
                owner.Close();
                busy = false;
            }
        }

        static void OpenStore()
        {
            try { Process.Start(new ProcessStartInfo("ms-windows-store://downloadsandupdates") { UseShellExecute = true }); }
            catch (Exception e) { Log.Write("store page: " + e.Message); }
        }

        static string VersionOf(IReadOnlyList<StorePackageUpdate> updates)
        {
            var v = updates.Select((u) => u.Package.Id.Version).OrderByDescending((p) => ((ulong)p.Major << 48) | ((ulong)p.Minor << 32) | ((ulong)p.Build << 16)).First();
            return $"{v.Major}.{v.Minor}.{v.Build}";
        }

        // Time since the last key press or mouse move, in any application.
        static TimeSpan IdleFor()
        {
            var info = new LASTINPUTINFO { cbSize = (uint)Marshal.SizeOf<LASTINPUTINFO>() };
            if (!GetLastInputInfo(ref info)) return TimeSpan.Zero;
            return TimeSpan.FromMilliseconds(unchecked((uint)Environment.TickCount - info.dwTime));
        }

        [StructLayout(LayoutKind.Sequential)]
        struct LASTINPUTINFO { public uint cbSize; public uint dwTime; }
        [DllImport("user32.dll")] static extern bool GetLastInputInfo(ref LASTINPUTINFO info);

        const int RESTART_NO_CRASH = 1, RESTART_NO_HANG = 2, RESTART_NO_REBOOT = 8;
        [DllImport("kernel32.dll", CharSet = CharSet.Unicode)] static extern int RegisterApplicationRestart(string commandLine, int flags);

        static object? Read(string name)
        {
            using var key = Registry.CurrentUser.OpenSubKey(Key);
            return key?.GetValue(name);
        }

        static void Write(string name, object value)
        {
            using var key = Registry.CurrentUser.CreateSubKey(Key);
            key.SetValue(name, value);
        }
    }
}
