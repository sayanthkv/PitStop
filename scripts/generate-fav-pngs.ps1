Add-Type -AssemblyName System.Drawing

function Draw-FaviconPng {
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

    # Background color: Midnight carbon
    $bgColor = [System.Drawing.Color]::FromArgb(9, 10, 15)
    $g.Clear($bgColor)

    # For maskable icons, scale down to 72% so it stays completely inside Android's 80% circular safe zone
    # For standard icons, scale to 92%
    $contentRatio = if ($IsMaskable) { 0.72 } else { 0.94 }
    $drawSize = $Size * $contentRatio
    $offset = ($Size - $drawSize) / 2.0
    $s = $drawSize / 128.0

    # Draw rounded squircle
    $rectX = $offset + (3.0 * $s)
    $rectY = $offset + (3.0 * $s)
    $rectW = 122.0 * $s
    $rectH = 122.0 * $s
    $radius = 30.0 * $s

    $sqPath = New-Object System.Drawing.Drawing2D.GraphicsPath
    $sqPath.AddArc([float]$rectX, [float]$rectY, [float]$radius, [float]$radius, 180, 90)
    $sqPath.AddArc([float]($rectX + $rectW - $radius), [float]$rectY, [float]$radius, [float]$radius, 270, 90)
    $sqPath.AddArc([float]($rectX + $rectW - $radius), [float]($rectY + $rectH - $radius), [float]$radius, [float]$radius, 0, 90)
    $sqPath.AddArc([float]$rectX, [float]($rectY + $rectH - $radius), [float]$radius, [float]$radius, 90, 90)
    $sqPath.CloseFigure()

    $bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        (New-Object System.Drawing.PointF([float]$rectX, [float]$rectY)),
        (New-Object System.Drawing.PointF([float]($rectX + $rectW), [float]($rectY + $rectH))),
        [System.Drawing.Color]::FromArgb(23, 25, 35),
        [System.Drawing.Color]::FromArgb(8, 9, 12)
    )
    $g.FillPath($bgBrush, $sqPath)

    $strokePen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(245, 158, 11), [float](4.5 * $s))
    $g.DrawPath($strokePen, $sqPath)

    # Amber/Gold Gradient for the Racing "P"
    $amberBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        (New-Object System.Drawing.PointF([float]$rectX, [float]($rectY + $rectH))),
        (New-Object System.Drawing.PointF([float]($rectX + $rectW), [float]$rectY)),
        [System.Drawing.Color]::FromArgb(245, 158, 11),
        [System.Drawing.Color]::FromArgb(254, 240, 138)
    )

    # Spine Polygon: (36,98), (47,30), (61,30), (50,98)
    $p1 = New-Object System.Drawing.PointF([float]($offset + 36 * $s), [float]($offset + 98 * $s))
    $p2 = New-Object System.Drawing.PointF([float]($offset + 47 * $s), [float]($offset + 30 * $s))
    $p3 = New-Object System.Drawing.PointF([float]($offset + 61 * $s), [float]($offset + 30 * $s))
    $p4 = New-Object System.Drawing.PointF([float]($offset + 50 * $s), [float]($offset + 98 * $s))
    $g.FillPolygon($amberBrush, [System.Drawing.PointF[]]@($p1, $p2, $p3, $p4))

    # P-Loop Path: M 58 30 L 86 30 C 104 30 112 42 106 58 C 100 73 88 78 70 78 L 54 78 L 57 63 L 69 63 C 80 63 87 59 90 50 C 92 42 88 44 78 44 L 56 44 Z
    $pPath = New-Object System.Drawing.Drawing2D.GraphicsPath
    $ptStart = New-Object System.Drawing.PointF([float]($offset + 58 * $s), [float]($offset + 30 * $s))
    $ptL1    = New-Object System.Drawing.PointF([float]($offset + 86 * $s), [float]($offset + 30 * $s))
    $pPath.AddLine($ptStart, $ptL1)

    # C 104 30 112 42 106 58
    $c1a = New-Object System.Drawing.PointF([float]($offset + 104 * $s), [float]($offset + 30 * $s))
    $c1b = New-Object System.Drawing.PointF([float]($offset + 112 * $s), [float]($offset + 42 * $s))
    $e1  = New-Object System.Drawing.PointF([float]($offset + 106 * $s), [float]($offset + 58 * $s))
    $pPath.AddBezier($ptL1, $c1a, $c1b, $e1)

    # C 100 73 88 78 70 78
    $c2a = New-Object System.Drawing.PointF([float]($offset + 100 * $s), [float]($offset + 73 * $s))
    $c2b = New-Object System.Drawing.PointF([float]($offset + 88 * $s),  [float]($offset + 78 * $s))
    $e2  = New-Object System.Drawing.PointF([float]($offset + 70 * $s),  [float]($offset + 78 * $s))
    $pPath.AddBezier($e1, $c2a, $c2b, $e2)

    # L 54 78 L 57 63 L 69 63
    $ptL2 = New-Object System.Drawing.PointF([float]($offset + 54 * $s), [float]($offset + 78 * $s))
    $ptL3 = New-Object System.Drawing.PointF([float]($offset + 57 * $s), [float]($offset + 63 * $s))
    $ptL4 = New-Object System.Drawing.PointF([float]($offset + 69 * $s), [float]($offset + 63 * $s))
    $pPath.AddLine($e2, $ptL2)
    $pPath.AddLine($ptL2, $ptL3)
    $pPath.AddLine($ptL3, $ptL4)

    # C 80 63 87 59 90 50
    $c3a = New-Object System.Drawing.PointF([float]($offset + 80 * $s), [float]($offset + 63 * $s))
    $c3b = New-Object System.Drawing.PointF([float]($offset + 87 * $s), [float]($offset + 59 * $s))
    $e3  = New-Object System.Drawing.PointF([float]($offset + 90 * $s), [float]($offset + 50 * $s))
    $pPath.AddBezier($ptL4, $c3a, $c3b, $e3)

    # C 92 42 88 44 78 44
    $c4a = New-Object System.Drawing.PointF([float]($offset + 92 * $s), [float]($offset + 42 * $s))
    $c4b = New-Object System.Drawing.PointF([float]($offset + 88 * $s), [float]($offset + 44 * $s))
    $e4  = New-Object System.Drawing.PointF([float]($offset + 78 * $s), [float]($offset + 44 * $s))
    $pPath.AddBezier($e3, $c4a, $c4b, $e4)

    # L 56 44
    $ptL5 = New-Object System.Drawing.PointF([float]($offset + 56 * $s), [float]($offset + 44 * $s))
    $pPath.AddLine($e4, $ptL5)
    $pPath.CloseFigure()

    $g.FillPath($amberBrush, $pPath)

    # Speed Slash: (62,84), (92,84), (87,94), (60,94)
    $redBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        (New-Object System.Drawing.PointF([float]($offset + 60 * $s), [float]($offset + 84 * $s))),
        (New-Object System.Drawing.PointF([float]($offset + 92 * $s), [float]($offset + 94 * $s))),
        [System.Drawing.Color]::FromArgb(239, 68, 68),
        [System.Drawing.Color]::FromArgb(249, 115, 22)
    )
    $sp1 = New-Object System.Drawing.PointF([float]($offset + 62 * $s), [float]($offset + 84 * $s))
    $sp2 = New-Object System.Drawing.PointF([float]($offset + 92 * $s), [float]($offset + 84 * $s))
    $sp3 = New-Object System.Drawing.PointF([float]($offset + 87 * $s), [float]($offset + 94 * $s))
    $sp4 = New-Object System.Drawing.PointF([float]($offset + 60 * $s), [float]($offset + 94 * $s))
    $g.FillPolygon($redBrush, [System.Drawing.PointF[]]@($sp1, $sp2, $sp3, $sp4))

    # Save PNG
    $bmp.Save($OutputPath, [System.Drawing.Imaging.ImageFormat]::Png)

    # Clean up resources
    $strokePen.Dispose()
    $bgBrush.Dispose()
    $amberBrush.Dispose()
    $redBrush.Dispose()
    $sqPath.Dispose()
    $pPath.Dispose()
    $g.Dispose()
    $bmp.Dispose()
}

$iconsDir = "client\public\icons"
$pubDir = "client\public"

Write-Host "Rendering pixel-perfect PNGs from favicon artwork..."
Draw-FaviconPng -Size 512 -OutputPath "$iconsDir\icon-512x512.png" -IsMaskable $false
Draw-FaviconPng -Size 512 -OutputPath "$iconsDir\icon-maskable-512x512.png" -IsMaskable $true
Draw-FaviconPng -Size 192 -OutputPath "$iconsDir\icon-192x192.png" -IsMaskable $false
Draw-FaviconPng -Size 192 -OutputPath "$iconsDir\apple-touch-icon.png" -IsMaskable $false
Draw-FaviconPng -Size 192 -OutputPath "$pubDir\apple-touch-icon.png" -IsMaskable $false
Draw-FaviconPng -Size 48  -OutputPath "$pubDir\favicon.ico" -IsMaskable $false

# Also copy favicon.svg to icons/logo.svg so all SVG references are identical
Copy-Item "$pubDir\favicon.svg" "$iconsDir\logo.svg" -Force

Write-Host "PNG icons, apple touch icons and favicon.ico generated matching favicon.svg!"
