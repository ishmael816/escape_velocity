# 完整卡面直接生图提示词

生成方式：内置 image_gen，直接生成全部插画、中文、符号和排版。最终图片仅复制原文件到项目，没有进行拼装、叠字或重排。

保留结果：`cards-direct-generated-v3.png`。它是视觉方向稿；模型多次生成仍未严格落实 1:2:4 的卡高，不能宣称为尺寸定稿。

## 初始提示词

用途：桌游《第二宇宙速度：逃逸计划》的完整卡牌平面设计展示图。必须由模型一次完成插画、中文文字、符号和完整卡面排版。这是成品卡面设计，不是插画素材、空白模板、线框图或网页界面。参考图只用于已认可的猴子角色和清新漫画美术气质，不照抄参考图的统一卡高。
美术方向：清新、明亮、有趣、精致的漫画桌游。可爱而有表情的棕色猴子穿人类衣服，在工区学习、经营、造飞船准备逃逸。淡奶油纸面、珊瑚红、薄荷绿、蜂蜜黄、浅灰蓝。轻盈漫画线条，温和日光，适度留白，插画和排版自然融合。标题有圆润有力的漫画黑体感。不要浓墨重彩，不要厚重大边框，不要后台数据表式彩色条条，不要科技HUD，不要写实，不要3D，不要摄影或透视样机。

画面：一张高品质完整设计展示图，四张卡从左到右独立并排，同宽，底部严格对齐，平整正视，无透视。背景是干净的淡奶油色。各卡之间有清楚的空隙。左起是2h短卡、4h中卡、8h长卡、4h支持卡。卡高必须严格为1:2:4:2。非常明确：8h卡是2h卡高度的四倍，4h卡是2h卡的两倍，不得画成四张等高的常规扑克。建议四卡统一宽336单位，高240/480/960/480单位，整幅图约1536×1152，卡底在1100，卡顶分别在860/620/140/620。比例准确比装饰重要。四张卡上的文字与符号都必须能看清，不允许省略信息。
最上方仅一行小标题“第二宇宙速度：逃逸计划”，不要说明段落，不要软件按钮，不要额外标尺。

卡面系统：极细圆角边线，暖白卡纸。牌名醒目；右上角小时数；路线只用一枚小色标与路线符号，不用整条大彩色表头。购买价格统一固定在最下方，明确写“购入”，与执行消耗隔开。编号只在底角小字出现一次。插画是主角，文字规则是清楚而轻巧的排版。2h使用横向左右构图（左边猴子，右边标题和数值）；4h上部是完整人物场景，下部紧凑排规则；8h是完整竖幅漫画场景，底部独立清楚列条件、消耗、收益，避免将规则散落在插画复杂区域。不要裁掉猴子的脸。
符号规则：资金=圆形钱币；灵感=灯泡；理智=脑形轮廓；压力=砝码；支持=心形脉冲线；本金=挂锁；创作技能=笔尖；职场=公文包；商业=小店招；归档=归档盒；时长=时钟。每一符号只能代表这一个概念。数值旁同时保留简短中文用途词，不能只凭图标猜测。不要香蕉代替钱，不要星星代替灵感，不要心形代替理智门槛。压力必须明确写“压力+1”，不能写作资源支付。技能四枚笔尖不是消耗，也不是四点灵感。

第一张，2h短卡：
牌名“先画个饼练练手”
身份“创作 · 成长”，时长“2h”
插画：穿珊瑚红衬衫的猴子坐在桌边画一个飞船速写，脸和手清楚可见，轻松幽默。
必须完整印出：
脑形图标“理智≥1”
灯泡图标“消耗 −1”
灯泡图标“获得 +2”
归档盒与笔尖图标“成功归档：创作技能+1”
底部钱币图标“购入 2”，角落编号“A01”
短卡不加副标题，不加风味句，不重复成长说明。

第二张，4h中卡：
牌名“最后三件，真的”
身份“商业 · 常驻”，时长“4h”
插画：穿黄衬衫的猴子在绿白遮阳棚的小店里开心招揽生意，身后一些商品箱和小小火箭模型；完整露出猴子的头、表情和动作，商店招牌留空，不要无意义伪文字。
必须完整印出：
砝码“压力+1”
条件：脑形“理智≥1”，挂锁“本金 3”
收益：钱币“副业+1”
骰子额外收益：“1–2：+0   3–4：+1   5–6：+2”
规则：“本金安排时锁定，撤回退还。”
底部钱币“购入 4”，编号“C06”

