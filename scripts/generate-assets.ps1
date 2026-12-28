$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$buildDir = Join-Path $PSScriptRoot '..\build'
New-Item -ItemType Directory -Force -Path $buildDir | Out-Null

function New-RoundedRectPath([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $d = $r * 2
    $path.AddArc($x, $y, $d, $d, 180, 90)
    $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
    $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
    $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
    $path.CloseFigure()
    return $path
}

function Draw-CuteCatHead([System.Drawing.Graphics]$g, [float]$cx, [float]$cy, [float]$s) {
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias

    $orangeBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 255, 250, 244))
    $creamBrush  = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 255, 237, 213))
    $earPink     = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 251, 166, 161))
    $eyeBrush    = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 30, 41, 59))
    $whiteBrush  = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
    $noseBrush   = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 244, 114, 130))
    $bellBrush   = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 251, 191, 36))
    $stripePen   = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 234, 88, 12), [float](3.2 * $s))
    $stripePen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $stripePen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
    $mouthPen    = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 51, 65, 85), [float](2.6 * $s))
    $mouthPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $mouthPen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round

    # Left & Right Ears
    $leftEar = [System.Drawing.PointF[]]@(
        [System.Drawing.PointF]::new($cx - 52 * $s, $cy - 18 * $s),
        [System.Drawing.PointF]::new($cx - 58 * $s, $cy - 76 * $s),
        [System.Drawing.PointF]::new($cx - 12 * $s, $cy - 48 * $s)
    )
    $rightEar = [System.Drawing.PointF[]]@(
        [System.Drawing.PointF]::new($cx + 52 * $s, $cy - 18 * $s),
        [System.Drawing.PointF]::new($cx + 58 * $s, $cy - 76 * $s),
        [System.Drawing.PointF]::new($cx + 12 * $s, $cy - 48 * $s)
    )
    $g.FillPolygon($orangeBrush, $leftEar)
    $g.FillPolygon($orangeBrush, $rightEar)

    # Inner Pink Ears
    $leftInner = [System.Drawing.PointF[]]@(
        [System.Drawing.PointF]::new($cx - 44 * $s, $cy - 24 * $s),
        [System.Drawing.PointF]::new($cx - 49 * $s, $cy - 60 * $s),
        [System.Drawing.PointF]::new($cx - 20 * $s, $cy - 42 * $s)
    )
    $rightInner = [System.Drawing.PointF[]]@(
        [System.Drawing.PointF]::new($cx + 44 * $s, $cy - 24 * $s),
        [System.Drawing.PointF]::new($cx + 49 * $s, $cy - 60 * $s),
        [System.Drawing.PointF]::new($cx + 20 * $s, $cy - 42 * $s)
    )
    $g.FillPolygon($earPink, $leftInner)
    $g.FillPolygon($earPink, $rightInner)

    # Head Oval
    $g.FillEllipse($orangeBrush, [float]($cx - 62 * $s), [float]($cy - 48 * $s), [float](124 * $s), [float](102 * $s))

    # Muzzle Puffs
    $g.FillEllipse($creamBrush, [float]($cx - 24 * $s), [float]($cy + 8 * $s), [float](24 * $s), [float](18 * $s))
    $g.FillEllipse($creamBrush, [float]($cx + 0 * $s), [float]($cy + 8 * $s), [float](24 * $s), [float](18 * $s))

    # Forehead Tabby Stripes
    $g.DrawLine($stripePen, [float]($cx - 11 * $s), [float]($cy - 40 * $s), [float]($cx - 8 * $s), [float]($cy - 26 * $s))
    $g.DrawLine($stripePen, [float]$cx, [float]($cy - 43 * $s), [float]$cx, [float]($cy - 25 * $s))
    $g.DrawLine($stripePen, [float]($cx + 11 * $s), [float]($cy - 40 * $s), [float]($cx + 8 * $s), [float]($cy - 26 * $s))

    # Eyes
    $g.FillEllipse($eyeBrush, [float]($cx - 32 * $s), [float]($cy - 14 * $s), [float](16 * $s), [float](20 * $s))
    $g.FillEllipse($eyeBrush, [float]($cx + 16 * $s), [float]($cy - 14 * $s), [float](16 * $s), [float](20 * $s))
    $g.FillEllipse($whiteBrush, [float]($cx - 29 * $s), [float]($cy - 11 * $s), [float](6 * $s), [float](6 * $s))
    $g.FillEllipse($whiteBrush, [float]($cx + 19 * $s), [float]($cy - 11 * $s), [float](6 * $s), [float](6 * $s))

    # Cute Nose
    $nosePts = [System.Drawing.PointF[]]@(
        [System.Drawing.PointF]::new($cx - 6 * $s, $cy + 6 * $s),
        [System.Drawing.PointF]::new($cx + 6 * $s, $cy + 6 * $s),
        [System.Drawing.PointF]::new($cx, $cy + 14 * $s)
    )
    $g.FillPolygon($noseBrush, $nosePts)

    # Smile ':3'
    $g.DrawArc($mouthPen, [float]($cx - 12 * $s), [float]($cy + 11 * $s), [float](12 * $s), [float](9 * $s), 10, 160)
    $g.DrawArc($mouthPen, [float]$cx, [float]($cy + 11 * $s), [float](12 * $s), [float](9 * $s), 10, 160)

    # Little Golden Bell at bottom
    $g.FillEllipse($bellBrush, [float]($cx - 9 * $s), [float]($cy + 46 * $s), [float](18 * $s), [float](18 * $s))
    $g.FillEllipse($whiteBrush, [float]($cx - 5 * $s), [float]($cy + 49 * $s), [float](5 * $s), [float](5 * $s))

    $orangeBrush.Dispose(); $creamBrush.Dispose(); $earPink.Dispose(); $eyeBrush.Dispose()
    $whiteBrush.Dispose(); $noseBrush.Dispose(); $bellBrush.Dispose(); $stripePen.Dispose(); $mouthPen.Dispose()
}

