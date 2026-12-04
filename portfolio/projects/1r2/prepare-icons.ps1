# Готовит маленькие иконки для сайта из картинок, которые были в документе.
# Запуск: powershell -NoProfile -ExecutionPolicy Bypass -File .\prepare-icons.ps1

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$src = Join-Path $root 'assets\icons\source'
$dst = Join-Path $root 'assets\icons'

Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Collections.Generic;
using System.Runtime.InteropServices;

public static class IconPrep
{
    public static void Make(string input, string output, int x, int y, int w, int h, bool removeBg)
    {
        using (var src = new Bitmap(input))
        using (var bmp = new Bitmap(w, h, PixelFormat.Format32bppArgb))
        using (var g = Graphics.FromImage(bmp))
        {
            g.DrawImage(src, new Rectangle(0, 0, w, h), new Rectangle(x, y, w, h), GraphicsUnit.Pixel);
            if (removeBg) RemoveLightBackground(bmp);
            bmp.Save(output, ImageFormat.Png);
        }
    }

    private static void RemoveLightBackground(Bitmap bmp)
    {
        int w = bmp.Width, h = bmp.Height;
        var data = bmp.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
        int stride = data.Stride;
        byte[] bytes = new byte[stride * h];
        Marshal.Copy(data.Scan0, bytes, 0, bytes.Length);

        bool[] bg = new bool[w * h];
        var q = new Queue<int>();

        Action<int, int> seed = (px, py) =>
        {
            int idx = py * w + px;
            if (bg[idx]) return;
            int p = py * stride + px * 4;
            byte b = bytes[p], g = bytes[p + 1], r = bytes[p + 2];
            int max = Math.Max(r, Math.Max(g, b));
            int min = Math.Min(r, Math.Min(g, b));
            if (max >= 200 && (max - min) <= 26)
            {
                bg[idx] = true;
                q.Enqueue(idx);
            }
        };

        for (int px = 0; px < w; px++) { seed(px, 0); seed(px, h - 1); }
        for (int py = 0; py < h; py++) { seed(0, py); seed(w - 1, py); }

        while (q.Count > 0)
        {
            int idx = q.Dequeue();
            int px = idx % w;
            int py = idx / w;
            if (px > 0) seed(px - 1, py);
            if (px < w - 1) seed(px + 1, py);
            if (py > 0) seed(px, py - 1);
            if (py < h - 1) seed(px, py + 1);
        }

        for (int py = 0; py < h; py++)
        {
            for (int px = 0; px < w; px++)
            {
                int idx = py * w + px;
                if (bg[idx])
                {
                    int p = py * stride + px * 4;
                    bytes[p + 3] = 0;
                }
            }
        }

        Marshal.Copy(bytes, 0, data.Scan0, bytes.Length);
        bmp.UnlockBits(data);
    }
}
"@

function New-Icon([string]$inName, [string]$outName, [int]$x, [int]$y, [int]$w, [int]$h, [bool]$removeBg) {
  $inPath = Join-Path $src $inName
  $outPath = Join-Path $dst $outName
  Write-Output ("Обработка: " + $inPath)
  try {
    [IconPrep]::Make($inPath, $outPath, $x, $y, $w, $h, $removeBg)
  } catch {
    Write-Output ("Ошибка на " + $inName + ": " + $_.Exception.ToString())
    throw
  }
  $img = [System.Drawing.Image]::FromFile($outPath)
  Write-Output ("{0} -> {1}x{2}" -f $outName, $img.Width, $img.Height)
  $img.Dispose()
}

# Телефон — оставляем зелёный фон, это и есть иконка из документа.
New-Icon 'phone.jpg' 'phone.png' 0 0 736 736 $false

# Почта — обрезаем белые поля вокруг синего квадрата.
New-Icon 'mail.jpg' 'mail.png' 145 140 690 690 $true

# Telegram и VK — обрезаем шахматный фон и делаем его прозрачным.
New-Icon 'telegram.jpg' 'telegram.png' 250 45 415 415 $true
New-Icon 'vk.jpg' 'vk.png' 265 45 390 390 $true

# Тортик — картинка-смайлик ко дню рождения.
New-Icon 'cake.jpg' 'cake.png' 110 115 790 790 $true

Write-Output 'Готово: иконки лежат в assets\icons.'
