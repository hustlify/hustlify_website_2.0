// Every printed piece of the flight, drawn in code. White on black: the
// shaders read the red channel as "how much ink" and add the rough print edge.
import { NEXT_BATCH } from '../../seo/nextBatch';

const TYPE = '"Special Elite", monospace';
const BLACK = '"Archivo Black", sans-serif';
const TALL = '"Anton", sans-serif';
const HAND = '"Caveat", cursive';

export const FONTS = [`40px ${TYPE}`, `40px ${BLACK}`, `40px ${TALL}`, `700 40px ${HAND}`];

// Seeded, so the artwork is the same on every visit.
function random(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

// Draws in a 1000-unit wide space whatever the pixel size.
function sheet(px, ratio, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = px;
  canvas.height = Math.round(px * ratio);
  const c = canvas.getContext('2d');
  c.fillStyle = '#000';
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.scale(px / 1000, px / 1000);
  c.fillStyle = '#fff';
  c.strokeStyle = '#fff';
  c.lineJoin = 'round';
  c.lineCap = 'round';
  draw(c);
  return canvas;
}

function text(c, value, x, y, size, font = TYPE, turn = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.font = `${font === HAND ? '700 ' : ''}${size}px ${font}`;
  c.fillText(value, 0, 0);
  c.restore();
}

function line(c, points, width = 3) {
  c.lineWidth = width;
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
}

function poly(c, points) {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fill();
}

// Dry brush: the edges wander, and some bristles run on past them.
function brush(c, x, y, w, h, turn, rnd) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.lineCap = 'butt';
  let a = 0;
  let b = w;
  for (let i = 0; i < h; i += 3) {
    a += (rnd() - 0.5) * 9 - a * 0.06;
    b += (rnd() - 0.5) * 9 - (b - w) * 0.06;
    const edge = Math.min(i, h - i);
    const tuck = edge < 16 ? (16 - edge) * rnd() * 2.4 : 0;
    const run = rnd() > 0.86 ? rnd() * 58 : 0;
    c.globalAlpha = 0.86 + rnd() * 0.14;
    line(c, [[a + tuck, i], [b - tuck, i + 2]], 5.5);
    if (run) {
      c.globalAlpha = 0.6;
      line(c, [[b - 4, i], [b + run, i + 3]], 2.6);
      line(c, [[a + 4, i], [a - run * 0.6, i - 2]], 2.4);
    }
  }
  c.restore();
}

export function floorPaint(px) {
  const r = random(11);
  return sheet(px, 1, (c) => {
    brush(c, 215, 80, 560, 150, 0.01, r);
    brush(c, 395, 380, 420, 480, -0.02, r);
    brush(c, 60, 640, 230, 190, 0.05, r);
    brush(c, 850, 120, 110, 330, 0.03, r);
  });
}

export function wallPaint(px) {
  const r = random(29);
  return sheet(px, 0.6, (c) => {
    brush(c, 300, -20, 380, 215, 0.14, r);
    brush(c, 640, 330, 130, 280, 0.32, r);
    brush(c, 60, 300, 190, 200, -0.12, r);
    brush(c, 840, 60, 150, 130, -0.2, r);
  });
}

