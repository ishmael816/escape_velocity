// Stable storage keys stay internal; player-facing rules use names and counts.
export const ROUTES={
 W:{name:'履职',pool:'职场与信用',icon:'bag',family:'career'},
 A:{name:'创意',pool:'写作与创作',icon:'pen',family:'creative'},
 B:{name:'技术',pool:'开发与制作',icon:'layers',family:'technical'},
 C:{name:'商业',pool:'商业与经营',icon:'shop',family:'business'},
 S:{name:'共享',pool:'共享工具',icon:'layers',family:'shared'},
};
export function archiveText(pattern=''){
 return [...new Set(pattern)].map(r=>`${ROUTES[r]?.name||'未知流派'}归档 ×${[...pattern].filter(x=>x===r).length}`).join('、');
}
export function setArchiveCount(pattern,route,count){
 return Object.keys(ROUTES).filter(r=>r!=='S').map(r=>r.repeat(r===route?count:[...pattern].filter(x=>x===r).length)).join('');
}
