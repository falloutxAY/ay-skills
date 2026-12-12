<#
.SYNOPSIS
Creates live links from Q:\ansyeo-personal\ay-skills into Copilot CLI / App / T3,
VS Code, .agents, and Gemini/Antigravity so edits to personal instructions and
skills take effect immediately without drift or re-copying.
#>
[CmdletBinding()]
param(
    [ValidateSet("copilot", "agents", "gemini")]
    [string[]]$Targets = @("copilot", "agents", "gemini"),

    [switch]$DryRun,

    [switch]$Unlink
)

$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$agentsFile = Join-Path $repoRoot "instructions\AGENTS.md"
$skillsSourceDir = Join-Path $repoRoot "skills"

if (-not (Test-Path $agentsFile)) {
    throw "Missing personal instructions at $agentsFile"
}

$skillDirs = Get-ChildItem -Path $skillsSourceDir -Directory | ForEach-Object {
    Get-ChildItem -Path $_.FullName -Directory | Where-Object {
        Test-Path (Join-Path $_.FullName "SKILL.md")
    }
}

function Set-FileSymlink {
    param([string]$Source, [string]$Destination)
    $parent = Split-Path -Parent $Destination
    if ($DryRun) {
        Write-Host "[DryRun] Symlink file $Destination -> $Source"
        return
    }
    New-Item -ItemType Directory -Force -Path $parent | Out-Null
    if (Test-Path $Destination) {
        Remove-Item -Path $Destination -Force
    }
    New-Item -ItemType SymbolicLink -Path $Destination -Target $Source -Force | Out-Null
    Write-Host "Linked file: $Destination -> $Source"
}

function Remove-RepoLink {
    param([string]$Path)
    if (-not (Test-Path $Path)) { return }
    $item = Get-Item -Path $Path -Force
    if (($item.Attributes -band [IO.FileAttributes]::ReparsePoint) -eq 0) {
        Write-Host "Skipped (not a link): $Path"
        return
    }
    if ($DryRun) {
        Write-Host "[DryRun] Remove link $Path"
        return
    }
    Remove-Item -Path $Path -Force
    Write-Host "Removed link: $Path"
}

function Sync-SkillJunctions {
    param([string]$DestinationSkillsRoot)
    if (-not $DryRun -and -not $Unlink) {
        New-Item -ItemType Directory -Force -Path $DestinationSkillsRoot | Out-Null
    }
    foreach ($skill in $skillDirs) {
        $destSkillDir = Join-Path $DestinationSkillsRoot $skill.Name
        if ($Unlink) {
            Remove-RepoLink -Path $destSkillDir
            continue
        }
        if ($DryRun) {
            Write-Host "[DryRun] Junction skill '$($skill.Name)': $destSkillDir -> $($skill.FullName)"
            continue
        }
        if (Test-Path $destSkillDir) {
            $existing = Get-Item -Path $destSkillDir -Force
            if (($existing.Attributes -band [IO.FileAttributes]::ReparsePoint) -ne 0) {
                Remove-Item -Path $destSkillDir -Force
            } else {
                Remove-Item -Path $destSkillDir -Recurse -Force
            }
        }
        New-Item -ItemType Junction -Path $destSkillDir -Target $skill.FullName | Out-Null
        Write-Host "Linked skill: $destSkillDir -> $($skill.FullName)"
    }
}

foreach ($target in $Targets) {
    Write-Host "`n=== Target: $target ==="
    switch ($target) {
        "copilot" {
            foreach ($f in @("$env:USERPROFILE\.copilot\AGENTS.md", "$env:USERPROFILE\.copilot\copilot-instructions.md")) {
                if ($Unlink) { Remove-RepoLink -Path $f } else { Set-FileSymlink -Source $agentsFile -Destination $f }
            }
            $copilotPromptsDir = Join-Path $env:APPDATA "Code\User\prompts"
            $copilotFile = Join-Path $copilotPromptsDir "ay-global.instructions.md"
            if (-not $Unlink -and -not $DryRun) {
                New-Item -ItemType Directory -Force -Path $copilotPromptsDir | Out-Null
                $header = "---`napplyTo: `"**`"`n---`n`n"
                $body = Get-Content -Path $agentsFile -Raw
                Set-Content -Path $copilotFile -Value ($header + $body) -Encoding UTF8 -NoNewline
                Write-Host "Synced VS Code global instructions: $copilotFile"
            }
            Sync-SkillJunctions -DestinationSkillsRoot (Join-Path $env:USERPROFILE ".copilot\skills")
        }
        "agents" {
            Sync-SkillJunctions -DestinationSkillsRoot (Join-Path $env:USERPROFILE ".agents\skills")
        }
        "gemini" {
            $dest = Join-Path $env:USERPROFILE ".gemini\GEMINI.md"
            if ($Unlink) { Remove-RepoLink -Path $dest } else { Set-FileSymlink -Source $agentsFile -Destination $dest }
            Sync-SkillJunctions -DestinationSkillsRoot (Join-Path $env:USERPROFILE ".gemini\config\skills")
        }
    }
}

Write-Host "`nDone. ($($skillDirs.Count) skill(s) processed across: $($Targets -join ', '))"