// The page the flight starts on.
export function programSheet(px) {
  const r = random(5);
  return sheet(px, 1, (c) => {
    line(c, [[205, 262], [205, 70], [790, 70], [790, 262]], 9);
    c.fillRect(200, 255, 596, 13);
    text(c, '4 MONTHS', 232, 206, 88, BLACK);
    text(c, 'HUSTLIFY SALES SCHOOL', 300, 300, 21, BLACK);
    text(c, 'PROGRAM SHEET', 366, 326, 19, BLACK);
    text(c, 'Place', 215, 366, 14);
    text(c, 'Kozhikode (Calicut)', 300, 366, 17);
    text(c, 'Batch', 610, 366, 14);
    text(c, NEXT_BATCH.label, 672, 366, 17);
    text(c, 'ready?', 700, 430, 62, HAND, -0.16);
    c.fillRect(215, 392, 112, 74);
    c.lineWidth = 4;
    c.strokeRect(215, 492, 178, 58);
    for (let i = 0; i < 5; i += 1) text(c, 'NO SCRIPT SURVIVES THE FIRST CALL', 221, 505 + i * 10, 7.3, BLACK);
    text(c, 'THIS IS NOT A LECTURE', 470, 500, 19, BLACK);
    c.fillRect(214, 566, 330, 24);
    text(c, 'Two months in the classroom, then two', 214, 622, 21);
    text(c, 'months selling for real companies.', 214, 648, 21);
    text(c, 'Item', 224, 690, 15);
    text(c, 'Where', 440, 690, 15);
    line(c, [[214, 698], [640, 699]], 2);
    const rows = [['Call breakdowns', 'Classroom'], ['Simulations', 'Classroom'], ['Real pitching', 'Classroom'],
      ['Challenge days', 'Classroom'], ['Inbound selling', 'Company'], ['Outbound selling', 'Company'],
      ['CRM systems', 'Company'], ['Live leads', 'Company'], ['Closing', 'Everywhere']];
    rows.forEach(([a, b], i) => {
      text(c, a, 224 + r() * 3, 724 + i * 23, 16);
      text(c, b, 440 + r() * 3, 724 + i * 23, 16);
    });
    // Side matter, for wide screens.
    text(c, 'FROM “HELLO” TO “PAID”', 60, 880, 30, TALL, -Math.PI / 2);
    text(c, 'LISTEN FIRST', 940, 300, 30, TALL, Math.PI / 2);
    for (let i = 0; i < 12; i += 1) c.fillRect(846, 520 + i * 26, 40 + r() * 100, 9);
    text(c, 'ask better questions', 60, 960, 40, HAND, -0.06);
  });
}

// An office tower seen from the pavement, projected from a real box.
// `solid` gives only its outline, to block out what is printed underneath.
export function tower(px, solid = false) {
  const r = random(77);
  const tilt = 0.86;
  const project = ([x, y, z]) => {
    const dy = y - 0.5;
    const dz = z + 5.2;
    const depth = dy * Math.sin(tilt) + dz * Math.cos(tilt);
    return [(x - 0.4) / depth, -(dy * Math.cos(tilt) - dz * Math.sin(tilt)) / depth];
  };
  const face = (ox, oz, dx, dz, w, h) => (u, v) => project([ox + dx * w * u, h * v, oz + dz * w * u]);
  const left = face(0, 0, -0.76, 0.65, 4.6, 10);
  const right = face(0, 0, 0.72, 0.69, 3.4, 10);
  const lowL = face(2.2, -0.4, -0.76, 0.65, 1.2, 5.4);
  const lowR = face(2.2, -0.4, 0.72, 0.69, 3.8, 5.4);
  const all = [left, right, lowL, lowR].flatMap((f) => [f(0, 0.06), f(1, 0.06), f(1, 1), f(0, 1)]);
  const xs = all.map((p) => p[0]);
  const ys = all.map((p) => p[1]);
  const x0 = Math.min(...xs);
  const y0 = Math.min(...ys);
  const k = Math.min(940 / (Math.max(...xs) - x0), 1120 / (Math.max(...ys) - y0));
  const at = (f) => (u, v) => {
    const [x, y] = f(u, v);
    return [30 + (x - x0) * k, 60 + (y - y0) * k];
  };
  return sheet(px, 1.2, (c) => {
    const draw = (f, floors, bays, lit) => {
      const p = at(f);
      const quad = (u0, v0, u1, v1) => poly(c, [p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1)]);
      c.fillStyle = '#fff';
      quad(0, 0.02, 1, 1);
      if (solid) return p;
      c.fillStyle = '#000';
      for (let i = 1; i < floors; i += 1) {
        const v = i / floors;
        quad(0, v, 1, v + 0.007);
        quad(0, v + 0.017, 1, v + 0.021);
        for (let b = 0; b < bays; b += 1) {
          const u = b / bays;
          if (r() < lit) quad(u + 0.2 / bays, v + 0.026, u + (0.35 + r() * 0.55) / bays, v + (0.35 + r() * 0.6) / floors);
          else if (r() < 0.3) quad(u + 0.46 / bays, v + 0.03, u + 0.54 / bays, v + 0.9 / floors);
        }
      }
      for (let b = 1; b < bays; b += 1) quad(b / bays - 0.004, 0.02, b / bays + 0.004, 1);
      c.strokeStyle = '#fff';
      line(c, [p(0, 1), p(1, 1)], 7);
      return p;
    };
    draw(lowL, 9, 2, 0.12);
    draw(lowR, 9, 6, 0.42);
    const pl = draw(left, 15, 6, 0.14);
    draw(right, 15, 5, 0.5);
    if (solid) return;
    // Roof masts and rails.
    [[0.12, 80], [0.4, 46], [0.8, 60]].forEach(([u, h]) => {
      const [x, y] = pl(u, 1);
      line(c, [[x, y], [x + 3, y - h]], 4);
      line(c, [[x - 9, y - h * 0.6], [x + 14, y - h * 0.62]], 3);
    });
  });
}

