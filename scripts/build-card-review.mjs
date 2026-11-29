import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { spliceEvents } from '../src/public-commissions.js';
import { SPLICE_CARDS } from '../src/cards.js';
import { delivery } from '../src/splice-ui.js';

const root = new URL('../', import.meta.url);
const read = file => readFile(new URL(file, root), 'utf8');
const context = { spliceActivities: globalThis.spliceActivities };
const deck = runInNewContext(await read('designs/splice-print/deck.js') + '\nprintDeck', context);
const cards = deck.map(c => {
  const gameCard = SPLICE_CARDS.find(d => d.name === c.name);
  if (!gameCard) throw new Error('找不到牌号 ' + c.name);
  return { ...c, id: gameCard.id, group: c.tier === 1 ? 'Ⅰ级活动' : 'Ⅱ级交付' };
});
for (const [i, event] of spliceEvents.entries()) {
  const check = event.kind === 'inspection';
  cards.push({id: check ? 'check-' + (i + 1) : event.id, name: event.name,
    group: check ? '查岗' : '公共委托', pricePerBox: event.freightPrice, effect: event.text,
    delivery: delivery(event)});
}
if (new Set(cards.map(c => c.id)).size !== cards.length) throw new Error('重复牌号');
let html = await read('designs/card-review/index.html');
const css = await read('designs/card-review/style.css');
const script = (content) => '<script>\n' + content.replace(/<\/script/gi, '<\\/script') + '\n</script>';
const scripts = [script('const catalog = ' + JSON.stringify(cards) + ';')];
for (const file of ['src/marker-art.js', 'src/delivery-art.js', 'designs/splice-print/faces.js', 'designs/card-review/review.js']) {
  scripts.push(script(await read(file)));
}
html = html.replace('<!-- STYLE -->', () => '<style>' + css + '</style>').replace('<!-- APP -->', () => scripts.join('\n'));
const targets = process.argv.includes('--web')
  ? ['dist/card-review.html']
  : ['sites/card-review/dist/index.html', 'output/拼接卡牌物料/卡牌批注.html'];
for (const file of targets) {
  const url = new URL(file, root);
  await mkdir(new URL('./', url), { recursive: true });
  await writeFile(url, html);
  console.log(cards.length, fileURLToPath(url));
}
