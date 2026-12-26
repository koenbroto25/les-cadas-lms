param([string]$OutputDirectory = (Join-Path (Get-Location) "backups"))
$ErrorActionPreference = "Stop"
if ([string]::IsNullOrWhiteSpace($env:DATABASE_URL)) { throw "DATABASE_URL must be supplied through the process environment; never commit or print credentials." }
$pgDump = Get-Command pg_dump -ErrorAction SilentlyContinue
$pgRestore = Get-Command pg_restore -ErrorAction SilentlyContinue
if (-not $pgDump -or -not $pgRestore) { throw "PostgreSQL client tools pg_dump and pg_restore are required." }

# Parse the URI and pass authentication only through libpq environment variables, never argv.
$databaseUri = [Uri]$env:DATABASE_URL
if ($databaseUri.Scheme -notin @("postgres", "postgresql")) { throw "DATABASE_URL must be a PostgreSQL URI." }
$previous = @{}
foreach ($name in @("PGHOST","PGPORT","PGDATABASE","PGUSER","PGPASSWORD","PGSSLMODE")) { $previous[$name] = [Environment]::GetEnvironmentVariable($name, "Process") }
try {
  $env:PGHOST = $databaseUri.Host
  $env:PGPORT = if ($databaseUri.IsDefaultPort) { "5432" } else { [string]$databaseUri.Port }
  $env:PGDATABASE = [Uri]::UnescapeDataString($databaseUri.AbsolutePath.TrimStart("/"))
  $credentials = $databaseUri.UserInfo.Split(":", 2)
  if ($credentials.Count -ne 2) { throw "DATABASE_URL must contain a username and password." }
  $env:PGUSER = [Uri]::UnescapeDataString($credentials[0])
  $env:PGPASSWORD = [Uri]::UnescapeDataString($credentials[1])
  $sslMode = "require"
  if ($databaseUri.Query -match "(?:^|[?&])sslmode=([^&]+)") { $sslMode = [Uri]::UnescapeDataString($Matches[1]) }
  $env:PGSSLMODE = $sslMode
  $connInfo = "host=$env:PGHOST port=$env:PGPORT dbname=$env:PGDATABASE user=$env:PGUSER sslmode=$env:PGSSLMODE"
  New-Item -ItemType Directory -Force -Path $OutputDirectory | Out-Null
  $stamp = (Get-Date).ToUniversalTime().ToString("yyyyMMdd-HHmmss")
  $dumpPath = Join-Path $OutputDirectory "les-cadas-production-$stamp.dump"
  $tocPath = Join-Path $OutputDirectory "les-cadas-production-$stamp.toc.txt"
  $manifestPath = Join-Path $OutputDirectory "les-cadas-production-$stamp.manifest.json"
  & $pgDump.Source --no-owner --no-acl --format=custom --verbose --file $dumpPath --dbname $connInfo
  if ($LASTEXITCODE -ne 0) { throw "pg_dump failed with exit code $LASTEXITCODE." }
  if (-not (Test-Path -LiteralPath $dumpPath) -or (Get-Item -LiteralPath $dumpPath).Length -le 0) { throw "Backup file is missing or empty." }
  & $pgRestore.Source --list $dumpPath 2>&1 | Set-Content -LiteralPath $tocPath -Encoding utf8
  if ($LASTEXITCODE -ne 0) { throw "pg_restore --list could not read the backup archive." }
  $hash = Get-FileHash -LiteralPath $dumpPath -Algorithm SHA256
  $manifest = [ordered]@{ createdAtUtc=(Get-Date).ToUniversalTime().ToString("o"); databaseLabel="LES CADAS LMS Production"; format="postgresql-custom"; dumpFile=[IO.Path]::GetFileName($dumpPath); bytes=(Get-Item -LiteralPath $dumpPath).Length; sha256=$hash.Hash.ToLowerInvariant(); pgDumpVersion=((& $pgDump.Source --version | Out-String).Trim()); pgRestoreVersion=((& $pgRestore.Source --version | Out-String).Trim()); tocFile=[IO.Path]::GetFileName($tocPath); restoreTest="archive-list-only; full restore drill not performed" }
  $manifest | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath $manifestPath -Encoding utf8
  Write-Output "Backup archive created and catalog-verified."
  Write-Output ("Archive: " + $dumpPath)
  Write-Output ("SHA-256: " + $hash.Hash.ToLowerInvariant())
  Write-Output ("Manifest: " + $manifestPath)
  Write-Warning "Store the dump, TOC and manifest encrypted and separately from the Production account. This script does not perform a restore."
} finally {
  foreach ($name in $previous.Keys) { [Environment]::SetEnvironmentVariable($name, $previous[$name], "Process") }
}