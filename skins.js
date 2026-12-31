'use strict';

// Cada skin define los colores (índices 1–7, igual que PIECES), el color de la
// cuadrícula y cómo se pinta un bloque de `size` píxeles con esquina en (px, py).
// La opacidad (pieza fantasma) la fija quien llama mediante globalAlpha.

const SKIN_KEY = 'tetris.skin';
const DEFAULT_SKIN = 'retro';

// Textura 7×7 del skin pixel art: 'l' aclara, 'd' oscurece, '.' deja el color base
const PIXEL_PATTERN = [
  'llllll.',
  'l.....d',
  'l.ll..d',
  'l.l...d',
  'l...d.d',
  'l..dd.d',
  '.dddddd',
];

// Safari < 16 y Firefox < 112 no tienen roundRect: allí el bloque queda cuadrado
function fillRounded(context, x, y, width, height, radius) {
  context.beginPath();
  if (context.roundRect) context.roundRect(x, y, width, height, radius);
  else context.rect(x, y, width, height);
  context.fill();
}

const SKINS = {
  retro: {
    colors: [
      null,
      '#4dd0e1', // I - cyan
      '#ffd54f', // O - yellow
      '#ba68c8', // T - purple
      '#81c784', // S - green
      '#e57373', // Z - red
      '#7986cb', // J - indigo
      '#ffb74d', // L - orange
    ],
    grid: '#22222e',
    drawBlock(context, px, py, size, color) {
      context.fillStyle = color;
      context.fillRect(px + 1, py + 1, size - 2, size - 2);
      // highlight
      context.fillStyle = 'rgba(255,255,255,0.12)';
      context.fillRect(px + 1, py + 1, size - 2, 4);
    },
  },

  neon: {
    colors: [null, '#00f0ff', '#fff000', '#d400ff', '#00ff66', '#ff1f4f', '#3d6bff', '#ff8a00'],
    grid: '#15151f',
    drawBlock(context, px, py, size, color) {
      context.shadowColor = color;
      context.shadowBlur = 12;
      context.fillStyle = color;
      context.fillRect(px + 3, py + 3, size - 6, size - 6);
      context.shadowBlur = 0;
      context.fillStyle = 'rgba(0,0,0,0.45)';
      context.fillRect(px + 7, py + 7, size - 14, size - 14);
    },
  },

  pastel: {
    colors: [null, '#a8e6ef', '#fdeaa7', '#d9b8e8', '#bfe6c3', '#f5b5b5', '#b9c3ee', '#fdd3a8'],
    grid: '#38344a',
    drawBlock(context, px, py, size, color) {
      context.fillStyle = color;
      fillRounded(context, px + 1.5, py + 1.5, size - 3, size - 3, 9);
      context.fillStyle = 'rgba(255,255,255,0.35)';
      fillRounded(context, px + 6, py + 4, size - 12, 6, 3);
    },
  },

  pixel: {
    colors: [null, '#29adff', '#ffec27', '#b55088', '#00c544', '#ff004d', '#5a6ad8', '#ffa300'],
    grid: '#2b2b2b',
    drawBlock(context, px, py, size, color) {
      context.fillStyle = color;
      context.fillRect(px + 1, py + 1, size - 2, size - 2);
      const dot = (size - 2) / PIXEL_PATTERN.length;
      PIXEL_PATTERN.forEach((row, r) => {
        for (let c = 0; c < row.length; c++) {
          if (row[c] === '.') continue;
          context.fillStyle = row[c] === 'l' ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.35)';
          context.fillRect(px + 1 + c * dot, py + 1 + r * dot, dot, dot);
        }
      });
    },
  },
};

// localStorage puede no estar disponible (modo privado, permisos): se usa retro
function loadSkinName() {
  try {
    const name = localStorage.getItem(SKIN_KEY);
    return Object.hasOwn(SKINS, name) ? name : DEFAULT_SKIN;
  } catch {
    return DEFAULT_SKIN;
  }
}

function saveSkinName(name) {
  try {
    localStorage.setItem(SKIN_KEY, name);
  } catch {
    // sin almacenamiento la preferencia dura solo esta sesión
  }
}
