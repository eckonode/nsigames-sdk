<#
.SYNOPSIS
Install NSI Games SDK files and the nsigames-creator agent skill locally.
#>
[CmdletBinding()]
param(
  [string]$Prefix = "",
  [switch]$NoSkills
)

$ErrorActionPreference = "Stop"

if ([string]::IsNullOrWhiteSpace($Prefix)) {
  $Prefix = if ($env:NSI_SDK_PREFIX) { $env:NSI_SDK_PREFIX } else { Join-Path $HOME ".nsigames\sdk" }
}

$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$SkillSrc = Join-Path $RepoRoot "skills\nsigames-creator"
if (-not (Test-Path (Join-Path $SkillSrc "SKILL.md"))) {
  throw "Missing skill source at $SkillSrc"
}

New-Item -ItemType Directory -Force -Path $Prefix | Out-Null
foreach ($dirName in @("types", "schemas", "templates", "skill", "skills")) {
  $src = Join-Path $RepoRoot $dirName
  if (Test-Path $src) {
    $dst = Join-Path $Prefix $dirName
    if (Test-Path $dst) { Remove-Item -Path $dst -Recurse -Force }
    Copy-Item -Path $src -Destination $dst -Recurse -Force
  }
}
foreach ($fileName in @("llms.txt", "package.json", "LICENSE", "README.md")) {
  $srcFile = Join-Path $RepoRoot $fileName
  if (Test-Path $srcFile) {
    Copy-Item -Path $srcFile -Destination (Join-Path $Prefix $fileName) -Force
  }
}
Write-Host "nsigames-sdk: installed SDK files to $Prefix"

$skipSkills = $NoSkills -or ($env:NSI_NO_SKILLS -eq "1")
if (-not $skipSkills) {
  $skillRoots = @(
    (Join-Path $HOME ".claude\skills"),
    (Join-Path $HOME ".agents\skills")
  )
  foreach ($optionalParent in @(
    (Join-Path $HOME ".cursor"),
    (Join-Path $HOME ".gemini\antigravity")
  )) {
    if (Test-Path $optionalParent) {
      $skillRoots += (Join-Path $optionalParent "skills")
    }
  }

  foreach ($rootDir in $skillRoots) {
    New-Item -ItemType Directory -Force -Path $rootDir | Out-Null
    $dest = Join-Path $rootDir "nsigames-creator"
    if (Test-Path $dest) { Remove-Item -Path $dest -Recurse -Force }
    Copy-Item -Path $SkillSrc -Destination $dest -Recurse -Force
    Write-Host "nsigames-sdk: installed skill nsigames-creator -> $dest"
  }
}

$nsiCmd = Get-Command nsi -ErrorAction SilentlyContinue
if ($nsiCmd) {
  Write-Host "nsigames-sdk: detected nsi CLI at $($nsiCmd.Source)"
  Write-Host "nsigames-sdk: run 'nsi login' and 'nsi mcp' (or configure https://nsigames.com/mcp)."
} else {
  Write-Host "nsigames-sdk: 'nsi' CLI not found on PATH yet."
  Write-Host "nsigames-sdk: download the signed Windows desktop app at https://nsigames.com/download (or use hosted MCP https://nsigames.com/mcp with start_device_auth)."
}
