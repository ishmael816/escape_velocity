import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import { Workbook, SpreadsheetFile } from '@oai/artifact-tool';
import design from '../../src/cardpool-data.js';
import { ROUTES, cardCopies } from '../../src/cards.js';

const root = 'E:/Projects/escape_velocity';
const outputDir = `${root}/outputs/01a115a9-8641-7702-bfe2-52ea21fb55e3`;
const previewDir = `${root}/tmp/card-review-v24.2`;
const outputPath = `${outputDir}/逃离工位-v0.24.2-卡牌数值审阅.xlsx`;
const commit = '0de4f785280d45645f96bea0db70f7f73edfc9c6';
assert.equal(design.version, '0.24.2');
assert.equal(design.cards.length, 32);
assert.equal(design.events.length, 7);
assert.equal(design.events.reduce((n, c) => n + c.copies, 0), 12);
const source = JSON.parse(await fs.readFile(`${root}/data/cardpool-v24.2.json`, 'utf8'));
assert.deepEqual(design.cards.map(c => c.id).sort(), source.cards.map(c => c.id).sort());

const routeOrder = ['W', 'A', 'B', 'C', 'S'];
const cards = [...design.cards].sort((a, b) => routeOrder.indexOf(a.route) - routeOrder.indexOf(b.route));
const routeColors = { W: '#E8EBEF', A: '#FCE8E5', B: '#E4F0E8', C: '#FFF0C7', S: '#E9E6F4' };
const special = c => {
  const effects = [];
  if (c.kind === 'growth') effects.push('完成后归档；同名牌不重复增加技能');
  if (c.professional) effects.push('仅工作白天；不被查停');
  if (c.parallel) effects.push('白天可与另一张4h牌叠放；夜间不可并行');
  if (c.permission === 'weekend') effects.push('每周推进1次；完成2次后移出日程，永久双休，基础理智+2');
  if (c.permission === 'protection') effects.push('下周起，每周首次行动前保护选定的一张工作白天4h活动牌');
  if (c.hireFee) effects.push(`选市场成长牌，支付${c.hireFee}＋原价，直接归档；不执行该牌效果`);
  if (c.opportunity) effects.push(`任选一堆看${c.opportunity.count}，原价买≤${c.opportunity.buyLimit}；下周可安排`);
  return effects.join('；') || '—';
};
const headers = ['编号', '卡牌', '流派', '时长(h)', '购价', '技能要求', '使用频次', '副业收入', '普通现金', '压力', '理智支持', '周维持费', '锁定本金', '执行费', '完成次数', '获得技能', '特殊效果', '2人份数', '3人份数', '4人份数'];
const rows = cards.map(c => [c.id, c.name, `${c.route} ${ROUTES[c.route].name}`, c.hours, c.price,
  c.requires || '—', c.kind === 'repeat' ? '每周重复' : c.progress > 1 ? '多周一次性' : '一次性',
  c.gain.profit || 0, (c.gain.cash || 0) + (c.gain.salary || 0), c.stress || 0, c.support || 0,
  c.upkeep || 0, c.capital || 0, c.cost.money || 0, c.kind === 'repeat' ? null : c.progress || 1,
  c.kind === 'growth' ? c.route : '—', special(c), ...[2, 3, 4].map(n => cardCopies(c, n))]);
for (const row of rows) for (const i of [3, 4, 7, 8, 9, 10, 11, 12, 13, 17, 18, 19]) assert.equal(typeof row[i], 'number');
for (const [index, n] of [2, 3, 4].entries()) assert.equal(rows.reduce((v, r) => v + r[17 + index], 0), [60, 92, 120][index]);

