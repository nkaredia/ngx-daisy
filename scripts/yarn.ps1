$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $false

$workspace = Split-Path -Parent $PSScriptRoot
$manifest = Get-Content -LiteralPath (Join-Path $workspace 'package.json') -Raw | ConvertFrom-Json
$nodeVersion = $manifest.volta.node
$node = Get-Command node.exe -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1

Push-Location -LiteralPath $workspace
try {
    if ($node -and (& $node.Source --version) -eq "v$nodeVersion") {
        $nodePath = $node.Source
    } else {
        $architecture = switch ([System.Runtime.InteropServices.RuntimeInformation]::OSArchitecture) {
            'X64' { 'x64' }
            'Arm64' { 'arm64' }
            default { throw 'The workspace Node launcher supports Windows x64 and Arm64.' }
        }
        $runtime = Join-Path $workspace ".angular/tooling/node/$nodeVersion/win-$architecture"
        $nodePath = Join-Path $runtime 'node.exe'

        if (-not (Test-Path -LiteralPath $nodePath -PathType Leaf)) {
            $distribution = "https://nodejs.org/dist/v$nodeVersion"
            $asset = "win-$architecture/node.exe"
            $checksumPattern = '^([0-9a-f]{64})[ \t]+' + [regex]::Escape($asset) + '\r?$'
            $checksums = (Invoke-WebRequest -Uri "$distribution/SHASUMS256.txt" -UseBasicParsing -TimeoutSec 60).Content
            $entry = [regex]::Match($checksums, "(?m)$checksumPattern")
            if (-not $entry.Success) {
                throw "Node $nodeVersion does not provide a checksum for $asset."
            }

            New-Item -ItemType Directory -Path $runtime -Force | Out-Null
            $download = Join-Path $runtime "node-$([guid]::NewGuid()).download"
            try {
                Write-Host "Downloading Node $nodeVersion for Windows $architecture..."
                Invoke-WebRequest -Uri "$distribution/$asset" -OutFile $download -UseBasicParsing -TimeoutSec 120
                if ((Get-FileHash -LiteralPath $download -Algorithm SHA256).Hash -ne $entry.Groups[1].Value) {
                    throw "The downloaded Node $nodeVersion executable did not match its SHA-256 checksum."
                }
                try {
                    Move-Item -LiteralPath $download -Destination $nodePath
                } catch {
                    # Another launcher can finish the same verified download first.
                    if (-not (Test-Path -LiteralPath $nodePath -PathType Leaf)) { throw }
                }
            } finally {
                if (Test-Path -LiteralPath $download) { Remove-Item -LiteralPath $download }
            }
        }
    }

    $originalPath = $env:Path
    $originalYarnGlobalFolder = $env:YARN_GLOBAL_FOLDER
    try {
        $env:Path = "$(Split-Path -Parent $nodePath);$originalPath"
        if (-not $originalYarnGlobalFolder) {
            $env:YARN_GLOBAL_FOLDER = Join-Path $workspace '.angular/tooling/yarn'
        }
        $yarn = Join-Path $workspace ('.yarn/releases/' + $manifest.packageManager.Replace('@', '-') + '.cjs')
        & $nodePath $yarn @args
        $yarnExitCode = $LASTEXITCODE
    } finally {
        $env:Path = $originalPath
        $env:YARN_GLOBAL_FOLDER = $originalYarnGlobalFolder
    }
} finally {
    Pop-Location
}
exit $yarnExitCode
