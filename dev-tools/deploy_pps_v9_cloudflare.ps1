<#
.SYNOPSIS
  Zero-API-key, browser-login helper to inspect AlloFlow Cloudflare Pages projects
  and deploy AlloFlow-PPS-Evidence-Package-UPDATED-v9 to the live production URL.

.DESCRIPTION
  - Uses an isolated wrangler profile folder (default: C:\Users\cabba\.alloflow-wrangler-profile)
    so your existing C:\Users\cabba\.wrangler\config\default.toml (cabbagezilla@gmail.com /
    my-chibi-president / my-american-president) is NEVER modified.
  - Hard-blocks protected project alloflow-cdn.pages.dev.
  - Opens your browser for a normal one-click Cloudflare login (zero API keys needed).
  - Refuses to proceed if the browser accidentally logs into cabbagezilla@gmail.com.
  - Lists every live Cloudflare Pages project in your AlloFlow account, detects the target
    project's production branch, deploys v9, and verifies the live site afterward.

.PARAMETER SourceDir
  Local showcase directory to deploy. Defaults to PPS v9 on Desktop.

.PARAMETER ProjectName
  Cloudflare Pages project name to deploy to. Defaults to alloflow-pps-a11y-showcase.

.PARAMETER ProfileDir
  Isolated directory where AlloFlow's wrangler browser login is stored.

.PARAMETER DryRun
  Sign in, list all Pages projects, and print the exact deploy command without uploading.

