$ErrorActionPreference = 'Stop'
$pidPath = Join-Path $PSScriptRoot '.local\admin-console\server.pid'
if (Test-Path -LiteralPath $pidPath) {
    $serverProcessId = [int](Get-Content -LiteralPath $pidPath)
    $serverProcess = Get-CimInstance Win32_Process -Filter "ProcessId = $serverProcessId" -ErrorAction SilentlyContinue
    $expectedScript = Join-Path $PSScriptRoot 'server.mjs'
    if ($serverProcess -and $serverProcess.Name -eq 'node.exe' -and $serverProcess.CommandLine.Contains($expectedScript)) {
        Stop-Process -Id $serverProcessId
        Write-Output 'Admin demo stopped.'
    } else { Write-Output 'No matching admin demo process is running.' }
    Remove-Item -LiteralPath $pidPath
} else { Write-Output 'No admin demo process was started by this launcher.' }
