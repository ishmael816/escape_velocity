# 图像生成记录 · 第二宇宙速度：逃逸计划

日期：2026-10-09。工具：内置 image_gen；未使用 CLI 或外部图像服务。全部最终图片已复制到本目录，保留原始生成图。

三张图片已视觉检查：封面主标题、副标题及宣传语清楚；五只着人类服装的猴子从办公楼天台乘手造飞船起飞；卡牌四个标题与路线红/绿/黄/灰正确，风格和角色一致；盒面复用了同一主视觉。画面自动增加的墙面、杯子和纸张小字仅为插画细节，应在正式制作时另行审校。盒装图用于包装气质和视觉层级讨论，不证明盒体尺寸、卡牌比例、数量、骰子点数几何或收纳可生产性。

卡牌图特意未生成规则参数；正式规则文字和数值需使用可编辑排版增加。这些文件不是量产印刷稿。

## 01 · 平面封面

文件：`cover-concept-v1.png`。

新生成，无参考图。

完整提示词：

```text
Use case: illustration-story.
Asset type: premium Chinese tabletop board game front cover concept, flat square artwork with integrated title typography.
Primary request: Create the cover of 《第二宇宙速度：逃逸计划》. A group of anthropomorphic MONKEY office workers wearing human clothes, trapped in a corporate industrial office district, have pooled their earnings and skills to assemble a homemade spacecraft and launch from the roof of an office tower into a vast starry cosmos.
Scene: lower third a claustrophobic grey office district with rows of lit cubicle windows. A rooftop workbench with blueprints, spare metal, tools and a desktop keyboard. Center a clearly readable single handmade rocket spacecraft lifting off from the rooftop, patched from office and workshop parts but convincing as a spacecraft. Golden exhaust transforms into a beautiful curved comet trail toward deep indigo stars and a distant turquoise planet.
Characters: five distinctly recognizable charming macaque monkeys with visible expressive monkey faces, ears, fur and tails. One in a rolled-sleeve white shirt and loosened red tie piloting through a round cockpit; one in green hoodie and safety goggles closing an engine hatch; one in mustard jacket carrying the final fuel can onto a side platform; one in burgundy cardigan holding manuscript pages by the boarding hatch; one in grey suit swinging on a rope ladder, briefcase open scattering paperwork. All are safely attached to the same launching ship; no unrelated floating characters. Their expressions mix exhaustion, determination and delighted rebellion. Avoid human faces.
Style/medium: richly detailed hand-painted gouache editorial illustration meets 1960s retro science fiction paperback cover, subtle silkscreen grain, strong bold silhouettes, witty visual storytelling, beautiful adult boardgame illustration. Not photorealism or children's cartoon.
Composition: square flat FRONT COVER, no 3D box, no tabletop. Strong diagonal upward launch; warm golden ship and tail against cool grey buildings and deep cosmic indigo. Upper 22 percent relatively calm dark sky containing highly legible large warm ivory Chinese display lettering.
Text verbatim only: main title "第二宇宙速度"; smaller subtitle below "逃逸计划"; small bottom tagline "白天给公司画饼，晚上给自己造船。". Render Chinese exactly, custom bold cinematic poster lettering. No other text, publisher logo, badge, age rating or player count.
Constraints: office-clothed monkeys building and launching together from an office building are the central readable story; equal attention to agency, humor, camaraderie and hopeful cosmos. Avoid generic astronaut humans, militaristic weapons, dystopian gore, childish banana theme, existing franchise characters, watermarks. High quality square cover concept.
```

## 02 · 四条路线卡牌

文件：`card-concepts-v1.png`。

参考图：cover-concept-v1.png；参考角色、色彩和插画风格，生成新场景。

完整提示词：

