$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $PSScriptRoot
Push-Location $Root
try {
  Write-Host "1. Building production web bundle..."
  pnpm web:build

  $Csc = "C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
  if (-not (Test-Path $Csc)) {
    throw "csc.exe not found at $Csc"
  }

  $OutDir = Join-Path $Root "windows\build"
  New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
  $OutExe = Join-Path $OutDir "AquaFlow.exe"
  $IconPath = Join-Path $Root "assets\icon-isometric.ico"
  $SourcePath = Join-Path $Root "windows\AquaFlowLauncher.cs"
  $DistDir = (Resolve-Path (Join-Path $Root "dist")).Path

  $ArgsList = @(
    "/nologo",
    "/target:winexe",
    "/optimize+",
    "/out:$OutExe",
    "/win32icon:$IconPath"
  )

  Get-ChildItem -Recurse -File $DistDir | ForEach-Object {
    $rel = $_.FullName.Substring($DistDir.Length + 1).Replace('\', '/')
    $ArgsList += "/resource:$($_.FullName),$rel"
  }

  $ArgsList += $SourcePath

  Write-Host "2. Compiling AquaFlow.exe..."
  & $Csc @ArgsList
  if ($LASTEXITCODE -ne 0) {
    throw "csc.exe failed with exit code $LASTEXITCODE"
  }

  $FileInfo = Get-Item $OutExe
  Write-Host "Built $($FileInfo.FullName) ($($FileInfo.Length) bytes)"
} finally {
  Pop-Location
}
