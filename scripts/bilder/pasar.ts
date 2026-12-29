/**
 * Påsarnas tryck. Bilden är en soluppgång där solens höjd visar rostgraden:
 * högt på himlen för ljusrost, halvvägs uppe för mellanrost och knappt synlig för mörkrost.
 */
export interface BagPrint {
  sky: string;
  sun: string;
  ground: string;
}

export const BAG_PRINTS: Record<string, BagPrint> = {
  'yirgacheffe-kochere': { sky: '#f6b3c4', sun: '#fff4dc', ground: '#cf4320' },
  'huila-el-mirador': { sky: '#e8613c', sun: '#ffd9a0', ground: '#74202b' },
  'kirinyaga-karimikui': { sky: '#7a59b5', sun: '#ff9a73', ground: '#2b1b4d' },
  'cerrado-fazenda-alegre': { sky: '#9ccb86', sun: '#fff1b8', ground: '#1f5a43' },
  'huehuetenango-la-esperanza': { sky: '#f7a823', sun: '#fff0c2', ground: '#a83a17' },
  'nyamasheke-gitesi': { sky: '#f0566a', sun: '#ffe1d6', ground: '#7c1130' },
  'sumatra-gayo': { sky: '#4a4f57', sun: '#ea7a3f', ground: '#1b1d21' },
  'morgonrost-husets': { sky: '#a4d0f1', sun: '#ffcb52', ground: '#1d3f72' },
  'espresso-nattuggla': { sky: '#263159', sun: '#f4ebcb', ground: '#0e1222' },
  'espresso-solsken': { sky: '#ffd84d', sun: '#ff7a2f', ground: '#c43f0b' },
  'espresso-koffeinfri': { sky: '#c6d5de', sun: '#ffffff', ground: '#48687b' },
};
