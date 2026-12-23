/* Chagas Bakery: cookies desenhados em canvas, sem fotos.
   Cada sabor tem uma "receita visual" em LOOKS. A mesma semente gera sempre o mesmo cookie,
   então o desenho não muda entre visitas. Quando houver fotos reais, este arquivo pode sair. */
(function (global) {
  'use strict';

  // ---------- utilidades ----------
  function makeRand(seed) {
    let t = seed >>> 0;
    return function () {
      t += 0x6D2B79F5;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rgbOf(c) {
    const n = parseInt(c.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  // amt < 0 escurece, amt > 0 clareia
  function tone(c, amt, alpha) {
    const v = rgbOf(c).map(x => Math.round(amt < 0 ? x * (1 + amt) : x + (255 - x) * amt));
    return alpha == null ? `rgb(${v[0]},${v[1]},${v[2]})` : `rgba(${v[0]},${v[1]},${v[2]},${alpha})`;
  }
  function polar(cx, cy, a, d) { return [cx + Math.cos(a) * d, cy + Math.sin(a) * d]; }
  function smoothClosed(pts) {
    const p = new Path2D(), n = pts.length;
    p.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      p.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    }
    p.closePath();
    return p;
  }
  function blob(rand, x, y, r, n, irr) {
    const pts = [], rot = rand() * Math.PI * 2, sq = 0.82 + rand() * 0.3;
    for (let i = 0; i < n; i++) {
      const a = rot + (i / n) * Math.PI * 2;
      const rr = r * (1 - irr / 2 + rand() * irr);
      pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * sq]);
    }
    return smoothClosed(pts);
  }
  function spot(rand, cx, cy, maxD, r, placed, pad) {
    for (let t = 0; t < 90; t++) {
      const [x, y] = polar(cx, cy, rand() * Math.PI * 2, Math.sqrt(rand()) * maxD);
      if (!placed.some(p => Math.hypot(p[0] - x, p[1] - y) < (p[2] + r) * pad)) {
        placed.push([x, y, r]);
        return [x, y];
      }
    }
    return null;
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // ---------- receitas visuais ----------
  // dough: massa | inner: miolo (aparece nas rachaduras e na quebra) | filling: recheio
  const LOOKS = {
    coffee:    { dough: '#9A6237', inner: '#C99862', chips: [{ kind: 'dark', n: 9 }], pools: { color: '#C2721A', n: 3 }, salt: 26, filling: ['#C9771F'] },
    triplo:    { dough: '#3B231A', inner: '#6A4636', chips: [{ kind: 'dark', n: 8 }, { kind: 'white', n: 4 }], filling: ['#F4EAD3'] },
    redvelvet: { dough: '#A11F2B', inner: '#CF5A57', chips: [{ kind: 'white', n: 10 }], filling: ['#F7EFE3'] },
    pistache:  { dough: '#38231B', inner: '#66463A', chips: [{ kind: 'nut', n: 10 }, { kind: 'white', n: 2 }], filling: ['#A8C05A'] },
    leitinho:  { dough: '#D6A866', inner: '#F2D8A6', pools: { color: '#4E2B1A', n: 2 }, dust: 320, topper: 'trufa', filling: ['#F8EFDC', '#5A3320'] },
    maracuja:  { dough: '#3A241B', inner: '#68473A', chips: [{ kind: 'dark', n: 6 }], pools: { color: '#F0C62C', n: 4, small: true, seeds: true }, filling: ['#F2D23A'], seeds: true },
    barrinha:  { dough: '#C3884A', inner: '#E8C18B', chips: [{ kind: 'dark', n: 7 }, { kind: 'milk', n: 3 }], topper: 'barra', filling: ['#F3E9D4'] },
    redvelvetfrutas: { dough: '#A11F2B', inner: '#CF5A57', chips: [{ kind: 'white', n: 7 }], pools: { color: '#7E1230', n: 3 }, filling: ['#F7EFE3', '#8E1B3A'] },
    classico:  { dough: '#C88A45', inner: '#EBC791', chips: [{ kind: 'dark', n: 10 }, { kind: 'milk', n: 3 }], filling: ['#7A4423'] },
    // sabores do catálogo da loja
    bichodepe:        { dough: '#E7A1B0', inner: '#F6CBD4', chips: [{ kind: 'dark', n: 8 }], dust: 120, filling: ['#F4AFC1'] },
    nutellacrocante:  { dough: '#A86C3A', inner: '#D4A26D', chips: [{ kind: 'dark', n: 6 }, { kind: 'caju', n: 6 }], pools: { color: '#4E2B1A', n: 3 }, filling: ['#5A3320'] },
    brigadeiro:       { dough: '#3B231A', inner: '#6A4636', chips: [{ kind: 'dark', n: 12 }], filling: ['#4A2617'] },
    napolitano:       { dough: '#D7A764', inner: '#F0D2A0', chips: [{ kind: 'milk', n: 5 }], pools: { color: '#E46F8E', n: 2 }, filling: ['#F8EFDC', '#E9879F'] },
    castanha:         { dough: '#C88A45', inner: '#EBC791', chips: [{ kind: 'caju', n: 10 }, { kind: 'dark', n: 3 }], filling: ['#E3C48F'] },
    americano:        { dough: '#D9A961', inner: '#F1D4A0', chips: [{ kind: 'dark', n: 12 }, { kind: 'milk', n: 4 }], filling: ['#6A3B1F'] },
    nyc:              { dough: '#BF8143', inner: '#E4B57E', chips: [{ kind: 'dark', n: 8 }, { kind: 'caju', n: 4 }], filling: ['#6A3B1F'] },
    ninhonutella:     { dough: '#E3C48E', inner: '#F6E3BD', chips: [{ kind: 'milk', n: 5 }], dust: 260, filling: ['#F8EFDC', '#5A3320'] },
    nutella:          { dough: '#C3884A', inner: '#E8C18B', chips: [{ kind: 'dark', n: 6 }], pools: { color: '#4E2B1A', n: 3 }, filling: ['#5A3320'] },
    ninho:            { dough: '#EAD3A4', inner: '#FAEBCB', dust: 360, filling: ['#F8EFDC'] },
    chocolatissimo:   { dough: '#33201A', inner: '#5E3E31', chips: [{ kind: 'dark', n: 11 }, { kind: 'milk', n: 3 }], filling: ['#4A2617'] },
    kinder:           { dough: '#C3884A', inner: '#E8C18B', chips: [{ kind: 'white', n: 4 }, { kind: 'milk', n: 3 }], topper: 'barra', filling: ['#F3E9D4', '#6A3B1F'] },
    kinderbuenowhite: { dough: '#D6A866', inner: '#F2D8A6', chips: [{ kind: 'white', n: 7 }], topper: 'barra', filling: ['#F3E9D4'] },
    kinderbueno:      { dough: '#3B231A', inner: '#6A4636', chips: [{ kind: 'white', n: 7 }], topper: 'barra', filling: ['#F3E9D4', '#8A5A35'] },
    sonhodevalsa:     { dough: '#3E2418', inner: '#6B4636', chips: [{ kind: 'white', n: 5 }, { kind: 'caju', n: 4 }], filling: ['#E9D2A8'] },
    ovomaltine:       { dough: '#C3884A', inner: '#E8C18B', chips: [{ kind: 'milk', n: 7 }], pools: { color: '#8B5A2B', n: 2 }, dust: 140, filling: ['#B8834F'] },
    duo:              { dough: '#3B231A', inner: '#6A4636', chips: [{ kind: 'white', n: 8 }], filling: ['#F4EAD3', '#4A2617'] },
    sorvete:          { dough: '#C88A45', inner: '#EBC791', chips: [{ kind: 'dark', n: 9 }], topper: 'sorvete', filling: ['#7A4423'] },
    biscoff:          { dough: '#B5773A', inner: '#DDA867', chips: [{ kind: 'milk', n: 4 }], pools: { color: '#A9692F', n: 3 }, filling: ['#C08347'] },
    camafeu:          { dough: '#C88A45', inner: '#EBC791', chips: [{ kind: 'caju', n: 8 }, { kind: 'dark', n: 3 }], filling: ['#C9904F'] },
    mascote:          { dough: '#D9A961', inner: '#F1D4A0', liso: true, filling: ['#7A4423'] },
    smore:            { dough: '#C88A45', inner: '#EBC791', chips: [{ kind: 'dark', n: 8 }], pools: { color: '#FFF6EC', n: 2 }, filling: ['#FFF8F0'] }
  };
  const CHIP = {
    dark:  { base: '#2A140C', hi: '#6E4430', edge: '#120703', gloss: 0.32 },
    milk:  { base: '#6A3B1F', hi: '#A66F49', edge: '#3A1E0F', gloss: 0.3 },
    white: { base: '#EEE2C8', hi: '#FFFDF5', edge: '#C8AE84', gloss: 0.22 },
    nut:   { base: '#8DA843', hi: '#CBDC8C', edge: '#58702A', gloss: 0.14 },
    caju:  { base: '#D9B980', hi: '#F3DFB4', edge: '#9C7A44', gloss: 0.12 }
  };

  // ---------- partes do cookie ----------
  function outline(rand, cx, cy, R) {
    const waves = [2, 3, 4, 6, 9].map(f => ({ f, a: (0.012 + rand() * 0.02) / Math.sqrt(f), p: rand() * Math.PI * 2 }));
    const pts = [], n = 90;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      let r = 1;
      waves.forEach(w => { r += w.a * Math.sin(w.f * a + w.p); });
      r += (rand() - 0.5) * 0.008;
      pts.push([cx + Math.cos(a) * R * r, cy + Math.sin(a) * R * r * 0.975]);
    }
    return pts;
  }

  function lumps(ctx, rand, cx, cy, R, look) {
    for (let i = 0; i < 80; i++) {
      const d = Math.sqrt(rand()) * R * 0.96;
      const [x, y] = polar(cx, cy, rand() * Math.PI * 2, d);
      const r = R * (0.06 + rand() * 0.12);
      const k = d / R;
      const shape = blob(rand, x, y, r, 8, 0.45);
      ctx.save();
      ctx.translate(r * 0.2, r * 0.26);
      ctx.fillStyle = tone(look.dough, -0.5, 0.15);
      ctx.fill(shape);
      ctx.restore();
      const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
      g.addColorStop(0, tone(look.dough, 0.2 - 0.1 * k, 0.6));
      g.addColorStop(0.65, tone(look.dough, -0.12 * k, 0.32));
      g.addColorStop(1, tone(look.dough, -0.2 * k, 0));
      ctx.fillStyle = g;
      ctx.fill(shape);
    }
  }

  function taper(ctx, pts, w, color, ox, oy) {
    ctx.strokeStyle = color;
    for (let i = 0; i < pts.length - 1; i++) {
      const t = i / (pts.length - 1);
      ctx.lineWidth = Math.max(0.6, w * (1 - 0.8 * Math.abs(t - 0.35) / 0.65));
      ctx.beginPath();
      ctx.moveTo(pts[i][0] + ox, pts[i][1] + oy);
      ctx.lineTo(pts[i + 1][0] + ox, pts[i + 1][1] + oy);
      ctx.stroke();
    }
  }

  function cracks(ctx, rand, cx, cy, R, look) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const n = 4 + Math.floor(rand() * 3);
    for (let i = 0; i < n; i++) {
      const a0 = rand() * Math.PI * 2;
      let [x, y] = polar(cx, cy, a0, R * (0.15 + rand() * 0.4));
      let dir = a0 + Math.PI / 2 + (rand() - 0.5) * 1.2;
      const pts = [[x, y]], segs = 4 + Math.floor(rand() * 4);
      for (let s = 0; s < segs; s++) {
        dir += (rand() - 0.5) * 1.3;
        const step = R * (0.04 + rand() * 0.05);
        x += Math.cos(dir) * step;
        y += Math.sin(dir) * step;
        if (Math.hypot(x - cx, y - cy) > R * 0.84) break;
        pts.push([x, y]);
      }
      if (pts.length < 3) continue;
      const w = R * (0.018 + rand() * 0.016);
      taper(ctx, pts, w * 1.9, tone(look.dough, -0.38), w * 0.35, w * 0.5);
      taper(ctx, pts, w, tone(look.dough, 0.06), 0, 0);
      taper(ctx, pts, w * 0.45, tone(look.dough, 0.22), -w * 0.45, -w * 0.5);
    }
  }

  function pools(ctx, rand, cx, cy, R, spec, placed) {
    for (let i = 0; i < spec.n; i++) {
      const r = R * (spec.small ? 0.05 + rand() * 0.035 : 0.1 + rand() * 0.07);
      const at = spot(rand, cx, cy, R * 0.62, r, placed, 1);
      if (!at) continue;
      const [x, y] = at;
      const shape = blob(rand, x, y, r, 9, 0.5);
      ctx.save();
      ctx.translate(r * 0.08, r * 0.14);
      ctx.fillStyle = 'rgba(40,15,5,0.32)';
      ctx.fill(shape);
      ctx.restore();
      const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.05, x, y, r * 1.05);
      g.addColorStop(0, tone(spec.color, 0.35));
      g.addColorStop(0.55, spec.color);
      g.addColorStop(1, tone(spec.color, -0.35));
      ctx.fillStyle = g;
      ctx.fill(shape);
      if (spec.seeds) {
        ctx.fillStyle = '#24150C';
        for (let s = 0; s < 3; s++) {
          ctx.beginPath();
          ctx.ellipse(x + (rand() - 0.5) * r, y + (rand() - 0.5) * r * 0.8, r * 0.12, r * 0.08, rand() * 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = Math.max(1, r * 0.09);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(x - r * 0.05, y - r * 0.05, r * 0.6, Math.PI * 1.05, Math.PI * 1.45);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.arc(x - r * 0.42, y - r * 0.2, Math.max(0.8, r * 0.07), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function chips(ctx, rand, cx, cy, R, spec, placed, look) {
    const c = CHIP[spec.kind];
    for (let i = 0; i < spec.n; i++) {
      const r = R * (spec.kind === 'nut' ? 0.045 + rand() * 0.045 : 0.075 + rand() * 0.06);
      const at = spot(rand, cx, cy, R * 0.8, r, placed, 0.95);
      if (!at) continue;
      const [x, y] = at;
      const shape = blob(rand, x, y, r, 5, 0.7);
      ctx.save();
      ctx.translate(r * 0.2, r * 0.28);
      ctx.fillStyle = 'rgba(25,10,4,0.38)';
      ctx.fill(shape);
      ctx.restore();
      ctx.save();
      ctx.clip(shape);
      const g = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
      g.addColorStop(0, c.hi);
      g.addColorStop(0.42, c.base);
      g.addColorStop(1, c.edge);
      ctx.fillStyle = g;
      ctx.fillRect(x - r * 1.3, y - r * 1.3, r * 2.6, r * 2.6);
      ctx.restore();
      ctx.fillStyle = `rgba(255,255,255,${c.gloss * 0.75})`;
      ctx.beginPath();
      ctx.ellipse(x - r * 0.3, y - r * 0.34, r * 0.17, r * 0.06, -0.7, 0, Math.PI * 2);
      ctx.fill();
      if (spec.kind === 'nut' && rand() < 0.6) {
        ctx.fillStyle = 'rgba(122,72,88,0.55)';
        ctx.beginPath();
        ctx.ellipse(x + r * 0.25, y + r * 0.2, r * 0.32, r * 0.14, rand() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      if (rand() < 0.45) { // um pedaço afundado na massa
        const [bx, by] = polar(x, y, rand() * Math.PI * 2, r * 0.95);
        const rr = r * 0.62;
        const cover = blob(rand, bx, by, rr, 7, 0.4);
        const gg = ctx.createRadialGradient(bx - rr * 0.3, by - rr * 0.35, 0, bx, by, rr);
        gg.addColorStop(0, tone(look.dough, 0.12));
        gg.addColorStop(0.7, tone(look.dough, 0, 0.95));
        gg.addColorStop(1, tone(look.dough, -0.05, 0));
        ctx.fillStyle = gg;
        ctx.fill(cover);
      }
    }
  }

  function dust(ctx, rand, cx, cy, R, n) {
    for (let i = 0; i < n; i++) {
      const [x, y] = polar(cx, cy, rand() * Math.PI * 2, Math.sqrt(rand()) * R * 0.95);
      ctx.fillStyle = `rgba(255,252,244,${0.3 + rand() * 0.55})`;
      ctx.beginPath();
      ctx.arc(x, y, R * (0.004 + rand() * 0.009), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function salt(ctx, rand, cx, cy, R, n) {
    for (let i = 0; i < n; i++) {
      const [x, y] = polar(cx, cy, rand() * Math.PI * 2, Math.sqrt(rand()) * R * 0.78);
      const s = R * (0.012 + rand() * 0.018);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rand() * Math.PI);
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.beginPath();
      ctx.moveTo(-s, -s * 0.6);
      ctx.lineTo(s * 0.8, -s * 0.8);
      ctx.lineTo(s, s * 0.5);
      ctx.lineTo(-s * 0.6, s * 0.9);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(205,195,190,0.6)';
      ctx.fillRect(-s * 0.1, 0, s * 0.8, s * 0.5);
      ctx.restore();
    }
  }

  function trufa(ctx, x, y, R) {
    const r = R * 0.2;
    ctx.save();
    ctx.shadowColor = 'rgba(60,30,15,0.38)';
    ctx.shadowBlur = r * 0.5;
    ctx.shadowOffsetX = r * 0.12;
    ctx.shadowOffsetY = r * 0.22;
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
    g.addColorStop(0, '#FFFEF8');
    g.addColorStop(0.6, '#F3E7CF');
    g.addColorStop(1, '#D6BE95');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // bola de sorvete de creme derretendo
  function sorvete(ctx, cx, cy, R, rand) {
    const x = cx + R * 0.02, y = cy - R * 0.04, r = R * 0.5;
    const borda = (rr, bumps, amp, dy) => {
      const p = new Path2D();
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        const k = 1 + amp * Math.sin(a * bumps + 1.3) + amp * 0.6 * Math.sin(a * (bumps + 3) + 0.4);
        const px = x + Math.cos(a) * rr * k, py = y + dy + Math.sin(a) * rr * k * 0.92;
        i ? p.lineTo(px, py) : p.moveTo(px, py);
      }
      p.closePath();
      return p;
    };
    // poça derretida com gotas escorrendo
    const poca = borda(r * 1.18, 7, 0.07, r * 0.12);
    ctx.save();
    ctx.shadowColor = 'rgba(70,35,15,0.3)';
    ctx.shadowBlur = R * 0.05;
    ctx.shadowOffsetY = R * 0.02;
    ctx.fillStyle = '#F3E6CC';
    ctx.fill(poca);
    for (let k = 0; k < 4; k++) {
      const a = 0.35 + k * 0.62 + rand() * 0.2, len = r * (0.25 + rand() * 0.25), w = r * (0.09 + rand() * 0.05);
      const bx = x + Math.cos(a) * r * 1.05, by = y + r * 0.1 + Math.sin(a) * r * 1.0;
      ctx.beginPath();
      ctx.moveTo(bx - w, by - w);
      ctx.quadraticCurveTo(bx - w, by + len * 0.7, bx + Math.cos(a) * len * 0.3, by + len);
      ctx.quadraticCurveTo(bx + w * 1.2, by + len * 0.7, bx + w, by - w);
      ctx.fill();
    }
    ctx.restore();
    // a bola
    const bola = borda(r, 9, 0.035, 0);
    ctx.save();
    ctx.shadowColor = 'rgba(70,35,15,0.35)';
    ctx.shadowBlur = R * 0.08;
    ctx.shadowOffsetY = R * 0.05;
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r * 1.05);
    g.addColorStop(0, '#FFFEFA');
    g.addColorStop(0.55, '#F8EDD6');
    g.addColorStop(1, '#DCC39A');
    ctx.fillStyle = g;
    ctx.fill(bola);
    ctx.restore();
    // textura da colher
    ctx.save();
    ctx.clip(bola);
    ctx.lineCap = 'round';
    for (let k = 0; k < 6; k++) {
      const a0 = rand() * Math.PI * 2, rr = r * (0.3 + rand() * 0.55);
      ctx.strokeStyle = 'rgba(190,160,115,0.35)';
      ctx.lineWidth = R * 0.018;
      ctx.beginPath();
      ctx.arc(x + (rand() - 0.5) * r * 0.4, y + (rand() - 0.5) * r * 0.4, rr, a0, a0 + 0.9 + rand() * 0.8);
      ctx.stroke();
    }
    ctx.restore();
    // brilho
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.42, y - r * 0.48, r * 0.16, r * 0.08, -0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  function barra(ctx, cx, cy, R) {
    const w = R * 0.64, h = R * 0.27;
    ctx.save();
    ctx.translate(cx - R * 0.04, cy + R * 0.03);
    ctx.rotate(-0.42);
    ctx.shadowColor = 'rgba(40,15,5,0.42)';
    ctx.shadowBlur = R * 0.05;
    ctx.shadowOffsetX = R * 0.02;
    ctx.shadowOffsetY = R * 0.04;
    roundRect(ctx, -w / 2, -h / 2, w, h, h * 0.22);
    ctx.fillStyle = '#6A381C';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    const seg = w / 2;
    for (let i = 0; i < 2; i++) {
      const sx = -w / 2 + i * seg + seg * 0.1, sw = seg * 0.8, sy = -h / 2 + h * 0.14, sh = h * 0.72;
      const g = ctx.createLinearGradient(0, sy, 0, sy + sh);
      g.addColorStop(0, '#A66B43');
      g.addColorStop(0.5, '#7B4426');
      g.addColorStop(1, '#55290F');
      roundRect(ctx, sx, sy, sw, sh, sh * 0.35);
      ctx.fillStyle = g;
      ctx.fill();
    }
    ctx.fillStyle = '#F4EBD8';
    ctx.beginPath();
    ctx.ellipse(w / 2 - h * 0.1, 0, h * 0.12, h * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ---------- cookie inteiro, visto de cima ----------
  function render(id, size, opts) {
    opts = opts || {};
    const look = LOOKS[id] || LOOKS.classico;
    const rand = makeRand(hash(id) + (opts.seed || 1));
    const S = Math.round(size);
    const cv = document.createElement('canvas');
    cv.width = cv.height = S;
    const ctx = cv.getContext('2d');
    const cx = S / 2, cy = S / 2;
    const R = S * (opts.ratio || 0.4);
    const shape = smoothClosed(outline(rand, cx, cy, R));
    const placed = [];

    ctx.save();
    ctx.shadowColor = 'rgba(74, 32, 22, 0.34)';
    ctx.shadowBlur = R * 0.16;
    ctx.shadowOffsetX = R * 0.02;
    ctx.shadowOffsetY = R * 0.07;
    ctx.fillStyle = tone(look.dough, -0.35);
    ctx.fill(shape);
    ctx.restore();

    ctx.save();
    ctx.clip(shape);
    let g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.34, R * 0.05, cx, cy, R * 1.05);
    g.addColorStop(0, tone(look.dough, 0.14));
    g.addColorStop(0.5, look.dough);
    g.addColorStop(0.84, tone(look.dough, -0.18));
    g.addColorStop(1, tone(look.dough, -0.45));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);

    lumps(ctx, rand, cx, cy, R, look);
    if (!look.liso) cracks(ctx, rand, cx, cy, R, look);
    if (look.topper === 'trufa') placed.push([cx + R * 0.05, cy - R * 0.04, R * 0.24]);
    if (look.topper === 'barra') placed.push([cx - R * 0.04, cy + R * 0.03, R * 0.34]);
    if (look.topper === 'sorvete') placed.push([cx, cy + R * 0.05, R * 0.62]);
    if (look.pools) pools(ctx, rand, cx, cy, R, look.pools, placed);
    (look.chips || []).forEach(spec => chips(ctx, rand, cx, cy, R, spec, placed, look));
    if (look.dust) dust(ctx, rand, cx, cy, R, look.dust);
    if (look.salt) salt(ctx, rand, cx, cy, R, look.salt);
    if (look.topper === 'barra') barra(ctx, cx, cy, R);
    if (look.topper === 'trufa') trufa(ctx, cx + R * 0.05, cy - R * 0.04, R);

    g = ctx.createRadialGradient(cx - R * 0.4, cy - R * 0.45, 0, cx - R * 0.4, cy - R * 0.45, R * 1.2);
    g.addColorStop(0, 'rgba(255,244,228,0.18)');
    g.addColorStop(1, 'rgba(255,244,228,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
    ctx.restore();

    ctx.strokeStyle = tone(look.dough, -0.5, 0.35);
    ctx.lineWidth = Math.max(1, R * 0.008);
    ctx.stroke(shape);
    if (look.topper === 'sorvete') sorvete(ctx, cx, cy, R, rand);
    return { canvas: cv, shape, cx, cy, R, look, id };
  }

  // ---------- toalhinha de renda (do selo da marca) ----------
  function renderDoily(size) {
    const S = Math.round(size);
    const cv = document.createElement('canvas');
    cv.width = cv.height = S;
    const ctx = cv.getContext('2d');
    const c = S / 2, R = S * 0.46, n = 34;
    const s = R * Math.sin(Math.PI / n) * 1.18, rc = R - s;
    ctx.save();
    ctx.shadowColor = 'rgba(150,70,90,0.2)';
    ctx.shadowBlur = S * 0.03;
    ctx.shadowOffsetY = S * 0.012;
    ctx.fillStyle = '#FFFBF8';
    ctx.beginPath();
    ctx.arc(c, c, rc, 0, Math.PI * 2);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, x = c + Math.cos(a) * rc, y = c + Math.sin(a) * rc;
      ctx.moveTo(x + s, y);
      ctx.arc(x, y, s, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(c + Math.cos(a) * rc, c + Math.sin(a) * rc, s * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < n * 2; i++) {
      const a = ((i + 0.5) / (n * 2)) * Math.PI * 2, d = rc - s * 1.35;
      ctx.beginPath();
      ctx.arc(c + Math.cos(a) * d, c + Math.sin(a) * d, s * 0.17, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, d = rc - s * 2.5;
      ctx.save();
      ctx.translate(c + Math.cos(a) * d, c + Math.sin(a) * d);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.5, s * 0.17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(214,160,176,0.35)';
    ctx.lineWidth = Math.max(1, S * 0.002);
    [rc - s * 3.4, rc - s * 0.85].forEach(r => { ctx.beginPath(); ctx.arc(c, c, r, 0, Math.PI * 2); ctx.stroke(); });
    return cv;
  }

  // ---------- selo: renda + disco rosa + cookie ----------
  function renderBadge(size) {
    const cv = renderDoily(size);
    const ctx = cv.getContext('2d');
    const S = cv.width, c = S / 2;
    ctx.fillStyle = '#F2B6C6';
    ctx.beginPath();
    ctx.arc(c, c, S * 0.33, 0, Math.PI * 2);
    ctx.fill();
    const cookie = render('classico', S * 0.6, { ratio: 0.4 }).canvas;
    ctx.drawImage(cookie, (S - cookie.width) / 2, (S - cookie.height) / 2 - S * 0.01);
    return cv;
  }

  // ---------- logo: renda, fundo rosa, cookie, cupcake e a fita com o nome ----------
  function renderLogo(size) {
    const cv = renderDoily(size);
    const ctx = cv.getContext('2d');
    const S = cv.width, c = S / 2;
    ctx.fillStyle = '#F2B6C6';
    ctx.beginPath();
    ctx.arc(c, c, S * 0.36, 0, Math.PI * 2);
    ctx.fill();
    // cupcake (atrás, à direita)
    const ux = c + S * 0.1, uy = c - S * 0.02, uw = S * 0.2;
    ctx.save();
    ctx.shadowColor = 'rgba(120,40,60,0.25)';
    ctx.shadowBlur = S * 0.02;
    ctx.shadowOffsetY = S * 0.01;
    ctx.fillStyle = '#C21C62';
    ctx.beginPath();
    ctx.moveTo(ux - uw * 0.5, uy);
    ctx.lineTo(ux + uw * 0.5, uy);
    ctx.lineTo(ux + uw * 0.38, uy + uw * 0.62);
    ctx.lineTo(ux - uw * 0.38, uy + uw * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = S * 0.006;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(ux + i * uw * 0.19, uy + uw * 0.04);
      ctx.lineTo(ux + i * uw * 0.15, uy + uw * 0.58);
      ctx.stroke();
    }
    [[0, 0.02, 0.6, 0.2], [0, -0.16, 0.48, 0.17], [0.02, -0.31, 0.32, 0.14]].forEach(([dx, dy, rw, rh]) => {
      const g = ctx.createRadialGradient(ux - uw * 0.15, uy + uw * dy - uw * 0.08, 1, ux, uy + uw * dy, uw * rw);
      g.addColorStop(0, '#FFF0F4');
      g.addColorStop(1, '#F59DB6');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(ux + uw * dx, uy + uw * dy, uw * rw, uw * rh, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#D3236B';
    ctx.beginPath();
    ctx.arc(ux + uw * 0.04, uy - uw * 0.47, uw * 0.09, 0, Math.PI * 2);
    ctx.fill();
    // cookie (na frente, à esquerda)
    const ck = render('classico', S * 0.36, { ratio: 0.4 }).canvas;
    ctx.drawImage(ck, c - S * 0.3, c - S * 0.2);
    // fita
    const fy = c + S * 0.14, fw = S * 0.62, fh = S * 0.11;
    const ponta = (dir) => {
      const x0 = c + dir * fw * 0.5;
      ctx.fillStyle = '#4A2416';
      ctx.beginPath();
      ctx.moveTo(x0 - dir * S * 0.03, fy + fh * 0.25);
      ctx.lineTo(x0 + dir * S * 0.08, fy + fh * 0.25);
      ctx.lineTo(x0 + dir * S * 0.05, fy + fh * 0.75);
      ctx.lineTo(x0 + dir * S * 0.08, fy + fh * 1.25);
      ctx.lineTo(x0 - dir * S * 0.03, fy + fh * 1.25);
      ctx.closePath();
      ctx.fill();
    };
    ponta(-1);
    ponta(1);
    ctx.save();
    ctx.shadowColor = 'rgba(60,20,10,0.35)';
    ctx.shadowBlur = S * 0.015;
    ctx.shadowOffsetY = S * 0.008;
    ctx.fillStyle = '#6B3420';
    ctx.beginPath();
    ctx.moveTo(c - fw / 2, fy);
    ctx.quadraticCurveTo(c, fy - fh * 0.45, c + fw / 2, fy);
    ctx.lineTo(c + fw / 2, fy + fh);
    ctx.quadraticCurveTo(c, fy + fh * 0.55, c - fw / 2, fy + fh);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#FFF4EE';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `${Math.round(S * 0.062)}px 'Bagel Fat One', 'Figtree', sans-serif`;
    ctx.fillText('CHAGAS BAKERY', c, fy + fh * 0.42, fw * 0.9);
    ctx.fillStyle = '#6B3420';
    ctx.font = `700 ${Math.round(S * 0.034)}px 'Figtree', sans-serif`;
    ctx.fillText('SINCE 2017', c, fy + fh * 1.45);
    return cv;
  }

  // ---------- cookie partido ao meio ----------
  function T(x, y) { return [1, 0, 0, 1, x, y]; }
  function Rot(a) { const c = Math.cos(a), s = Math.sin(a); return [c, s, -s, c, 0, 0]; }
  function mul(m, n) {
    return [
      m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
      m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
      m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]
    ];
  }
  function about(px, py, a) { return mul(T(px, py), mul(Rot(a), T(-px, -py))); }
  function ap(m, p) { return [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]]; }
  function along(pts, t) {
    const f = t * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), u = f - i;
    return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u];
  }

  function makeBreak(art) {
    const rand = makeRand(hash(art.id) + 99);
    const { cx, cy, R } = art, pts = [], n = 16;
    let x = cx;
    for (let i = 0; i <= n; i++) {
      x = 0.45 * x + 0.55 * (cx + (rand() - 0.5) * R * 0.16);
      pts.push([x, cy - R * 1.2 + (i / n) * R * 2.4]);
    }
    return pts;
  }

  // recheio que sai de cada metade (dir = +1 para a metade esquerda, -1 para a direita)
  function lip(ctx, brk, M, dir, R, col, rand, open) {
    const n = 16, inner = [], outer = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, q = along(brk, 0.17 + u * 0.66);
      const w = R * (0.02 + 0.055 * Math.sin(u * Math.PI) * (0.55 + rand() * 0.9)) * (0.35 + 0.65 * open);
      inner.push(ap(M, [q[0] - dir * R * 0.04, q[1]]));
      outer.push(ap(M, [q[0] + dir * w, q[1]]));
    }
    const path = new Path2D();
    path.moveTo(inner[0][0], inner[0][1]);
    path.lineTo(outer[0][0], outer[0][1]);
    for (let i = 1; i <= n; i++) {
      const a = outer[i - 1], b = outer[i];
      path.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    }
    path.lineTo(outer[n][0], outer[n][1]);
    for (let i = n; i >= 0; i--) path.lineTo(inner[i][0], inner[i][1]);
    path.closePath();
    const x0 = inner[n >> 1][0], x1 = outer[n >> 1][0];
    const g = ctx.createLinearGradient(x0, 0, x1 + dir * R * 0.01, 0);
    g.addColorStop(0, tone(col, -0.25));
    g.addColorStop(0.6, col);
    g.addColorStop(1, tone(col, 0.28));
    ctx.save();
    ctx.shadowColor = 'rgba(70,25,15,0.25)';
    ctx.shadowBlur = R * 0.05;
    ctx.shadowOffsetY = R * 0.03;
    ctx.fillStyle = g;
    ctx.fill(path);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = Math.max(1, R * 0.007);
    ctx.beginPath();
    for (let i = 3; i <= n - 3; i++) {
      const q = outer[i], x = q[0] - dir * R * 0.012;
      i === 3 ? ctx.moveTo(x, q[1]) : ctx.lineTo(x, q[1]);
    }
    ctx.stroke();
  }

  // O recheio é uma "película" presa nas duas metades. Ao abrir, ela afina no meio,
  // cede com o peso e vai rasgando em buracos alongados; o que sobra entre eles são os fios.
  // Só o recheio está no canvas neste momento, então dá para recortar os buracos direto nele.
  function strands(ctx, art, brk, p, ML, MR) {
    const { R, look, id } = art;
    const fills = look.filling || ['#E9D6B0'];
    const col = fills[0];
    const rand = makeRand(hash(id) + 31);
    const open = Math.min(1, p * 3);
    const N = 14, T0 = 0.18, T1 = 0.82;
    const Lp = [], Rp = [];
    for (let i = 0; i <= N; i++) {
      const q = along(brk, T0 + (i / N) * (T1 - T0));
      Lp.push(ap(ML, [q[0] - R * 0.04, q[1]]));
      Rp.push(ap(MR, [q[0] + R * 0.04, q[1]]));
    }
    const lm = along(Lp, 0.5), rm = along(Rp, 0.5);
    const pinch = 0.5 * Math.pow(p, 0.85), sag = R * 0.05 * p;
    const pt = (u, v) => {
      const a = along(Lp, v), b = along(Rp, v), s = Math.sin(Math.PI * u);
      const y0 = a[1] + (b[1] - a[1]) * u, ym = lm[1] + (rm[1] - lm[1]) * u;
      return [a[0] + (b[0] - a[0]) * u, ym + (y0 - ym) * (1 - pinch * s) + sag * s];
    };

    const M = 20, wob = [], topPts = [], botPts = [];
    for (let i = 0; i <= M; i++) wob.push((rand() - 0.5) * R * 0.035);
    for (let i = 0; i <= M; i++) {
      const u = i / M, s = Math.sin(Math.PI * u) * p, a = pt(u, 0), b = pt(u, 1);
      topPts.push([a[0], a[1] + wob[i] * s]);
      botPts.push([b[0], b[1] + wob[M - i] * s]);
    }
    const edge = new Path2D();
    topPts.forEach((q, i) => (i ? edge.lineTo(q[0], q[1]) : edge.moveTo(q[0], q[1])));
    for (let i = 1; i <= N; i++) edge.lineTo(Rp[i][0], Rp[i][1]);
    for (let i = M; i >= 0; i--) edge.lineTo(botPts[i][0], botPts[i][1]);
    for (let i = N - 1; i > 0; i--) edge.lineTo(Lp[i][0], Lp[i][1]);
    edge.closePath();

    ctx.save();
    const g = ctx.createLinearGradient(lm[0], 0, rm[0], 0);
    g.addColorStop(0, tone(col, -0.2));
    g.addColorStop(0.5, tone(col, 0.1));
    g.addColorStop(1, tone(col, -0.2));
    ctx.fillStyle = g;
    ctx.fill(edge);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (fills.length > 1) { // dois recheios: mármore
      ctx.strokeStyle = fills[1];
      for (let k = 0; k < 3; k++) {
        const v = 0.2 + k * 0.3 + (rand() - 0.5) * 0.1, ph = rand() * 6;
        ctx.lineWidth = R * (0.035 + k * 0.012);
        ctx.beginPath();
        for (let i = 0; i <= 12; i++) {
          const q = pt(i / 12, v + Math.sin(i * 0.8 + ph) * 0.05);
          i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]);
        }
        ctx.stroke();
      }
    }

    const H = 9, holes = [], gapW = rm[0] - lm[0];
    for (let j = 0; j < H; j++) {
      holes.push({ u: 0.5 + (rand() - 0.5) * 0.36, v: (j + 0.5) / H + (rand() - 0.5) * 0.06, w: 0.5 + rand() * 0.7, h: 0.6 + rand() * 0.8, s: 0.06 + rand() * 0.32, r: (rand() - 0.5) * 0.4 });
    }
    ctx.globalCompositeOperation = 'destination-out';
    holes.forEach(o => {
      const k = Math.max(0, Math.min(1, (p - o.s) / (0.85 - o.s)));
      if (k <= 0) return;
      const hl = pt(o.u, 1)[1] - pt(o.u, 0)[1];
      o.c = pt(o.u, o.v);
      o.rx = gapW * (0.1 + 0.28 * k) * o.w;
      o.ry = Math.max(0.5, (hl / H) * (0.12 + 0.42 * k) * o.h);
      ctx.beginPath();
      ctx.ellipse(o.c[0], o.c[1], o.rx, o.ry, o.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // volume: claro em cima de cada fio, escuro embaixo
    ctx.globalCompositeOperation = 'source-atop';
    ctx.lineWidth = Math.max(1.5, R * 0.018);
    holes.forEach(o => {
      if (!o.c) return;
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.ellipse(o.c[0], o.c[1] + R * 0.004, o.rx, o.ry, o.r, 0.12 * Math.PI, 0.88 * Math.PI);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(60,25,10,0.3)';
      ctx.beginPath();
      ctx.ellipse(o.c[0], o.c[1], o.rx, o.ry, o.r, 1.08 * Math.PI, 1.92 * Math.PI);
      ctx.stroke();
    });
    const traco = (pts, cor, dy) => {
      ctx.strokeStyle = cor;
      ctx.beginPath();
      pts.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1] + dy) : ctx.moveTo(q[0], q[1] + dy)));
      ctx.stroke();
    };
    ctx.lineWidth = Math.max(2, R * 0.03);
    traco(topPts, 'rgba(255,255,255,0.5)', R * 0.008);
    traco(botPts, 'rgba(60,25,10,0.28)', -R * 0.006);
    if (look.seeds) {
      ctx.fillStyle = '#1E120B';
      for (let k = 0; k < 16; k++) {
        const q = pt(0.12 + rand() * 0.76, 0.04 + rand() * 0.92), a = rand() * 3;
        ctx.beginPath();
        ctx.ellipse(q[0], q[1], R * 0.013, R * 0.008, a, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // sombra suave do recheio sobre a toalhinha, por baixo de tudo
    ctx.globalCompositeOperation = 'destination-over';
    ctx.shadowColor = 'rgba(70,25,15,0.22)';
    ctx.shadowBlur = R * 0.07;
    ctx.shadowOffsetX = 10000;
    ctx.shadowOffsetY = R * 0.05;
    ctx.translate(-10000, 0);
    ctx.fillStyle = '#000';
    ctx.fill(edge);
    ctx.restore();

    // gotas pingando da borda de baixo
    for (let k = 0; k < 2; k++) {
      const u = 0.4 + k * 0.2 + (rand() - 0.5) * 0.08, len = R * (0.05 + rand() * 0.07) * Math.max(0, p - 0.2) * 1.6;
      if (len < R * 0.01) continue;
      const b = botPts[Math.round(u * M)], w = R * (0.022 + k * 0.008);
      const path = new Path2D();
      path.moveTo(b[0] - w * 1.4, b[1] - w);
      path.bezierCurveTo(b[0] - w * 0.9, b[1] + len * 0.4, b[0] - w, b[1] + len, b[0], b[1] + len);
      path.bezierCurveTo(b[0] + w, b[1] + len, b[0] + w * 0.9, b[1] + len * 0.4, b[0] + w * 1.4, b[1] - w);
      path.closePath();
      ctx.fillStyle = tone(col, -0.08);
      ctx.fill(path);
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.ellipse(b[0] - w * 0.35, b[1] + len * 0.72, w * 0.2, w * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    lip(ctx, brk, ML, 1, R, col, rand, open);
    lip(ctx, brk, MR, -1, R, fills[fills.length - 1], rand, open);
  }

  function half(ctx, art, brk, M, side, p) {
    const { canvas, R, look, shape, id } = art;
    const S = canvas.width, far = side < 0 ? -S : 2 * S;
    const poly = new Path2D();
    poly.moveTo(far, -S);
    poly.lineTo(brk[0][0], -S);
    brk.forEach(q => poly.lineTo(q[0], q[1]));
    poly.lineTo(brk[brk.length - 1][0], 2 * S);
    poly.lineTo(far, 2 * S);
    poly.closePath();
    const line = new Path2D();
    line.moveTo(brk[0][0], brk[0][1]);
    for (let i = 1; i < brk.length; i++) line.lineTo(brk[i][0], brk[i][1]);
    const i0 = Math.round((brk.length - 1) * 0.22), i1 = Math.round((brk.length - 1) * 0.78);
    const mid = new Path2D();
    mid.moveTo(brk[i0][0], brk[i0][1]);
    for (let i = i0 + 1; i <= i1; i++) mid.lineTo(brk[i][0], brk[i][1]);

    ctx.save();
    ctx.setTransform(M[0], M[1], M[2], M[3], M[4], M[5]);
    ctx.clip(poly);
    ctx.drawImage(canvas, 0, 0);
    ctx.clip(shape);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = tone(look.dough, -0.3);
    ctx.lineWidth = R * 0.13;
    ctx.stroke(line);
    ctx.strokeStyle = tone(look.inner, -0.08);
    ctx.lineWidth = R * 0.085;
    ctx.stroke(line);
    const fill = (look.filling || ['#E9D6B0'])[0];
    ctx.strokeStyle = fill;
    ctx.lineWidth = R * 0.06 * (0.6 + 0.4 * Math.min(1, p * 2));
    ctx.stroke(mid);
    const rand = makeRand(hash(id) + (side < 0 ? 5 : 9));
    for (let k = 0; k < 40; k++) {
      const q = along(brk, 0.1 + rand() * 0.8);
      const off = side * (R * 0.01 + rand() * R * 0.05);
      ctx.fillStyle = rand() < 0.5 ? tone(look.dough, -0.25) : tone(look.inner, 0.25);
      ctx.beginPath();
      ctx.arc(q[0] + off, q[1] + (rand() - 0.5) * R * 0.03, R * (0.006 + rand() * 0.012), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // p: 0 = fechado, 1 = bem aberto
  function drawBroken(ctx, art, brk, p) {
    const { cx, cy, R } = art;
    const d = p * R * 0.4, a = p * 0.1;
    const ML = mul(T(-d, d * 0.06), about(cx - R * 0.45, cy + R * 0.1, -a));
    const MR = mul(T(d, -d * 0.05), about(cx + R * 0.45, cy - R * 0.1, a * 0.8));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    strands(ctx, art, brk, p, ML, MR);
    half(ctx, art, brk, ML, -1, p);
    half(ctx, art, brk, MR, 1, p);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  global.CookieArt = { render, renderDoily, renderBadge, renderLogo, makeBreak, drawBroken, LOOKS };
})(window);
