# Utilitas cek cepat: render index.html di browser headless, simpan DOM-nya.
# Pakai: powershell -ExecutionPolicy Bypass -File _check.ps1
$browsers = @(
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
  "$env:LocalAppData\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe"
)
$exe = $browsers | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
if (-not $exe) {
  Write-Output 'NO_BROWSER (install Chrome atau Edge dulu)'
  exit 1
}

$out = Join-Path $PSScriptRoot '_check-dom.html'
$err = Join-Path $PSScriptRoot '_check-dom.err'
$url = 'file:///' + ($PSScriptRoot -replace '\\', '/').Replace(' ', '%20') + '/index.html'
if (Test-Path $out) { Remove-Item -LiteralPath $out -Force }

$a = @(
  '--headless=old',
  '--disable-gpu',
  '--no-sandbox',
  '--hide-scrollbars',
  '--no-first-run',
  '--no-default-browser-check',
  '--virtual-time-budget=6000',
  "--user-data-dir=$env:TEMP\maap-check",
  '--dump-dom',
  $url
)
$p = Start-Process -FilePath $exe -ArgumentList $a -PassThru -NoNewWindow -RedirectStandardOutput $out -RedirectStandardError $err
if (-not $p.WaitForExit(60000)) {
  $p.Kill()
  Write-Output 'TIMEOUT'
}
Start-Sleep -Milliseconds 400
if (Test-Path $out) {
  Write-Output ("SIZE=" + (Get-Item $out | Select-Object -ExpandProperty Length))
} else {
  Write-Output 'NO_OUTPUT'
}

