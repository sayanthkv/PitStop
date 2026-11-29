Add-Type -AssemblyName System.Drawing

function Draw-PitStopIcon {
    param(
        [int]$Size,
        [string]$OutputPath,
        [bool]$IsMaskable = $false
    )

    $bmp = New-Object System.Drawing.Bitmap($Size, $Size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

    # Background
    $bgColor = [System.Drawing.Color]::FromArgb(11, 12, 18)
    $g.Clear($bgColor)

    $scale = $Size / 512.0

    # Draw rounded squircle base if not full maskable bleed
    $borderPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(245, 158, 11), [float](8 * $scale))
    $rectX = [int](14 * $scale)
    $rectY = [int](14 * $scale)
    $rectW = [int]($Size - 28 * $scale)
    $rectH = [int]($Size - 28 * $scale)
    $radius = [int](110 * $scale)

    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $path.AddArc($rectX, $rectY, $radius, $radius, 180, 90)
    $path.AddArc($rectX + $rectW - $radius, $rectY, $radius, $radius, 270, 90)
    $path.AddArc($rectX + $rectW - $radius, $rectY + $rectH - $radius, $radius, $radius, 0, 90)
    $path.AddArc($rectX, $rectY + $rectH - $radius, $radius, $radius, 90, 90)
    $path.CloseFigure()

    $bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        (New-Object System.Drawing.PointF(0, 0)),
        (New-Object System.Drawing.PointF($Size, $Size)),
        [System.Drawing.Color]::FromArgb(19, 21, 31),
        [System.Drawing.Color]::FromArgb(5, 5, 8)
    )
    $g.FillPath($bgBrush, $path)
    $g.DrawPath($borderPen, $path)

    # PitStop "P" Racing Blade
    $bladeBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        (New-Object System.Drawing.PointF(0, $Size)),
        (New-Object System.Drawing.PointF($Size, 0)),
        [System.Drawing.Color]::FromArgb(245, 158, 11),
        [System.Drawing.Color]::FromArgb(254, 240, 138)
    )

    # Vertical slanted blade
    $p1 = New-Object System.Drawing.PointF((144 * $scale), (394 * $scale))
    $p2 = New-Object System.Drawing.PointF((186 * $scale), (134 * $scale))
    $p3 = New-Object System.Drawing.PointF((238 * $scale), (134 * $scale))
    $p4 = New-Object System.Drawing.PointF((196 * $scale), (394 * $scale))
    $pts = [System.Drawing.PointF[]]@($p1, $p2, $p3, $p4)
    $g.FillPolygon($bladeBrush, $pts)

    # Loop of P
    $loopPath = New-Object System.Drawing.Drawing2D.GraphicsPath
    $lp1 = New-Object System.Drawing.PointF((230 * $scale), (134 * $scale))
    $lp2 = New-Object System.Drawing.PointF((328 * $scale), (134 * $scale))
    $lp3 = New-Object System.Drawing.PointF((396 * $scale), (210 * $scale))
    $lp4 = New-Object System.Drawing.PointF((360 * $scale), (302 * $scale))
    $lp5 = New-Object System.Drawing.PointF((210 * $scale), (302 * $scale))
    $lp6 = New-Object System.Drawing.PointF((220 * $scale), (248 * $scale))
    $lp7 = New-Object System.Drawing.PointF((264 * $scale), (248 * $scale))
    $lp8 = New-Object System.Drawing.PointF((320 * $scale), (240 * $scale))
    $lp9 = New-Object System.Drawing.PointF((330 * $scale), (196 * $scale))
    $lp10 = New-Object System.Drawing.PointF((294 * $scale), (184 * $scale))
    $lp11 = New-Object System.Drawing.PointF((222 * $scale), (184 * $scale))
    $loopPts = [System.Drawing.PointF[]]@($lp1, $lp2, $lp3, $lp4, $lp5, $lp6, $lp7, $lp8, $lp9, $lp10, $lp11)
    $loopPath.AddPolygon($loopPts)
    $g.FillPath($bladeBrush, $loopPath)

    # Speed slash beneath loop
    $redBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(239, 68, 68))
    $sp1 = New-Object System.Drawing.PointF((244 * $scale), (324 * $scale))
    $sp2 = New-Object System.Drawing.PointF((356 * $scale), (324 * $scale))
    $sp3 = New-Object System.Drawing.PointF((338 * $scale), (362 * $scale))
    $sp4 = New-Object System.Drawing.PointF((238 * $scale), (362 * $scale))
    $slashPts = [System.Drawing.PointF[]]@($sp1, $sp2, $sp3, $sp4)
    $g.FillPolygon($redBrush, $slashPts)

    $sp5 = New-Object System.Drawing.PointF((364 * $scale), (324 * $scale))
    $sp6 = New-Object System.Drawing.PointF((398 * $scale), (324 * $scale))
    $sp7 = New-Object System.Drawing.PointF((386 * $scale), (362 * $scale))
    $sp8 = New-Object System.Drawing.PointF((352 * $scale), (362 * $scale))
    $slashPts2 = [System.Drawing.PointF[]]@($sp5, $sp6, $sp7, $sp8)
    $g.FillPolygon($bladeBrush, $slashPts2)

    # Telemetry Dots
    $cyanBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(56, 189, 248))
    $amberBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(245, 158, 11))
    $dotRadius = 7 * $scale
    $g.FillEllipse($cyanBrush, (168 * $scale), (426 * $scale), $dotRadius, $dotRadius)
    $g.FillEllipse($amberBrush, (194 * $scale), (426 * $scale), $dotRadius, $dotRadius)
    $g.FillEllipse($redBrush, (220 * $scale), (426 * $scale), $dotRadius, $dotRadius)

    # Cleanup
    $bmp.Save($OutputPath, [System.Drawing.Imaging.ImageFormat]::Png)

    $borderPen.Dispose()
    $bgBrush.Dispose()
    $bladeBrush.Dispose()
    $redBrush.Dispose()
    $cyanBrush.Dispose()
    $amberBrush.Dispose()
    $path.Dispose()
    $loopPath.Dispose()
    $g.Dispose()
    $bmp.Dispose()
}

