# Exemplo: .\scripts\configurar-api-render.ps1 -Url "https://seu-servico.onrender.com"
param(
    [Parameter(Mandatory = $true)]
    [string]$Url
)
$Url = $Url.Trim().TrimEnd('/')
if ($Url -notmatch '^https://[a-zA-Z0-9.-]+\.onrender\.com$') {
    Write-Error 'Informe a URL HTTPS base do Render, como https://meu-servico.onrender.com (sem /produtos).';
    exit 1
}
$configPath = Join-Path $PSScriptRoot '..\docs\js\config.js'
$content = @"
// Gerado pelo script configurar-api-render.ps1
// Endereco HTTPS publico da API hospedada no Render.
window.FXLUMO_CONFIG = { apiBaseUrl: '$Url' };
"@
Set-Content -Path $configPath -Value $content -Encoding UTF8
Write-Host "API configurada em docs/js/config.js: $Url"
Write-Host 'Agora salve um commit e envie ao GitHub para atualizar o Pages.'
