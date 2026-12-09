# Auto commit & push to GitHub whenever project files change.
# Run:  powershell -ExecutionPolicy Bypass -File scripts\auto-push.ps1
# Stop: Ctrl+C (or close the window)

$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$debounceSeconds = 15
$global:ignore = '\\(node_modules|\.next|out|\.git)(\\|$)|\.env\.local$|tsconfig\.tsbuildinfo$'

$global:lastChange = $null

$watcher = New-Object System.IO.FileSystemWatcher $root
$watcher.IncludeSubdirectories = $true
$watcher.EnableRaisingEvents = $true

$onChange = {
    $path = $Event.SourceEventArgs.FullPath
    if ($path -notmatch $global:ignore) { $global:lastChange = Get-Date }
}

Register-ObjectEvent $watcher Changed -Action $onChange | Out-Null
Register-ObjectEvent $watcher Created -Action $onChange | Out-Null
Register-ObjectEvent $watcher Deleted -Action $onChange | Out-Null
Register-ObjectEvent $watcher Renamed -Action $onChange | Out-Null

Write-Host "Watching $root - auto commit & push after $debounceSeconds s of no changes. Ctrl+C to stop."

while ($true) {
    Start-Sleep -Seconds 3
    if ($global:lastChange -and ((Get-Date) - $global:lastChange).TotalSeconds -ge $debounceSeconds) {
        $global:lastChange = $null
        git add -A
        git diff --cached --quiet
        if ($LASTEXITCODE -ne 0) {
            $stamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
            git commit -m "auto: update $stamp" | Out-Null
            git push origin main
            Write-Host "[$stamp] pushed to GitHub"
        }
    }
}
