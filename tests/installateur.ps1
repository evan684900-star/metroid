# Installer par-dessus une version dont un fichier est tenu par un autre programme (un antivirus,
# par exemple). La 4.7.0 s'y arrêtait sur « Échec de désinstallation des anciens fichiers : 2 ».
# On le vérifie avec elle, puis on demande la même chose, aussi longtemps, à la nouvelle.
param([string]$Ancien, [string]$Nouveau, [string]$Jeu, [string]$Version)
$ErrorActionPreference = 'Stop'
$asar = Join-Path (Split-Path $Jeu) 'resources\app.asar'
$numero = { (Get-Item $Jeu).VersionInfo.ProductVersion }
$tenir = { [IO.File]::Open($asar, 'Open', 'Read', 'Read') }

Start-Process -Wait $Ancien -ArgumentList '/S'
Write-Host "  installée : $(& $numero)"

# 1. L'ancien installateur renonce : une boîte de message, ou une sortie en erreur.
$prise = & $tenir
$t = [Diagnostics.Stopwatch]::StartNew()
$p = Start-Process -PassThru $Ancien -ArgumentList '/S'
$null = $p.Handle
while ($t.Elapsed.TotalSeconds -lt 150) { Start-Sleep -Milliseconds 500; $p.Refresh(); if ($p.HasExited -or $p.MainWindowHandle -ne 0) { break } }
$duree = [math]::Ceiling($t.Elapsed.TotalSeconds)
$renonce = ($p.HasExited -and $p.ExitCode -ne 0) -or (-not $p.HasExited -and $p.MainWindowHandle -ne 0)
Write-Host "  l'ancien installateur s'arrête au bout de $duree s : $renonce $(if (-not $p.HasExited) { $p.MainWindowTitle } else { "code $($p.ExitCode)" })"
if (-not $p.HasExited) { $p.Kill(); $p.WaitForExit() }
$prise.Dispose()
if (-not $renonce) { throw "L'essai ne reproduit plus la panne : il ne prouve donc rien." }
if (-not (Test-Path $Jeu)) { throw 'Le jeu a disparu.' }

# 2. Le nouveau patiente : le fichier est lâché dix secondes après le moment où l'ancien renonçait.
$prise = & $tenir
$t.Restart()
$p = Start-Process -PassThru $Nouveau -ArgumentList '/S'
$null = $p.Handle
while ($t.Elapsed.TotalSeconds -lt $duree + 10) { Start-Sleep -Milliseconds 500; if ($p.HasExited) { throw "Il n'a pas attendu : code $($p.ExitCode)." } }
$prise.Dispose()
if (-not $p.WaitForExit(120000)) { throw "Il ne finit pas : $($p.MainWindowTitle)" }
Write-Host "  le nouveau finit en $([math]::Ceiling($t.Elapsed.TotalSeconds)) s, code $($p.ExitCode), version $(& $numero)"
if ($p.ExitCode -ne 0 -or -not (& $numero).StartsWith($Version)) { throw 'La nouvelle version ne remplace pas l''ancienne.' }
Write-Host 'Installateur : tout passe.'