function Render-AppIconBitmap([int]$size) {
    $bmp = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.Clear([System.Drawing.Color]::Transparent)

    $pad = $size * 0.05
    $boxSize = $size - $pad * 2
    $rect = New-Object System.Drawing.RectangleF($pad, $pad, $boxSize, $boxSize)
    $grad = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        $rect,
        [System.Drawing.Color]::FromArgb(255, 251, 146, 60),
        [System.Drawing.Color]::FromArgb(255, 234, 88, 12),
        45
    )
    $path = New-RoundedRectPath $pad $pad $boxSize $boxSize ($size * 0.24)
    $g.FillPath($grad, $path)

    Draw-CuteCatHead $g ($size * 0.5) ($size * 0.55) ($size / 256.0)

    $grad.Dispose(); $path.Dispose(); $g.Dispose()
    return $bmp
}

# 1. Save 256x256 PNG icon
$icon256 = Render-AppIconBitmap 256
$iconPngPath = Join-Path $buildDir 'icon.png'
$icon256.Save($iconPngPath, [System.Drawing.Imaging.ImageFormat]::Png)
$icon256.Dispose()

# 2. Save Multi-Size ICO (PNG-compressed entries inside standard ICO container)
$sizes = @(256, 128, 64, 48, 32, 16)
$pngStreams = @()
foreach ($sz in $sizes) {
    $b = Render-AppIconBitmap $sz
    $ms = New-Object System.IO.MemoryStream
    $b.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
    $pngStreams += ,($ms.ToArray())
    $ms.Dispose()
    $b.Dispose()
}

$icoPath = Join-Path $buildDir 'icon.ico'
$fs = [System.IO.File]::Open($icoPath, [System.IO.FileMode]::Create)
$bw = New-Object System.IO.BinaryWriter($fs)
# ICONDIR header: reserved=0, type=1, count
$bw.Write([uint16]0)
$bw.Write([uint16]1)
$bw.Write([uint16]$sizes.Count)

