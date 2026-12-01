// 내 수익화 대시보드 — 로그인 회원 전용
// 플랫폼 트랙(assets/tracks.js) + 수익화 찾기에서 "시작"한 항목을 한 화면에서 관리한다.
(() => {
  "use strict";
  const TRACKS = window.ML_TRACKS || [];
  const T_BY = Object.fromEntries(TRACKS.map(t => [t.id, t]));
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ML = () => window.ML;
  const P = () => ML()?.progress || {};
  const tid = t => "t-" + t.id;
  const fmt = n => Number(n || 0).toLocaleString("ko-KR");
  let current = null;

  // 트랙의 단계를 한 줄로 펼친다: [{stageIndex, stage, step, key}]
  const flat = t => t.stages.flatMap((st, si) => st.steps.map((step, k) => ({ si, st, step })))
    .map((x, i) => ({ ...x, key: String(i) }));
  function trackStat(t) {
    const steps = flat(t), pr = P()[tid(t)];
    const doneN = steps.filter(s => pr?.steps?.[s.key]).length;
    const next = steps.find(s => !pr?.steps?.[s.key]);
    const stage = next ? next.st.title : "완료";
    return { steps, pr, doneN, total: steps.length, pct: Math.round(doneN / steps.length * 100), next, stage, started: !!pr };
  }
  const itemStat = id => {
    const it = window.mlData?.BY_ID[id], pr = P()[id];
    const n = it?.steps?.length || 0, d = n ? it.steps.filter((_, i) => pr?.steps?.[i]).length : 0;
    return { it, pr, n, d, pct: n ? Math.round(d / n * 100) : 0 };
  };

  function pickCurrent(focusItem) {
    const h = location.hash.match(/^#dash=([\w-]+)/);
    if (h && T_BY[h[1]]) return h[1];
    if (current && T_BY[current]) return current;
    const f = ML()?.profile?.focus;
    if (f && T_BY[f]) return f;
    const s = TRACKS.find(t => P()[tid(t)]);
    return (s || TRACKS[0]).id;
  }

  // ── 로그인 전: 잠금 화면 ─────────────────────────────────
  function lockedView() {
    return `<div class="dash-lock">
      <div class="dash-lock-text">
        <h1>내 수익화 대시보드</h1>
        <p class="sub">유튜브·네이버 블로그·인스타그램·틱톡·페이스북 수익화를 <b>처음부터 첫 수익까지</b> 단계별로 체크하고, 구독자·조회수 같은 숫자를 적으면 수익화 기준까지 얼마나 남았는지 보여 줘요. 진행 상황은 계정에 저장돼서 폰과 PC에서 이어서 할 수 있어요.</p>
        <div class="row"><button class="btn primary big" data-auth="signup" data-why="가입하면 바로 대시보드를 쓸 수 있어요.">무료로 가입하기</button><button class="btn big" data-auth="login">로그인</button></div>
      </div>
      <ol class="dash-lock-list" aria-label="대시보드에서 관리하는 플랫폼">${TRACKS.map(t =>
        `<li><span class="ti">${t.icon}</span><b>${esc(t.name)}</b><span>${esc(t.goal)}</span><span class="lk">🔒 ${t.stages.length}단계</span></li>`).join("")}</ol>
    </div>`;
  }

  // ── 로그인 후 ──────────────────────────────────────────
  function summary() {
    const stats = TRACKS.map(t => [t, trackStat(t)]);
    const active = stats.filter(([, s]) => s.started);
    const doneSteps = stats.reduce((a, [, s]) => a + s.doneN, 0);
    const items = Object.keys(P()).filter(k => window.mlData?.BY_ID[k]);
    const focus = stats.find(([t]) => t.id === current) || stats[0];
    const nx = focus[1].next;
    return `<div class="dash-sum">
      <div><span class="k">진행 중인 플랫폼</span><b>${active.length}<small>/${TRACKS.length}</small></b></div>
      <div><span class="k">끝낸 단계</span><b>${doneSteps}</b></div>
      <div><span class="k">담아 둔 방법</span><b>${items.length}</b></div>
      <div class="nx"><span class="k">다음 할 일 · ${esc(focus[0].name)}</span><b>${nx ? esc(nx.step.t) : "모든 단계를 끝냈어요 🎉"}</b></div>
    </div>`;
  }
  function trackList() {
    return `<nav class="tlist" aria-label="플랫폼 트랙">${TRACKS.map(t => {
      const s = trackStat(t);
      return `<button class="trow ${t.id === current ? "is-on" : ""}" data-track="${t.id}" aria-current="${t.id === current}">
        <span class="ti">${t.icon}</span>
        <span class="tn"><b>${esc(t.name)}</b><small>${s.started ? esc(s.stage) + " 단계" : "아직 시작 안 함"}</small></span>
        <span class="tp"><i class="fill" style="--w:${s.pct}%"></i></span>
        <span class="tpc">${s.pct}%</span>
      </button>`;
    }).join("")}</nav>`;
  }
  function gauge(t, m, pr) {
    const v = pr?.metrics?.[m.id];
    const has = typeof v === "number";
    const max = m.targets.length ? m.targets[m.targets.length - 1].v : 0;
    const pct = has && max ? Math.min(100, v / max * 100) : 0;
    const next = has ? m.targets.find(x => v < x.v) : m.targets[0];
    const marks = m.targets.map(x => `<span class="mk" style="left:${Math.min(100, x.v / max * 100)}%" title="${esc(x.label)} ${fmt(x.v)}${esc(m.unit)}"></span>`).join("");
    return `<div class="metric">
      <label class="ml"><span>${esc(m.label)}</span>
        <span class="mi"><input type="number" inputmode="numeric" min="0" step="1" data-metric="${t.id}|${m.id}" value="${has ? v : ""}" placeholder="0"><em>${esc(m.unit)}</em></span></label>
      ${max ? `<div class="mbar"><i class="fill" style="--w:${pct}%"></i>${marks}</div>
      <p class="mnote">${!has ? `숫자를 적으면 ${esc(m.targets[0].label)} 기준(${fmt(m.targets[0].v)}${esc(m.unit)})까지 남은 양을 보여 줘요.`
        : next ? `${esc(next.label)}까지 <b>${fmt(next.v - v)}${esc(m.unit)}</b> 남았어요 (${fmt(v)} / ${fmt(next.v)})`
        : `<b>기준 달성!</b> ${esc(m.targets[m.targets.length - 1].label)} 기준 ${fmt(max)}${esc(m.unit)}를 넘었어요.`}</p>`
        : `<p class="mnote">이 플랫폼은 공개된 숫자 기준이 없어요. 기록용으로 적어 두세요.</p>`}
    </div>`;
  }
  function trackDetail(t) {
    const s = trackStat(t), pr = s.pr;
    let idx = 0;
    const stages = t.stages.map((st, si) => {
      const keys = st.steps.map(() => String(idx++));
      const d = keys.filter(k => pr?.steps?.[k]).length;
      const isNow = s.next && s.next.si === si;
      return `<li class="stage ${d === keys.length ? "full" : ""} ${isNow ? "now" : ""}">
        <div class="sh"><span class="sn">${si + 1}</span><h4>${esc(st.title)}</h4><span class="sc">${d}/${keys.length}</span>${isNow ? `<span class="now-tag">지금 여기</span>` : ""}</div>
        <ul>${st.steps.map((step, k) => {
          const key = keys[k], on = !!pr?.steps?.[key];
          return `<li class="tstep ${on ? "done" : ""}">
            <input type="checkbox" id="ts-${t.id}-${key}" data-tstep="${t.id}|${key}" ${on ? "checked" : ""}>
            <label for="ts-${t.id}-${key}"><b>${esc(step.t)}</b>${step.how ? `<span>${esc(step.how)}</span>` : ""}</label>
            ${step.link ? `<a class="btn" href="${esc(step.link.url)}" target="_blank" rel="noopener">${esc(step.link.label)} ↗</a>` : ""}
          </li>`;
        }).join("")}</ul>
      </li>`;
    }).join("");
    return `<article class="tdetail" aria-labelledby="td-h">
      <header class="td-head">
        <div><span class="ti big">${t.icon}</span></div>
        <div class="td-title">
          <h2 id="td-h">${esc(t.name)} 수익화</h2>
          <p>${esc(t.goal)} · 자격 확인은 <b>${esc(t.checkIn)}</b></p>
        </div>
        <div class="td-pct"><b>${s.pct}%</b><small>${s.doneN}/${s.total}단계</small></div>
      </header>
      <div class="td-bar"><i class="fill" style="--w:${s.pct}%"></i></div>
      ${s.started ? "" : `<div class="td-start"><span>이 플랫폼을 내 수익화 목표로 정할까요?</span><button class="btn primary" data-tstart="${t.id}">▶ ${esc(t.name)} 시작하기</button></div>`}
      <section class="td-sec">
        <h3>내 채널 · 목표일</h3>
        <div class="td-fields">
          <label>채널·계정 주소<input type="url" data-tfield="${t.id}|link" value="${esc(pr?.link || "")}" placeholder="https://" maxlength="300"></label>
          <label>첫 수익 목표일<input type="date" data-tfield="${t.id}|goalDate" value="${esc(pr?.goalDate || "")}"></label>
        </div>
        ${pr?.goalDate ? `<p class="mnote">${dday(pr.goalDate)}</p>` : ""}
      </section>
      <section class="td-sec">
        <h3>수익화 기준까지</h3>
        <div class="metrics">${t.metrics.map(m => gauge(t, m, pr)).join("")}</div>
      </section>
      <section class="td-sec">
        <h3>단계별 할 일</h3>
        <ol class="stages">${stages}</ol>
      </section>
      <section class="td-sec">
        <h3>메모</h3>
        <textarea data-tfield="${t.id}|note" maxlength="2000" rows="3" placeholder="오늘 한 일, 막힌 점, 다음에 해 볼 것">${esc(pr?.note || "")}</textarea>
      </section>
      <p class="note-box ${t.source.checked ? "ok" : ""}">${t.source.checked ? "✓ " : "⚠ "}${esc(t.source.text)}</p>
    </article>`;
  }
  function dday(d) {
    const ms = new Date(d + "T00:00:00") - new Date(new Date().toDateString());
    const n = Math.round(ms / 864e5);
    return n > 0 ? `목표일까지 <b>D-${n}</b>` : n === 0 ? "<b>오늘이 목표일이에요</b>" : `목표일이 ${-n}일 지났어요 — 날짜를 다시 정해 보세요`;
  }
  function itemList() {
    const ids = Object.keys(P()).filter(k => window.mlData?.BY_ID[k])
      .sort((a, b) => (P()[b].updatedAt || 0) - (P()[a].updatedAt || 0));
    const PLAT = window.mlData?.PLAT || {};
    return `<section class="dash-items">
      <h2 class="sec-h">담아 둔 수익화 방법 <small>${ids.length}개</small></h2>
      ${ids.length ? `<ul class="ilist">${ids.map(id => {
        const s = itemStat(id), p = PLAT[s.it.category];
        return `<li><span class="ip">${p ? p.icon : ""}</span>
          <div class="ib"><button class="link" data-open="${id}">${esc(s.it.title)}</button>
          <div class="ibar"><i class="fill" style="--w:${s.pct}%"></i></div><small>${s.n ? `${s.d}/${s.n}단계` : "단계 없음"} · ${new Date(s.pr.updatedAt).toLocaleDateString("ko-KR")} 갱신</small></div>
          <button class="btn ghost" data-iremove="${id}" aria-label="${esc(s.it.title)} 목록에서 빼기">빼기</button></li>`;
      }).join("")}</ul>`
        : `<p class="empty-s">수익화 찾기에서 마음에 드는 방법의 <b>▶ 시작</b>을 누르면 여기 모여요. <button class="link" data-view="browse">수익화 찾기로 →</button></p>`}
    </section>`;
  }

  function render(entering, focusItem) {
    const box = $("#dash");
    if (!box) return;
    if (!ML() || !ML().ready) { box.innerHTML = `<p class="empty-s">불러오는 중…</p>`; return; }
    if (!ML().user) { box.innerHTML = lockedView(); return; }
    current = pickCurrent(focusItem);
    const t = T_BY[current];
    const keepFocus = document.activeElement?.closest?.("#dash") ? document.activeElement.dataset : null;
    box.innerHTML = `<header class="dash-head">
        <h1>${esc(ML().user.name)}님의 수익화 대시보드</h1>
        <p class="sub">체크와 숫자는 바로 계정에 저장돼요.</p>
      </header>
      ${summary()}
      <div class="dash-grid">${trackList()}${trackDetail(t)}</div>
      ${itemList()}`;
    if (entering) {
      box.classList.remove("enter"); void box.offsetWidth; box.classList.add("enter");
    }
    if (keepFocus) {
      const sel = Object.entries(keepFocus).map(([k, v]) => `[data-${k.replace(/[A-Z]/g, c => "-" + c.toLowerCase())}="${CSS.escape(v)}"]`).join("");
      if (sel) box.querySelector(sel)?.focus();
    }
    if (focusItem) {
      const el = box.querySelector(`[data-open="${CSS.escape(focusItem)}"]`)?.closest("li");
      if (el) { el.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); el.classList.add("flash"); }
    }
  }
  window.renderDash = render;

  const save = (id, patch) => ML().saveItem(id, patch).catch(err => window.mlToast?.(ML().message(err)));

  document.addEventListener("click", e => {
    const b = e.target.closest("#dash [data-track], #dash [data-tstart], #dash [data-iremove]");
    if (!b) return;
    const d = b.dataset;
    if (d.track) {
      current = d.track;
      history.replaceState(null, "", "#dash=" + d.track);
      render(false);
      ML().setFocus(d.track).catch(() => {});
      if (matchMedia("(max-width: 860px)").matches) $(".tdetail")?.scrollIntoView({ block: "start" });
    }
    if (d.tstart) { save("t-" + d.tstart, {}); window.mlToast?.(`${T_BY[d.tstart].name} 수익화를 시작했어요`); ML().setFocus(d.tstart).catch(() => {}); }
    if (d.iremove && confirm("이 방법을 대시보드에서 뺄까요? 체크한 단계도 함께 지워져요.")) {
      ML().removeItem(d.iremove).then(() => window.mlToast?.("뺐어요")).catch(err => window.mlToast?.(ML().message(err)));
    }
  });
  document.addEventListener("change", e => {
    const el = e.target, d = el.dataset;
    if (!el.closest("#dash")) return;
    if (d.tstep) {
      const [t, k] = d.tstep.split("|");
      el.closest("li").classList.toggle("done", el.checked);
      save("t-" + t, { steps: { [k]: el.checked } });
      if (el.checked) window.mlToast?.("한 단계 끝! ✓");
    }
    if (d.metric) {
      const [t, m] = d.metric.split("|");
      const v = el.value === "" ? null : Math.max(0, Math.floor(Number(el.value)));
      if (v !== null && !Number.isFinite(v)) return;
      save("t-" + t, { metrics: { [m]: v === null ? false : v } });
    }
    if (d.tfield) {
      const [t, f] = d.tfield.split("|");
      let v = el.value.trim();
      if (f === "link" && v && !/^https?:\/\//i.test(v)) v = "https://" + v;
      save("t-" + t, { [f]: v.slice(0, f === "note" ? 2000 : 300) });
      window.mlToast?.("저장했어요");
    }
  });
  window.addEventListener("hashchange", () => { if (location.hash.startsWith("#dash")) { window.mlSetView?.("dash"); } });
})();