const wb = Workbook.create();
const activities = wb.worksheets.add('活动牌');
const events = wb.worksheets.add('事件牌');
function setup(sheet, lastCol, lastRow, widths, tabColor) {
  sheet.showGridLines = false;
  sheet.tabColor = tabColor;
  const all = sheet.getRange(`A1:${lastCol}${lastRow}`);
  all.format = { font: { name: 'Microsoft YaHei', size: 10, color: '#24313C' }, verticalAlignment: 'center', rowHeightPx: 38 };
  for (const [i, width] of widths.entries()) sheet.getRangeByIndexes(0, i, lastRow, 1).format.columnWidthPx = width;
  sheet.getRange(`A1:${lastCol}1`).format.rowHeightPx = 14;
  sheet.getRange('A2').format = { font: { name: 'Microsoft YaHei', size: 16, bold: true, color: '#142C3B' }, rowHeightPx: 34 };
}
setup(activities, 'V', 41, [83, 153, 78, 70, 60, 80, 104, 76, 76, 58, 76, 76, 76, 62, 76, 76, 530, 76, 76, 76, 18, 280], '#B94540');
activities.getRange('A2').values = [['逃离工位｜卡牌数值审阅 · v0.24.2']];
activities.getRange('A3').values = [[`来源：src/cardpool-data.js、src/cards.js、src/engine.js｜发布提交 ${commit.slice(0, 7)}｜2026-10-12`]];
activities.getRange('A4').values = [['范围：32种活动牌（23种4h / 9种8h）。W 职场 · A 创作 · B 开发 · C 商业 · S 共享。']];
activities.getRange('A5').values = [['基准：开局现金8、理智3；每周工资3；逃离要求当周副业收入≥10、理智≥6。工资与普通现金不计入逃离收入。']];
activities.getRange('A6').values = [['理智支持与压力在日程中持续生效，不逐周累加；理智轨道0–10。4h夜间额外压力2，未计入卡牌压力列。']];
activities.getRange('A7').values = [['购价只付一次；锁定本金安排时锁定、撤回时返还；维持费每周支付，付不起则撤回手牌并撤销支持。']];
activities.getRange('A8').values = [['技能要求在安排时检查；WW/AA/BB/CC需两张不同名成长牌。收入和普通现金均为每次成功执行值；完成次数为空表示可重复。']];
activities.getRange('A3:T8').format.rowHeightPx = 26;
activities.getRange('A3:T8').format.font.color = '#586773';
activities.getRange('A9:T9').values = [headers];
activities.getRange('A10:T41').values = rows;
const activityTable = activities.tables.add('A9:T41', true, 'ActivityCardsReview');
activityTable.showFilterButton = true;
activities.getRange('A9:T9').format = { fill: '#233C4B', font: { name: 'Microsoft YaHei', size: 10, color: '#FFFFFF', bold: true }, rowHeightPx: 42, wrapText: true };
activities.getRange('D10:P41').format.horizontalAlignment = 'center';
activities.getRange('R10:T41').format.horizontalAlignment = 'center';
for (const col of ['D','E','H','I','J','K','L','M','N','O','R','S','T']) activities.getRange(`${col}10:${col}41`).setNumberFormat('0');
activities.getRange('Q10:Q41').format.wrapText = true;
activities.getRange('V9').values = [['审阅意见（可填写）']];
activities.getRange('V9:V41').format.fill = '#FFF7DF';
activities.getRange('V9').format.font.bold = true;
activities.getRange('V10:V41').format.wrapText = true;
for (const [i, c] of cards.entries()) {
  const row = i + 10;
  activities.getRange(`A${row}:C${row}`).format.fill = routeColors[c.route];
  if (c.professional || c.permission || c.hireFee || c.opportunity || c.parallel) activities.getRange(`A${row}:V${row}`).format.rowHeightPx = 56;
  if (!i || c.route !== cards[i - 1].route) activities.getRange(`A${row}:T${row}`).format.borders = { top: { style: 'thin', color: '#AEBCC5' } };
}
activities.freezePanes.freezeRows(9);
activities.freezePanes.freezeColumns(2);

