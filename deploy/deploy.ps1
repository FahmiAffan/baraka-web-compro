# Deploy Baraka Web Company Profile ke VM Ubuntu (nginx, situs statis).
# Dijalankan dari PowerShell di Windows:
#
#   .\deploy\deploy.ps1 -Target ubuntu@192.168.1.50
#
# Butuh OpenSSH client (scp/ssh) dan tar, keduanya sudah ada di Windows 10/11.
# Pakai key-based auth supaya tidak ditanya password berulang.

param(
    [Parameter(Mandatory = $true)]
    [string]$Target,

    [string]$DeployPath = "/var/www/baraka-web-compro",
    [string]$NginxSite = "baraka-web-compro"
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Push-Location $root

try {
    Write-Host "==> Build"
    npm ci
    if ($LASTEXITCODE -ne 0) { throw "npm ci gagal" }
    npm run build
    if ($LASTEXITCODE -ne 0) { throw "npm run build gagal" }

    $index = Join-Path $root "dist/index.html"
    if (-not (Test-Path $index)) { throw "dist/index.html tidak ada: build gagal" }

    $archive = Join-Path $root "dist.tar.gz"
    if (Test-Path $archive) { Remove-Item $archive }

    Write-Host "==> Paket dist/"
    tar -czf $archive -C (Join-Path $root "dist") .
    if ($LASTEXITCODE -ne 0) { throw "tar gagal" }

    Write-Host "==> Upload ke $Target"
    ssh $Target "sudo mkdir -p '$DeployPath'"
    if ($LASTEXITCODE -ne 0) { throw "ssh ke $Target gagal" }
    scp $archive "${Target}:/tmp/baraka-web-compro.tar.gz"
    if ($LASTEXITCODE -ne 0) { throw "scp gagal" }

    Write-Host "==> Ekstrak & reload nginx"
    ssh $Target "sudo find '$DeployPath' -mindepth 1 -delete && sudo tar -xzf /tmp/baraka-web-compro.tar.gz -C '$DeployPath' && sudo chown -R www-data:www-data '$DeployPath' && rm -f /tmp/baraka-web-compro.tar.gz && sudo nginx -t && sudo systemctl reload nginx"
    if ($LASTEXITCODE -ne 0) { throw "ekstrak / reload nginx gagal" }

    Write-Host "==> Selesai. Cek home dan /our-projects di browser."
}
finally {
    if (Test-Path (Join-Path $root "dist.tar.gz")) { Remove-Item (Join-Path $root "dist.tar.gz") }
    Pop-Location
}
