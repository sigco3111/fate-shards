// 운명의 파편 - 데이터 (클래스, 적, 지역, 성장 공식)
export const GX = 6, GY = 16;   // 차선 6 x 길이 16 (넓은 맵)
export const FORM_COLS = 3, FORM_ROWS = 4;
export const inForm = (x, y) => x >= 1 && x <= 4 && y >= GY - 4 && y <= GY - 2;  // 3열 x 4행 진형
export const formCells = () => { const a = []; for (let y = GY - 4; y <= GY - 2; y++) for (let x = 1; x <= 4; x++) a.push([x, y]); return a; };
export const SKILL_TXT = {};
// id: 스프라이트 id. role: 전열/근접/원거리/마법/치유/지원/암살
// skill.k: dmg(단일/범위) heal shield buff taunt dash summon multi chain exec drain stunaoe poison
export const CLASSES = [
 { id:'lm-mw3', ko:'솔져', role:'근접', hp:260, atk:22, def:10, aspd:1.0, rng:1.5, mv:1.6, tgt:'near', cost:0,
   sk:{ n:'강타', k:'dmg', m:2.6, cd:7, fx:'pfx:melee-heavy-cleave', d:'대상에게 공격력 260% 피해' } },
 { id:'lm-hu2', ko:'아처', role:'원거리', hp:160, atk:20, def:4, aspd:0.9, rng:5, mv:1.5, tgt:'near', cost:0, proj:'arrow',
   sk:{ n:'삼연사', k:'multi', m:1.1, hits:3, cd:8, fx:'arrow', d:'적 3명에게 화살 발사(각 110%)' } },
 { id:'lm-hu', ko:'스카우트', role:'원거리', hp:150, atk:18, def:4, aspd:0.8, rng:4.5, mv:1.7, tgt:'low', cost:90, proj:'arrow',
   sk:{ n:'화살비', k:'dmg', m:1.5, r:1.3, cd:9, fx:'arrow', d:'대상 주변 범위 150% 피해' } },
 { id:'ng-boy', ko:'시프', role:'암살', hp:140, atk:19, def:3, aspd:0.65, rng:1.5, mv:2.4, tgt:'low', cost:150,
   sk:{ n:'기습', k:'dash', m:3.0, cd:8, fx:'pfx:melee-double-slash', d:'체력 낮은 적 뒤로 순간이동, 300% 피해' } },
 { id:'lm-wz', ko:'힐러', role:'치유', hp:150, atk:12, def:4, aspd:1.1, rng:4, mv:1.5, tgt:'near', cost:0, proj:'orb',
   sk:{ n:'치유', k:'heal', m:0.4, cd:5, fx:'pfx:holy-heal', d:'가장 다친 아군 체력 40% 회복' } },
 { id:'lm-fw', ko:'워리어', role:'전열', hp:300, atk:20, def:12, aspd:1.1, rng:1.5, mv:1.5, tgt:'near', cost:0,
   sk:{ n:'도발', k:'taunt', r:3.2, dur:4, shield:0.2, cd:12, fx:'pfx:status-rage', d:'주변 적을 4초 도발, 보호막 20%' } },
 { id:'uf-archer', ko:'스나이퍼', role:'원거리', hp:130, atk:34, def:2, aspd:1.8, rng:7, mv:1.4, tgt:'boss', cost:360, proj:'arrow',
   sk:{ n:'저격', k:'dmg', m:4.2, cd:10, fx:'pfx:impacts-crit-hit', d:'대상에게 420% 피해' } },
 { id:'lm-ew', ko:'소서러', role:'마법', hp:140, atk:24, def:3, aspd:1.2, rng:4.5, mv:1.5, tgt:'near', cost:300, proj:'fire',
   sk:{ n:'화염 폭풍', k:'dmg', m:2.0, r:1.5, cd:9, fx:'pfx:fire-fire-tornado', d:'범위 200% 피해' } },
 { id:'lm-hk', ko:'나이트', role:'전열', hp:280, atk:21, def:14, aspd:1.0, rng:1.5, mv:1.6, tgt:'near', cost:240,
   sk:{ n:'철벽', k:'shield', self:true, m:0.45, dur:6, cd:10, fx:'pfx:holy-divine-shield', d:'자신에게 최대 체력 45% 보호막' } },
 { id:'ng-girl', ko:'닌자', role:'암살', hp:135, atk:17, def:3, aspd:0.55, rng:1.5, mv:2.6, tgt:'low', cost:420,
   sk:{ n:'난무', k:'multi', m:0.9, hits:5, near:true, cd:7, fx:'pfx:melee-dagger-flurry', d:'가까운 적 5연타(각 90%)' } },
 { id:'vx-mf', ko:'알케미스트', role:'마법', hp:145, atk:16, def:3, aspd:1.3, rng:4.5, mv:1.5, tgt:'near', cost:540, proj:'frost',
   sk:{ n:'독 플라스크', k:'poison', m:0.55, r:1.5, ticks:6, cd:9, fx:'pfx:nature-poison-cloud', d:'범위 중독(6초간 틱 55%)' } },
 { id:'lm-hk2', ko:'템플나이트', role:'전열', hp:290, atk:22, def:13, aspd:1.0, rng:1.5, mv:1.6, tgt:'near', cost:660,
   sk:{ n:'성스러운 일격', k:'dmg', m:2.0, r:1.1, heal:0.15, cd:9, fx:'pfx:melee-spin-slash', d:'범위 200% 피해, 자신 15% 회복' } },
 { id:'uf-gunner', ko:'캐노니어', role:'원거리', hp:150, atk:40, def:3, aspd:2.2, rng:6, mv:1.3, tgt:'near', cost:780, proj:'cannon',
   sk:{ n:'포격', k:'dmg', m:3.0, r:1.4, cd:11, fx:'pfx:explosions-small-explosion', d:'범위 300% 피해' } },
 { id:'lm-ew2', ko:'네크로맨서', role:'마법', hp:140, atk:20, def:3, aspd:1.3, rng:4.5, mv:1.5, tgt:'near', cost:900, proj:'dark',
   sk:{ n:'해골 소환', k:'summon', kind:'skeleton', n_:2, dur:14, cd:14, fx:'pfx:arcane-magic-circle-cast', d:'해골 2기 소환(14초)' } },
 { id:'vx-dk', ko:'나이트메어', role:'근접', hp:270, atk:25, def:11, aspd:1.0, rng:1.5, mv:1.6, tgt:'near', cost:1080,
   sk:{ n:'흡혈', k:'drain', m:2.2, cd:8, fx:'pfx:melee-scythe-reap', d:'220% 피해, 피해량만큼 회복' } },
 { id:'lm-mh3', ko:'어새신', role:'암살', hp:135, atk:28, def:2, aspd:0.8, rng:1.5, mv:2.3, tgt:'low', cost:1200,
   sk:{ n:'급소 찌르기', k:'exec', m:2.2, bonus:3.5, thr:0.4, cd:8, fx:'pfx:melee-thrust', d:'체력 40% 이하 적에게 극대 피해' } },
 { id:'lm-mh2', ko:'클레릭', role:'지원', hp:170, atk:13, def:6, aspd:1.1, rng:3.5, mv:1.5, tgt:'near', cost:1320, proj:'orb',
   sk:{ n:'축복', k:'buff', stat:'atk', v:0.3, dur:6, cd:12, fx:'pfx:holy-blessing', d:'아군 전체 공격력 +30% (6초)' } },
 { id:'lm-mw', ko:'팔라딘', role:'전열', hp:285, atk:20, def:14, aspd:1.0, rng:1.5, mv:1.6, tgt:'near', cost:1440,
   sk:{ n:'수호의 빛', k:'healall', m:0.15, cd:12, fx:'pfx:holy-heal-aoe', d:'아군 전체 체력 15% 회복' } },
 { id:'lm-mw2', ko:'마이스터', role:'근접', hp:260, atk:26, def:10, aspd:1.2, rng:1.5, mv:1.5, tgt:'near', cost:1560,
   sk:{ n:'망치 강타', k:'stunaoe', m:2.0, r:1.2, stun:1.4, cd:10, fx:'pfx:melee-hammer-smash', d:'범위 200% 피해, 1.4초 기절' } },
 { id:'lm-ew3', ko:'서머너', role:'마법', hp:140, atk:21, def:3, aspd:1.3, rng:4.5, mv:1.5, tgt:'near', cost:1680, proj:'orb',
   sk:{ n:'정령 소환', k:'summon', kind:'ghost', n_:1, dur:16, cd:14, fx:'pfx:arcane-portal', d:'정령 1기 소환(16초)' } },
 { id:'uf-knight', ko:'홀리나이트', role:'전열', hp:275, atk:20, def:15, aspd:1.1, rng:1.5, mv:1.5, tgt:'near', cost:1800,
   sk:{ n:'성광', k:'dmg', m:1.4, r:2.0, healAlly:0.1, cd:10, fx:'pfx:holy-holy-pillar', d:'범위 140% 피해, 아군 10% 회복' } },
 { id:'uf-spearman', ko:'섀도나이트', role:'근접', hp:190, atk:24, def:6, aspd:0.9, rng:2.2, mv:1.8, tgt:'near', cost:1980,
   sk:{ n:'관통 찌르기', k:'dmg', m:2.0, r:1.1, cd:8, fx:'pfx:melee-spear-sweep', d:'범위 200% 피해' } },
 { id:'lm-mh', ko:'프리스트', role:'지원', hp:150, atk:12, def:4, aspd:1.2, rng:4, mv:1.5, tgt:'near', cost:2160, proj:'orb',
   sk:{ n:'가호', k:'shield', all:true, m:0.15, dur:8, cd:13, fx:'pfx:holy-divine-shield', d:'아군 전체 보호막(최대 체력 15%)' } },
 { id:'lm-kg', ko:'로얄가드', role:'전열', hp:310, atk:21, def:16, aspd:1.1, rng:1.5, mv:1.5, tgt:'near', cost:2400,
   sk:{ n:'왕의 호령', k:'buff', stat:'def', v:0.4, atk2:0.15, dur:6, cd:14, fx:'pfx:holy-sunburst', d:'아군 방어 +40%, 공격 +15% (6초)' } },
 { id:'vx-mage', ko:'위자드', role:'마법', hp:135, atk:28, def:2, aspd:1.4, rng:5, mv:1.5, tgt:'near', cost:2700, proj:'bolt',
   sk:{ n:'연쇄 번개', k:'chain', m:1.6, hits:4, cd:8, fx:'lightning', d:'적 4명을 연쇄 타격(각 160%)' } },
];
// 티어 차등(12/3 06:58 사용자 요청, 수치는 설계값/추정): 해금 비용이 높은 상위 직업일수록 HP/공격 배율 증가, 초반 직업은 감소
export const TIER_K = globalThis.TIERK ?? 0.5, TIER_LOW = globalThis.TIERLOW ?? 0.97;
CLASSES.forEach(c => { const t = Math.min(1, (c.cost || 0) / 2700); c.tierMult = TIER_LOW + TIER_K * t; c.hp = Math.round(c.hp * c.tierMult); c.atk = Math.round(c.atk * c.tierMult * 10) / 10; });
export const CLS = Object.fromEntries(CLASSES.map(c => [c.id, c]));
// 적: 보병형 템플릿 (hp, atk, def, aspd, rng, mv)
export const TRAIT_KO = { stealth: '은신', magnull: '마법 무효', reflect: '마법 반사', summoner: '소환', revive: '부활', regen: '재생', aoe: '광역 공격', poison: '독', armored: '중갑', enrage: '분노', charge: '돌진' };
export const ENEMY = {
 // 특성 변종 (기존 스프라이트 재사용, 화면에 특성 표시)
 shade:{ko:'그림자',spr:'ghost',hp:90,atk:15,def:1,aspd:1.1,rng:1.5,mv:2.0,fly:1,tr:['stealth']},
 stalker:{ko:'은신 암살자',spr:'goblin',hp:100,atk:17,def:2,aspd:0.8,rng:1.5,mv:2.3,tr:['stealth']},
 ward_spirit:{ko:'수호령',spr:'ghost',hp:130,atk:14,def:2,aspd:1.3,rng:3.5,mv:1.4,proj:'dark',fly:1,tr:['magnull']},
 mirror_mage:{ko:'거울 마법사',spr:'mage_frost',hp:120,atk:19,def:2,aspd:1.4,rng:4.5,mv:1.3,proj:'frost',tr:['reflect']},
 necro_adept:{ko:'사령 술사',spr:'mage',hp:140,atk:17,def:3,aspd:1.5,rng:4.5,mv:1.2,proj:'dark',tr:['summoner']},
 revenant:{ko:'되살아난 병사',spr:'skeleton',hp:130,atk:16,def:4,aspd:1.0,rng:1.5,mv:1.5,tr:['revive']},
 troll:{ko:'트롤',spr:'orc',hp:260,atk:18,def:6,aspd:1.2,rng:1.5,mv:1.3,tr:['regen']},
 ogre:{ko:'오우거',spr:'golem',hp:300,atk:20,def:8,aspd:1.5,rng:1.5,mv:1.0,tr:['aoe']},
 venom_spider:{ko:'독거미',spr:'spider',hp:110,atk:13,def:2,aspd:0.8,rng:1.5,mv:2.0,tr:['poison']},
 iron_golem:{ko:'강철 골렘',spr:'golem',hp:360,atk:19,def:20,aspd:1.5,rng:1.5,mv:0.9,tr:['armored']},
 lava_slime:{ko:'용암 슬라임',spr:'slime_red',hp:120,atk:14,def:2,aspd:1.3,rng:1.5,mv:1.1,tr:['regen','aoe']},
 bone_lord:{ko:'해골 대장',spr:'skeleton',hp:200,atk:19,def:7,aspd:1.0,rng:1.5,mv:1.5,tr:['revive','summoner']},
 rat:{ko:'들쥐',hp:60,atk:9,def:0,aspd:0.8,rng:1.5,mv:2.2},
 bat:{ko:'박쥐',hp:50,atk:10,def:0,aspd:0.9,rng:1.5,mv:2.4,fly:1,tr:['charge']},
 slime_green:{ko:'초록 슬라임',hp:90,atk:9,def:1,aspd:1.3,rng:1.5,mv:1.1},
 slime_blue:{ko:'파랑 슬라임',hp:95,atk:9,def:2,aspd:1.3,rng:1.5,mv:1.1},
 slime_red:{ko:'빨강 슬라임',hp:90,atk:12,def:1,aspd:1.3,rng:1.5,mv:1.1},
 slime_purple:{ko:'보라 슬라임',hp:100,atk:11,def:3,aspd:1.3,rng:1.5,mv:1.1},
 goblin:{ko:'고블린',hp:90,atk:12,def:2,aspd:0.9,rng:1.5,mv:1.8,tr:['charge']},
 hobgoblin:{ko:'홉고블린',hp:140,atk:15,def:5,aspd:1.0,rng:1.5,mv:1.5,tr:['enrage']},
 orc:{ko:'오크',hp:190,atk:17,def:6,aspd:1.1,rng:1.5,mv:1.4,tr:['enrage']},
 skeleton:{ko:'해골병',hp:110,atk:14,def:3,aspd:1.0,rng:1.5,mv:1.5},
 spider:{ko:'거미',hp:100,atk:13,def:2,aspd:0.8,rng:1.5,mv:2.0},
 scorpion:{ko:'전갈',hp:115,atk:15,def:5,aspd:1.0,rng:1.5,mv:1.7},
 scorpion_red:{ko:'붉은 전갈',hp:125,atk:17,def:5,aspd:1.0,rng:1.5,mv:1.7,tr:['charge']},
 mushroom_red:{ko:'붉은 버섯',hp:95,atk:12,def:2,aspd:1.4,rng:3,mv:1.0,proj:'spore'},
 mushroom_blue:{ko:'푸른 버섯',hp:95,atk:12,def:2,aspd:1.4,rng:3,mv:1.0,proj:'frost'},
 mushroom_purple:{ko:'보라 버섯',hp:100,atk:13,def:2,aspd:1.4,rng:3,mv:1.0,proj:'dark'},
 eye:{ko:'떠다니는 눈',hp:85,atk:14,def:1,aspd:1.3,rng:4,mv:1.4,proj:'orb',fly:1},
 ghost:{ko:'유령',hp:95,atk:13,def:1,aspd:1.2,rng:3.5,mv:1.5,proj:'dark',fly:1},
 mage:{ko:'마법사',hp:120,atk:19,def:2,aspd:1.4,rng:4.5,mv:1.3,proj:'fire'},
 mage_frost:{ko:'서리 마법사',hp:120,atk:19,def:2,aspd:1.4,rng:4.5,mv:1.3,proj:'frost'},
 knight:{ko:'타락 기사',hp:230,atk:16,def:12,aspd:1.1,rng:1.5,mv:1.4},
 mimic:{ko:'미믹',hp:170,atk:16,def:6,aspd:1.0,rng:1.5,mv:1.6},
 golem:{ko:'골렘',hp:380,atk:21,def:14,aspd:1.5,rng:1.5,mv:0.9},
 // 보스급
 mimic_gold:{ko:'황금 미믹',hp:260,atk:18,def:8,aspd:1.0,rng:1.5,mv:1.6},
 golem_magma:{ko:'용암 골렘',hp:420,atk:24,def:14,aspd:1.5,rng:1.5,mv:0.9},
 orc_chieftain:{ko:'오크 족장',hp:300,atk:22,def:8,aspd:1.1,rng:1.5,mv:1.5},
 dark_knight:{ko:'흑기사',hp:320,atk:23,def:12,aspd:1.0,rng:1.5,mv:1.6},
 trex:{ko:'티라노',hp:380,atk:26,def:8,aspd:1.3,rng:1.8,mv:1.5,tr:['enrage']},
};
// 지역 14개. pool: 일반 적, boss: 8번째 스테이지 보스
export const REGIONS = [
 {ko:'시작의 초원',   pool:['rat','slime_green','goblin','mushroom_red'], boss:['orc_chieftain',1.0], th:{top:'#5d9a4a',alt:'#68a654',l:'#3d6b34',r:'#2f5429',bg:['#9cd3e8','#d7efd0']}},
 {ko:'속삭이는 숲',   pool:['goblin','spider','mushroom_red','rat','bat'], boss:['hobgoblin',1.6], th:{top:'#3f7f4e',alt:'#478a56',l:'#285438',r:'#1f4430',bg:['#6fa38a','#b6d9b8']}},
 {ko:'붉은 모래 평원',pool:['scorpion','scorpion_red','rat','hobgoblin','bat','venom_spider','stalker'], boss:['trex',1.0], th:{top:'#cf9a5e',alt:'#d8a56a',l:'#94683a',r:'#7a5530',bg:['#f4c27a','#f7e0b0']}},
 {ko:'버섯 동굴',     pool:['mushroom_red','mushroom_blue','mushroom_purple','slime_purple','bat','necro_adept'], boss:['mushroom_purple',2.0], th:{top:'#6b5a8a',alt:'#75649a',l:'#45385e',r:'#372d4c',bg:['#2f2548','#5b4a78']}},
 {ko:'얼어붙은 호수', pool:['slime_blue','mage_frost','skeleton','bat','eye','mirror_mage','revenant'], boss:['mage_frost',1.8], th:{top:'#a9d6ea',alt:'#b8e0f0',l:'#6f9db4',r:'#5a8499',bg:['#a8d0ee','#eaf6ff']}},
 {ko:'잊힌 묘지',     pool:['skeleton','ghost','knight','bat','rat','revenant','shade','necro_adept'], boss:['dark_knight',1.2], th:{top:'#7c8590',alt:'#868f9a',l:'#4d535c',r:'#3d434b',bg:['#3a3f56','#77809a']}},
 {ko:'거미 둥지',     pool:['spider','spider','scorpion','bat','slime_purple','venom_spider','shade'], boss:['spider',2.4], th:{top:'#6b5b4b',alt:'#756453',l:'#443a2e',r:'#362e24',bg:['#2d2a2a','#59504a']}},
 {ko:'폐허의 성채',   pool:['knight','skeleton','orc','hobgoblin','mage','troll','iron_golem','ward_spirit'], boss:['golem',1.2], th:{top:'#9a8f7e',alt:'#a59a88',l:'#645c4f',r:'#514a40',bg:['#7a86a8','#c7c4bc']}},
 {ko:'용암 협곡',     pool:['slime_red','scorpion_red','golem_magma','mage','bat','orc','lava_slime','ogre','troll'], boss:['golem_magma',1.3], th:{top:'#7a4a3a',alt:'#865240',l:'#4a2a22',r:'#3a2019',bg:['#5a1c14','#d86a2c']}},
 {ko:'안개 늪',       pool:['slime_green','ghost','skeleton','eye','mushroom_blue','shade','ward_spirit','necro_adept'], boss:['ghost',2.4], th:{top:'#5b7a64',alt:'#648470',l:'#38503f',r:'#2c4032',bg:['#4c6a62','#9bb7a5']}},
 {ko:'수정 광산',     pool:['golem','mimic','slime_purple','orc','eye','mage','iron_golem','ogre','mirror_mage'], boss:['mimic_gold',1.6], th:{top:'#6a7fb0',alt:'#7489bc',l:'#43557f',r:'#344368',bg:['#202a52','#5f7bd0']}},
 {ko:'하늘 신전',     pool:['knight','mage','eye','ghost','golem','mage_frost','ward_spirit','troll','bone_lord'], boss:['knight',1.9], th:{top:'#d9d3b8',alt:'#e4ddc2',l:'#a39c80',r:'#8a8468',bg:['#8fc2f0','#fff3cf']}},
 {ko:'어둠의 회랑',   pool:['dark_knight','ghost','skeleton','mage','mimic','orc','bone_lord','shade','ogre'], boss:['dark_knight',1.5], th:{top:'#4a3f5a',alt:'#524665',l:'#2b2436',r:'#221c2b',bg:['#120d1c','#3a2a52']}},
 {ko:'운명의 심연',   pool:['dark_knight','golem_magma','trex','mage','ghost','mimic_gold','bone_lord','iron_golem','mirror_mage','ward_spirit'], boss:['trex',1.7], th:{top:'#3a3f6e',alt:'#444a7c',l:'#232748',r:'#1a1d38',bg:['#07071a','#2a1f5a']}},
];
REGIONS.forEach((r, i) => { r.th.i = i; });
export const STAGES_PER_REGION = 8;
export const MAX_LV = 99;
// 성장 공식
export const lvMult = (lv, g) => 1 + (g ?? 0.14) * (lv - 1); // g: 직업별 레벨 성장률(해금 조건에 쓰이는 하위 직업은 GROW_LOW)
export const GROW_LOW = globalThis.GROWLOW ?? 0.10, START_RATIO = globalThis.STARTR ?? 0.7;
export const lvCost = lv => Math.round(14 * Math.pow(lv, 1.4));
export const power = (r, s) => r * STAGES_PER_REGION + s;
export const ENEMY_HPX = globalThis.HPX ?? 1.15, ENEMY_ATX = globalThis.ATX ?? 1.10; // 12/3 07:15 사용자 요청: 전체 적 HP +15%, 공격력 +10%(현재 값 위에 곱)
export const R4X = globalThis.R4X ?? 1.10; // 12/3 10:02 사용자 승인: R4(p>=24) 이후 적 능력치(HP·공격) +10%
export const enemyMult = p => ENEMY_HPX * (p >= 24 ? R4X : 1) * (1 + 0.06 * p + 0.00012 * p * p) * (1 + (globalThis.DIFF ?? 0.1) * Math.min(1, (p + 4) / 24) * Math.max(0, 1 - p / 90)) * (1 + (globalThis.HPL ?? 0) * Math.max(0, Math.min(8, p - 103)) / 8); // 초중반 난이도 보정(19:57)
export const enemyAtkMult = p => enemyMult(p) / ENEMY_HPX * ENEMY_ATX * (1 + (globalThis.EA ?? 0.15) * ((p % 8) >= 2 && (p % 8) <= 5 ? 1 : 0) * Math.max(0, Math.min(1, (p - 6) / 6)) * Math.max(0, Math.min(1, (60 - p) / 20))) * (1 + (globalThis.LATE ?? 0.2) * Math.max(0, Math.min(31, p - 80)) / 31); // 후반 적 공격력 램프(22:25, p80→p111에서 0→LATE). HP에는 미적용
export const stageReward = (p, first, nW = 3) => { const K = globalThis.RWD ?? 1, w = Math.max(1, nW / 3), f = 1 - (0.03 + 0.25 * Math.min(1, p / 90)) * K; return Math.round((60 + 26 * p) * (first ? 2.2 - 0.1 * K : 1) * Math.pow(w, 1 - 0.2 * K) * f); }; // RWD=K: 오드 감소 강도(12/3 05:55 사용자 요청), 0=원래값
export const maxParty = cleared => Math.min(8, 4 + Math.floor(cleared / 14) + (cleared >= 8 ? 1 : 0));
// 공명 모으기 패시브(살아 있으면 부대 공명 회복 +0.9/초): 설명에 표기. gather 플래그는 i18n 접미어 표시용
for (const c of CLASSES) if (['힐러', '알케미스트', '클레릭', '프리스트'].includes(c.ko)) c.sk.gather = 1;

