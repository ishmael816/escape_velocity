# 图像生成记录 v2 · 清新漫画插画

日期：2026-10-09。工具：内置 image_gen，未使用 CLI。用户确认叙事意思到位，并要求更清新的漫画插画风格，弱化浓墨重彩。保留 v1 文件，三个新版独立保存。

## 视觉方向与检查

轻盈轮廓线、浅蓝天空、奶白飞船、薄荷绿、珊瑚红与柔黄色，简化阴影，减少厚重纹理。封面保留五只着人类衣服的猴子、天台造船、办公楼起飞与星海目的地；卡牌四个牌名、活动小标题和风味文案保持；包装使用奶白浅蓝侧边和自然日光展示。

已逐张视觉检查：中文主标题与副标题、四张牌名和路线颜色正确，角色场景一致，整体显著更明亮。画面仍有少量自动生成的道具小字与纹理；盒装的样品卡比例及骰子细节仅用于概念展示。正式规则参数、印刷规格和组件尺寸仍需准确排版制作。

## 01 · 封面

文件：`cover-concept-v2.png`。

编辑目标：cover-concept-v1.png；整体重绘画风，保留叙事与文字。

完整提示词：

```text
Use case: style-transfer.
Asset type: revised flat square Chinese boardgame cover illustration.
Input Image 1 is the EDIT TARGET and narrative reference. Preserve the game name, five monkey office workers in human clothing, the homemade spaceship launching diagonally from an office rooftop toward the stars, the office-to-freedom story and the hopeful humor. RADICALLY REDRAW the whole image in a fresh airy COMIC ILLUSTRATION style; do not simply lighten or recolor the existing rendering.
Desired drawing: clean fine dark blue-grey ink outlines, confident simple rounded shapes, flat pastel color fills, very restrained two-tone cel shadows, expressive readable cartoon macaque faces, compact simplified anatomy and visible tails, a contemporary indie comic/book illustration feel for adults. No realistic hair strokes, no dense painterly texture, no thick paint, no vintage sepia grain, no dramatic chiaroscuro, no glossy 3D. Charming workplace comedy.
Palette: warm paper white, very pale sky blue, muted mint, soft coral, butter yellow, light lavender. The sky and negative space stay LIGHT, not dark navy. Much of the picture should breathe with bright unpainted-looking space.
Composition: square flat front cover. Upper quarter clean pale sky for typography; central simple cream-colored homemade spaceship rising diagonally from a rooftop, mustard-yellow exhaust as a light sweeping ribbon rather than roaring fire. Just two or three simplified light-grey office blocks in lower third, sparse windows showing little monkey workers. At bottom a small rooftop desk with a blueprint, keyboard and mug; only a few necessary details, not clutter. Upper-right sky fades subtly from sky blue into pale lilac space with tiny simple stars and one mint planet, starry destination legible without a black background. About 35 percent of the image should feel open and quiet.
Five monkeys: white shirt and loosened coral tie pilot in round cockpit; green hoodie and goggles engineer fastening hatch; mustard jacket monkey carrying small fuel can near boarding platform; coral cardigan writer with papers; light grey suit monkey climbing ladder with briefcase. Characters friendly and lightly mischievous, excited to leave work; recognizable monkeys, not humans, not overly babyish mascots.
Text EXACT: large title "第二宇宙速度" in clean friendly bold dark slate-blue comic display lettering, neatly spaced; subtitle "逃逸计划" under it in a small simple task-label frame; at bottom small tagline "白天给公司画饼，晚上给自己造船。". All text must be legible and exact. No extra slogans, labels, logos, badges, watermark.
Primary success criterion: the same meaningful office-monkeys-building-a-spaceship narrative with a SIGNIFICANTLY lighter, fresher, simpler, airy comic art direction. Clean modern printed illustration, soft colors, crisp contours and engaging character expressions.
```

## 02 · 卡牌

文件：`card-concepts-v2.png`。

编辑目标：card-concepts-v1.png；画风参考：cover-concept-v2.png。

完整提示词：