```text
Use case: stylized-concept.
Asset type: four premium tabletop boardgame illustrated CARD CONCEPTS on one landscape presentation sheet.
Input image 1 is a STYLE AND CHARACTER REFERENCE, the cover of 《第二宇宙速度：逃逸计划》. Make new card artwork matching its charming expressive macaque office workers, warm hand-painted retro science-fiction editorial illustration, grainy aged ivory printing and cosmic navy. Do not reproduce the cover scene.
Composition: FOUR complete tall cards side by side in one neat horizontal row, equal scale, no overlapping, with ample gutters and visible rounded edges. Flat front-facing cards on quiet dark indigo background, no 3D camera distortion. Each card approximately width:height 1:2. Use a landscape wide aspect, excellent legibility. Each has colored title band, tiny activity subtitle, a large original scene in the middle 70%, and one short flavor sentence at bottom. This is an ART CONCEPT sheet: NO invented prices, resource numbers, durations, rules, charts, badges, or skill requirements. A simple route icon near top is enough. Text verbatim as listed below, correct Chinese.
Card 1: muted RED accent, fountain pen nib icon. Title "写出莎士比亚全集"; subtitle "独立出版"; bottom "无限猴子，有限工期。". Scene: burgundy cardigan monkey office author at an old keyboard under a golden desk lamp, proudly places the last manuscript onto a towering pile of beautifully bound books; tiny pages rise as stars, monkey exhausted but triumphant. Original literary illustration, no Shakespeare portrait necessary.
Card 2: forest GREEN accent, gear icon. Title "让电脑替我加班"; subtitle "自动化工具"; bottom "省下的时间，先别让老板知道。". Scene: green hoodie monkey in protective glasses has built a charming mechanical typing workstation with robotic arms pressing keyboards; monkey lounges beside it sipping coffee while looking at a small rocket blueprint. Mechanically legible construction, cozy witty workshop.
Card 3: warm OCHRE YELLOW accent, storefront icon. Title "从工牌到招牌"; subtitle "自有品牌"; bottom "这次，名字挂在自己的门上。". Scene: mustard jacket monkey entrepreneur happily hangs an ORIGINAL blank emblem sign above its small store, retired office ID badge left on countertop, shelves of handmade goods and rocket spare parts. Avoid any trademark or company logo.
Card 4: warm GREY accent, briefcase icon. Title "首席背锅官"; subtitle "交付负责人"; bottom "锅越来越大，工位还是原来的大小。". Scene: grey suited monkey office project lead with loosened tie heroically holding a comically enormous black cooking pot behind its shoulders amid a heap of project folders and a tiny office chair. Recognizable weary expression, sympathetic workplace satire, not ridicule.
Constraints: all characters clearly monkeys with fur, ears, muzzles and tails wearing human office clothes. Keep unified frame geometry and route color semantics. Mature richly crafted boardgame aesthetic, hopeful warm lighting, no childlike banana motifs, no photorealism, no franchise characters, no watermark. Exact four cards only. These are concepts rather than finalized playable components.
```

## 03 · 盒装展示

文件：`box-mockup-v1.png`。

参考图：cover-concept-v1.png、card-concepts-v1.png；转为实体产品展示。

完整提示词：

```text
Use case: product-mockup.
Asset type: premium physical tabletop boardgame packaging concept photograph/render, landscape.
Input Image 1: exact front cover artwork reference for box lid, keep its launch composition, five human-clothed macaque monkeys, indigo cosmic sky, golden exhaust and correct Chinese title.
Input Image 2: card artwork and frame style reference, use the matching red, green, yellow and grey monkey cards as display components.
Primary request: Create a beautiful believable high-end tabletop boardgame retail box mockup for "第二宇宙速度：逃逸计划", styled as a studio product photograph. One substantial square rigid cardboard game box resting closed in a three-quarter view on a dark warm wooden desk, front lid facing the camera enough to clearly read the cover. Exact lid art from Image 1 wraps only on the top face with correct box geometry, matte paper print, subtle spot varnish on golden comet trail. Dark navy sidewalls with small warm ivory Chinese title "第二宇宙速度：逃逸计划" and elegant thin golden orbital line. In front/right of the box, only four sample illustrated cards, one red, green, yellow, grey, arranged naturally with visible titles from Image 2. Few bronze money coins with original abstract star emblems, and ONE ordinary cream six-sided die, realistic square pips. This is a marketing beauty shot rather than a full set inventory: no boards, no manufactured player count or component quantity claims.
Composition: one hero box occupies around 65 percent frame, sample cards and coins occupy foreground; warm desk lamp pools golden light at one side, quiet indigo softly blurred night office background with a tiny distant constellation through a window. Refined warm/cool contrast, crisp matte paper edges, physically accurate scale and tabletop contact shadows. Adult retro sci-fi boardgame aesthetic.
Text: retain EXACT top title "第二宇宙速度", subtitle "逃逸计划", tagline "白天给公司画饼，晚上给自己造船。". Side title "第二宇宙速度：逃逸计划". Sample card names "写出莎士比亚全集", "让电脑替我加班", "从工牌到招牌", "首席背锅官". No publisher, barcode, fabricated award, price, age badge or logo. No new text.
Constraints: tangible printed cardboard and cards, original monkeys from references; don't replace them with humans or generic astronauts. Never merge cards into box, warp Chinese text, make shiny plastic packaging, invent franchise branding or add watermark. Landscape beautifully finished packaging concept, suitable for pitch and discussion, not a dieline.
```


