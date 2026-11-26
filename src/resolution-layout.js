// One scroll region per settlement. Primary decisions stay outside the scroller.
export function mountResolutionLayout(g){
 const panel=document.querySelector('.inline-resolution');
 document.body?.classList.toggle('has-resolution',!!panel);
 document.body?.classList.toggle('has-dialog',!!document.querySelector('.dialog-backdrop'));
 if(!panel)return;
 const title=panel.querySelector(':scope > h2')||document.createElement('h2');
 if(!title.textContent)title.textContent=g.phase==='ended'?'工位之外 · 最终结果':`第 ${g.week} 周 · 周末复盘`;
 const head=document.createElement('header');head.className='resolution-heading';head.append(title);
 const body=document.createElement('div');body.className='resolution-body';
 while(panel.firstChild)body.append(panel.firstChild);
 const foot=document.createElement('footer');foot.className='resolution-actions';
 const actions=body.querySelectorAll('[data-action="next-week"],[data-action="escape"],[data-action="stay"],[data-action="settings"],[data-action="opp-marker"],[data-action="opp-activity-skip"],[data-action="opp-skip"],[data-action="opp-hire-skip"]');
 for(const button of actions){
  if(button.dataset.id!==undefined)button.textContent=g.players[Number(button.dataset.id)].name+' · '+button.textContent;
  foot.append(button);
 }
 if(!foot.children.length){const hint=document.createElement('span');hint.textContent='请在上方选择目标';foot.append(hint);}
 panel.append(head,body,foot);
}