setup(events, 'J', 14, [83, 180, 70, 90, 80, 130, 90, 640, 18, 280], '#233C4B');
events.getRange('A2').values = [['逃离工位｜事件牌 · v0.24.2']];
events.getRange('A3').values = [['来源：src/cardpool-data.js、src/cards.js、src/engine.js｜发布提交 0de4f78。7种事件，共12张，其中查岗8张。']];
events.getRange('A4').values = [['事件在日程阶段前公开；日程锁定后查岗掷骰。骰面1–6对应周一至周六，重复不重掷；查当天上午及下午。']];
events.getRange('A5').values = [['命中活动整张本周暂停、每张罚1（不按小时）；对应理智支持也失效。事件仅影响仍在职的玩家。']];
events.getRange('A3:H5').format.rowHeightPx = 28;
events.getRange('A3:H5').format.font.color = '#586773';
const eventHeaders = ['编号', '事件', '份数', '查岗骰数', '奖金', '占用时段', '临时双休', '效果'];
const eventRows = design.events.map(e => [e.id, e.name, e.copies, e.inspectionCount || 0, e.cash || 0,
  e.blocked ? `周日${e.blocked.slot === 'am' ? '上午' : '下午'}` : '—', e.temporaryWeekend ? '是' : '否',
  e.inspectionCount ? `掷${e.inspectionCount}次六面骰；命中当天上午、下午的活动暂停，每张罚1` : e.blocked ? '本周该时段无法安排；8h跨占该时段的活动也不可安排' : e.temporaryWeekend ? '本周周六自由；不增加长期理智、不推进争取双休' : `周末现金+${e.cash}；不计副业收入`]);
events.getRange('A7:H7').values = [eventHeaders];
events.getRange('A8:H14').values = eventRows;
events.tables.add('A7:H14', true, 'EventCardsReview').showFilterButton = true;
events.getRange('A7:H7').format = { fill: '#233C4B', font: { name: 'Microsoft YaHei', size: 10, color: '#FFFFFF', bold: true }, wrapText: true, rowHeightPx: 42 };
events.getRange('C8:G14').format.horizontalAlignment = 'center';
events.getRange('C8:E14').setNumberFormat('0');
events.getRange('H8:H14').format.wrapText = true;
events.getRange('J7').values = [['审阅意见（可填写）']];
events.getRange('J7:J14').format.fill = '#FFF7DF';
events.getRange('J7').format.font.bold = true;
events.getRange('J8:J14').format.wrapText = true;
events.freezePanes.freezeRows(7);
events.freezePanes.freezeColumns(2);

wb.recalculate();
assert.deepEqual(activities.getRange('A10:T41').values, rows);
assert.deepEqual(events.getRange('A8:H14').values, eventRows);
console.log((await wb.inspect({ kind: 'match', searchTerm: '#REF!|#DIV/0!|#VALUE!|#NAME\\?|#NUM!', options: { useRegex: true, maxResults: 20 }, summary: '检查单元格错误', maxChars: 1200 })).ndjson);
console.log((await wb.inspect({ kind: 'region', sheetId: '活动牌', range: 'A18:P23', maxChars: 1600, tableMaxRows: 6, tableMaxCols: 16 })).ndjson);
await fs.mkdir(outputDir, { recursive: true });
const xlsx = await SpreadsheetFile.exportXlsx(wb);
await xlsx.save(outputPath);
for (const [sheetName, range, filename] of [
  ['活动牌', 'A1:P25', 'activities-values.png'],
  ['活动牌', 'Q9:V41', 'activities-effects.png'],
  ['事件牌', 'A1:J14', 'events.png'],
]) {
  const blob = await wb.render({ sheetName, range, scale: 1.4, format: 'png' });
  await fs.writeFile(`${previewDir}/${filename}`, new Uint8Array(await blob.arrayBuffer()));
}
console.log(JSON.stringify({ outputPath, version: design.version, activityTypes: rows.length, eventTypes: eventRows.length, activityCopies: [60, 92, 120], bytes: (await fs.stat(outputPath)).size }));
