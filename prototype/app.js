(() => {
  const { routes, scenarios } = window.PROTOTYPE_DATA;
  const state = {
    scenarioId: "SC-001",
    visibleRouteIds: [],
    compared: [],
    sort: "recommended",
    searchTimer: null,
    refreshedRoutes: new Set(),
    mobileCompareIndex: 0,
    hasResults: false
  };

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const scenarioSelect = $("#scenario");
  const searchForm = $("#search-form");
  const searchBand = $("#search");
  const progressBand = $("#search-progress");
  const resultsBand = $("#results");
  const compareView = $("#compare-view");
  const detailView = $("#detail-view");
  const routeList = $("#route-list");
  const statusMessages = $("#status-messages");
  const emptyState = $("#empty-state");
  const compareTray = $("#compare-tray");
  const toast = $("#toast");

  const progressLabels = ["查询铁路", "查询航班", "计算接驳", "组合并验证路线", "生成推荐"];

  function init() {
    scenarios.forEach((scenario) => {
      const option = document.createElement("option");
      option.value = scenario.id;
      option.textContent = `${scenario.id} · ${scenario.title}`;
      scenarioSelect.append(option);
    });
    bindEvents();
    updateConstraintSummary();
    renderProgress(0);
  }

  function bindEvents() {
    searchForm.addEventListener("submit", startSearch);
    $("#swap-locations").addEventListener("click", swapLocations);
    $("#cancel-search").addEventListener("click", cancelSearch);
    $("#modify-search").addEventListener("click", () => searchBand.scrollIntoView({ behavior: "smooth", block: "start" }));
    $("#sort-results").addEventListener("change", (event) => {
      state.sort = event.target.value;
      renderResults();
    });
    $("#open-compare").addEventListener("click", openCompare);
    $("#close-compare").addEventListener("click", closeSubView);
    $("#close-detail").addEventListener("click", closeSubView);
    $("#refresh-all").addEventListener("click", () => {
      state.refreshedRoutes.clear();
      showToast("模拟数据已重置为场景初始状态");
      if (state.hasResults) renderResults();
    });
    scenarioSelect.addEventListener("change", applyScenarioDefaults);
    searchForm.addEventListener("change", (event) => {
      updateConstraintSummary();
      if (state.hasResults && ["allow-independent", "allow-cross-station"].includes(event.target.id)) {
        state.compared = state.compared.filter((id) => getFilteredRouteIds().includes(id));
        renderResults();
      }
    });
    $("#confirm-dialog").addEventListener("close", () => {
      if ($("#confirm-dialog").returnValue === "confirm") showToast("原型未连接外部出票渠道");
    });
  }

  function getScenario() {
    return scenarios.find((scenario) => scenario.id === state.scenarioId) || scenarios[0];
  }

  function applyScenarioDefaults() {
    const scenario = scenarios.find((item) => item.id === scenarioSelect.value);
    if (scenario?.forceFlex) {
      const target = document.querySelector(`input[name="flexDays"][value="${scenario.forceFlex}"]`);
      if (target) target.checked = true;
    }
    if (scenario?.id === "SC-005") {
      $("#allow-standing").checked = false;
      $("#min-seat").value = "second";
    }
    if (scenario?.id === "SC-007") $("#allow-independent").checked = true;
    updateConstraintSummary();
  }

  function validateForm() {
    const origin = $("#origin");
    const destination = $("#destination");
    $$(".field.has-error").forEach((field) => field.classList.remove("has-error"));
    $("#origin-error").textContent = "";
    $("#destination-error").textContent = "";
    if (!origin.value.trim() || !destination.value.trim()) return false;
    if (origin.value.trim() === destination.value.trim()) {
      destination.closest(".field").classList.add("has-error");
      $("#destination-error").textContent = "出发地和目的地不能相同";
      destination.focus();
      return false;
    }
    return true;
  }

  function startSearch(event) {
    event.preventDefault();
    if (!validateForm()) return;
    clearTimeout(state.searchTimer);
    state.scenarioId = scenarioSelect.value;
    state.compared = [];
    state.hasResults = false;
    resultsBand.classList.add("is-hidden");
    compareView.classList.add("is-hidden");
    detailView.classList.add("is-hidden");
    compareTray.classList.add("is-hidden");
    progressBand.classList.remove("is-hidden");
    renderProgress(0);
    progressBand.scrollIntoView({ behavior: "smooth", block: "start" });
    let step = 0;
    const advance = () => {
      step += 1;
      renderProgress(step);
      if (step < progressLabels.length) {
        state.searchTimer = setTimeout(advance, 180);
      } else {
        state.searchTimer = setTimeout(finishSearch, 180);
      }
    };
    state.searchTimer = setTimeout(advance, 180);
  }

  function renderProgress(activeIndex) {
    $("#progress-steps").innerHTML = progressLabels.map((label, index) => {
      const className = index < activeIndex ? "done" : index === activeIndex ? "active" : "";
      return `<li class="${className}">${label}</li>`;
    }).join("");
  }

  function cancelSearch() {
    clearTimeout(state.searchTimer);
    progressBand.classList.add("is-hidden");
    searchBand.scrollIntoView({ behavior: "smooth", block: "start" });
    showToast("已取消本次模拟搜索，条件已保留");
  }

  function finishSearch() {
    progressBand.classList.add("is-hidden");
    resultsBand.classList.remove("is-hidden");
    state.hasResults = true;
    renderResults();
    resultsBand.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function getFilteredRouteIds() {
    const scenario = getScenario();
    const budget = Number($("#budget").value) || Infinity;
    const maxTransfers = Number(document.querySelector('input[name="maxTransfers"]:checked').value);
    const allowIndependent = $("#allow-independent").checked;
    const allowCrossStation = $("#allow-cross-station").checked;
    return scenario.routes.filter((id) => {
      const route = routes[id];
      return route.priceMin <= budget && route.transfers <= maxTransfers &&
        (allowIndependent || !route.independent) && (allowCrossStation || !route.crossStation);
    });
  }

  function routeForDisplay(id) {
    const route = { ...routes[id] };
    if (route.stale && state.refreshedRoutes.has(id)) {
      route.stale = false;
      route.availability = "模拟刷新：当前有票";
      route.updatedAt = "2026-07-15 14:40";
      route.riskReasons = ["实际出发日期为次日", "接驳为城市级估算"];
      route.risk = "低";
      route.riskRank = 1;
    }
    return route;
  }

  function sortRoutes(routeIds) {
    const list = routeIds.map(routeForDisplay);
    const sorters = {
      price: (a, b) => a.priceMin - b.priceMin,
      duration: (a, b) => a.durationMinutes - b.durationMinutes,
      departure: (a, b) => a.departure.localeCompare(b.departure),
      transfers: (a, b) => a.transfers - b.transfers,
      risk: (a, b) => a.riskRank - b.riskRank
    };
    if (sorters[state.sort]) list.sort(sorters[state.sort]);
    return list;
  }

  function renderResults() {
    const scenario = getScenario();
    const filteredIds = getFilteredRouteIds();
    state.visibleRouteIds = filteredIds;
    const displayRoutes = sortRoutes(filteredIds);
    const date = $("#depart-date").value;
    const flex = document.querySelector('input[name="flexDays"]:checked').value;
    const preference = document.querySelector('input[name="preference"]:checked + span').textContent;
    $("#result-date-range").textContent = flex === "0" ? formatDate(date) : `${formatDate(date)} · 前后 ${flex} 天`;
    $("#results-title").textContent = `${$("#origin").value.trim()}到${$("#destination").value.trim()}`;
    $("#results-meta").textContent = `${preference}优先 · 预算 ¥${formatNumber($("#budget").value)} · 最多 ${document.querySelector('input[name="maxTransfers"]:checked').value} 次换乘`;
    $("#scenario-summary").innerHTML = `<strong>${scenario.id} ${scenario.title}</strong><span>${scenario.short}</span>`;
    const dynamicExcluded = scenario.routes.length - filteredIds.length;
    const totalExcluded = scenario.excluded + dynamicExcluded;
    $("#filter-summary").textContent = `${displayRoutes.length} 条可行 · ${totalExcluded} 条因硬约束或可行性被排除`;
    renderStatus(scenario);
    routeList.innerHTML = displayRoutes.map(renderRouteCard).join("");
    routeList.classList.toggle("is-hidden", displayRoutes.length === 0);
    renderEmptyState(scenario, displayRoutes.length === 0);
    bindRouteActions();
    updateCompareTray();
  }

  function renderStatus(scenario) {
    const messages = [];
    if (scenario.error) {
      messages.push(`<div class="status-message error"><p><strong>结果不完整</strong><br>${scenario.error}</p><button class="secondary-button retry-source" type="button">重试失败来源</button></div>`);
    } else if (scenario.warning) {
      messages.push(`<div class="status-message"><p><strong>可行性提示</strong><br>${scenario.warning}</p></div>`);
    } else {
      messages.push(`<div class="status-message success"><p><strong>固定数据已完整载入</strong><br>航空、铁路与城市级接驳均来自合成场景；更新时间 2026-07-15 14:35。</p></div>`);
    }
    statusMessages.innerHTML = messages.join("");
    const retry = $(".retry-source");
    if (retry) retry.addEventListener("click", retryFailedSource);
  }

  function retryFailedSource(event) {
    const button = event.currentTarget;
    button.disabled = true;
    button.textContent = "重试中…";
    setTimeout(() => {
      button.disabled = false;
      button.textContent = "再次重试";
      showToast("模拟重试完成：航班源仍失败，输入条件已保留");
    }, 500);
  }

  function renderRouteCard(route) {
    const compared = state.compared.includes(route.id);
    const price = route.priceMin === route.priceMax ? `¥${formatNumber(route.priceMin)}` : `¥${formatNumber(route.priceMin)}-${formatNumber(route.priceMax)}`;
    const riskClass = route.risk === "高" ? "high" : route.risk === "中" ? "medium" : "low";
    const facts = [
      route.independent ? '<span class="fact-pill warning">独立票</span>' : "",
      route.crossStation ? '<span class="fact-pill warning">跨站</span>' : "",
      route.stale ? '<span class="fact-pill warning">价格过期</span>' : "",
      '<span class="fact-pill">含估算接驳</span>'
    ].join("");
    return `
      <article class="route-card" data-route-id="${route.id}">
        <div class="route-main">
          <div class="route-title">
            <div class="tags">${route.tags.map((tag) => `<span class="tag">${tag}</span>`).join("")}</div>
            <h3>${route.name}</h3>
            <div class="mode-line">${route.modes.map((mode, index) => `${index ? '<i>→</i>' : ''}<span>${mode}</span>`).join("")}</div>
            <p>${formatDateTime(route.departure)} → ${formatDateTime(route.arrival)}</p>
          </div>
          <div class="price"><strong>${price}</strong><small>人民币 · 门到门<br>含估算 ${route.estimated}</small></div>
          <div class="duration"><strong>${formatDuration(route.durationMinutes)}</strong><small>${route.transferText}<br>${route.seat}</small></div>
          <div class="route-facts">
            <div class="tags">${facts}</div>
            <small>${route.availability}</small>
          </div>
          <div>
            <span class="risk ${riskClass}">${route.risk}风险</span>
            <small class="route-risk-reason">${route.riskReasons[0]}</small>
          </div>
        </div>
        <div class="route-reason">
          <p><strong>推荐理由：</strong>${route.reason}</p>
          <div class="route-actions">
            ${route.stale && !state.refreshedRoutes.has(route.id) ? `<button class="secondary-button refresh-route" type="button" data-route-id="${route.id}">刷新价格</button>` : ""}
            <button class="secondary-button detail-route" type="button" data-route-id="${route.id}">查看详情</button>
            <button class="${compared ? "primary-button" : "secondary-button"} compare-route" type="button" data-route-id="${route.id}" aria-pressed="${compared}">${compared ? "已加入对比" : "加入对比"}</button>
          </div>
        </div>
        <div class="route-foot">
          <span>数据：${route.sources}</span>
          <span class="${route.stale && !state.refreshedRoutes.has(route.id) ? "stale-text" : ""}">${route.stale && !state.refreshedRoutes.has(route.id) ? "已过期 · " : "更新于 "}${route.updatedAt}</span>
        </div>
      </article>`;
  }

  function renderEmptyState(scenario, isEmpty) {
    emptyState.classList.toggle("is-hidden", !isEmpty);
    if (!isEmpty) return;
    const reasons = scenario.excludedReasons || ["路线不满足当前硬约束"];
    const suggestions = scenario.suggestions || ["预算提高到 ¥2,500", "日期前后浮动 1 天", "允许 1 次换乘"];
    emptyState.innerHTML = `
      <p class="eyebrow">无满足条件路线</p>
      <h3>当前条件下没有可推荐方案</h3>
      <p>系统没有自动放宽你的底线。主要过滤原因：</p>
      <ul>${reasons.map((reason) => `<li>${reason}</li>`).join("")}</ul>
      <div class="suggestion-row">${suggestions.map((suggestion, index) => `<button class="secondary-button apply-suggestion" type="button" data-index="${index}">${suggestion}</button>`).join("")}</div>`;
    $$(".apply-suggestion").forEach((button) => button.addEventListener("click", applySuggestion));
  }

  function applySuggestion(event) {
    const index = Number(event.currentTarget.dataset.index);
    if (index === 0) $("#budget").value = "2500";
    if (index === 1) document.querySelector('input[name="flexDays"][value="1"]').checked = true;
    if (index === 2) document.querySelector('input[name="maxTransfers"][value="1"]').checked = true;
    updateConstraintSummary();
    searchBand.scrollIntoView({ behavior: "smooth", block: "start" });
    showToast("条件已调整，请重新搜索确认结果");
  }

  function bindRouteActions() {
    $$(".compare-route").forEach((button) => button.addEventListener("click", toggleCompare));
    $$(".detail-route").forEach((button) => button.addEventListener("click", () => openDetail(button.dataset.routeId)));
    $$(".refresh-route").forEach((button) => button.addEventListener("click", () => refreshRoute(button.dataset.routeId)));
  }

  function toggleCompare(event) {
    const id = event.currentTarget.dataset.routeId;
    if (state.compared.includes(id)) {
      state.compared = state.compared.filter((routeId) => routeId !== id);
    } else if (state.compared.length >= 3) {
      showToast("最多比较 3 条路线，请先移除一条");
      return;
    } else {
      state.compared.push(id);
    }
    renderResults();
  }

  function updateCompareTray() {
    const count = state.compared.length;
    compareTray.classList.toggle("is-hidden", count === 0 || resultsBand.classList.contains("is-hidden"));
    $("#compare-count").textContent = count;
    $("#compare-names").textContent = count ? state.compared.map((id) => routes[id].name).join("、") : "选择 2 至 3 条路线进行比较";
    $("#open-compare").disabled = count < 2;
  }

  function openCompare() {
    if (state.compared.length < 2) return;
    resultsBand.classList.add("is-hidden");
    searchBand.classList.add("is-hidden");
    detailView.classList.add("is-hidden");
    compareTray.classList.add("is-hidden");
    compareView.classList.remove("is-hidden");
    state.mobileCompareIndex = 0;
    renderComparison();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderComparison() {
    const compareRoutes = state.compared.map(routeForDisplay);
    const table = $("#comparison-table");
    const tabs = $("#mobile-compare-tabs");
    table.style.setProperty("--compare-count", compareRoutes.length);
    tabs.style.setProperty("--compare-count", compareRoutes.length);
    tabs.innerHTML = compareRoutes.map((route, index) => `<button type="button" role="tab" aria-selected="${index === state.mobileCompareIndex}" class="${index === state.mobileCompareIndex ? "active" : ""}" data-index="${index}">${route.name}</button>`).join("");
    const rows = [
      ["总成本", (route) => `¥${formatNumber(route.priceMin)}-${formatNumber(route.priceMax)}<small>确认 ¥${formatNumber(route.confirmed)} · 估算 ${route.estimated}<br>未含：${route.excluded}</small>`],
      ["门到门时间", (route) => `${formatDuration(route.durationMinutes)}<small>${formatDateTime(route.departure)}<br>至 ${formatDateTime(route.arrival)}</small>`],
      ["乘坐 / 等待", (route) => `${formatDuration(route.rideMinutes)} / ${formatDuration(route.waitMinutes)}`],
      ["交通组合", (route) => `${route.mode}<small>${route.transferText}</small>`],
      ["座席", (route) => `${route.seat}<small>${route.availability}</small>`],
      ["舒适度", (route) => route.comfort],
      ["风险", (route) => `${route.risk}风险<small>${route.riskReasons.join("；")}</small>`],
      ["票务边界", (route) => route.independent ? "独立票<small>前段延误通常不保障后段</small>" : "单一主票 / 非独立组合"],
      ["数据", (route) => `${route.sources}<small>更新于 ${route.updatedAt}</small>`]
    ];
    const header = `<div class="compare-cell compare-label">对比项</div>${compareRoutes.map((route, index) => `<div class="compare-cell compare-route-header ${index === state.mobileCompareIndex ? "mobile-active" : ""}" data-route-index="${index}"><strong>${route.name}</strong><span class="risk ${route.risk === "高" ? "high" : route.risk === "中" ? "medium" : "low"}">${route.risk}风险</span><br><button class="text-button compare-detail" data-route-id="${route.id}" type="button">查看详情</button></div>`).join("")}`;
    table.innerHTML = header + rows.map(([label, render]) => `<div class="compare-cell compare-label">${label}</div>${compareRoutes.map((route, index) => `<div class="compare-cell ${index === state.mobileCompareIndex ? "mobile-active" : ""}" data-route-index="${index}">${render(route)}</div>`).join("")}`).join("");
    $$("#mobile-compare-tabs button").forEach((button) => button.addEventListener("click", switchMobileCompare));
    $$(".compare-detail").forEach((button) => button.addEventListener("click", () => openDetail(button.dataset.routeId, true)));
  }

  function switchMobileCompare(event) {
    state.mobileCompareIndex = Number(event.currentTarget.dataset.index);
    renderComparison();
  }

  function openDetail(id, fromCompare = false) {
    const route = routeForDisplay(id);
    resultsBand.classList.add("is-hidden");
    searchBand.classList.add("is-hidden");
    compareView.classList.add("is-hidden");
    compareTray.classList.add("is-hidden");
    detailView.classList.remove("is-hidden");
    detailView.dataset.fromCompare = fromCompare ? "true" : "false";
    $("#detail-title").textContent = route.name;
    $("#detail-content").innerHTML = renderDetail(route);
    $(".confirm-action").addEventListener("click", () => $("#confirm-dialog").showModal());
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderDetail(route) {
    const riskClass = route.risk === "高" ? "high" : "";
    return `
      <div class="detail-layout">
        <div>
          <section class="detail-section">
            <div class="route-card">
              <div class="route-main">
                <div class="route-title"><div class="tags">${route.tags.map((tag) => `<span class="tag">${tag}</span>`).join("")}</div><h3>${route.name}</h3><p>${route.mode}</p></div>
                <div class="price"><strong>¥${formatNumber(route.priceMin)}-${formatNumber(route.priceMax)}</strong><small>门到门总价区间</small></div>
                <div class="duration"><strong>${formatDuration(route.durationMinutes)}</strong><small>${route.transferText}</small></div>
                <div class="route-facts"><span class="risk ${route.risk === "高" ? "high" : route.risk === "中" ? "medium" : "low"}">${route.risk}风险</span><small>${route.availability}</small></div>
              </div>
            </div>
          </section>
          <section class="detail-section">
            <h3>连续时间线</h3>
            <ol class="timeline">${route.timeline.map((item) => `<li><span class="timeline-time">${item.time}</span><span class="timeline-dot" aria-hidden="true"></span><span class="timeline-body"><span class="timeline-type">${item.type}</span><strong>${item.title}</strong><small>${item.detail}</small></span><span class="timeline-price">${item.price}</span></li>`).join("")}</ol>
          </section>
        </div>
        <aside class="detail-sidebar">
          <section class="detail-section">
            <h3>费用明细</h3>
            <dl class="fee-list">
              <div class="fee-row"><dt>已确认票价</dt><dd>¥${formatNumber(route.confirmed)}</dd></div>
              <div class="fee-row"><dt>接驳估算</dt><dd>${route.estimated}</dd></div>
              <div class="fee-row"><dt>未包含</dt><dd>${route.excluded}</dd></div>
              <div class="fee-row"><dt>总价区间</dt><dd class="fee-total">¥${formatNumber(route.priceMin)}-${formatNumber(route.priceMax)}</dd></div>
            </dl>
          </section>
          <section class="detail-section">
            <h3>风险说明</h3>
            <div class="risk-block ${riskClass}">
              <p><strong>事实：</strong>${route.riskReasons[0]}。</p>
              <p><strong>影响：</strong>${route.independent ? "前段延误时，后段通常不自动提供联程改签保障。" : "接驳估算可能随实际交通情况变化。"}</p>
              <p><strong>建议：</strong>${route.independent ? "分别核对退改规则，并保留建议换乘余量。" : "出发前重新确认价格、余票和接驳时间。"}</p>
            </div>
          </section>
          <section class="detail-section">
            <h3>数据可信度</h3>
            <ul class="trust-list">
              <li>票价与余票：${route.stale ? "缓存 / 已过期" : "固定模拟确认值"}</li>
              <li>地面接驳：估算区间</li>
              <li>数据来源：${route.sources}</li>
              <li>更新时间：${route.updatedAt}</li>
              <li>原型未连接真实 API</li>
            </ul>
            <button class="primary-button confirm-action" type="button">前往渠道确认</button>
          </section>
        </aside>
      </div>`;
  }

  function closeSubView() {
    compareView.classList.add("is-hidden");
    detailView.classList.add("is-hidden");
    searchBand.classList.remove("is-hidden");
    resultsBand.classList.remove("is-hidden");
    updateCompareTray();
    resultsBand.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function refreshRoute(id) {
    state.refreshedRoutes.add(id);
    renderResults();
    showToast("模拟报价已刷新，更新时间和风险状态已更新");
  }

  function swapLocations() {
    const origin = $("#origin");
    const destination = $("#destination");
    [origin.value, destination.value] = [destination.value, origin.value];
  }

  function updateConstraintSummary() {
    const budget = formatNumber($("#budget").value || 0);
    const transfers = document.querySelector('input[name="maxTransfers"]:checked')?.value || "2";
    const seat = $("#min-seat").selectedOptions[0].textContent.split(" / ")[0];
    const flags = [];
    if (!$("#allow-cross-station").checked) flags.push("不跨站");
    if (!$("#allow-independent").checked) flags.push("不接受独立票");
    $("#constraint-summary").textContent = `预算 ¥${budget} · 最多 ${transfers} 次换乘 · ${seat}${flags.length ? ` · ${flags.join(" · ")}` : ""}`;
  }

  function formatNumber(value) {
    return Number(value).toLocaleString("zh-CN");
  }

  function formatDuration(minutes) {
    const hours = Math.floor(minutes / 60);
    const remainder = minutes % 60;
    return `${hours} 小时${remainder ? ` ${remainder} 分` : ""}`;
  }

  function formatDate(value) {
    const [year, month, day] = value.split("-");
    return `${year} 年 ${Number(month)} 月 ${Number(day)} 日`;
  }

  function formatDateTime(value) {
    const [date, time] = value.split(" ");
    const [, month, day] = date.split("-");
    return `${Number(month)} 月 ${Number(day)} 日 ${time}`;
  }

  let toastTimer;
  function showToast(message) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.remove("is-hidden");
    toastTimer = setTimeout(() => toast.classList.add("is-hidden"), 2600);
  }

  init();
})();
