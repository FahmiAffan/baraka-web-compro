# Deploy Baraka Web Company Profile ke VM Ubuntu (nginx, situs statis).
# Dijalankan dari PowerShell di Windows:
#
#   .\deploy\deploy.ps1 -Target admin-mvm@192.168.17.183
#
# Butuh OpenSSH client (scp/ssh) dan tar, keduanya sudah ada di Windows 10/11.
# Pakai key-based auth supaya tidak ditanya password berulang.
#
# Tidak memakai sudo: folder web dimiliki user deploy. Sudo hanya dibutuhkan bila
# config nginx di server diubah (-Reload).

param(
    [Parameter(Mandatory = $true)]
    [string]$Target,

    [string]$DeployPath = "/var/www/baraka-web-compro",
    [string]$NginxSite = "baraka-web-compro",

    # Hanya perlu bila file config nginx di server ikut berubah.
    [switch]$Reload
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
    ssh $Target "mkdir -p '$DeployPath'"
    if ($LASTEXITCODE -ne 0) { throw "ssh ke $Target gagal" }
    scp $archive "${Target}:/tmp/baraka-web-compro.tar.gz"
    if ($LASTEXITCODE -ne 0) { throw "scp gagal" }

    Write-Host "==> Ekstrak ke $DeployPath"
    ssh $Target "find '$DeployPath' -mindepth 1 -delete && tar -xzf /tmp/baraka-web-compro.tar.gz -C '$DeployPath' && rm -f /tmp/baraka-web-compro.tar.gz"
    if ($LASTEXITCODE -ne 0) { throw "ekstrak gagal" }

    if ($Reload) {
        Write-Host "==> Reload nginx"
        ssh $Target "sudo nginx -t && sudo systemctl reload nginx"
        if ($LASTEXITCODE -ne 0) { throw "reload nginx gagal" }
    }

    Write-Host "==> Selesai. Cek home dan /our-projects di browser."}
finally {
    if (Test-Path (Join-Path $root "dist.tar.gz")) { Remove-Item (Join-Path $root "dist.tar.gz") }
    Pop-Location
}
