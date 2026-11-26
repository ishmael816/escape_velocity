import fs from 'node:fs';
const edit=(file,fn)=>fs.writeFileSync(file,fn(fs.readFileSync(file,'utf8')));
edit('src/engine.js',s=>s.replace("marketModel:'route-columns-v1'","marketModel:'mixed-II-v2'").replace("...MARKET_ROUTES.map(route=>({row:3,route,cards:[marketCell(g,route,3)].filter(Boolean)}))","...[0,1,2,3].map(route=>({row:3,route,cards:[marketCell(g,route,3)].filter(Boolean)}))").replace('.filter(x=>x.cards.length);const useful=', '.filter(x=>x.cards.length&&!refreshProtected(g,x.row,x.route));const useful='));
edit('src/minimal-ui.js',s=>{const start=s.indexOf('export function routeMarket('),end=s.indexOf('\n}',start)+2;return s.slice(0,start)+`export function routeMarket(g,p,can,selected){
 const choosing=g.marketRefresh?.player===p.id&&!p.bot;
 const cell=(c,row,slot)=>c?\`<div class="market-cell">\${miniCard(g,p,c,true,can,selected)}\${row===3&&E.refreshProtected(g,row,slot)?'<small class="market-protected">已保护 · 可购买</small>':choosing&&row===3?\`<button class="refresh-single" data-action="market-card" data-route="\${slot}">刷新这张</button>\`:''}</div>\`:'<div class="market-empty">牌源已用尽</div>';
 return \`<section class="simple-market"><div class="section-head"><h2>公共市场</h2><span>I 级按流派 · II 级混合</span></div>
 \${g.marketRefresh?\`<div class="market-refresh-choice" role="status">周一全员未购牌 · \${esc(g.players[g.marketRefresh.player].name)}可刷新一次。刷新后保护，其他玩家不能再次刷新。\${choosing?'<button data-action="market-keep">保留市场</button>':'等待选择。'}</div>\`:''}
 <div class="route-market-scroll"><div class="route-market-grid"><div class="market-row-label">I 级</div>\${E.MARKET_ROUTES.map(r=>\`<div class="route-market-title family-\${ROUTES[r].family}">\${icon(ROUTES[r].icon,18)} \${esc(ROUTES[r].name)}</div>\`).join('')}
 \${[0,1,2].map(row=>\`<div class="market-row-label"><span>I · \${row+1}</span>\${E.refreshProtected(g,row)?'<small>已保护</small>':choosing?\`<button data-action="market-row" data-row="\${row}">刷新</button>\`:''}</div>\${E.MARKET_ROUTES.map(r=>cell(E.marketCell(g,r,row),row,r)).join('')}\`).join('')}
 <div class="market-row-label"><span>II 级</span><small>混合牌堆</small></div>\${[0,1,2,3].map(slot=>cell(E.marketCell(g,slot,3),3,slot)).join('')}
 </div></div></section>\`;
}`+s.slice(end);});
edit('src/app.js',s=>s.replace("escape-velocity-game-v32-sanity","escape-velocity-game-v32-mixed-pool").replace(/function marketRefreshNotice\(\)\{[^\n]+/,`function marketRefreshNotice(){return 'I级四流派各3张；II级混合展示4张。周一全员首次行动均未购牌，按行动顺序各可刷新一行I级或一张II级。刷新后保护至下周，仍可购买。连续两周未售出的牌独立换新。';}`));