// Telephone pole: black cut-out in front, grey shadow on the paper.
export function pole(px) {
  return sheet(px, 1.3, (c) => {
    poly(c, [[486, 60], [520, 60], [536, 1300], [470, 1300]]);
    [[190, 210, 34], [250, 360, 30], [310, 500, 26]].forEach(([x, y, h]) => {
      poly(c, [[x, y - 14], [1000 - x, y + 14], [1000 - x, y + 14 + h], [x, y - 14 + h]]);
      for (let i = 0; i < 6; i += 1) {
        const ix = x + 16 + (i * (1000 - 2 * x - 50)) / 5;
        c.fillRect(ix, y - 58 + i * 5, 20, 48);
        c.fillRect(ix - 8, y - 50 + i * 5, 36, 11);
        c.fillRect(ix - 8, y - 32 + i * 5, 36, 11);
      }
      line(c, [[x + 70, y + h], [494, y + 150]], 9);
      line(c, [[930 - x, y + h + 12], [512, y + 150]], 9);
    });
    [[190, 160], [330, 170], [480, 176], [640, 186], [800, 196], [270, 310], [700, 326]].forEach(([x, y], i) => {
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x - 260, y + 190 + i * 12, -40, y + 60 + i * 34);
      c.moveTo(x, y);
      c.quadraticCurveTo(x + 260, y + 160 + i * 9, 1040, y - 10 + i * 30);
      c.stroke();
    });
    c.fillRect(420, 640, 74, 150);
    for (let y = 860; y < 1280; y += 62) line(c, [[446, y], [560, y + 4]], 9);
  });
}

// The winged handshake from the logo, as a shadow.
export function wings(px, image) {
  const mask = document.createElement('canvas');
  mask.width = 988;
  mask.height = 524;
  const m = mask.getContext('2d');
  m.imageSmoothingQuality = 'high';
  if (image.naturalWidth) m.drawImage(image, 40, 0, 247, 131, 0, 0, 988, 524);
  m.globalCompositeOperation = 'source-in';
  m.fillStyle = '#fff';
  m.fillRect(0, 0, 988, 524);
  return sheet(px, 0.54, (c) => c.drawImage(mask, 20, 10, 960, 509));
}