第三张，8h长卡：
牌名“写出莎士比亚全集”
身份“创作 · 高级 · 常驻”，时长“8h”
插画：穿珊瑚红衬衫、松开领带、头顶护目镜的猴子在打字机前，自豪地举起一本厚书，身旁是一座可笑的高书塔，纸页飘起，办公楼窗外是明亮蓝天与星星和一颗环形行星。这是最吸引人的主视觉，完整竖幅漫画，不做过度裁切。
必须完整印出：
砝码“压力+1”
条件：脑形“理智≥1”，并排四枚清楚的笔尖图标，旁边写“创作技能×4”
灯泡“消耗 −2”
钱币“副业+3”
条件加成：“本周留白夜晚≥5：副业额外+1。”
风味句小字“无限猴子，有限工期。”
底部钱币“购入 10”，编号“A10”

第四张，4h支持卡：
牌名“这不是你的错”
身份“职场 · 支持”，时长“4h”
插画：穿浅蓝衬衫的猴子在舒适的办公室椅子上放松，与穿米色西装的猴子咨询师交谈。旁边地板放着一口巨大黑锅，寓意终于不用背锅，暖阳、绿植、温柔幽默。所有人物都是猴子。
必须完整印出：
钱币“维持费 2 /周”
心形脉冲“支持 +3 理智”
规则：“查岗后、执行前付费。支持整周；撤回失效。”
失效条件：“查停、团建、同晚合计4h或缺钱：本周无支持，不扣维持费。”
底部钱币“购入 4”，编号“W13”

排版质量要求：四卡是一套统一的专业漫画桌游视觉语言。中文必须正确清晰，文案不能凭空改写数值，不额外造游戏规则。每卡只印一次时长、一次购买价。不要漏掉卡牌的信息。图标大小、线宽统一，消耗负号和收益正号明确。2h短卡即使紧凑也要合理排下所有内容。可以灵活调整插画占比以保证文字易读，但不能破坏严格的卡高比例。整张图就是用户可直接审美评估的完成稿。

## 第一轮：短卡与中卡构图修正

Edit this COMPLETE CARD DESIGN IMAGE using the image model itself. Produce complete finished cards, including all typography, illustrations and symbols. Crucial correction: current image has wrong card-height ratios. You MUST radically resize/recompose the first, second and fourth cards to meet these geometry constraints. Do not keep their current heights. Do not solve by merely labeling 2h/4h/8h or resizing their illustrations: change the entire outer card contours.

Exact layout on a flat landscape canvas: all four cards the SAME WIDTH, aligned on ONE bottom baseline.
Left-to-right outer card HEIGHTS = 240, 480, 960, 480.
Thus first card height = ONE QUARTER of third; second and fourth = ONE HALF of third.
Each card width = 336. First card therefore is a SHORT LANDSCAPE RECTANGLE, wider than tall. Second and fourth are moderately tall rectangles; third is very tall narrow card. The outer edges and the total physical height of each card must follow this; only third card is tall. Large empty background above the shorter cards is INTENTIONAL and desired, keep that empty space.
Example canvas1536x1152: baseline y1100. X starts 40,410,780,1150. Card tops y860,y620,y140,y620. Card widths336. Heights240,480,960,480. Top left in empty space may have a modest Chinese game title. These absolute positions describe card silhouettes, no numbers printed as a ruler. No perspective, no desk mockup, no software UI.

Recompose first short card completely as a compact LANDSCAPE design: small beautiful monkey sketching illustration fills LEFT 40%, all game text in RIGHT 60%, tiny name at top and unified bottom purchase strip. Do NOT leave portrait artwork stacked above rules. First card exact required Chinese text: “先画个饼练练手” / “创作·成长” / “2h” / brain “理智≥1” / bulb “消耗−1” / bulb “获得+2” / archive+nib “归档：创作技能+1” / coin “购入2” / tiny “A01”. Its illustration must be small enough to fit landscape contour.

Second 4h card: monkey shopkeeper horizontal scene above compact rules, image occupies about 40% of its 480-high contour. Required Chinese: “最后三件，真的” / “商业·常驻” / “4h” / weight “压力+1” / brain “理智≥1” / lock “本金3” / coin “副业+1” / dice “额外：1–2 +0；3–4 +1；5–6 +2” / “本金安排时锁定，撤回退还。” / coin “购入4” / “C06”.
Commercial route is soft honey yellow, NOT mint green. Mint is reserved for development route.