// 스탯 파생 (원작식): 물리 직업은 Att, 마법/치유/지원 직업은 Mag를 주 공격력으로 사용. M-Def 상한 95%.
export const MAG_ROLES = new Set(['마법', '치유', '지원']);
export const MAG_PROJ = new Set(['fire', 'frost', 'dark', 'orb', 'bolt', 'spore']);
export const DEF_CAP = 0.95;
const SPEED_BY_ROLE = { '암살': 1.3, '원거리': 1.0, '근접': 1.0, '전열': 0.85, '마법': 0.95, '치유': 1.0, '지원': 0.95 };
export function derive(def, m, lv, enemy) {
  const isMag = enemy ? (MAG_PROJ.has(def.proj) && def.rng > 2.5) : MAG_ROLES.has(def.role);
  const base = def.atk * m, d = def.def * (1 + (enemy ? 0.03 : 0.04) * (lv - 1));
  const speed = enemy ? (def.mv >= 2 ? 1.15 : 1.0) : (SPEED_BY_ROLE[def.role] || 1);
  const crit = def.crit ?? (def.role === '암살' ? 0.2 : def.id === 'uf-archer' ? 0.25 : 0.08);
  return { isMag, atk: isMag ? base * 0.5 : base, mag: isMag ? base : base * 0.4, def: d, mdef: d * (isMag ? 1.3 : 0.6) + (def.role === '치유' || def.role === '지원' ? 2 : 0), speed, crit };
}
// 글로벌 쿨타임: 같은 그룹의 대형 스킬은 한 부대에서 동시에(2.5초 내) 연속 시전할 수 없음
export const GCD_GROUPS = { '화염 폭풍': 'bigA', '포격': 'bigA', '성광': 'bigA', '연쇄 번개': 'bigA', '저격': 'bigA', '해골 소환': 'sum', '정령 소환': 'sum', '수호의 빛': 'sup', '가호': 'sup', '축복': 'sup', '왕의 호령': 'sup', '메테오': 'bigA', '신의 은총': 'sup' };
export const GCD_TIME = 2.5;
for (const c of CLASSES) if (GCD_GROUPS[c.sk.n]) c.sk.g = GCD_GROUPS[c.sk.n];
// 전직 해금 조건 (원작 클래스별 필요 레벨, 출처: steamah.com 해금 레벨표). 이 게임의 최대 레벨(99)에 맞춰 절반(올림)으로 환산.
// 원작의 "힐러로 시작하지 않은 경우" 추가 조건(솔져 10, 아처 8, 시프 8)은 힐러 기본 지급이라 제외.
export const REQ_SCALE = 0.5;
const U = {
  '시프': { '솔져': 6, '아처': 6 }, '스카우트': { '아처': 15 }, '워리어': { '솔져': 25 }, '나이트': { '워리어': 32, '솔져': 60 },
  '스나이퍼': { '아처': 30, '스카우트': 20 }, '닌자': { '시프': 20, '스카우트': 16, '솔져': 6, '아처': 15 }, '힐러': { '솔져': 10, '아처': 8, '시프': 8 },
  '소서러': { '힐러': 13 }, '알케미스트': { '힐러': 52 }, '클레릭': { '힐러': 90, '알케미스트': 35 }, '네크로맨서': { '소서러': 85, '힐러': 13 },
  '템플나이트': { '솔져': 112, '워리어': 54, '나이트': 25, '힐러': 45 }, '캐노니어': { '아처': 50, '스카우트': 50, '스나이퍼': 38 },
  '팔라딘': { '템플나이트': 34, '클레릭': 45, '힐러': 90, '알케미스트': 35, '솔져': 112, '워리어': 54, '나이트': 25 },
  '나이트메어': { '나이트': 54, '네크로맨서': 60, '소서러': 85, '솔져': 60, '워리어': 32, '힐러': 13 },
  '서머너': { '소서러': 115, '알케미스트': 72, '힐러': 52 }, '프리스트': { '힐러': 125, '알케미스트': 86, '클레릭': 75 },
  '섀도나이트': { '나이트메어': 156, '나이트': 54, '네크로맨서': 60, '소서러': 85, '힐러': 13, '솔져': 60, '워리어': 32 },
  '홀리나이트': { '클레릭': 95, '팔라딘': 42, '템플나이트': 34, '힐러': 90, '알케미스트': 35, '솔져': 112, '워리어': 54, '나이트': 25 },
  '마이스터': { '아처': 150, '스카우트': 120, '스나이퍼': 100, '캐노니어': 90 }, '어새신': { '시프': 95, '스카우트': 85, '닌자': 55, '솔져': 6, '아처': 15 },
  '위자드': { '힐러': 200, '소서러': 150, '알케미스트': 150, '클레릭': 120, '네크로맨서': 120, '서머너': 120, '프리스트': 100 },
  '로얄가드': { '솔져': 200, '워리어': 150, '나이트': 150, '템플나이트': 150, '나이트메어': 156, '팔라딘': 150, '섀도나이트': 100, '홀리나이트': 100, '클레릭': 95, '네크로맨서': 60, '소서러': 85, '알케미스트': 35, '힐러': 90, '아처': 8, '시프': 8 },
};
export const REQS = Object.fromEntries(Object.entries(U).map(([k, v]) => [k, Object.entries(v).map(([n, l]) => [n, Math.min(MAX_LV, Math.max(1, Math.ceil(l * REQ_SCALE)))])]));
// 12/3 08:35 (사용자 요청, 수치는 설계값/추정): 해금 조건에 쓰이는 하위 직업은 레벨 성장 완화, 해금 직업은 조건 레벨의 70%로 시작
const REQD = new Set(Object.values(REQS).flat().map(x => x[0]));
CLASSES.forEach(c => { c.g = REQD.has(c.ko) ? GROW_LOW : 0.14; });
export const startLv = c => { const rq = REQS[c.ko] || []; return rq.length ? Math.max(1, Math.round(START_RATIO * Math.max(...rq.map(x => x[1])))) : 1; };
// 직업당 두 번째 스킬 + 스킬 계승 (전직 조건에 포함된 하위 직업의 대표 스킬을 레벨 높은 순으로 최대 2개 물려받음)
const SK2 = {
 '솔져': { n:'어퍼컷', k:'stunaoe', m:1.4, r:1.0, stun:1.0, cd:9, fx:'pfx:melee-uppercut', d:'범위 140% 피해, 1초 기절' },
 '아처': { n:'관통 사격', k:'dmg', m:2.0, r:1.0, cd:7, fx:'pfx:impacts-bullet-impact', d:'범위 200% 피해' },
 '스카우트': { n:'다리 노리기', k:'stunaoe', m:1.2, r:0.5, stun:1.2, cd:9, fx:'pfx:impacts-hit-spark', d:'120% 피해, 1.2초 기절' },
 '시프': { n:'독 단검', k:'poison', m:0.5, r:0.5, ticks:5, cd:8, fx:'pfx:nature-poison-cloud', d:'대상 중독(5초간 틱 50%)' },
 '힐러': { n:'신속의 가호', k:'buff', stat:'aspd', v:0.25, dur:6, cd:14, fx:'pfx:holy-blessing', d:'아군 전체 공격 속도 +25% (6초)' },
 '워리어': { n:'전투 함성', k:'buff', stat:'atk', v:0.25, dur:6, cd:13, fx:'pfx:status-rage', d:'아군 전체 공격력 +25% (6초)' },
 '스나이퍼': { n:'급소 노리기', k:'exec', m:2.5, bonus:4.5, thr:0.3, cd:9, fx:'pfx:melee-scythe-reap', d:'체력 30% 이하 적에게 450% 피해' },
 '소서러': { n:'화염구', k:'dmg', m:2.6, r:0.8, cd:8, fx:'pfx:explosions-small-explosion', d:'범위 260% 피해' },
 '나이트': { n:'방패 밀치기', k:'stunaoe', m:1.2, r:1.2, stun:1.2, cd:9, fx:'pfx:impacts-blunt-hit', d:'범위 120% 피해, 1.2초 기절' },
 '닌자': { n:'그림자 베기', k:'dash', m:2.4, cd:7, fx:'pfx:arcane-blink-in', d:'적 뒤로 이동해 240% 피해' },
 '알케미스트': { n:'회복약', k:'healall', m:0.12, cd:10, fx:'pfx:holy-heal-aoe', d:'아군 전체 체력 12% 회복' },
 '템플나이트': { n:'신성 방벽', k:'shield', all:true, m:0.12, dur:6, cd:13, fx:'pfx:holy-divine-shield', d:'아군 전체 보호막(12%)' },
 '캐노니어': { n:'연발 포격', k:'multi', m:1.4, hits:3, cd:10, fx:'pfx:explosions-small-explosion', d:'적 3명 포격(각 140%)' },
 '네크로맨서': { n:'생명 흡수', k:'drain', m:2.0, cd:8, fx:'pfx:melee-scythe-reap', d:'200% 피해, 피해량만큼 회복' },
 '나이트메어': { n:'악몽의 일격', k:'stunaoe', m:1.8, r:1.3, stun:1.0, cd:10, fx:'pfx:melee-spin-slash', d:'범위 180% 피해, 1초 기절' },
 '어새신': { n:'암습', k:'dash', m:2.8, cd:9, fx:'pfx:arcane-blink-out', d:'적 뒤로 이동해 280% 피해' },
 '클레릭': { n:'응급 치료', k:'heal', m:0.6, cd:7, fx:'pfx:holy-heal', d:'가장 다친 아군 체력 60% 회복' },
 '팔라딘': { n:'정의의 심판', k:'dmg', m:2.2, r:1.3, cd:9, fx:'pfx:holy-holy-pillar', d:'범위 220% 피해' },
 '마이스터': { n:'지뢰 폭발', k:'dmg', m:2.4, r:1.6, cd:10, fx:'pfx:explosions-small-explosion', d:'넓은 범위 240% 피해' },
 '서머너': { n:'정령 폭주', k:'buff', stat:'atk', v:0.3, dur:8, cd:14, fx:'pfx:arcane-portal', d:'아군 전체 공격력 +30% (8초)' },
 '홀리나이트': { n:'신성한 방어', k:'shield', self:true, m:0.4, dur:6, cd:10, fx:'pfx:holy-divine-shield', d:'자신에게 최대 체력 40% 보호막' },
 '섀도나이트': { n:'그림자 습격', k:'dash', m:2.2, cd:8, fx:'pfx:arcane-blink-in', d:'적 뒤로 이동해 220% 피해' },
 '프리스트': { n:'대치유', k:'healall', m:0.25, cd:18, fx:'pfx:holy-heal-aoe', d:'아군 전체 체력 25% 회복' },
 '로얄가드': { n:'반격 태세', k:'taunt', r:3, dur:5, shield:0.3, cd:14, fx:'pfx:status-rage', d:'주변 적 5초 도발, 보호막 30%' },
 '위자드': { n:'번개 폭풍', k:'dmg', m:2.2, r:1.6, cd:8, fx:'pfx:lightning-zap-hit', d:'범위 220% 피해' },
};
const SK3 = {
 '솔져': { n:'탐색', k:'search', cd:14, ec:6, fx:'pfx:arcane-blink-in', d:'은신한 적을 모두 드러냄' },
 '아처': { n:'불화살', k:'dmg', m:1.8, r:1.0, cd:8, fx:'pfx:fire-fire-tornado', d:'범위 180% 피해' },
 '스카우트': { n:'멀티 샷', k:'multi', m:0.8, hits:5, cd:9, fx:'pfx:impacts-bullet-impact', d:'적 5회 연속 사격(각 80%)' },
 '시프': { n:'교란 작전', k:'debuff', stat:'atk', v:0.3, dur:6, r:2.5, cd:12, fx:'pfx:status-rage', d:'주변 적 공격력 -30% (6초)' },
 '힐러': { n:'공명 모으기', k:'gather', v:24, cd:12, ec:0, fx:'pfx:holy-blessing', d:'부대 공명 +24' },
 '워리어': { n:'분쇄', k:'debuff', stat:'def', v:0.3, dur:6, r:1.5, cd:11, fx:'pfx:melee-heavy-cleave', d:'주변 적 방어 -30% (6초)' },
 '스나이퍼': { n:'다리 저격', k:'debuff', stat:'aspd', v:0.4, dur:6, r:0.1, cd:10, fx:'pfx:impacts-bullet-impact', d:'대상 공격 속도 -40% (6초)' },
 '소서러': { n:'불 타일', k:'firetile', r:1.4, dur:6, cd:12, fx:'pfx:fire-fire-tornado', d:'6초간 타일 위 모두에게 피해(피아 구분 없음)' },
 '나이트': { n:'수호 태세', k:'taunt', r:3, dur:4, shield:0.25, cd:12, fx:'pfx:status-rage', d:'주변 적 4초 도발, 보호막 25%' },
 '닌자': { n:'연막탄', k:'debuff', stat:'atk', v:0.25, dur:5, r:2.0, cd:11, fx:'pfx:nature-poison-cloud', d:'주변 적 공격력 -25% (5초)' },
 '알케미스트': { n:'부식액', k:'debuff', stat:'def', v:0.35, dur:7, r:1.5, cd:11, fx:'pfx:nature-poison-cloud', d:'범위 적 방어 -35% (7초)' },
 '템플나이트': { n:'신성 갑옷', k:'buff', stat:'def', v:0.3, dur:6, cd:13, fx:'pfx:holy-blessing', d:'아군 전체 방어 +30% (6초)' },
 '캐노니어': { n:'지뢰', k:'mine', m:2.6, r:1.5, cd:10, fx:'pfx:explosions-small-explosion', d:'적 근처에 지뢰 설치, 밟으면 범위 260% 피해' },
 '네크로맨서': { n:'저주', k:'debuff', stat:'atk', v:0.3, dur:7, r:2.5, cd:12, fx:'pfx:arcane-magic-circle-cast', d:'범위 적 공격력 -30% (7초)' },
 '나이트메어': { n:'공포', k:'stunaoe', m:1.0, r:2.0, stun:1.5, cd:12, fx:'pfx:melee-scythe-reap', d:'범위 100% 피해, 1.5초 기절' },
 '어새신': { n:'독 칼날', k:'poison', m:0.7, r:0.6, ticks:6, cd:9, fx:'pfx:nature-poison-cloud', d:'대상 중독(6초간 틱 70%)' },
 '클레릭': { n:'기도', k:'shield', all:true, m:0.12, dur:7, cd:14, fx:'pfx:holy-divine-shield', d:'아군 전체 보호막(12%)' },
 '팔라딘': { n:'신의 방패', k:'shield', self:true, m:0.5, dur:7, cd:11, fx:'pfx:holy-divine-shield', d:'자신에게 최대 체력 50% 보호막' },
 '마이스터': { n:'지뢰밭', k:'mine', m:2.0, r:2.0, cd:11, fx:'pfx:explosions-small-explosion', d:'적 근처에 큰 지뢰 설치(범위 200%)' },
 '서머너': { n:'수호 정령', k:'summon', kind:'ghost', n_:2, dur:14, cd:16, fx:'pfx:arcane-portal', d:'정령 2기 소환(14초)' },
 '홀리나이트': { n:'빛의 폭발', k:'dmg', m:2.4, r:2.0, cd:10, fx:'pfx:holy-sunburst', d:'넓은 범위 240% 피해' },
 '섀도나이트': { n:'그림자 칼날', k:'multi', m:0.9, hits:4, near:true, cd:8, fx:'pfx:melee-dagger-flurry', d:'가까운 적 4연타(각 90%)' },
 '프리스트': { n:'신의 은총', k:'buff', stat:'def', v:0.3, atk2:0.2, dur:8, cd:15, fx:'pfx:holy-sunburst', d:'아군 전체 방어 +30%, 공격 +20% (8초)' },
 '로얄가드': { n:'제왕의 일격', k:'dmg', m:3.4, r:1.1, cd:11, fx:'pfx:melee-heavy-cleave', d:'범위 340% 피해' },
 '위자드': { n:'메테오', k:'dmg', m:3.6, r:2.2, cd:14, fx:'pfx:explosions-small-explosion', d:'넓은 범위 360% 피해' },
};
for (const c of CLASSES) { c.sk2 = SK2[c.ko]; c.sk3 = SK3[c.ko]; }
// 계승 스킬 목록 (own: 클래스, owned: {id:레벨})
export function skillsFor(c, owned) {
  const list = [c.sk, c.sk2, c.sk3].filter(Boolean); const rq = REQS[c.ko] || [];
  const inh = rq.map(([n]) => CLASSES.find(x => x.ko === n)).filter(x => x && owned && owned[x.id]).sort((a, b) => owned[b.id] - owned[a.id]).slice(0, 2);
  for (const x of inh) list.push({ ...x.sk, inh: x.ko });
  return list;
}
// 편성 용량(Ratio): 직업마다 소비량이 있고, 편성 합계가 부대 용량 이하여야 함 (원작 Ratio/capacity). 수치는 이 게임용 설계값(추정).
const R2 = ['나이트', '닌자', '소서러', '알케미스트', '스나이퍼', '클레릭', '네크로맨서', '캐노니어'], R3 = ['템플나이트', '팔라딘', '나이트메어', '서머너', '프리스트', '섀도나이트', '홀리나이트', '어새신', '마이스터'], R4 = ['위자드', '로얄가드'];
export const ratioOf = c => R4.includes(c.ko) ? 4 : R3.includes(c.ko) ? 3 : R2.includes(c.ko) ? 2 : 1;
export const capacity = cleared => Math.min(30, 6 + Math.floor(cleared * 0.5));
export const MAX_UNITS = 12;
// 적 도감 설명(눌러서 보기). 이 프로젝트용 창작 문구
export const LORE = {
  shade: '빛이 닿지 않는 곳에서 태어난 그림자. 모습이 흐려져 먼저 때리기 어렵다.', stalker: '들키지 않는 한 가장 약한 자를 노린다. 앞줄이 약하면 금세 뒤로 돌아온다.',
  ward_spirit: '오래된 유적을 지키는 영혼. 마법은 그냥 스쳐 지나간다.', mirror_mage: '주문을 거울로 되받아치는 마법사. 강한 마법일수록 아프게 돌아온다.',
  necro_adept: '쓰러진 자를 다시 일으키는 술사. 먼저 끊지 않으면 숫자가 끝없이 늘어난다.', revenant: '미련 때문에 쓰러지지 못한 망령. 한 번 더 일어선다.',
  troll: '상처가 금방 아무는 거구. 짧게 몰아쳐야 쓰러진다.', ogre: '느리지만 한 방이 무겁다. 거리를 유지하면 상대하기 쉽다.',
  venom_spider: '독니에 한 번 물리면 오래 시달린다. 치유사를 아껴 두자.', iron_golem: '쇠로 된 몸이라 칼날이 잘 들지 않는다. 마법이 효과적이다.',
  lava_slime: '용암에서 기어 나온 슬라임. 가까이 서 있으면 열기에 데인다.', bone_lord: '뼈 병사들을 거느린 군주. 부하를 먼저 정리하면 혼자 남는다.',
  rat: '굶주린 들쥐. 하나하나는 약하지만 떼로 몰려든다.', bat: '동굴 천장에서 쏟아지는 박쥐. 빠르게 날아다녀 궤적을 읽기 힘들다.',
  slime_green: '초원에 가장 흔한 슬라임. 첫 전투에서 만나는 반가운 상대.', slime_blue: '물가에 사는 푸른 슬라임. 겉보기보다 단단하다.',
  slime_red: '성질 급한 붉은 슬라임. 공격이 제법 아프다.', slime_purple: '독기를 머금은 보라 슬라임. 오래 끌면 불리하다.',
  goblin: '허름한 단검을 든 고블린. 숫자가 많을 때 위험하다.', hobgoblin: '고블린보다 덩치 큰 사촌. 무리를 이끈다.',
  orc: '거친 힘으로 밀어붙이는 오크 전사. 방어가 단단한 앞줄이 필요하다.', skeleton: '녹슨 검을 쥔 해골 병사. 지치는 법이 없다.',
  spider: '거미줄을 치는 사냥꾼. 움직임이 빠르다.', scorpion: '모래 속에 숨어 꼬리침을 노린다.',
  scorpion_red: '붉은 갑각 전갈. 일반 전갈보다 훨씬 독하다.', mushroom_red: '붉은 버섯 몬스터. 포자가 눈을 따갑게 한다.',
  mushroom_blue: '푸른 버섯 몬스터. 서늘한 기운을 뿜는다.', mushroom_purple: '보라 버섯 몬스터. 독 포자를 흩뿌린다.',
  eye: '떠다니는 눈알. 멀리서 마법을 쏜다. 먼저 접근해 끊자.', ghost: '미련을 남긴 영혼. 벽도 사람도 통과해 다가온다.',
  mage: '화염을 다루는 적 마법사. 체력이 약하니 빨리 잡자.', mage_frost: '냉기를 다루는 마법사. 느려지게 하는 것이 골칫거리.',
  knight: '갑옷으로 무장한 기사. 정면 승부는 오래 걸린다.', mimic: '보물 상자인 척하는 괴물. 열어 보면 후회한다.',
  golem: '돌로 빚은 골렘. 느리지만 쉽게 쓰러지지 않는다.', mimic_gold: '황금 상자로 변장한 상위 미믹. 보상은 짭짤하다는 소문.',
  golem_magma: '용암이 흐르는 골렘. 가까이 가는 것만으로 위험하다.', orc_chieftain: '오크 무리의 우두머리. 부하들의 사기를 올린다.',
  dark_knight: '어둠에 물든 기사. 검이 방패째 가른다는 말이 있다.', trex: '태고의 포식자. 이 앞에서는 전열이 얼마나 버티는가의 싸움이다.'
};
// 지역 소개(펼친 지역 상단). 이 프로젝트용 창작 문구
export const REGION_LORE = ['파편이 떨어진 밤, 가장 먼저 오드가 내린 초원. 모험의 첫걸음.', '나뭇잎이 속삭이듯 흔들리는 숲. 고블린 무리가 길목을 지킨다.', '붉은 모래바람이 부는 평원. 태고의 포식자가 어슬렁거린다.', '포자가 빛나는 지하 동굴. 버섯의 독기가 짙다.', '얼음 아래 무언가 잠든 호수. 냉기 마법이 감돈다.', '잊힌 이들이 잠든 묘지. 어둠에 물든 기사가 문을 지킨다.', '거미줄로 뒤덮인 둥지. 한 번 걸리면 빠져나오기 어렵다.', '무너진 성채의 폐허. 골렘이 옛 영광을 지킨다.', '용암이 흐르는 협곡. 열기 속에서 불의 골렘이 깨어난다.', '짙은 안개에 잠긴 늪. 영혼이 길을 잃고 떠돈다.', '수정이 빛나는 광산. 반짝이는 것이 전부 보물은 아니다.', '구름 위에 솟은 신전. 파편의 빛이 가장 가깝게 닿는다.', '빛이 닿지 않는 회랑. 어둠 속에서 검이 번뜩인다.', '모든 파편이 모이는 심연. 운명의 끝이 이곳에 있다.'];
