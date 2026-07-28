# Pedro Videomaker — Cinegrafia Cirúrgica

Site-experiência de página única para um cinegrafista especializado em centro cirúrgico.
Um travelling em vídeo atravessa a lente de uma câmera e entra na sala de cirurgia conforme
o visitante rola a página.

**Site desenvolvido por [YanTech Labs](#).**

## Destaques técnicos

- **Hero com scrub de vídeo no scroll** — o vídeo é desenhado num `<canvas>` e o
  `currentTime` é controlado pela posição da rolagem, com os *seeks* serializados no evento
  `seeked` para não engasgar.
- **Zero dependências** — sem GSAP, sem Lenis, sem CDN de bibliotecas. Smooth scroll,
  reveals, máscaras de íris/cortina, seção horizontal com *pin* e cursor customizado são
  implementados em JS e CSS próprios (~500 linhas de JS).
- **Seção horizontal fixada** — `position: sticky` + `transform` traduzido pelo progresso
  da rolagem, com a altura da seção calculada a partir da largura real do track.
- **HUD cinematográfico** — abertura em T-stop e timecode REC que avançam junto com o vídeo.
- **Acessibilidade** — respeita `prefers-reduced-motion`, navegação por teclado com
  `:focus-visible`, `alt` descritivo em todas as imagens e marcação semântica.
- **Fallback de mídia** — cada imagem tenta o arquivo local e cai para o CDN se faltar.

## Estrutura

```
index.html          marcação e conteúdo
css/style.css       tokens de design + todo o estilo
js/config.js        contatos (WhatsApp, Instagram, e-mail)
js/media.js         mapa da mídia: caminho local + fallback CDN
js/main.js          scroll, canvas, reveals, carrossel, menu
assets/             vídeo e imagens
```

## Rodando

Abra o `index.html` no navegador. Toda a mídia está local — funciona offline.
Se algum arquivo faltar, execute `BAIXAR MIDIA.bat` para baixar tudo de novo.

## Configuração

Contatos ficam num único lugar, em `js/config.js`:

```js
window.SITE_CONFIG = {
  whatsapp: '5511000000000',
  whatsappMsg: 'Olá, Pedro! Vim pelo site...',
  instagram: 'https://instagram.com/pedro.videomaker',
  email: 'contato@exemplo.com.br'
};
```

## Aviso sobre a mídia

Vídeo e imagens são **ilustrativos, gerados por inteligência artificial** (Higgsfield).
Não retratam pacientes, equipes ou procedimentos reais, e nenhum paciente identificável
é exibido. Os depoimentos são textos de exemplo, marcados entre colchetes.

## Pendências para produção

- Preencher contatos reais em `js/config.js`.
- Substituir os depoimentos de exemplo pelos textos reais dos clientes.
- Trocar o retrato em *Sobre* por uma foto real do Pedro em sala.
