/* ═══════════════════════════════════════════════════════════
   MÍDIA — 1 vídeo + 8 imagens geradas no Higgsfield (IA, ilustrativas)
   O site tenta primeiro o arquivo local (assets/...) e, se não
   existir, usa a URL do CDN. Rode baixar-midia.ps1 para
   baixar tudo e ficar 100% offline.
   ═══════════════════════════════════════════════════════════ */
window.SITE_MEDIA = {
  heroVideo: {
    local: 'assets/video/hero.mp4',
    cdn: 'https://d8j0ntlcm91z4.cloudfront.net/user_3H6lwCA1tZX4WV6NKciouXiql9O/hf_20260728_004926_23c3ca2d-9d92-4cd8-8219-cbf7d71b9a41.mp4'
  },
  images: {
    preparo:       { local: 'assets/img/preparo.jpg',       cdn: 'https://d8j0ntlcm91z4.cloudfront.net/user_3H6lwCA1tZX4WV6NKciouXiql9O/hf_20260728_010647_5d8744bf-db20-4518-895c-a27d76840d1d.png' },
    sala:          { local: 'assets/img/sala.jpg',          cdn: 'https://d8j0ntlcm91z4.cloudfront.net/user_3H6lwCA1tZX4WV6NKciouXiql9O/hf_20260728_010816_f71b3d25-3f0a-4947-8388-71b358b1e1f0.png' },
    instrumental:  { local: 'assets/img/instrumental.jpg',  cdn: 'https://d8j0ntlcm91z4.cloudfront.net/user_3H6lwCA1tZX4WV6NKciouXiql9O/hf_20260728_011012_05a687de-db2d-4a3e-8145-1e6a61fd22f7.png' },
    procedimento:  { local: 'assets/img/procedimento.jpg',  cdn: 'https://d8j0ntlcm91z4.cloudfront.net/user_3H6lwCA1tZX4WV6NKciouXiql9O/hf_20260728_011225_7ae134f9-8290-4796-adce-4d639cb95799.png' },
    equipe:        { local: 'assets/img/equipe.jpg',        cdn: 'https://d8j0ntlcm91z4.cloudfront.net/user_3H6lwCA1tZX4WV6NKciouXiql9O/hf_20260728_011807_0760cfae-203f-406c-acb8-862c2a637e44.png' },

    debrief:       { local: 'assets/img/debrief.jpg',       cdn: 'https://d8j0ntlcm91z4.cloudfront.net/user_3H6lwCA1tZX4WV6NKciouXiql9O/hf_20260728_015234_fee92c13-d27a-44cd-bcc6-1e9a17826613.png' },
    bastidores:    { local: 'assets/img/bastidores.jpg',    cdn: 'https://d8j0ntlcm91z4.cloudfront.net/user_3H6lwCA1tZX4WV6NKciouXiql9O/hf_20260728_015320_db3c164a-364c-443e-8fe8-508475c381de.png' },
    pedro:         { local: 'assets/img/pedro.jpg',         cdn: 'https://d8j0ntlcm91z4.cloudfront.net/user_3H6lwCA1tZX4WV6NKciouXiql9O/hf_20260728_015405_dd66ffde-2899-437e-9f9a-0c2cd8f24c10.png' }
  }
};