.PARAMETER ResetLogin
  Clear the saved login inside ProfileDir and open the browser sign-in flow fresh.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File ".\dev-tools\deploy_pps_v9_cloudflare.ps1" -DryRun

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File ".\dev-tools\deploy_pps_v9_cloudflare.ps1"
#>
[CmdletBinding()]
param(
  [string]$SourceDir = 'C:\Users\cabba\OneDrive\Desktop\AlloFlow-PPS-Evidence-Package-UPDATED-v9',
  [string]$ProjectName = 'alloflow-pps-a11y-showcase',
  [string]$ProfileDir = 'C:\Users\cabba\.alloflow-wrangler-profile',
  [switch]$DryRun,
  [switch]$ResetLogin
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$PersonalEmail = 'cabbagezilla@gmail.com'
$PersonalAccountId = '067011c394c8dfa8e4842c41293244d8'

function Clear-ProfileLogin {
  param([Parameter(Mandatory = $true)][string]$BaseDir)
  foreach ($sub in @('.wrangler', '.config')) {
    $target = Join-Path $BaseDir $sub
    if (Test-Path -LiteralPath $target) {
      Remove-Item -LiteralPath $target -Recurse -Force -ErrorAction SilentlyContinue
    }
  }
}

function Invoke-WranglerCapture {
  param([Parameter(Mandatory = $true)][string[]]$WranglerArgs)
  $prevEap = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  try {
    $lines = & npx --yes wrangler@latest @WranglerArgs 2>&1
    $exitCode = $LASTEXITCODE
    $text = ($lines | ForEach-Object { $_.ToString() }) -join [Environment]::NewLine
    return [PSCustomObject]@{
      ExitCode = $exitCode
      Output   = $text
    }
  } finally {
    $ErrorActionPreference = $prevEap
  }
}

function Get-HtmlTitle {
  param([string]$Html)
  $m = [regex]::Match($Html, '<title>(.*?)</title>', [System.Text.RegularExpressions.RegexOptions]::Singleline -bor [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
  if ($m.Success) {
    return ($m.Groups[1].Value -replace '\s+', ' ').Trim()
  }
  return ''
}

function Get-ProductionBranchFromDeployments {
  param([string]$Text)
  if ([string]::IsNullOrWhiteSpace($Text)) {
    return 'main'
  }
  # Match table rows separated by ASCII '|' or Unicode box-drawing U+2502.
  $sep = [char]0x2502
  foreach ($line in ($Text -split "\r?\n")) {
    if ($line -match '\bProduction\b') {
      $cells = @($line.Split(@([char]'|', $sep)) | ForEach-Object { $_.Trim() } | Where-Object { $_ -ne '' })
      for ($i = 0; $i -lt ($cells.Count - 1); $i++) {
        if ($cells[$i] -ieq 'Production') {
          $candidate = $cells[$i + 1]
          if ($candidate -match '^[A-Za-z0-9._/\-]+$') {
            return $candidate
          }
        }
      }
    }
  }
  return 'main'
}

function Assert-LivePageCheck {
  param(
    [Parameter(Mandatory = $true)][string]$Label,
    [Parameter(Mandatory = $true)][string]$Url,
    [scriptblock]$Predicate,
    [string]$RequirementText
  )
  try {
    $resp = Invoke-WebRequest -Uri $Url -UseBasicParsing -MaximumRedirection 5 -ErrorAction Stop
    $title = Get-HtmlTitle -Html $resp.Content
    $ok = & $Predicate $resp.Content $title $resp.Headers
    if ($ok) {
      Write-Host ("  [PASS] {0}: {1}" -f $Label, $title) -ForegroundColor Green
      return $true
    }
    Write-Host ("  [FAIL] {0}: expected {1}, got title='{2}' (len={3})" -f $Label, $RequirementText, $title, $resp.Content.Length) -ForegroundColor Red
    return $false
  } catch {
    Write-Host ("  [FAIL] {0}: {1}" -f $Label, $_.Exception.Message) -ForegroundColor Red
    return $false
  }
}

# 1. Hard guard against protected production CDN project.
$normalizedProject = $ProjectName.Trim().ToLowerInvariant()
if ($normalizedProject -eq 'alloflow-cdn' -or $normalizedProject -eq 'alloflow-cdn.pages.dev') {
  throw "Refusing to touch protected project alloflow-cdn."
}

# 2. Verify local showcase directory and required v9 files.
if (-not (Test-Path -LiteralPath $SourceDir -PathType Container)) {
  throw "Source directory not found: $SourceDir"
}
$requiredFiles = @(
  'index.html',
  '_headers',
  'robots.txt',
  '05_DAY2_TUESDAY_MORNING_WORKFLOW.html'
)
foreach ($rel in $requiredFiles) {
  $full = Join-Path $SourceDir $rel
  if (-not (Test-Path -LiteralPath $full -PathType Leaf)) {
    throw "Required file missing in source directory: $full"
  }
}

# 3. Prepare isolated profile directory (never touches C:\Users\cabba\.wrangler).
if (-not (Test-Path -LiteralPath $ProfileDir -PathType Container)) {
  New-Item -ItemType Directory -Force -Path $ProfileDir | Out-Null
}
if ($ResetLogin) {
  Write-Host "Clearing saved login inside $ProfileDir ..." -ForegroundColor Yellow
  Clear-ProfileLogin -BaseDir $ProfileDir
}

Write-Host ""
Write-Host "=== AlloFlow PPS v9 Browser-Login Cloudflare Pages Helper ===" -ForegroundColor Cyan
Write-Host "SourceDir:   $SourceDir"
Write-Host "ProjectName: $ProjectName"
Write-Host "ProfileDir:  $ProfileDir (isolated; personal wrangler login untouched)"
Write-Host "Mode:        $(if ($DryRun) { 'DRY RUN (no upload)' } else { 'LIVE DEPLOY (with confirmation prompt)' })"
Write-Host "Protected:   alloflow-cdn.pages.dev and cabbagezilla@gmail.com will NOT be touched."
Write-Host ""

# Save original environment variables so we always restore them on exit.
$origUserProfile = $env:USERPROFILE
$origXdgConfigHome = $env:XDG_CONFIG_HOME
$origNpmCache = $env:npm_config_cache
$origToken = $env:CLOUDFLARE_API_TOKEN
$origAccountId = $env:CLOUDFLARE_ACCOUNT_ID

try {
  # Force clean OAuth browser sign-in inside the isolated profile.
  Remove-Item Env:CLOUDFLARE_API_TOKEN -ErrorAction SilentlyContinue
  Remove-Item Env:CLOUDFLARE_ACCOUNT_ID -ErrorAction SilentlyContinue

  # Keep npm cache pointing at the real user profile so npx stays fast.
  $realNpmCache = Join-Path $origUserProfile 'AppData\Local\npm-cache'
  if (Test-Path -LiteralPath $realNpmCache -PathType Container) {
    $env:npm_config_cache = $realNpmCache
  }

  $env:USERPROFILE = $ProfileDir
  $env:XDG_CONFIG_HOME = Join-Path $ProfileDir '.config'

  # 4. Check existing isolated login (or open browser sign-in once).
  Write-Host "Checking isolated AlloFlow Cloudflare login..." -ForegroundColor Gray
  $who = Invoke-WranglerCapture -WranglerArgs @('whoami')
  $notSignedIn = ($who.ExitCode -ne 0) -or ($who.Output -match 'You are not authenticated')

  if ($notSignedIn) {
    Write-Host ""
    Write-Host "Opening your browser now -- make sure you sign in with aaron.pomeranz@maine.edu and click Allow." -ForegroundColor Yellow
    Write-Host ""
    $prevEap = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    try {
      & npx --yes wrangler@latest login
      $loginExit = $LASTEXITCODE
    } finally {
      $ErrorActionPreference = $prevEap
    }
    if ($loginExit -ne 0) {
      throw "Browser login did not complete (exit code $loginExit). Re-run this script to try again."
    }
    $who = Invoke-WranglerCapture -WranglerArgs @('whoami')
    if ($who.ExitCode -ne 0 -or $who.Output -match 'You are not authenticated') {
      throw "Login finished, but wrangler still reports unauthenticated. Try re-running with -ResetLogin."
    }
  }

  # 5. Refuse to proceed if the browser accidentally authorized the personal account.
  if (($who.Output -match [regex]::Escape($PersonalEmail)) -or ($who.Output -match [regex]::Escape($PersonalAccountId))) {
    Clear-ProfileLogin -BaseDir $ProfileDir
    throw "Your browser signed into $PersonalEmail instead of aaron.pomeranz@maine.edu. The isolated login was cleared safely. Switch accounts in Cloudflare (or open dash.cloudflare.com logged in as aaron.pomeranz@maine.edu), then re-run this script."
  }

  Write-Host "Authenticated cleanly in isolated AlloFlow profile:" -ForegroundColor Green
  Write-Host $who.Output
  Write-Host ""

  # 6. List every live Cloudflare Pages project in the AlloFlow account.
  Write-Host "=== Live Cloudflare Pages Projects (note: alloflow-cdn is PROTECTED) ===" -ForegroundColor Cyan
  $prevEap = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  try {
    & npx --yes wrangler@latest pages project list
    $listExit = $LASTEXITCODE
  } finally {
    $ErrorActionPreference = $prevEap
  }
  if ($listExit -ne 0) {
    throw "Could not list Cloudflare Pages projects (exit code $listExit)."
  }

  # 7. Auto-detect target project's production branch (fallback: main).
  Write-Host ""
  Write-Host "Checking production branch for $ProjectName ..." -ForegroundColor Gray
  $depRes = Invoke-WranglerCapture -WranglerArgs @('pages', 'deployment', 'list', "--project-name=$ProjectName")
  $prodBranch = 'main'
  if ($depRes.ExitCode -eq 0) {
    $prodBranch = Get-ProductionBranchFromDeployments -Text $depRes.Output
  }
  $liveHost = "$ProjectName.pages.dev"
  $deployCmdDisplay = "npx --yes wrangler@latest pages deploy `"$SourceDir`" --project-name=$ProjectName --branch=$prodBranch"

  Write-Host ""
  Write-Host ("Target project:    {0}" -f $ProjectName) -ForegroundColor Cyan
  Write-Host ("Production domain: https://{0}/" -f $liveHost)
  Write-Host ("Production branch: {0}" -f $prodBranch)

  if ($DryRun) {
    Write-Host ""
    Write-Host "[DRY RUN] Would execute:" -ForegroundColor Yellow
    Write-Host "  $deployCmdDisplay"
    Write-Host "[DRY RUN] No files were uploaded." -ForegroundColor Yellow
    exit 0
  }

  # 8. Confirm before deploying live.
  Write-Host ""
  $confirm = Read-Host "Deploy v9 to https://$liveHost/ (branch: $prodBranch)? [Y/n]"
  if (-not [string]::IsNullOrWhiteSpace($confirm) -and $confirm.Trim() -notmatch '^(y|yes)$') {
    Write-Host "Cancelled. Nothing was deployed." -ForegroundColor Yellow
    exit 0
  }

  # 9. Deploy to Cloudflare Pages production branch.
  Write-Host ""
  Write-Host "Deploying v9 to Cloudflare Pages (8,156 files -- please keep this window open)..." -ForegroundColor Cyan
  Write-Host "Command: $deployCmdDisplay" -ForegroundColor Gray
  $prevEap = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  try {
    & npx --yes wrangler@latest pages deploy $SourceDir "--project-name=$ProjectName" "--branch=$prodBranch"
    $deployExit = $LASTEXITCODE
  } finally {
    $ErrorActionPreference = $prevEap
  }
  if ($deployExit -ne 0) {
    throw "wrangler pages deploy exited with code $deployExit."
  }

  # 10. Live verification right after upload.
  Write-Host ""
  Write-Host "Waiting 5 seconds for edge propagation, then verifying live URLs..." -ForegroundColor Gray
  Start-Sleep -Seconds 5
  $cb = Get-Random -Minimum 100000 -Maximum 999999

  $check1 = Assert-LivePageCheck -Label 'Root hub (v9 + Walkthrough)' `
    -Url "https://$liveHost/?cb=$cb" `
    -RequirementText "title containing 'v9' and '2-Minute Guided Walkthrough'" `
    -Predicate {
      param($content, $title, $headers)
      return ($title -match '\(v9\)') -and ($content -match '2-Minute Guided Walkthrough')
    }

  $check2 = Assert-LivePageCheck -Label 'Day-2 Tuesday Morning 1-Pager' `
    -Url "https://$liveHost/05_DAY2_TUESDAY_MORNING_WORKFLOW?cb=$cb" `
    -RequirementText "Day-2 Tuesday Morning title" `
    -Predicate {
      param($content, $title, $headers)
      return ($title -match 'Day-2 Tuesday Morning')
    }

  $check3 = Assert-LivePageCheck -Label 'Multilingual Hub (0 failed cells)' `
    -Url "https://$liveHost/multilingual/00_START_HERE?cb=$cb" `
    -RequirementText "0 <td>failed cells and 12-Language hub title" `
    -Predicate {
      param($content, $title, $headers)
      $tdFails = ([regex]::Matches($content, '<td[^>]*>\s*failed\b[^<]*</td>', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)).Count
      return ($title -match '12-Language') -and ($tdFails -eq 0)
    }

  Write-Host ""
  if ($check1 -and $check2 -and $check3) {
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "  SUCCESS - v9 IS NOW LIVE!             " -ForegroundColor Green
    Write-Host "  https://$liveHost/" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "Tip: Paste the 'Live Cloudflare Pages Projects' table above back into chat if you want to check which other showcases are stale."
    exit 0
  } else {
    Write-Host "Deploy finished, but one or more live checks did not reflect v9 yet." -ForegroundColor Yellow
    Write-Host "Cloudflare edge caching can take 30-60 seconds. Refresh https://$liveHost/ in a minute, or confirm in Workers & Pages -> $ProjectName -> Deployments that the newest row is Production." -ForegroundColor Yellow
    exit 1
  }
} finally {
  # Always restore original environment variables.
  $env:USERPROFILE = $origUserProfile
  if ($null -eq $origXdgConfigHome) {
    Remove-Item Env:XDG_CONFIG_HOME -ErrorAction SilentlyContinue
  } else {
    $env:XDG_CONFIG_HOME = $origXdgConfigHome
  }
  if ($null -eq $origNpmCache) {
    Remove-Item Env:npm_config_cache -ErrorAction SilentlyContinue
  } else {
    $env:npm_config_cache = $origNpmCache
  }
  if ($null -eq $origToken) {
    Remove-Item Env:CLOUDFLARE_API_TOKEN -ErrorAction SilentlyContinue
  } else {
    $env:CLOUDFLARE_API_TOKEN = $origToken
  }
  if ($null -eq $origAccountId) {
    Remove-Item Env:CLOUDFLARE_ACCOUNT_ID -ErrorAction SilentlyContinue
  } else {
    $env:CLOUDFLARE_ACCOUNT_ID = $origAccountId
  }
}
