# Runs one test page the way tests/all.js does (headless Edge, virtual time, the result in the title) and prints the title and the failed checks.
# Usage: pwsh tests/one.ps1 walk.html [budget ms] [#hash]
param([string]$Page, [int]$Budget = 200000, [string]$Hash = '')
$root = (Split-Path $PSScriptRoot -Parent) -replace '\\', '/' -replace ' ', '%20'
$d = Join-Path $env:TEMP ("troll-one-" + [guid]::NewGuid().ToString('N').Substring(0, 6))
$o = & "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless --mute-audio --disable-gpu --autoplay-policy=no-user-gesture-required --allow-file-access-from-files --no-first-run "--user-data-dir=$d" --window-size=2000,1400 "--virtual-time-budget=$Budget" --dump-dom "file:///$root/tests/$Page$Hash" 2>$null | Out-String
Remove-Item -Recurse -Force $d -ErrorAction SilentlyContinue
$t = ([regex]::Match($o, '<title>([^<]*)')).Groups[1].Value
if ($t.Length -gt 1500) { $t = $t.Substring(0, 1500) }
if ($t) { $t } else { 'NO TITLE' }
