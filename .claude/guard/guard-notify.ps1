$notifyScript = Join-Path $PSScriptRoot 'notify.ps1'
$delayedCommand = "Start-Sleep -Seconds 45; & '$notifyScript'"
Start-Process -FilePath 'powershell.exe' -ArgumentList @('-NoProfile', '-WindowStyle', 'Hidden', '-Command', $delayedCommand) -WindowStyle Hidden