function Draw-Shortcut {
    param([string]$OutputPath, [string]$ColorHex, [string]$Symbol)
    $bmp = New-Object System.Drawing.Bitmap(96, 96, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.Clear([System.Drawing.Color]::FromArgb(12, 13, 18))

    $col = [System.Drawing.ColorTranslator]::FromHtml($ColorHex)
    $pen = New-Object System.Drawing.Pen($col, 3)
    $g.DrawRectangle($pen, 6, 6, 84, 84)

    $font = New-Object System.Drawing.Font("Arial", 28, [System.Drawing.FontStyle]::Bold)
    $brush = New-Object System.Drawing.SolidBrush($col)
    $sf = New-Object System.Drawing.StringFormat
    $sf.Alignment = [System.Drawing.StringAlignment]::Center
    $sf.LineAlignment = [System.Drawing.StringAlignment]::Center
    $g.DrawString($Symbol, $font, $brush, (New-Object System.Drawing.RectangleF(0, 0, 96, 96)), $sf)

    $bmp.Save($OutputPath, [System.Drawing.Imaging.ImageFormat]::Png)

    $pen.Dispose()
    $font.Dispose()
    $brush.Dispose()
    $sf.Dispose()
    $g.Dispose()
    $bmp.Dispose()
}

$iconsDir = "client\public\icons"
$pubDir = "client\public"

Write-Host "Generating PNG Icons..."
Draw-PitStopIcon -Size 512 -OutputPath "$iconsDir\icon-512x512.png"
Draw-PitStopIcon -Size 512 -OutputPath "$iconsDir\icon-maskable-512x512.png" -IsMaskable $true
Draw-PitStopIcon -Size 192 -OutputPath "$iconsDir\icon-192x192.png"
Draw-PitStopIcon -Size 192 -OutputPath "$iconsDir\apple-touch-icon.png"
Draw-PitStopIcon -Size 192 -OutputPath "$pubDir\apple-touch-icon.png"
Draw-PitStopIcon -Size 48  -OutputPath "$pubDir\favicon.ico"

Draw-Shortcut -OutputPath "$iconsDir\shortcut-ride.png" -ColorHex "#f59e0b" -Symbol "R"
Draw-Shortcut -OutputPath "$iconsDir\shortcut-park.png" -ColorHex "#38bdf8" -Symbol "P"
Draw-Shortcut -OutputPath "$iconsDir\shortcut-odo.png" -ColorHex "#10b981" -Symbol "KM"
Draw-Shortcut -OutputPath "$iconsDir\shortcut-fuel.png" -ColorHex "#f43f5e" -Symbol "F"

Write-Host "All PNG icons, apple touch icons and favicon.ico generated!"
