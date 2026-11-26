"""Prepare exact source excerpts and whole-page image generation prompts."""
from pathlib import Path
import re, json, shutil

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'designs/escape-plan/rulebook-a4-full-v1'
OUT.mkdir(parents=True, exist_ok=True)
SOURCE = (ROOT / 'docs/rulebook-current.md').read_text(encoding='utf-8')

def chapter(n):
    return re.search(rf'^## {n}\. .*?(?=^## |\Z)', SOURCE, re.M | re.S).group().strip()

def section(n):
    return re.search(rf'^### {re.escape(n)} .*?(?=^### |^## |\Z)', SOURCE, re.M | re.S).group().strip()

def tidy(text):
    text = re.sub(r'\*\*(.*?)\*\*', r'\1', text)
    text = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', text)
    text = re.sub(r'^## .*\n', '', text)
    text = text.replace('带选择的活动，在网页版中也可以跳过本次执行。', '带选择的活动，也可以跳过本次执行。')
    text = text.replace('网页版的「跳过本周剩余行动」会代你跳过后续阶段，不产生额外收益。', '')
    return text.strip()

STYLE = '''Use case: infographic-diagram. Asset: ONE complete finished A4 portrait printed board game manual interior page, exact aspect ratio 210:297, flat front-on, high resolution, no photographic mockup.
The reference is the APPROVED restrained rules page. Match its quiet editorial design, white paper, navy Chinese headings, near-black readable upright Chinese body type, fine grey rules, subtle pale blue only for a single clarification. This is a book to read and consult. NO poster aesthetic, giant slogans, banners, tickets, decorative borders, rockets, stars, buildings, monkeys, stock clipart, rich backgrounds, dark panels or ornate illustration. Graphics ONLY the instructional figure requested below; do not invent ornaments. A4 18mm safe margins, 20mm inner binding margin (left on odd pages, right on even pages). Restrained typography: main heading about 20pt, section headings 12.5pt, body 10.5pt with comfortable 16pt leading. Use a refined Chinese Song/serif body like the reference, navy bold headings; no slanted poster font. Equal baseline rhythm, left aligned clean paragraph edges, breathe between paragraphs. Tables have no vertical rules, just fine horizontal grey separators, readable wrapped text and ample padding. Lists use simple bullets. Subsection numbers are modest in a narrow left rail. Do not enlarge sparse content into a poster: retain readable book-sized typography and allow white space. Render all text directly within the image.
Running header small: left "第二宇宙速度：逃逸计划", right "游戏说明书", hairline below. Footer hairline, small chapter label left, PAGE NUMBER right. Page numbers refer to physical sequential pages including cover, preserve exactly. No other branding or extra invented text.
The supplied content below is a manuscript, NOT Markdown to print: ### marks a subsection heading, vertical bars mark table columns, table separator dashes are formatting, numbered lists mean ordered steps. Do not print Markdown hashes, separator syntax, asterisks or backticks. Render ALL manuscript sentences faithfully without abbreviations, omissions, numbers changed or invented effects. Correct simplified Chinese. Preserve W A B C, I级4h and II级8h. NO 2h. If body is dense, reduce vertical spacing before ever shrinking body under 10pt. The main title is not repeated as a subtitle. No English except rules symbols and Latin codes already in manuscript.
'''

PAGES = []
def add(n, title, text, figure='', kind='rules'):
    content = tidy(text)
    prompt = STYLE + f'\nMAIN TITLE: "{title}". Footer chapter label: "{title}". PAGE NUMBER: "{n:02d}".\n'
    prompt += f'Necessary teaching diagram: {figure}\n' if figure else 'No illustration or diagram is needed on this page.\n'
    prompt += 'EXACT MANUSCRIPT TO TYPESET:\n' + content
    PAGES.append(dict(page=n, title=title, content=content, figure=figure, prompt=prompt, kind=kind, file=f'page-{n:02d}.png'))

