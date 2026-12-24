# Installs or updates Hikayati for this Windows user, or takes it off again with -Remove.
# It starts with Windows without a window; the desktop icon opens the notebook. Your notebook is never deleted.
param([switch]$Remove, [string]$To = "$env:LOCALAPPDATA\Programs\Hikayati", [switch]$NoOpen)
$ErrorActionPreference = 'Stop'
$from = $PSScriptRoot
$name = 'حكايتي'
$startup = Join-Path ([Environment]::GetFolderPath('Startup')) 'Hikayati.lnk'
$desktop = Join-Path ([Environment]::GetFolderPath('Desktop')) "$name.lnk"
$appId = 'HKCU:\Software\Classes\AppUserModelId\Hikayati'

# Stop the running copy, only when the program on that port really is Hikayati.
$running = $null
try { $running = Invoke-RestMethod 'http://127.0.0.1:4870/api/state' -TimeoutSec 3 } catch { }
if ($running.app -eq 'hibr') {
  $owner = (Get-NetTCPConnection -LocalPort 4870 -State Listen).OwningProcess | Select-Object -First 1
  Stop-Process -Id $owner -Force
  Start-Sleep -Milliseconds 700
}

if ($Remove) {
  $startup, $desktop | Where-Object { Test-Path -LiteralPath $_ } | ForEach-Object { Remove-Item -LiteralPath $_ }
  if (Test-Path $appId) { Remove-Item $appId -Recurse }
  foreach ($part in 'server', 'shared', 'dist', 'package.json') { if (Test-Path "$To\$part") { Remove-Item "$To\$part" -Recurse -Force } }
  "Removed. Your notebook is still in $To\data"
  exit 0
}

$node = (Get-Command node.exe -ErrorAction SilentlyContinue).Source
if (-not $node) { throw 'Node.js is needed. Install it from https://nodejs.org then run this again.' }
if (-not (Test-Path "$from\dist\index.html")) { throw 'dist is missing. Run: npm install, then npm run build' }

New-Item -ItemType Directory -Force $To | Out-Null
foreach ($part in 'server', 'shared', 'dist', 'package.json') {
  if (Test-Path "$To\$part") { Remove-Item "$To\$part" -Recurse -Force }
  Copy-Item "$from\$part" "$To\$part" -Recurse
}
# A notebook written before the first install comes along; an installed one is never replaced.
if ((Test-Path "$from\data") -and -not (Test-Path "$To\data")) { Copy-Item "$from\data" "$To\data" -Recurse }

New-Item $appId -Force | Out-Null
Set-ItemProperty $appId DisplayName $name
Set-ItemProperty $appId IconUri "$To\dist\icon.png"

# conhost --headless runs node with no window at all.
function New-AppShortcut($path, $more) {
  $temp = Join-Path $env:TEMP 'hikayati-new.lnk' # the shortcut maker cannot write an Arabic file name itself
  $link = (New-Object -ComObject WScript.Shell).CreateShortcut($temp)
  $link.TargetPath = "$env:SystemRoot\System32\conhost.exe"
  $link.Arguments = "--headless `"$node`" `"$To\server\index.js`"$more"
  $link.WorkingDirectory = $To
  $link.IconLocation = "$To\dist\hikayati.ico"
  $link.Description = 'Hikayati'
  $link.Save()
  Move-Item -LiteralPath $temp -Destination $path -Force
}
New-AppShortcut $startup ''
New-AppShortcut $desktop ' --open'
"Installed in $To"
if (-not $NoOpen) { explorer.exe $desktop } # through Windows itself, so it outlives this window