// What flicks past behind the handset.
export const WALL_PAGES = [
  function script(c) {
    text(c, 'CALL SCRIPT', 90, 130, 62, BLACK);
    c.fillRect(90, 154, 820, 9);
    ['1.  Say who you are. Smile.', '2.  Ask one good question.', '3.  Stop talking.', '4.  Repeat what you heard.', '5.  Show how it helps.', '6.  Ask for the sale.']
      .forEach((t, i) => text(c, t, 100, 240 + i * 74, 41));
    c.fillRect(100, 690, 470, 38);
    text(c, 'slow down!!', 590, 420, 96, HAND, -0.14);
    line(c, [[168, 406], [330, 400], [500, 408]], 7);
    text(c, 'Hello, this is __________ from __________.', 90, 800, 30);
    text(c, 'Is this a good time to talk?', 90, 846, 30);
  },
  function leads(c) {
    const r = random(41);
    text(c, 'LEAD SHEET', 70, 110, 50, BLACK);
    text(c, 'Day', 800, 104, 28);
    [60, 150, 500, 720, 940].forEach((x) => line(c, [[x, 150], [x, 930]], 4));
    ['No.', 'Name', 'Call back', 'Status'].forEach((t, i) => text(c, t, [72, 166, 514, 734][i], 188, 26));
    for (let i = 0; i <= 12; i += 1) line(c, [[60, 150 + i * 65], [940, 150 + i * 65]], 3);
    const status = ['Called', 'Call back', 'No answer', 'Called', 'Meeting', 'Call back', 'Called', 'No answer', 'Meeting', 'Called', 'Closed'];
    status.forEach((t, i) => {
      const y = 257 + i * 65;
      text(c, String(i + 1), 78, y, 30);
      c.fillRect(166, y - 28, 130 + r() * 170, 32);
      if (r() > 0.35) c.fillRect(516, y - 26, 90 + r() * 70, 28);
      text(c, t, 734, y, 29);
    });
    c.lineWidth = 8;
    c.beginPath();
    c.ellipse(796, 897, 104, 40, -0.06, 0, 7);
    c.stroke();
  },
  function objections(c) {
    text(c, 'OBJECTIONS', 70, 190, 150, TALL);
    c.fillRect(70, 214, 860, 12);
    ['“It’s too expensive.”', '“I’ll think about it.”', '“Call me later.”', '“Send me the details.”', '“I need to ask at home.”'].forEach((t, i) => {
      const y = 320 + i * 118;
      text(c, t, 80, y, 50);
      if (i < 3) line(c, [[70, y - 12], [380, y - 20], [80 + t.length * 27, y - 10]], 13);
    });
    text(c, 'why?', 730, 460, 130, HAND, -0.2);
    text(c, 'ask again', 640, 700, 84, HAND, 0.1);
  },
  function curves(c) {
    line(c, [[120, 90], [120, 800], [940, 800]], 7);
    for (let i = 1; i < 16; i += 1) line(c, [[120 + i * 51, 800], [120 + i * 51, i % 4 ? 784 : 768]], 4);
    for (let i = 0; i < 7; i += 1) {
      c.lineWidth = i === 3 ? 9 : 4;
      c.setLineDash(i % 2 ? [16, 12] : []);
      c.beginPath();
      for (let x = 0; x <= 780; x += 12) {
        const y = 760 - 560 * Math.exp(-(((x - 110 - i * 26) / (90 + i * 24)) ** 2)) * (1 - i * 0.09);
        if (x) c.lineTo(130 + x, y);
        else c.moveTo(130, y);
      }
      c.stroke();
    }
    c.setLineDash([]);
    text(c, 'Practice calls', 430, 860, 34);
    text(c, 'Nerves', 88, 470, 34, TYPE, -Math.PI / 2);
    text(c, 'Fig. 3.  Nerves before a call. Sketch, not data.', 120, 930, 30);
    text(c, 'it gets easier', 540, 300, 84, HAND, -0.1);
  },
  function funnel(c) {
    const names = ['LEAD', 'CALL', 'PITCH', 'CLOSE'];
    names.forEach((n, i) => {
      const w = 330 - i * 74;
      const y = 150 + i * 190;
      c.lineWidth = 6;
      c.beginPath();
      c.ellipse(400, y, w, w * 0.3, 0, 0, 7);
      c.stroke();
      c.beginPath();
      c.ellipse(400, y + 84, w - 40, (w - 40) * 0.3, 0, 0, Math.PI);
      c.stroke();
      line(c, [[400 - w, y], [440 - w, y + 84]], 6);
      line(c, [[400 + w, y], [360 + w, y + 84]], 6);
      for (let a = 0.2; a < 3; a += 0.16) {
        line(c, [[400 + Math.cos(a) * w, y + Math.sin(a) * w * 0.3], [400 + Math.cos(a) * (w - 40), y + 84 + Math.sin(a) * (w - 40) * 0.3]], 2);
      }
      line(c, [[400 + w, y + 20], [790, y + 20]], 3);
      text(c, n, 800, y + 32, 38, BLACK);
    });
    c.setLineDash([14, 14]);
    line(c, [[400, 60], [400, 900]], 4);
    c.setLineDash([]);
    text(c, 'Fig. 5.  Sales funnel, taken apart.', 90, 950, 34);
  },
  function score(c) {
    c.lineWidth = 8;
    c.strokeRect(70, 70, 860, 850);
    c.fillRect(70, 70, 860, 100);
    c.fillStyle = '#000';
    text(c, 'PRACTICE PITCH', 100, 142, 62, BLACK);
    c.fillStyle = '#fff';
    ['Opening', 'Listening', 'Questions', 'Handling a “no”', 'Asking for the sale'].forEach((t, i) => {
      const y = 262 + i * 110;
      text(c, t, 100, y, 42);
      line(c, [[70, y + 40], [930, y + 40]], 4);
      for (let b = 0; b < 3; b += 1) c.strokeRect(690 + b * 74, y - 40, 50, 50);
      const x = 690 + ((i * 2 + 1) % 3) * 74;
      line(c, [[x + 4, y - 18], [x + 22, y + 6], [x + 66, y - 64]], 13);
    });
    text(c, 'again tomorrow', 160, 880, 100, HAND, -0.05);
  },
  function challenge(c) {
    const r = random(63);
    c.fillRect(60, 90, 880, 420);
    c.fillStyle = '#000';
    text(c, 'CHALLENGE', 96, 290, 190, TALL);
    text(c, 'DAY', 96, 480, 190, TALL);
    for (let i = 0; i < 26; i += 1) c.fillRect(420 + r() * 480, 320 + r() * 170, 4 + r() * 90, 3 + r() * 5);
    c.fillStyle = '#fff';
    text(c, 'Real pitches. A real clock.', 70, 610, 50);
    text(c, 'Nobody reads from a sheet.', 70, 680, 50);
    for (let i = 0; i < 60; i += 1) c.fillRect(70 + i * 14, 750, 3 + r() * 7, 130);
  },
];