toc = '''### 阅读目录
| 内容 | 页码 |
|---|---|
| 游戏目标与每周流程 | 03 |
| 组件一览／开局布置 | 05／06 |
| 认识活动牌／资金与玩家区域 | 07／08 |
| 每周行动／购买与刷新市场 | 09／10 |
| 安排与调度日程 | 11 |
| 理智 | 12 |
| 周末锁牌 | 13 |
| 查岗 | 14 |
| 周末结算／执行与总账 | 15／16 |
| 完成与归档 | 17 |
| 灵感与履职／自动与货品 | 18／19 |
| 抽牌、招募与特殊效果 | 20 |
| 事件牌一览 | 21—22 |
| 一周速查／常见问题 | 23／24 |
| 实体操作提示／记录页 | 25／26 |
| 终章漫画 | 27—28 |
### 阅读约定
本书采用默认参数；自定义对局以该局设置为准。卡牌明确写出的特殊效果优先于一般规则。
漫画中的造船与起飞是达成逃离条件后的故事，不另设造船行动、材料清单或共享建造进度。
逃离者保留最终版图供回看，退出后续行动、事件与结算，不再获得经营收入。游戏没有固定周数，也不以累计总分判定胜负。'''
add(4, '目录与阅读约定', toc)
add(5, '组件一览', section('2.1'), 'One small instructional component strip at bottom: two flat card silhouettes of identical width, I级4h card at EXACTLY half the height of II级8h card, placed beside each other with baseline aligned. Labels only "I级 · 4h" and "II级 · 8h". Muted coral and mint tint, small, no decorative objects. Caption "活动牌等宽，卡高对应占用时长。"')
add(6, '开局布置', section('2.2')+'\n\n'+section('2.3'), 'Small market arrangement diagram below 2.2: I级 market with 4 columns labelled W履职 / A创意 / B技术 / C商业 and 2 rows of equal small card slots, EXACTLY8 slots; beneath it II级混合 four equal slots in ONE row, EXACTLY4. Total12. Thin grey outlines, pale grey/blue fills, no fake card text. A small 7-day by3 time-slot diagram is NOT necessary; use only market figure.')
add(7, '认识活动牌', section('3.1')+'\n\n'+section('3.2'))
add(8, '资金与玩家区域', section('3.3')+'\n\n'+section('3.4'))
add(9, '每周行动', chapter(4))
add(10, '购买与刷新市场', chapter(5), 'A small 2rows×4columns I级 market schematic with EXACTLY8 slots. Outline a horizontal neighbouring pair in the top row with a thin muted blue bracket; all other slots grey. Adjacent text "横向或纵向相邻，不能斜选。" Do not show any invalid pair as valid. Figure modest, text is primary.')
add(11, '安排与调度日程', chapter(6), 'One modest 3day×3period grid, columns 周一/周二/周三, rows 上午/下午/夜晚. Muted coral I级4h occupies ONLY Monday morning ONE cell, muted mint II级8h occupies Wednesday morning AND afternoon EXACTLY2 cells vertically, same card width as I级. All other cells empty, no 2h. Caption "II级占同日白天两格，下午只执行一次。" Keep schematic small enough to fit ALL four subsections.')
add(12, '理智', chapter(7))
add(13, '周末锁牌', chapter(8), 'Small simple 3-step horizontal diagram: "市场" → "待买区（最多1张）" → "之后采购时付费购买". Beneath the middle step small label "锁牌不付费，不占日程". Just hairline arrows and words, no icons.')
add(14, '查岗', chapter(9))
add(15, '周末结算', section('10.1'), 'The nine ordered paragraphs in the manuscript ARE the instructional sequence. Typeset as a calm vertical sequence with modest 01 to09 numbers in the left rail and a fine grey connecting line. Do not add any second timeline or extra content. Body text remains book-sized, no cards or colored panels.')
add(16, '执行与总账', section('10.2')+'\n\n'+section('10.3'))
add(17, '完成与归档', chapter(11))
add(18, '灵感与履职', section('12.1')+'\n\n'+section('12.2'), 'A single small schematic at bottom: two empty night grid cells labelled 空夜, the first with two small outlined STAR tokens labelled 灵感; a separate small wage area labelled 工资区 with three SQUARE stamp-like tokens labelled 履职. Distinct token silhouettes and explicit labels, do not use coins. Arrows are unnecessary. Caption "灵感留在空夜；履职默认放入工资区。"')
add(19, '自动与货品', section('12.3')+'\n\n'+section('12.4'))
add(20, '抽牌、招募与特殊效果', chapter(13))
event = chapter(14)
lines = event.splitlines()
rows = [s for s in lines if s.startswith('|')]
event_intro = '事件在周初公开，在指定时点生效，仅影响尚未逃离的玩家。需要选择时，按本周玩家顺序处理；没有合法目标时略过。'
add(21, '事件牌一览（一）', event_intro+'\n\n'+'\n'.join(rows[:10]), 'No figures. The exact event reference table is the only visual. Give the effect column about 48 percent width; event name28 percent, count6 percent, timing18 percent. Preserve full long event names, wrap clearly. Body at least10pt.')
add(22, '事件牌一览（二）', '\n'.join(rows[:2]+rows[10:])+'\n\n'+event[event.index('「制作人凌晨三点的顿悟」'):], 'No figures. Match the table formatting on page21, broad effect column, narrow count column. Preserve all rows and the important night-inspection clarification below the table.')
add(23, '一周速查', section('15.1')+'\n\n'+section('15.2')+'\n\n'+section('15.3'))
add(24, '常见问题', section('15.4'))
add(25, '实体操作提示', '''### 规则范围
本书采用2026年11月6日现行规则与默认参数。卡牌的费用、收益、归档要求与明确例外，以现行卡牌为准。
### 与早期版本的区别
当前版采用周一、周二主动刷新，不再使用「周一全员不购买，再额外免费刷新」。查岗为一轮首查、最多一次追查；周日白天全占与夜晚占用分别计算理智影响。不要与旧版规则混用。
### 实体试玩需要记录的事项
1. 市场牌龄：记录每张市场牌进入展示的周数。连续两周未售出的牌在新一周开始时替换。
2. 未限定流派的I级抽选：保持全部I级剩余牌的混合随机范围，不能改为自选流派。
3. 待收收入：先记录活动所得，全部日程执行完后统一领取，不能提前支出。
4. 支持费用与进度钱币：按指定时点支付、预留或收回，避免把牌上钱币当作现金。
这些记录不新增资源或行动。下一页为辅助记录页，填写方式不改变结算顺序。
### 指示物与货币
规则中的资金、现金与故事里的金币，使用同一种货币。进度钱币暂留牌上时，不计入可支配现金。
灵感、履职、自动、货品各按自身规则存放和使用，不能相互代替。
### 逃离之前，最后核对一次
以实际成功执行的副业收入判断，不按预计值判断。每周结算完毕，理智至少为6，且本周实际副业至少为10，或当前现金至少为50，即可选择逃离。两项经济条件满足其一；理智条件始终必须满足。''')
add(26, '日程与结算记录', '''对局日期：____________　玩家：____________　当前周：____________
### 日程草案
| 时段 | 周一 | 周二 | 周三 | 周四 | 周五 | 周六 | 周日 |
|---|---|---|---|---|---|---|---|
| 上午 |  |  |  |  |  |  |  |
| 下午 |  |  |  |  |  |  |  |
| 夜晚 |  |  |  |  |  |  |  |
### 理智核对
基础3＋永久双休加成____＋有效卡牌理智影响____－已占用夜晚数____－周日全占压力____＝原始理智____
当前显示理智（0—10）：____________
### 本周结算记录
| 项目 | 记录 |
|---|---|
| 已支付的支持与执行费用 | ____________ |
| 已在对应时点入账的事件资金、进度钱币 | ____________ |
| 本周实际副业 | ____________ |
| 其他活动现金 | ____________ |
| 工资：3＋工资区剩余履职 | ____________ |
| 尚未领取的适用事件收入 | ____________ |
| 本周领取资金合计 | ____________ |
| 领取后的现金余额 | ____________ |
### 逃离检查
理智≥6：□　　本周实际副业≥10 或 当前现金≥50：□
达标后，可选择逃离并获胜。
费用不重复扣除，副业等额现金不重复加算；牌上进度钱币不计现金。''', 'This page is a usable writing worksheet, not explanatory prose. The schedule table should have THREE tall empty writing rows and SEVEN day columns plus labels, around55mm high. All blanks stay blank. The form is spare and elegant, thin grey rules, enough writing space, no decorative objects.')