```text
Use case: style-transfer.
Asset type: revised four-card boardgame art concept sheet.
Input Image 1 is the EDIT TARGET: original four card sheet. Preserve exactly the FOUR card names, subtitles, flavor sentences, route identities, tall card shape, left-to-right order and narrative meaning. Input Image 2 is the APPROVED NEW STYLE REFERENCE: light comic cover. Redraw card artwork and frames to match Image 2's fresh airy clean-line comic illustration; DO NOT inherit Image 1's dark painterly look.
Composition: four tall rounded cards side by side, equal size and ample gutters, flat orthographic front view, landscape sheet on an off-white or very pale sky-blue background. Each card approx width:height 1:2. Clean warm-white card stock, thin soft blue-grey outlines; pale colored title bands with dark readable Chinese lettering. Lots of breathing room and no aged grunge.
Style: fine confident ink contour, simple shapes, flat pastel fills, restrained cel shading, clear expressive cartoon monkey faces in human clothes, no photorealistic fur, no thick oil/gouache textures, no grain, no dramatic low-key illumination, no black backgrounds. Bright daylight and a few lavender stars or clouds through windows. Mature witty comic rather than babyish mascots.
Card 1 coral RED with pen nib icon: title EXACT "写出莎士比亚全集", subtitle "独立出版", footer "无限猴子，有限工期。". Coral-cardigan writer monkey at a simple keyboard, putting final manuscript on a playfully oversized pile of books. A few floating pages and small star doodles. Simplify the desk and backdrop, gentle smile of exhausted triumph.
Card 2 mint GREEN with gear icon: title "让电脑替我加班", subtitle "自动化工具", footer "省下的时间，先别让老板知道。". Green-hoodie monkey with goggles comfortably drinking coffee while one clever mechanical typing arm works at a keyboard; rocket blueprint casually on desk. Make the monkey and automation the unmistakable focal points, sparse simple lab.
Card 3 butter YELLOW with shop icon: title "从工牌到招牌", subtitle "自有品牌", footer "这次，名字挂在自己的门上。". Yellow-jacket monkey hangs a plain emblem shop sign on a small welcoming mint-and-white storefront; retired ID badge on counter. Few goods and one plant, relaxed daylight, clean open scene.
Card 4 light cool GREY with briefcase icon: title "首席背锅官", subtitle "交付负责人", footer "锅越来越大，工位还是原来的大小。". Grey-suited monkey with blue tie and weary amused face balances a comically huge dark grey cooking pot with TWO little project sticky notes behind its shoulders while sitting on a ridiculously tiny office chair. Pale office background with very few objects. Pot provides a strong graphic joke without dominating the image with darkness.
Text is verbatim and legible. Do not add any new lettering, price, duration, skill requirements, resource values or gameplay rules. The art should read lighter and simpler at a glance, with unified contemporary comic linework and pale coral/mint/yellow/grey route bands.
Constraints: preserve the four jokes, route meanings, clothed monkey anatomy and expressive tails. Original characters only, no logos or watermark.
```

## 03 · 盒装

文件：`box-mockup-v2.png`。

参考：cover-concept-v2.png、card-concepts-v2.png；生成新的日光产品展示。

完整提示词：

```text
Use case: product-mockup.
Asset type: revised fresh contemporary tabletop boardgame box packaging beauty shot, landscape.
Input Image 1 is the EXACT cover artwork reference, newly redrawn light pastel comic cover of 《第二宇宙速度：逃逸计划》. Reproduce its cover on the top of the box: light sky-blue and lavender sky, ivory spacecraft with five office-clothed cartoon monkeys, pale yellow exhaust, grey offices, exact Chinese typography. Input Image 2 is the EXACT matching four sample card art reference. These two images define the art and color style.
Create ONE substantial square rigid cardboard game box, closed, laid on a light birch wood tabletop in a bright airy studio lit by gentle window DAYLIGHT. Camera at an elevated three-quarter angle; top lid facing the viewer and highly legible. The packaging has warm-white and pale sky-blue sides, thin slate-blue orbital line, clean navy text. Matte smooth paper, no aged parchment, no gold foil, no navy night background. Side typography exactly "第二宇宙速度：逃逸计划". Top typography matches Image 1 exactly: "第二宇宙速度", "逃逸计划", tagline "白天给公司画饼，晚上给自己造船。".
Place FOUR matching cards to the right and foreground, tidy slightly fanned arrangement with no severe overlap, art from Image 2 (pastel coral, mint, butter yellow and light grey accents). Names exactly "写出莎士比亚全集", "让电脑替我加班", "从工牌到招牌", "首席背锅官". Few pale wooden coin tokens with simple star emblems and one cream standard six-sided die nearby. This is a small sample display, no gameplay boards or full component inventory.
Background is quiet off-white with a very subtle pale-mint area; natural soft shadows, bright clean product photography/render finish, plenty of negative space, one little out-of-focus green plant far in the background if needed. The illustrated PRINTED artwork is clean comic linework with pastel flat colors. The physical box and tabletop are convincingly material, realistic scale and contact shadows.
Constraints: preserve the bright comic reference artwork, character identity, correct game title and card names. Whole image must feel fresh, relaxed, airy and humorous. Avoid dark dramatic illumination, dense clutter, heavy sepia, painterly grit, shiny plastic, barcodes, publisher logos, awards, price, age/player-count labels, watermark. LANDSCAPE frame.
```