export const wallPage = (px, draw) => sheet(px, 1, draw);

export function tag(px) {
  const r = random(91);
  return sheet(px, 0.5, (c) => {
    text(c, 'HSS-2027', 60, 200, 176, TYPE);
    let x = 70;
    while (x < 720) {
      const w = 3 + Math.floor(r() * 4) * 4;
      c.fillRect(x, 235, w, 190);
      x += w + 4 + Math.floor(r() * 3) * 4;
    }
    text(c, 'ready.', 750, 400, 120, HAND, -0.25);
  });
}

export const shout = (px, word) => sheet(px, 0.7, (c) => {
  c.font = `640px ${TALL}`;
  const k = Math.min(1, 960 / c.measureText(word).width);
  c.scale(k, 1);
  c.fillText(word, 16, 640);
});

// A live call, written out big. Every word is lit on its own as it is said, so
// this also returns where each one sits, in the same 1000-unit space.
const CALL = [
  '“Hello! Is this a', '*good *time to talk?”', '“What do you need', '*most right now?”',
  '“I hear you. *Tell', '*me *more about that.”', '“So if we fix this,', 'are you *ready *to *start?”',
];
export function callWords(px) {
  const words = [];
  const drawing = sheet(px, 1, (c) => {
    const size = 74;
    CALL.forEach((row, i) => {
      const y = 330 + i * 86;
      let x = 90;
      row.split(' ').forEach((raw) => {
        const word = raw.replace('*', '');
        text(c, word, x, y, size);
        c.font = `${size}px ${TYPE}`;
        const w = c.measureText(word).width;
        words.push({ x: x - 6, y: y - 64, w: w + 12, h: 84, marked: raw !== word });
        x += w + 28;
      });
    });
  });
  return { drawing, words };
}

