# Генерирует PNG-иконки для PWA из простой фирменной плашки 1Р2.
# Запуск: powershell -NoProfile -ExecutionPolicy Bypass -File .\make-pwa-icons.ps1

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$dst = Join-Path $root 'assets\icons'
if (-not (Test-Path $dst)) { New-Item -ItemType Directory -Path $dst | Out-Null }

Add-Type -AssemblyName System.Drawing

function New-RoundedRect([System.Drawing.RectangleF]$rect, [float]$radius) {
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $radius * 2
  $path.AddArc($rect.X, $rect.Y, $d, $d, 180, 90)
  $path.AddArc($rect.Right - $d, $rect.Y, $d, $d, 270, 90)
  $path.AddArc($rect.Right - $d, $rect.Bottom - $d, $d, $d, 0, 90)
  $path.AddArc($rect.X, $rect.Bottom - $d, $d, $d, 90, 90)
  $path.CloseFigure()
  return $path
}

function New-AppIcon([string]$name, [int]$size, [bool]$maskable) {
  $bmp = New-Object System.Drawing.Bitmap($size, $size)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic

  $teal = [System.Drawing.ColorTranslator]::FromHtml('#017369')
  $tealDeep = [System.Drawing.ColorTranslator]::FromHtml('#01443f')
  $mint = [System.Drawing.ColorTranslator]::FromHtml('#def0f2')
  $mauve = [System.Drawing.ColorTranslator]::FromHtml('#b1889f')

  $g.Clear([System.Drawing.Color]::Transparent)

  if ($maskable) {
    $g.FillRectangle((New-Object System.Drawing.SolidBrush($teal)), 0, 0, $size, $size)
    $safe = $size * 0.62
    $rect = New-Object System.Drawing.RectangleF((($size - $safe) / 2), (($size - $safe) / 2), $safe, $safe)
    $path = New-RoundedRect $rect ($safe * 0.18)
    $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($rect, $tealDeep, $teal, 45)
    $g.FillPath($brush, $path)
    $brush.Dispose()
    $path.Dispose()
    $fontSize = $size * 0.29
  } else {
    $pad = $size * 0.045
    $rect = New-Object System.Drawing.RectangleF($pad, $pad, ($size - $pad * 2), ($size - $pad * 2))
    $path = New-RoundedRect $rect ($size * 0.22)
    $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($rect, $tealDeep, $teal, 45)
    $g.FillPath($brush, $path)
    $brush.Dispose()

    $ringPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(90, $mint), ([Math]::Max(1, $size * 0.012)))
    $ringRect = New-Object System.Drawing.RectangleF(($pad * 2.1), ($pad * 2.1), ($size - $pad * 4.2), ($size - $pad * 4.2))
    $ring = New-RoundedRect $ringRect ($size * 0.17)
    $g.DrawPath($ringPen, $ring)
    $ring.Dispose()
    $ringPen.Dispose()
    $path.Dispose()
    $fontSize = $size * 0.38
  }

  $font = New-Object System.Drawing.Font('Georgia', $fontSize, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $format = New-Object System.Drawing.StringFormat
  $format.Alignment = [System.Drawing.StringAlignment]::Center
  $format.LineAlignment = [System.Drawing.StringAlignment]::Center
  $textRect = New-Object System.Drawing.RectangleF(0, (-$size * 0.015), $size, $size)
  $shadowBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(45, 0, 0, 0))
  $shadowRect = New-Object System.Drawing.RectangleF(0, ($size * 0.014), $size, $size)
  $g.DrawString('1Р2', $font, $shadowBrush, $shadowRect, $format)
  $textBrush = New-Object System.Drawing.SolidBrush($mint)
  $g.DrawString('1Р2', $font, $textBrush, $textRect, $format)

  $accentBrush = New-Object System.Drawing.SolidBrush($mauve)
  $dotRadius = $size * 0.022
  $g.FillEllipse($accentBrush, ($size * 0.5 - $dotRadius), ($size * 0.79 - $dotRadius), ($dotRadius * 2), ($dotRadius * 2))

  $out = Join-Path $dst $name
  $bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Png)

  $accentBrush.Dispose()
  $textBrush.Dispose()
  $shadowBrush.Dispose()
  $font.Dispose()
  $format.Dispose()
  $g.Dispose()
  $bmp.Dispose()
  Write-Output ("Готово: {0} ({1}x{1})" -f $name, $size)
}

New-AppIcon 'pwa-192.png' 192 $false
New-AppIcon 'pwa-512.png' 512 $false
New-AppIcon 'pwa-maskable-512.png' 512 $true
New-AppIcon 'apple-touch-icon.png' 180 $false
New-AppIcon 'favicon-32.png' 32 $false
