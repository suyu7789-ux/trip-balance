window.PROTOTYPE_DATA = (() => {
  const timeline = {
    flightDirect: [
      { time: "07:10-08:00", type: "接驳估算", title: "北京市区 → 北京大兴机场", detail: "城市级估算 · 地铁 / 出租车", price: "¥25-70" },
      { time: "08:00-09:25", type: "候机", title: "建议提前到达", detail: "值机、安检与登机", price: "—" },
      { time: "09:25-12:15", type: "航班", title: "北京大兴 PKX → 瑞金 RWN", detail: "经济舱 · 模拟航班 TB101", price: "¥1,760" },
      { time: "12:15-13:25", type: "接驳估算", title: "瑞金机场 → 瑞金市区", detail: "城市级估算 · 巴士 / 出租车", price: "¥30-50" }
    ],
    railDirect: [
      { time: "06:05-06:40", type: "接驳估算", title: "北京市区 → 北京西站", detail: "城市级估算 · 地铁", price: "¥6-25" },
      { time: "06:40-07:18", type: "候车", title: "进站与候车", detail: "建议预留 38 分钟", price: "—" },
      { time: "07:18-19:06", type: "铁路", title: "北京西 → 瑞金", detail: "二等座 · 模拟车次 G9001", price: "¥606" },
      { time: "19:06-20:58", type: "接驳估算", title: "瑞金站 → 瑞金市区", detail: "城市级估算 · 公交 / 出租车", price: "¥12-30" }
    ],
    airRail: [
      { time: "06:30-07:15", type: "接驳估算", title: "北京市区 → 北京大兴机场", detail: "城市级估算", price: "¥25-70" },
      { time: "07:15-08:40", type: "候机", title: "建议提前到达", detail: "值机、安检与登机", price: "—" },
      { time: "08:40-11:25", type: "航班", title: "北京大兴 → 赣州黄金机场", detail: "经济舱 · 独立票第 1 段", price: "¥720" },
      { time: "11:25-12:20", type: "跨站", title: "赣州黄金机场 → 赣州西站", detail: "预计移动 45 分钟，另预留 10 分钟", price: "¥55-90" },
      { time: "12:20-13:28", type: "等待", title: "进站与候车", detail: "独立票缓冲 68 分钟", price: "—" },
      { time: "13:28-14:43", type: "铁路", title: "赣州西 → 瑞金", detail: "二等座 · 独立票第 2 段", price: "¥82" },
      { time: "14:43-15:35", type: "接驳估算", title: "瑞金站 → 瑞金市区", detail: "城市级估算", price: "¥12-30" }
    ],
    railTransfer: [
      { time: "06:20-06:55", type: "接驳估算", title: "北京市区 → 北京西站", detail: "城市级估算", price: "¥6-25" },
      { time: "06:55-07:32", type: "候车", title: "进站与候车", detail: "建议预留 37 分钟", price: "—" },
      { time: "07:32-15:58", type: "铁路", title: "北京西 → 南昌西", detail: "二等座 · 模拟车次 G9003", price: "¥512" },
      { time: "15:58-17:33", type: "同站换乘", title: "南昌西站内换乘", detail: "等待 95 分钟 · 两段独立出票", price: "—" },
      { time: "17:33-20:26", type: "铁路", title: "南昌西 → 瑞金", detail: "二等座 · 模拟车次 D9005", price: "¥146" },
      { time: "20:26-21:30", type: "接驳估算", title: "瑞金站 → 瑞金市区", detail: "城市级估算", price: "¥12-30" }
    ],
    nextDayFlight: [
      { time: "07:00-07:50", type: "接驳估算", title: "北京市区 → 北京大兴机场", detail: "城市级估算", price: "¥25-70" },
      { time: "07:50-09:10", type: "候机", title: "建议提前到达", detail: "值机、安检与登机", price: "—" },
      { time: "09:10-12:05", type: "航班", title: "北京大兴 → 瑞金", detail: "经济舱 · 次日模拟航班 TB103", price: "¥980" },
      { time: "12:05-13:20", type: "接驳估算", title: "瑞金机场 → 瑞金市区", detail: "城市级估算", price: "¥30-50" }
    ]
  };

  const routes = {
    "flight-direct": {
      id: "flight-direct", name: "直飞瑞金", mode: "飞机 + 接驳", modes: ["接驳", "飞机", "接驳"],
      priceMin: 1815, priceMax: 1880, confirmed: 1760, estimated: "¥55-120", excluded: "行李托运费（如需）",
      durationMinutes: 375, rideMinutes: 170, waitMinutes: 135, departure: "2026-08-18 07:10", arrival: "2026-08-18 13:25",
      transfers: 0, transferText: "0 次交通换乘", seat: "经济舱", availability: "当前有票", comfort: "舒适",
      risk: "低", riskRank: 1, riskReasons: ["单一主交通段", "接驳时间按城市级估算"],
      independent: false, crossStation: false, stale: false, incomplete: false,
      tags: ["最快", "最舒适"], reason: "比铁路节省 7 小时 25 分，但多支出约 ¥1,190。",
      sources: "模拟航空源、模拟地图", updatedAt: "2026-07-15 14:30", timeline: timeline.flightDirect
    },
    "rail-direct": {
      id: "rail-direct", name: "铁路直达", mode: "铁路 + 接驳", modes: ["接驳", "铁路", "接驳"],
      priceMin: 624, priceMax: 661, confirmed: 606, estimated: "¥18-55", excluded: "餐食",
      durationMinutes: 893, rideMinutes: 708, waitMinutes: 38, departure: "2026-08-18 06:05", arrival: "2026-08-18 20:58",
      transfers: 0, transferText: "0 次交通换乘", seat: "二等座", availability: "余票充足", comfort: "良好",
      risk: "低", riskRank: 1, riskReasons: ["无需换乘", "到站接驳为估算"],
      independent: false, crossStation: false, stale: false, incomplete: false,
      tags: ["最省钱", "最稳妥"], reason: "比直飞便宜约 ¥1,190；无需换乘，但多耗时 8 小时 38 分。",
      sources: "模拟铁路源、模拟地图", updatedAt: "2026-07-15 14:31", timeline: timeline.railDirect
    },
    "air-rail": {
      id: "air-rail", name: "赣州空铁组合", mode: "飞机 + 跨站 + 铁路", modes: ["接驳", "飞机", "跨站", "铁路", "接驳"],
      priceMin: 894, priceMax: 992, confirmed: 802, estimated: "¥92-190", excluded: "航班托运行李费（如需）",
      durationMinutes: 545, rideMinutes: 240, waitMinutes: 153, departure: "2026-08-18 06:30", arrival: "2026-08-18 15:35",
      transfers: 1, transferText: "1 次换乘 · 赣州跨站", seat: "经济舱 / 二等座", availability: "两段当前有票", comfort: "良好",
      risk: "中", riskRank: 2, riskReasons: ["赣州机场到赣州西站跨站", "两段独立购票，无联程保障"],
      independent: true, crossStation: true, stale: false, incomplete: false,
      tags: ["性价比最佳"], reason: "比直飞便宜约 ¥888，只多 2 小时 50 分；需跨站且为独立票。",
      sources: "模拟航空源、模拟铁路源、模拟地图", updatedAt: "2026-07-15 14:32", timeline: timeline.airRail
    },
    "rail-transfer": {
      id: "rail-transfer", name: "南昌铁路换乘", mode: "铁路 + 同站换乘", modes: ["接驳", "铁路", "同站", "铁路", "接驳"],
      priceMin: 676, priceMax: 713, confirmed: 658, estimated: "¥18-55", excluded: "餐食",
      durationMinutes: 910, rideMinutes: 679, waitMinutes: 132, departure: "2026-08-18 06:20", arrival: "2026-08-18 21:30",
      transfers: 1, transferText: "1 次换乘 · 南昌西同站", seat: "二等座 / 二等座", availability: "两段当前有票", comfort: "一般",
      risk: "中", riskRank: 2, riskReasons: ["两段独立出票", "同站换乘缓冲 95 分钟"],
      independent: true, crossStation: false, stale: false, incomplete: false,
      tags: ["最省钱"], reason: "直达无票时可执行；南昌西同站等待 95 分钟，两段需分别确认。",
      sources: "模拟铁路源、模拟地图", updatedAt: "2026-07-15 14:34", timeline: timeline.railTransfer
    },
    "nextday-flight": {
      id: "nextday-flight", name: "次日直飞", mode: "飞机 + 接驳", modes: ["接驳", "飞机", "接驳"],
      priceMin: 1035, priceMax: 1100, confirmed: 980, estimated: "¥55-120", excluded: "行李托运费（如需）",
      durationMinutes: 380, rideMinutes: 175, waitMinutes: 130, departure: "2026-08-19 07:00", arrival: "2026-08-19 13:20",
      transfers: 0, transferText: "0 次交通换乘", seat: "经济舱", availability: "价格待刷新", comfort: "舒适",
      risk: "中", riskRank: 2, riskReasons: ["报价已超过模拟缓存时限", "实际出发日期为次日"],
      independent: false, crossStation: false, stale: true, incomplete: false,
      tags: ["最快", "性价比最佳", "最舒适"], reason: "改到 8 月 19 日比原日直飞便宜约 ¥780，到达时间顺延 23 小时 55 分。",
      sources: "模拟航空缓存、模拟地图", updatedAt: "2026-07-15 12:00", timeline: timeline.nextDayFlight
    },
    "risky-independent": {
      id: "risky-independent", name: "低价独立票组合", mode: "飞机 + 跨站 + 铁路", modes: ["接驳", "飞机", "跨站", "铁路", "接驳"],
      priceMin: 820, priceMax: 910, confirmed: 738, estimated: "¥82-172", excluded: "前段延误后的改签损失",
      durationMinutes: 510, rideMinutes: 232, waitMinutes: 118, departure: "2026-08-18 06:15", arrival: "2026-08-18 14:45",
      transfers: 1, transferText: "1 次换乘 · 跨站", seat: "经济舱 / 二等座", availability: "两段少量余票", comfort: "一般",
      risk: "高", riskRank: 3, riskReasons: ["两段独立购买，前段延误不保障后段", "跨站后仅保留保守安全余量"],
      independent: true, crossStation: true, stale: false, incomplete: false,
      tags: [], reason: "比直飞便宜约 ¥970，但独立票和跨站使保障风险较高。",
      sources: "模拟航空源、模拟铁路源、模拟地图", updatedAt: "2026-07-15 14:35", timeline: timeline.airRail
    }
  };

  const scenarios = [
    { id: "SC-001", title: "普通日期，多种合理方案", short: "航空、铁路和空铁均可行", routes: ["flight-direct", "rail-direct", "air-rail"], excluded: 3, excludedReasons: ["2 条总时长超过 36 小时", "1 条被更优路线明显支配"] },
    { id: "SC-002", title: "旺季直飞显著涨价", short: "替代方案需解释省钱与风险", routes: ["flight-direct", "rail-direct", "air-rail"], excluded: 4, excludedReasons: ["2 条超过预算", "1 条换乘不足", "1 条座席不符合"] },
    { id: "SC-003", title: "弹性日期带来降价", short: "次日直飞进入代表性推荐", routes: ["nextday-flight", "rail-direct", "air-rail"], excluded: 2, forceFlex: "1", excludedReasons: ["1 条超过预算", "1 条到达时间过晚"] },
    { id: "SC-004", title: "直达无票，中转可行", short: "直达不进入当前可购推荐", routes: ["rail-transfer", "air-rail"], excluded: 4, warning: "直飞与铁路直达均无票，当前仅展示各段可售的中转路线。", excludedReasons: ["2 条直达无票", "1 条换乘不足", "1 条余票未知"] },
    { id: "SC-005", title: "只剩低质量座席", short: "禁止座席被硬约束过滤", routes: ["flight-direct", "air-rail"], excluded: 5, warning: "最低座席限制已生效：只剩无座的低价铁路未进入推荐。", excludedReasons: ["2 条仅剩无座", "2 条座席低于要求", "1 条超过预算"] },
    { id: "SC-006", title: "跨站换乘时间不足", short: "票面低价路线判定不可执行", routes: ["rail-direct", "flight-direct"], excluded: 5, warning: "最低价组合已过滤：跨站移动 55 分钟 + 安全余量 60 分钟，超过票面间隔 90 分钟。", excludedReasons: ["1 条跨站换乘时间不足", "2 条超过预算", "2 条被更优路线支配"] },
    { id: "SC-007", title: "独立票可行但高风险", short: "可候选，但不包装为低风险", routes: ["risky-independent", "rail-direct", "flight-direct"], excluded: 3, excludedReasons: ["1 条换乘不足", "1 条无票", "1 条总时长超限"] },
    { id: "SC-008", title: "数据不完整或全部无解", short: "供应商失败、未知余票与空状态", routes: [], excluded: 7, error: "航班数据源失败；铁路余票状态未知。当前无法生成满足硬约束的代表性路线。", excludedReasons: ["3 条余票未知", "2 条超过预算", "2 条违反最晚到达限制"], suggestions: ["预算提高到 ¥2,500", "日期前后浮动 1 天", "允许 1 次换乘"] }
  ];

  return { routes, scenarios };
})();