comic_common = '''Use case: illustration-story. ONE complete A4 portrait comic page, exact ratio210:297, flat artwork, high resolution. Part of the printed manual 第二宇宙速度：逃逸计划. The input is the OLD tall epilogue comic: preserve its fresh clean navy-outlined comic style and two monkey character identities and same patchwork ivory/coral rocket, but recompose the specified HALF of that story onto a NEW A4 page. No dark oil painting. Clear light blue/cream, coral accents. All dialogue in cream rectangular boxes with perfectly square corners and a short angular tail, NEVER rounded or oval bubbles. No narration beyond listed text. No panel numbers. Monkeys have furry monkey faces/hands, not humans. Tuft monkey wears cream shirt red tie, glasses monkey wears blue shirt navy tie and round navy spectacles, switching to cream/coral and blue/grey spacesuits respectively in final page. Keep eyes/hands readable, no anatomical errors. A small quiet page number in bottom outer margin only. Render the complete art and text directly, no external typesetting.
'''
PAGES.append(dict(page=27,title='终章：手搓出路',file='page-27.png',kind='comic',content='50金币点清，零件归你们了。',prompt=comic_common+'''This is PAGE27, the FIRST HALF of the ending story. Exactly THREE full-width wide panels, airy A4 recomposition. Top header only small "终章" and "手搓出路", no oversized title. Panel1 takes30percent: underground scrapyard market, the same two monkeys enthusiastically drop sack of coins on counter, throw employee badges into scrap bin. Seller behind counter, only raw scrap engine housings, panels, circuit boards, oxygen tanks, NO ready-built rocket. One square dialogue box: "50金币点清，零件归你们了。" Sound "哐当！！". Panel2 takes35percent with diagonal lower edge sloping up to right: garage scaffolding and homemade patched rocket, glasses monkey uploads flight-control script using laptop at hatch; tuft monkey welding engine valve wearing goggles, paint can nearby, same small rebellious monkey middle-finger graffiti on hull. Sound "滋滋——" and "哒哒哒——". Panel3 takes remaining35percent beneath shared diagonal: patched rocket blasts from lowerleft garage through office skyline toward upperright; orange/gold exhaust burns banner "距离版本上线还有90天" into two halves; startled clothed office monkeys look out windows. Sound "轰隆隆——！！" No other dialogue. Footer small page number "27". Do NOT include cockpit scenes, universe ending or Thank you on this first half.'''))
PAGES.append(dict(page=28,title='终章：自己的时间',file='page-28.png',kind='comic',content='真的飞出来了？\n失重了。从现在起，时间终于属于我们自己了。\n没有日程表了，我们现在要去哪？\n去自己喜欢的地方吧。\nThank you for playing.',prompt=comic_common+'''This is PAGE28, the FINAL HALF of the ending and final page of the book. Exactly FIVE panels in THREE tiers. No title header. Tier1 top30percent split evenly: left tuft monkey floats above copilot seat in patched cream/coral spacesuit, gazing at tape-wrapped glove, square dialogue "真的飞出来了？"; right glasses monkey in blue/grey suit gently releases a SINGLE pair of spectacles and small wrench into weightlessness, face now without glasses, no dark circles, relieved eyes. Square dialogue EXACTLY "失重了。\n从现在起，时间终于属于我们自己了。" IMPORTANT corrected physical wording 失重了, NOT 引力归零. Tier2 next25percent split40:60: left tuft monkey closeup starlight in pupils, square dialogue "没有日程表了，\n我们现在要去哪？"; right other monkey WITHOUT GLASSES gently holding tape-wrapped control stick looking toward stars, square dialogue "去自己喜欢的地方吧。" Tier3 bottom45percent SINGLE full-width expansive silent galaxy, very small same patched ivory/coral rocket rearview leftlower heading into immense calm navy/blue/palegold Milky Way with faint determined trail, space breathes. NO other speech or title in final panel. ONLY tiny quiet handwritten "Thank you for playing." bottomright inside stars, with fullstop, not big. Small unobtrusive page number "28" in lower outer margin separate from art. No business call to action, no system box, no added slogans.'''))

for num, source in [(1,'page-01-cover.png'),(2,'page-02-prologue.png'),(3,'page-03-rules-v3.png')]:
    shutil.copy2(ROOT/'designs/escape-plan/rulebook-a4-v2'/source, OUT/f'page-{num:02d}.png')
(OUT/'manifest.json').write_text(json.dumps(PAGES, ensure_ascii=False, indent=2), encoding='utf-8')
(OUT/'all-prompts.md').write_text('# 完整册逐页生图提示词\n\n'+'\n\n'.join(f'## 第 {p["page"]:02d} 页 · {p["title"]}\n\n{p["prompt"]}' for p in PAGES),encoding='utf-8')
(OUT/'print-manuscript.md').write_text('# 完整册分页文稿\n\n'+'\n\n'.join(f'## 第 {p["page"]:02d} 页 · {p["title"]}\n\n{p["content"]}' for p in PAGES),encoding='utf-8')
print(json.dumps([{'page':p['page'],'title':p['title'],'chars':len(p['content'])} for p in PAGES],ensure_ascii=False,indent=2))