Third 8h card: preserve the lovely writer monkey and book tower illustration and all rules. This is the only tall card, height960. Required Chinese: “写出莎士比亚全集” / “创作·高级·常驻” / “8h” / weight “压力+1” / brain “理智≥1” / four nib icons “创作技能×4” / bulb “消耗−2” / coin “副业+3” / “本周留白夜晚≥5：副业额外+1。” / “无限猴子，有限工期。” / coin “购入10” / “A10”. Remove duplicate word消耗 in same row. Do NOT use a STAR icon for conditional money bonus: stars belong to illustration only; condition is text.

Fourth 4h support card: monkey counselor talking to office monkey, image about 40% of 480-high contour, compact readable complete rules below. Required Chinese: “这不是你的错” / “职场·支持” / “4h” / coin “维持费2/周” / pulse-heart “支持+3理智” / “查岗后、执行前付费。支持整周；撤回失效。” / “查停、团建、同晚合计4h或缺钱：本周无支持，不扣维持费。” / coin “购入4” / “W13”.
Keep accurate and distinct money/bulb/brain/weight/heart/nib/lock/archive symbols. No redundant extra labels. Light cream paper, fresh comic illustrations, charcoal friendly Chinese lettering, thin delicate rounded borders, coral writer/sunflower commercial/slate office accents. Less big colored rule blocks, more clean white/cream negative space, subtle separators. Entire output is final designed cards; no blank text placeholders.
Highest priority after accurate text: the OUTER FOUR CARD SHAPES MUST HAVE HEIGHT RATIO 1:2:4:2 and identical widths. Check their silhouettes before finishing.

## 保留版本使用的最后一轮提示词

Precise geometric edit to this finished board-game card design. KEEP the same beautiful illustrations, Chinese text, icons, colors, and semantic content. This is an IMAGE MODEL redesign, not external typesetting. Keep output canvas EXACTLY 1536 pixels wide by 1024 pixels high.

Fix only the outer card geometry and reflow contents to fit:
ALL FOUR cards width360 pixels, common bottom edge y1000.
Card1 A01: outer rectangle x24 to384; top y766; bottom y1000; HEIGHT234.
Card2 C06: outer rectangle x400 to760; top y532; bottom y1000; HEIGHT468.
Card3 A10: outer rectangle x776 to1136; top y64; bottom y1000; HEIGHT936.
Card4 W13: outer rectangle x1152 to1512; top y532; bottom y1000; HEIGHT468.
This is exact ratio234:468:936:468 = 1:2:4:2. Four widths identical. Round corners only minimally. No perspective, no extra backing rectangles. Top edges must be at the stated coordinates, not near the old coordinates. The C06 and W13 top edges must move DOWN from roughly y437 to y532: shorten each of those cards by 95 pixels. They need smaller headers (60px tall) and smaller scene illustrations (~140px high), then keep complete text in the remaining space. A01 top edge move DOWN from y743 to y766: slim its header and purchase strip; retain landscape illustration-left/text-right arrangement. A10 stays roughly the same height, with slightly slimmer width. Leave blank cream background above the shorter cards. The modest game title may occupy the blank upper-left region.

Preserve these exact rules without dropping:
A01 理智≥1；消耗灵感−1；获得灵感+2；归档：创作技能+1；购入2.
C06 压力+1；理智≥1；本金3；副业+1；掷骰额外1–2:+0、3–4:+1、5–6:+2；本金安排时锁定，撤回退还；购入4.
A10 压力+1；理智≥1；创作技能×4；消耗灵感−2；副业+3；本周留白夜晚≥5：副业额外+1；购入10.
W13 维持费2/周；支持+3理智；查岗后、执行前付费，支持整周，撤回失效；查停、团建、同晚合计4h或缺钱：无支持、不扣维持费；购入4.
Do not alter wording or add writing to art. Keep readable clean cream rules area, same fresh comic aesthetic. Highest priority is identical card widths and exact outline coordinates: the 4h cards are exactly half the 8h card height, the2h card exactly one quarter. This means visibly reducing the two middle-height cards, not increasing the first short card.