// The form around the call.
export function leadForm(px) {
  const r = random(17);
  return sheet(px, 1, (c) => {
    c.fillRect(70, 60, 860, 92);
    c.fillStyle = '#000';
    text(c, 'LIVE LEAD', 92, 130, 72, BLACK);
    text(c, 'THIS ONE IS REAL', 590, 118, 32, BLACK);
    c.fillStyle = '#fff';
    ['New', 'Called', 'Meeting', 'Closed'].forEach((t, i) => {
      const x = 74 + i * 216;
      c.lineWidth = 5;
      c.strokeRect(x, 178, 38, 38);
      text(c, t, x + 52, 208, 34);
      if (i < 2) line(c, [[x + 4, 196], [x + 17, 212], [x + 46, 164]], 9);
    });
    line(c, [[70, 240], [930, 242]], 5);
    for (let i = 0; i < 8; i += 1) line(c, [[70, 352 + i * 86], [930, 353 + i * 86]], 1.6);
    line(c, [[70, 60], [70, 975]], 5);
    line(c, [[930, 60], [930, 975]], 5);
    for (let i = 0; i < 46; i += 1) c.fillRect(945 + r() * 6, 170 + i * 17, 8 + r() * 30, 5);
  });
}

export function marker(px) {
  const r = random(53);
  return sheet(px, 0.4, (c) => brush(c, 60, 50, 870, 300, 0.01, r));
}

const fit = (c, value, x, y, size, width, font) => {
  c.save();
  c.font = `${size}px ${font}`;
  c.translate(x, y);
  c.scale(width / c.measureText(value).width, 1);
  c.fillText(value, 0, 0);
  c.restore();
};

// The last poster. The gap in the middle is where the stamp lands.
export function finale(px) {
  return sheet(px, 1.15, (c) => {
    fit(c, '“HELLO”', 60, 330, 330, 880, TALL);
    c.fillRect(60, 362, 880, 14);
    ['ask', 'listen', 'show', 'answer', 'ask for the sale'].forEach((t, i) => {
      text(c, t, [66, 190, 360, 510, 690][i], 420, 33);
    });
    // A telephone cord runs from the first word to the last.
    c.lineWidth = 7;
    c.beginPath();
    for (let a = 0; a < 200; a += 0.25) {
      const u = a / 200;
      const x = 80 + u * 840 + Math.cos(a) * 15;
      const y = 482 + Math.sin(u * Math.PI * 2) * 20 + Math.sin(a) * 19;
      if (a) c.lineTo(x, y);
      else c.moveTo(x, y);
    }
    c.stroke();
    c.fillRect(60, 880, 880, 14);
    text(c, 'NEXT BATCH', 62, 940, 38, BLACK);
    text(c, 'Kozhikode (Calicut)', 560, 938, 34);
    fit(c, NEXT_BATCH.label.toUpperCase(), 60, 1122, 176, 880, TALL);
  });
}

export function stamp(px) {
  return sheet(px, 0.46, (c) => {
    c.lineWidth = 26;
    c.strokeRect(34, 34, 932, 392);
    c.lineWidth = 7;
    c.strokeRect(64, 64, 872, 332);
    fit(c, 'PAID', 110, 374, 330, 780, TALL);
  });
}
