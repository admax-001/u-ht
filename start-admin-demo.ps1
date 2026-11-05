param([switch]$NoBrowser)
$ErrorActionPreference = 'Stop'
$projectRoot = $PSScriptRoot
$demoUrl = 'http://127.0.0.1:4178/'
$demoScript = Join-Path $projectRoot 'server.mjs'
$runtimeDirectory = Join-Path $projectRoot '.local\admin-console'
New-Item -ItemType Directory -Path $runtimeDirectory -Force | Out-Null
function Test-AdminDemo {
    try {
        $response = Invoke-WebRequest -Uri $demoUrl -UseBasicParsing -TimeoutSec 2
        return $response.StatusCode -eq 200 -and $response.Content.Contains('ADMIN CONSOLE')
    } catch { return $false }
}
if (-not (Test-AdminDemo)) {
    $node = (Get-Command node -ErrorAction Stop).Source
    $demoProcess = Start-Process -FilePath $node -ArgumentList ('"' + $demoScript + '"') -WorkingDirectory $projectRoot -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $runtimeDirectory 'server.log') -RedirectStandardError (Join-Path $runtimeDirectory 'server-error.log')
    $demoProcess.Id | Set-Content -LiteralPath (Join-Path $runtimeDirectory 'server.pid')
    $ready = $false
    for ($attempt = 0; $attempt -lt 20; $attempt++) {
        Start-Sleep -Milliseconds 300
        if (Test-AdminDemo) { $ready = $true; break }
        if ($demoProcess.HasExited) { break }
    }
    if (-not $ready) { throw 'Admin demo did not start. Check .local/admin-console/server-error.log and port 4178.' }
}
if (-not $NoBrowser) { Start-Process $demoUrl }
Write-Output 'Admin demo: http://127.0.0.1:4178/   Login: admin / admin'
