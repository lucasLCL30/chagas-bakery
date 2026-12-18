/* Pix "copia e cola" e QR code, no padrão do Banco Central (BR Code).
   Só precisa da chave Pix da loja: não depende de banco, conta especial nem parceria.
   O dinheiro cai direto na conta dona da chave. A confirmação é manual: a loja vê o Pix no app do banco. */
(function (g) {
  'use strict';
  const limpar = (s, max) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Za-z0-9 .\-]/g, '').trim().slice(0, max);
  const campo = (id, valor) => id + String(valor.length).padStart(2, '0') + valor;

  function crc16(texto) {
    let crc = 0xFFFF;
    for (let i = 0; i < texto.length; i++) {
      crc ^= texto.charCodeAt(i) << 8;
      for (let b = 0; b < 8; b++) crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF;
    }
    return crc.toString(16).toUpperCase().padStart(4, '0');
  }

  // chave: CPF/CNPJ só números, e-mail, celular no formato +5513999999999, ou chave aleatória
  function copiaECola({ chave, nome, cidade, valor, codigo }) {
    const conta = campo('00', 'br.gov.bcb.pix') + campo('01', String(chave).trim());
    let p = campo('00', '01') + campo('26', conta) + campo('52', '0000') + campo('53', '986');
    if (valor > 0) p += campo('54', valor.toFixed(2));
    p += campo('58', 'BR') + campo('59', limpar(nome, 25) || 'LOJA') + campo('60', limpar(cidade, 15) || 'BRASIL');
    p += campo('62', campo('05', String(codigo || '***').replace(/[^A-Za-z0-9]/g, '').slice(0, 25) || '***'));
    p += '6304';
    return p + crc16(p);
  }

  // devolve o QR em SVG (precisa da biblioteca qrcode-generator, carregada no index.html)
  function qrSVG(texto) {
    if (!g.qrcode) return '';
    const qr = g.qrcode(0, 'M');
    qr.addData(texto);
    qr.make();
    return qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  }

  g.Pix = { copiaECola, qrSVG, crc16 };
})(window);