$offset = 6 + (16 * $sizes.Count)
for ($i = 0; $i -lt $sizes.Count; $i++) {
    $sz = $sizes[$i]
    $bytes = $pngStreams[$i]
    $dimByte = if ($sz -ge 256) { [byte]0 } else { [byte]$sz }
    $bw.Write($dimByte) # width
    $bw.Write($dimByte) # height
    $bw.Write([byte]0)  # color count
    $bw.Write([byte]0)  # reserved
    $bw.Write([uint16]1) # planes
    $bw.Write([uint16]32) # bpp
    $bw.Write([uint32]$bytes.Length)
    $bw.Write([uint32]$offset)
    $offset += $bytes.Length
}
foreach ($bytes in $pngStreams) {
    $bw.Write($bytes)
}
$bw.Dispose()
$fs.Dispose()

# 3. Save NSIS Wizard Sidebar BMP (164 x 314, 24bpp RGB)
$sideBmp = New-Object System.Drawing.Bitmap(164, 314, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
$sg = [System.Drawing.Graphics]::FromImage($sideBmp)
$sg.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$sg.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

$sideRect = New-Object System.Drawing.Rectangle(0, 0, 164, 314)
$sideGrad = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    $sideRect,
    [System.Drawing.Color]::FromArgb(255, 251, 146, 60),
    [System.Drawing.Color]::FromArgb(255, 234, 88, 12),
    90
)
$sg.FillRectangle($sideGrad, $sideRect)

# Soft decorative circles
$decoBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(32, 255, 255, 255))
$sg.FillEllipse($decoBrush, -30, -25, 130, 130)
$sg.FillEllipse($decoBrush, 70, 210, 140, 140)

Draw-CuteCatHead $sg 82 118 0.68

$titleFont = New-Object System.Drawing.Font('Segoe UI', 14, [System.Drawing.FontStyle]::Bold)
$subFont   = New-Object System.Drawing.Font('Segoe UI', 8.5, [System.Drawing.FontStyle]::Regular)
$whiteText = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
$softText  = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(230, 255, 247, 237))
$fmt = New-Object System.Drawing.StringFormat
$fmt.Alignment = [System.Drawing.StringAlignment]::Center

$sg.DrawString('Cat Cursor', $titleFont, $whiteText, [System.Drawing.PointF]::new(82, 186), $fmt)
$sg.DrawString("Interactive Desktop`nCompanion", $subFont, $softText, [System.Drawing.PointF]::new(82, 214), $fmt)
$sg.DrawString('Windows Multi-Monitor', $subFont, $softText, [System.Drawing.PointF]::new(82, 278), $fmt)

$sideBmp.Save((Join-Path $buildDir 'installerSidebar.bmp'), [System.Drawing.Imaging.ImageFormat]::Bmp)
$sideGrad.Dispose(); $decoBrush.Dispose(); $titleFont.Dispose(); $subFont.Dispose()
$whiteText.Dispose(); $softText.Dispose(); $fmt.Dispose(); $sg.Dispose(); $sideBmp.Dispose()

# 4. Save NSIS Wizard Header BMP (150 x 57, 24bpp RGB)
$hdrBmp = New-Object System.Drawing.Bitmap(150, 57, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
$hg = [System.Drawing.Graphics]::FromImage($hdrBmp)
$hg.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$hg.Clear([System.Drawing.Color]::FromArgb(255, 255, 250, 244))

$hdrBadgeRect = New-Object System.Drawing.RectangleF(96, 5, 46, 46)
$hdrGrad = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    $hdrBadgeRect,
    [System.Drawing.Color]::FromArgb(255, 251, 146, 60),
    [System.Drawing.Color]::FromArgb(255, 234, 88, 12),
    45
)
$hdrPath = New-RoundedRectPath 96 5 46 46 11
$hg.FillPath($hdrGrad, $hdrPath)
Draw-CuteCatHead $hg 119 30 0.22

$hdrGrad.Dispose(); $hdrPath.Dispose(); $hg.Dispose()
$hdrBmp.Save((Join-Path $buildDir 'installerHeader.bmp'), [System.Drawing.Imaging.ImageFormat]::Bmp)
$hdrBmp.Dispose()

Write-Output 'Assets generated successfully in build/'
