import React from 'react';
import { MonsterSpriteId } from '../types/game';

interface MonsterSpriteProps {
  sprite: MonsterSpriteId;
  size?: number;
  className?: string;
}

interface PixelArtDef {
  palette: Record<string, string>;
  grid: string[]; // 16x16 characters ('.' = transparent)
}

/**
 * 16x16 オリジナルドット絵モンスター図鑑
 * すべて外部画像ゼロ・SVG矩形ピクセル描画（shape-rendering="crispEdges"）
 */
const PIXEL_MONSTERS: Record<MonsterSpriteId, PixelArtDef> = {
  // 1. 部分従属スライム (愛嬌たっぷりのプルプル系スライム)
  slime: {
    palette: {
      B: '#0284c7',
      C: '#38bdf8',
      L: '#bae6fd',
      W: '#ffffff',
      K: '#0f172a',
      P: '#f472b6',
      D: '#0369a1',
    },
    grid: [
      '.......BB.......',
      '......BCCB......',
      '......BCCB......',
      '.....BCCCCB.....',
      '....BCLLCCCB....',
      '...BCLCCCCCCB...',
      '..BCCCCCCCCCCB..',
      '..BCWWCCCCWWCB..',
      '.BCWWKCCCWWKCCB.',
      '.BCWWKCCCWWKCCB.',
      '.BCPCCCCCCCCPCB.',
      '.BCCCCKCCKCCCCB.',
      '.BDCCCCKKCCCCDB.',
      '..BDDDDDDDDDDB..',
      '...BBBBBBBBBB...',
      '................',
    ],
  },

  // 2. 推移従属ゴースト (紫の怪火＆浮遊チェーン)
  ghost: {
    palette: {
      P: '#7c3aed',
      L: '#a78bfa',
      H: '#ddd6fe',
      W: '#ffffff',
      Y: '#fde047',
      K: '#1e1b4b',
      C: '#38bdf8',
    },
    grid: [
      '.....PPPPPP.....',
      '...PPLLLLLLPP...',
      '..PLLHLLLLLLLP..',
      '..PLHLLLLLLLLP..',
      '.PLLLLLLLLLLLLP.',
      '.PLKKKLLLLKKKLP.',
      '.PLKYKLLLLKYKLP.',
      '.PLKKKLLLLKKKLP.',
      '.PLLLLLKKLLLLLP.',
      '.PLLLLKWWKLLLLP.',
      '.PLLLLLKKLLLLLP.',
      '..PLLLLLLLLLLP..',
      '..PPLLPPLLPPLP..',
      '..P..P.PP.P..P..',
      '.C............C.',
      '..C..........C..',
    ],
  },

  // 3. 候補キーのゴーレム (鍵型の頭冠を持つ頼もしい岩ゴーレム)
  golem: {
    palette: {
      S: '#64748b',
      L: '#94a3b8',
      D: '#334155',
      K: '#0f172a',
      G: '#facc15',
      O: '#f97316',
      E: '#38bdf8',
    },
    grid: [
      '......GGGG......',
      '.....G....G.....',
      '......GGGG......',
      '....DDGGGGDD....',
      '...DLLLLLLLLD...',
      '..DLSSSDDSSSLL..',
      '.DDSSEESSEESSDD.',
      '.DDSSSSSSSSSSDD.',
      '.DDSSDDDDDDSSDD.',
      '..DDSSGGGGSSDD..',
      '.DD.DDSSSSDD.DD.',
      '.DD.DDSSSSDD.DD.',
      '.DD..DDDDDD..DD.',
      '.....DD..DD.....',
      '....DDD..DDD....',
      '................',
    ],
  },

  // 4. 無損失分解ヒドラ (双頭の緑ドラゴン！テーブル分解の守護竜)
  hydra: {
    palette: {
      G: '#16a34a',
      L: '#4ade80',
      D: '#14532d',
      Y: '#fde047',
      R: '#ef4444',
      W: '#ffffff',
      K: '#052e16',
    },
    grid: [
      '.DD..........DD.',
      'DGGD........DGGD',
      'GLGGR......RGGLG',
      'GWWGGD....DGGWWG',
      'GGKGGD....DGGKGG',
      '.DGGGD....DGGGD.',
      '..DGGD....DGGD..',
      '...DGGDDDDGGD...',
      '...DGGGGGGGGD...',
      '..DGGLYYYYLGGD..',
      '..DGGYYYYYYGGD..',
      '..DGGGLYYLGGGD..',
      '...DDGGGGGGDD...',
      '...DDG....GDD...',
      '..DDD......DDD..',
      '................',
    ],
  },

  // 5. 仮装ビューのミミック (実テーブルのフリをした宝箱モンスター！)
  mimic: {
    palette: {
      B: '#92400e',
      L: '#d97706',
      G: '#fbbf24',
      D: '#451a03',
      W: '#ffffff',
      R: '#ef4444',
      P: '#f472b6',
      K: '#0f172a',
    },
    grid: [
      '..GGGGGGGGGGGG..',
      '.GBBBGLLLLGBBBG.',
      '.GBBBGLLLLGBBBG.',
      '.GGGGGGGGGGGGGG.',
      '.GKKKKKKKKKKKKG.',
      '.GKWWKKWWKKWWKG.',
      '.GKRWKRRRRKWRKG.',
      '.GKPPKRRRRKPPKG.',
      '.GKKKKPPPPKKKKG.',
      '.GKWWKPPPPKWWKG.',
      '.GGGGGGPPGGGGGG.',
      '.GBBBBGPPGBBBBG.',
      '.GBBBBGLLGBBBBG.',
      '.GDDDDDDDDDDDDG.',
      '..GGGGGGGGGGGG..',
      '................',
    ],
  },

  // 6. 質問合成ミラージュ (魔法の鏡を宿した紫水晶の魔導士)
  mirror: {
    palette: {
      V: '#7c3aed',
      L: '#c4b5fd',
      C: '#22d3ee',
      W: '#ffffff',
      G: '#facc15',
      D: '#3b0764',
      K: '#0f172a',
    },
    grid: [
      '......GGGG......',
      '....GGCCCCGG....',
      '...GCCWWCCCCG...',
      '..GCWWCCCCCCCG..',
      '..GCWCCKKCCKCG..',
      '..GCCCCKKCCKCG..',
      '..GCCCCCCCCCCG..',
      '...GCCCWWCCCG...',
      '....GGCCCCGG....',
      '.....DVVVVD.....',
      '....DVVGGVVD....',
      '...DVVVLLVVVD...',
      '..DVVVVLLVVVVD..',
      '...DDVVVVVVDD...',
      '.....DDDDDD.....',
      '................',
    ],
  },

  // 7. 冗長ループの魔物 (ぐるぐるリング状の単眼モンスター)
  loop: {
    palette: {
      E: '#10b981',
      L: '#6ee7b7',
      D: '#065f46',
      W: '#ffffff',
      R: '#f43f5e',
      Y: '#fde047',
      K: '#022c22',
    },
    grid: [
      '....EEEEEEEE....',
      '..EELLLLLLLLEE..',
      '.EELDDWWWWDDLEE.',
      '.ELDWWWRRWWWDLE.',
      'EELDWWKKKKWWDLEE',
      'EELDDWWYYWWDDLEE',
      'EELDDDDDDDDDDLEE',
      'EELDD......DDLEE',
      'EELDD......DDLEE',
      'EELDD..YY..DDLEE',
      'EELDDDD..DDDDLEE',
      '.ELDDDDDDDDDDLE.',
      '.EELDDLLLLDDLEE.',
      '..EELLLLLLLLEE..',
      '....EEEEEEEE....',
      '................',
    ],
  },

  // 8. ER図の神殿スフィンクス (黄金の古代守護獣)
  sphinx: {
    palette: {
      G: '#eab308',
      L: '#fef08a',
      B: '#1d4ed8',
      C: '#38bdf8',
      D: '#854d0e',
      W: '#ffffff',
      K: '#1e293b',
    },
    grid: [
      '....BBBBBBBB....',
      '...BGGGGGGGGB...',
      '..BGGLLLLLLGGB..',
      '..BGLBBBBBBGGB..',
      '.BGGGLGGGGGLGGB.',
      '.BGGLWKGGLWKGGD.',
      '.BGGGLLGGLLGGGD.',
      '.BBGGGGDDGGGGBB.',
      '..BGGGCCCCGGGB..',
      '..BBGGGGGGGGBB..',
      '...DGGGGGGGGD...',
      '..DGGLLGGLLGGD..',
      '.DGGGGGDDGGGGGD.',
      '.DDDDDD..DDDDDD.',
      '................',
      '................',
    ],
  },

  // 9. ボイス・コッド騎士 (黄金の兜＆深紅のマントを纏う鉄壁騎士)
  knight: {
    palette: {
      G: '#f59e0b',
      L: '#fde68a',
      S: '#cbd5e1',
      D: '#475569',
      R: '#dc2626',
      K: '#0f172a',
      C: '#38bdf8',
    },
    grid: [
      '......RRRR......',
      '.....RRRRRR.....',
      '....GGGGGGGG....',
      '...GLLLLLLLLG...',
      '...GKKKKKKKKG...',
      '...GKCCKKCCKG...',
      '...GKKKKKKKKG...',
      '..RRGSSSSSSGRR..',
      '.RRRGSSGGSSGRRR.',
      '.RRRGSGGGGSGRRR.',
      '.RR.GSSSSSSG.RR.',
      '....GDDSSDDG....',
      '....GDD..DDG....',
      '...GGDD..DDGG...',
      '...DDDD..DDDD...',
      '................',
    ],
  },

  // 10. 多値従属クリスタル (浮遊する虹色の幾何学クリスタル)
  crystal: {
    palette: {
      C: '#06b6d4',
      L: '#a5f3fc',
      W: '#ffffff',
      P: '#e879f9',
      V: '#7c3aed',
      Y: '#fde047',
      K: '#0f172a',
    },
    grid: [
      '.......WW.......',
      '......WLLW......',
      '.....WLLLLW.....',
      '....WLLCCLLW....',
      '...WLLCCCCLLW...',
      '..WLCCKCCKCCLW..',
      '.WLCCCKCCKCCCLW.',
      '.WCCCCPYYPCCCCW.',
      '..VCCCPPPPCCCV..',
      '...VCCCCCCCCV...',
      '....VVCCCCVV....',
      '.....VVPPVV.....',
      '......VVVV......',
      '.......VV.......',
      '.....Y....Y.....',
      '................',
    ],
  },

  // 11. 排他ロックガーゴイル (南京錠の紋章を胸に宿す石の翼獣)
  gargoyle: {
    palette: {
      D: '#3f3f46',
      S: '#71717a',
      L: '#a1a1aa',
      R: '#f43f5e',
      Y: '#facc15',
      K: '#18181b',
      W: '#f8fafc',
    },
    grid: [
      '.DD..........DD.',
      'DDDD..D..D..DDDD',
      'DSSD.DSSSSDSDSSD',
      'DSSD.DSLLSSDSSSD',
      'DSSDDSRSSRSSDSDD',
      '.DDDSSSKKSSSDDD.',
      '..DDSSSWWSSSDD..',
      '...DSSSSSSSSDD..',
      '...DSSYYYYSSD...',
      '...DSSYKKYSSD...',
      '...DSSYYYYSSD...',
      '....DDSSSSDD....',
      '....DD....DD....',
      '...DDD....DDD...',
      '................',
      '................',
    ],
  },

  // 12. デッドロック魔王 (期末試験のラスボス！双角＆紅眼＆鎖の王冠)
  demonLord: {
    palette: {
      R: '#e11d48',
      D: '#4c0519',
      P: '#7e22ce',
      V: '#c084fc',
      G: '#facc15',
      W: '#ffffff',
      K: '#09090b',
      O: '#fb923c',
    },
    grid: [
      '.GG..........GG.',
      'GGGG........GGGG',
      '.GDD..GGGG..DDG.',
      '..DDDGGGGGGDDD..',
      '..DDPPPPPPPPDD..',
      '.DDPPKKKKKKPPDD.',
      '.DDPKRROORRKPPD.',
      '.DDPPKKKKKKPPDD.',
      '.DDPPKWWWWKPPDD.',
      '..DDPPPPPPPPDD..',
      '.RRDDPPGGPPDDRR.',
      'RRR.DDPGGPDD.RRR',
      'RR..DDPVVPDD..RR',
      '....DDPPPPDD....',
      '...DDD....DDD...',
      '................',
    ],
  },
};

export const MonsterSprite: React.FC<MonsterSpriteProps> = ({
  sprite,
  size = 128,
  className = '',
}) => {
  const art = PIXEL_MONSTERS[sprite] ?? PIXEL_MONSTERS.slime;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      className={`pixel-art select-none drop-shadow-[0_6px_12px_rgba(0,0,0,0.7)] ${className}`}
      role="img"
      aria-label={sprite}
    >
      {art.grid.map((row, y) =>
        row.split('').map((cell, x) => {
          if (cell === '.') return null;
          const fill = art.palette[cell];
          if (!fill) return null;
          return <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={fill} />;
        })
      )}
    </svg>
  );
};
