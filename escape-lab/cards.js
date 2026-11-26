export const CARDS = [
 {id:'N1',name:'稳住节奏',left:'R',right:'R',top:['R',null,null,null],bottom:['R',null,null,null],life:'stay',slots:2,count:4,track:'sanity',play:0},
 {id:'N2',name:'并行计划',left:'Y',right:'Y',top:[null,'Y',null,null],bottom:[null,'Y',null,null],life:'stay',slots:2,count:4,track:'business',play:0},
 {id:'N3',name:'换个方向',left:'R',right:'Y',top:['R',null,null,null],bottom:[null,'R',null,null],life:'stay',slots:2,count:4,track:'business',play:0},
 {id:'N4',name:'重整步调',left:'Y',right:'R',top:[null,'Y',null,null],bottom:['Y',null,null,null],life:'stay',slots:2,count:4,track:'sanity',play:0},
 {id:'N5',name:'弹性安排',left:'R',right:'G',top:[null,'R',null,null],bottom:['R',null,null,null],life:'stay',slots:2,count:4,track:'choice',play:0},
 {id:'N6',name:'交错日程',left:'Y',right:'W',top:['Y',null,null,null],bottom:[null,'Y',null,null],life:'stay',slots:2,count:4,track:'choice',play:0},
 {id:'N7',name:'临时冲刺',left:'R',right:'Y',top:['R','Y',null,null],bottom:['R','Y',null,null],life:'once',slots:3,count:4,track:'both',play:1},
 {id:'N8',name:'借势出走',left:'Y',right:'R',top:['Y','R',null,null],bottom:['Y','R',null,null],life:'once',slots:3,count:4,track:'both',play:1},
 {id:'N9',name:'留点余地',left:'G',right:'G',top:[null,null,'G',null],bottom:[null,null,'G',null],life:'stay',slots:2,count:4,track:'sanity',play:0},
 {id:'N10',name:'自由时段',left:'W',right:'W',top:[null,null,null,'W'],bottom:[null,null,null,'W'],life:'stay',slots:2,count:4,track:'business',play:0},
 {id:'N11',name:'顺势换线',left:'G',right:'W',top:[null,null,'G',null],bottom:[null,null,null,'G'],life:'stay',slots:2,count:4,track:'business',play:0},
 {id:'N12',name:'重新留白',left:'W',right:'G',top:[null,null,null,'W'],bottom:[null,null,'W',null],life:'stay',slots:2,count:4,track:'sanity',play:0},
 {id:'N13',name:'回到主线',left:'G',right:'R',top:[null,null,null,'G'],bottom:[null,null,'G',null],life:'stay',slots:2,count:4,track:'choice',play:0},
 {id:'N14',name:'另开窗口',left:'W',right:'Y',top:[null,null,'W',null],bottom:[null,null,null,'W'],life:'stay',slots:2,count:4,track:'choice',play:0},
 {id:'N15',name:'趁势展开',left:'G',right:'W',top:[null,null,'G','W'],bottom:[null,null,'G','W'],life:'once',slots:3,count:4,track:'both',play:1},
 {id:'N16',name:'即兴出走',left:'W',right:'G',top:[null,null,'W','G'],bottom:[null,null,'W','G'],life:'once',slots:3,count:4,track:'both',play:1},
];
export const CARD=Object.fromEntries(CARDS.map(c=>[c.id,c]));
export const COLORS=['R','Y','G','W'];
export const colorName=x=>({R:'红',Y:'黄',G:'绿',W:'白'})[x]||'—';
export const colorInk=x=>({R:'#c84b47',Y:'#e8ba32',G:'#338263',W:'#ffffff'})[x];
export const colorText=x=>({R:'#a72e2b',Y:'#806000',G:'#216248',W:'#45535b'})[x];
export const trackName=x=>({sanity:'理智',business:'副业',choice:'任选一轨',both:'双轨平分'})[x];
export const valueAt=(col,amount)=>amount===2?Math.floor(col/2)+2:Math.floor((Math.floor(col/2)+2)/2);
export const vertical=(upper,lower)=>upper.bottom.reduce((n,c,i)=>n+Number(!!c&&c===lower.top[i]),0);

