const printDeck = [
  ...globalThis.spliceActivities,
  {"name": "深井联合班", "faction": "矿工", "tier": 2, "price": 4, "top": "", "bottom": "头盔", "effect": "获得金币2。", "materials": "结算矿工归档\n再结算任意归档", "fee": 3, "track": "星际信用", "points": 3},
  {"name": "矿山救援站", "faction": "矿工", "tier": 2, "price": 4, "top": "", "bottom": "", "effect": "本牌放有头盔时获得金币3，否则获得金币2。", "materials": "结算矿工归档\n弃在场歌者Ⅰ级牌", "fee": 3, "track": "精神健康", "points": 3},
  {"name": "井口互助社", "faction": "矿工", "tier": 2, "price": 4, "top": "", "bottom": "", "effect": "本牌放有头盔时获得金币3，否则获得金币2。", "materials": "结算矿工归档\n弃在场炉匠Ⅰ级牌", "fee": 3, "track": "精神健康", "points": 3},
  {"name": "矿区专栏签约", "faction": "歌者", "tier": 2, "price": 4, "top": "", "bottom": "", "effect": "获得金币2。", "materials": "结算歌者归档\n再结算任意归档", "fee": 3, "track": "精神健康", "points": 3},
  {"name": "坑口巡演", "faction": "歌者", "tier": 2, "price": 4, "top": "", "bottom": "货箱", "effect": "获得金币2，可用1灵感使在场牌推进1格。", "materials": "结算歌者归档\n弃在场掮客Ⅰ级牌", "fee": 3, "track": "星际信用", "points": 3},
  {"name": "矿脉歌会", "faction": "歌者", "tier": 2, "price": 5, "top": "", "bottom": "灵感", "effect": "获得金币2，可锁1张市场Ⅰ级待购。", "materials": "结算歌者归档\n再结算任意归档", "fee": 3, "track": "精神健康", "points": 3},
  {"name": "工棚剧场", "faction": "歌者", "tier": 2, "price": 4, "top": "", "bottom": "", "effect": "获得金币2，可用1灵感使在场牌推进1格。", "materials": "结算歌者归档\n弃任意在场Ⅰ级牌", "fee": 3, "track": "精神健康", "points": 2},
  {"name": "自费唱片", "faction": "歌者", "tier": 2, "price": 4, "top": "", "bottom": "", "effect": "获得金币2。", "materials": "结算歌者归档\n弃在场歌者Ⅰ级牌", "fee": 3, "track": "星际信用", "points": 3},
  {"name": "备件合作社", "faction": "炉匠", "tier": 2, "price": 4, "top": "", "bottom": "零件", "effect": "获得金币2，可给在场Ⅰ级牌装上1个零件。", "materials": "结算炉匠归档\n再结算任意归档", "fee": 3, "track": "星际信用", "points": 3},
  {"name": "炉前联营", "faction": "炉匠", "tier": 2, "price": 4, "top": "", "bottom": "", "effect": "获得金币2，可给在场Ⅰ级牌装上1个零件。", "materials": "结算炉匠归档\n弃任意在场Ⅰ级牌", "fee": 3, "track": "星际信用", "points": 2},
  {"name": "旧城修复队", "faction": "炉匠", "tier": 2, "price": 4, "top": "", "bottom": "头盔", "effect": "获得金币2，可给在场Ⅰ级牌装上1个零件。", "materials": "结算炉匠归档\n弃在场矿工Ⅰ级牌", "fee": 3, "track": "精神健康", "points": 3},
  {"name": "公共工坊", "faction": "炉匠", "tier": 2, "price": 5, "top": "", "bottom": "", "effect": "获得金币2，可用手中Ⅰ级换下已执行的Ⅰ级。", "materials": "结算炉匠归档\n再结算任意归档", "fee": 3, "track": "精神健康", "points": 3},
  {"name": "星际集散站", "faction": "掮客", "tier": 2, "price": 5, "top": "", "bottom": "货箱", "effect": "获得金币2，可按行情卖货箱。", "materials": "结算掮客归档\n再结算任意归档", "fee": 3, "track": "星际信用", "points": 3},
  {"name": "码头夜市", "faction": "掮客", "tier": 2, "price": 4, "top": "", "bottom": "灵感", "effect": "获得金币2，可锁1张市场Ⅰ级待购。", "materials": "结算掮客归档\n弃任意在场Ⅰ级牌", "fee": 3, "track": "精神健康", "points": 2},
  {"name": "远航补给行", "faction": "掮客", "tier": 2, "price": 4, "top": "", "bottom": "", "effect": "获得金币2，可用手中Ⅰ级换下已执行的Ⅰ级。", "materials": "结算掮客归档\n弃在场炉匠Ⅰ级牌", "fee": 3, "track": "星际信用", "points": 3}
];
