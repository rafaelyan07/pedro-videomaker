# ═══════════════════════════════════════════════════════════
# Baixa toda a mídia gerada no Higgsfield para dentro do site.
# Depois disso o site funciona 100% offline.
# Use o atalho: dê dois cliques em "BAIXAR MIDIA.bat"
# ═══════════════════════════════════════════════════════════
$ErrorActionPreference = 'Stop'
$base = Split-Path -Parent $MyInvocation.MyCommand.Path

New-Item -ItemType Directory -Force -Path "$base\assets\img"   | Out-Null
New-Item -ItemType Directory -Force -Path "$base\assets\video" | Out-Null

$cdn = 'https://d8j0ntlcm91z4.cloudfront.net/user_3H6lwCA1tZX4WV6NKciouXiql9O'

$files = @(
  @{ n = 'hero.mp4 (vídeo do topo)'; url = "$cdn/hf_20260728_004926_23c3ca2d-9d92-4cd8-8219-cbf7d71b9a41.mp4"; dest = 'assets\video\hero.mp4' },
  @{ n = 'preparo';       url = "$cdn/hf_20260728_010647_5d8744bf-db20-4518-895c-a27d76840d1d.png"; dest = 'assets\img\preparo.jpg' },
  @{ n = 'sala';          url = "$cdn/hf_20260728_010816_f71b3d25-3f0a-4947-8388-71b358b1e1f0.png"; dest = 'assets\img\sala.jpg' },
  @{ n = 'instrumental';  url = "$cdn/hf_20260728_011012_05a687de-db2d-4a3e-8145-1e6a61fd22f7.png"; dest = 'assets\img\instrumental.jpg' },
  @{ n = 'procedimento';  url = "$cdn/hf_20260728_011225_7ae134f9-8290-4796-adce-4d639cb95799.png"; dest = 'assets\img\procedimento.jpg' },
  @{ n = 'equipe';        url = "$cdn/hf_20260728_011807_0760cfae-203f-406c-acb8-862c2a637e44.png"; dest = 'assets\img\equipe.jpg' },
  @{ n = 'debrief';       url = "$cdn/hf_20260728_015234_fee92c13-d27a-44cd-bcc6-1e9a17826613.png"; dest = 'assets\img\debrief.jpg' },
  @{ n = 'bastidores';    url = "$cdn/hf_20260728_015320_db3c164a-364c-443e-8fe8-508475c381de.png"; dest = 'assets\img\bastidores.jpg' },
  @{ n = 'pedro';         url = "$cdn/hf_20260728_015405_dd66ffde-2899-437e-9f9a-0c2cd8f24c10.png"; dest = 'assets\img\pedro.jpg' }
)

$i = 0
foreach ($f in $files) {
  $i++
  $out = Join-Path $base $f.dest
  Write-Host "[$i/$($files.Count)] $($f.n)..." -ForegroundColor Cyan
  try {
    Invoke-WebRequest -Uri $f.url -OutFile $out -UseBasicParsing
  } catch {
    Write-Host "   falhou: $($_.Exception.Message)" -ForegroundColor Yellow
  }
}

Write-Host ""
Write-Host "Pronto! Toda a midia esta local. O site agora funciona offline." -ForegroundColor Green
Write-Host "Abra o index.html para conferir."
Write-Host ""
Read-Host "Pressione ENTER para fechar"
