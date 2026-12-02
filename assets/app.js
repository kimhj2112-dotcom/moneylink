(() => {
  "use strict";
  const DATA = window.MONEY_DATA || { platforms: [], methods: [], types: [], items: [], roadmaps: [], batches: [], news: { items: [] } };
  const PLAT = Object.fromEntries(DATA.platforms.map(p => [p.id, p]));
  const METH = Object.fromEntries(DATA.methods.map(m => [m.id, m]));
  const BY_ID = Object.fromEntries(DATA.items.map(i => [i.id, i]));
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const TAGS = ["YPP 조건", "쇼츠 수익", "애드센스 승인", "대가성 문구", "네이버 클립", "스레드 쿠팡", "릴스 협찬", "전자책"];

  // ── 저장 (즐겨찾기 · 체크리스트) ─────────────────────────
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const favs = new Set(load("ml-favs", []));
  const saveFavs = () => save("ml-favs", [...favs]);

  // ── 로그인 · 진행 상황 (assets/auth.js 가 window.ML 을 채움) ──
  const isIn = () => !!(window.ML && window.ML.user);
  const P = () => (window.ML && window.ML.progress) || {};
  const stepDone = (id, i) => !!P()[id]?.steps?.[i];
  const started = id => !!P()[id];
  let pendingAct = null;
  window.mlGate = (why, then) => { if (isIn()) return true; pendingAct = then || null; openAuth("login", why); return false; };

  const state = { q: "", platform: null, method: null, type: "전체", verified: false, fav: false };
  const quiz = { act: null, has: null, face: null };

  // 검색어 별칭 → 플랫폼/방식
  const ALIAS = {
    유튜브: ["p", "youtube"], 유튭: ["p", "youtube"], ypp: ["p", "youtube"], 쿠팡: ["p", "coupang"], 파트너스: ["p", "coupang"],
    애드센스: ["p", "adsense"], 구글: ["p", "adsense"], 네이버: ["p", "naver"], 블로그: ["m", "writing"], 카카오: ["p", "kakao"],
    티스토리: ["p", "kakao"], 브런치: ["p", "kakao"], 스레드: ["p", "threads"], 쓰레드: ["p", "threads"], 인스타: ["p", "instagram"],
    인스타그램: ["p", "instagram"], 페북: ["p", "facebook"], 페이스북: ["p", "facebook"], 메타: ["p", "facebook"],
    쇼츠: ["m", "shorts"], 숏폼: ["m", "shorts"], 릴스: ["m", "shorts"], 영상: ["m", "video"], 글쓰기: ["m", "writing"], 글: ["m", "writing"],
    홍보: ["m", "promo"], 제휴: ["m", "promo"], 협찬: ["m", "promo"], 판매: ["m", "sell"], 강의: ["m", "sell"], 광고: ["m", "ads"]
  };
  const hay = it => [it.title, it.summary, it.requirements, ...(it.steps || []), it.type, ...it.platforms.map(p => PLAT[p]?.name), ...it.methods.map(m => METH[m]?.name)].join(" ").toLowerCase();
  const HAY = Object.fromEntries(DATA.items.map(i => [i.id, hay(i)]));

  function textMatch(it, q) {
    if (!q) return true;
    return q.toLowerCase().split(/\s+/).filter(Boolean).every(t => {
      if (HAY[it.id].includes(t)) return true;
      const a = ALIAS[t];
      return a && (a[0] === "p" ? it.platforms.includes(a[1]) : it.methods.includes(a[1]));
    });
  }
  function matches(it) {
    if (state.platform && !it.platforms.includes(state.platform)) return false;
    if (state.method && !it.methods.includes(state.method)) return false;
    if (state.type !== "전체" && it.type !== state.type) return false;
    if (state.verified && !it.verified) return false;
    if (state.fav && !favs.has(it.id)) return false;
    return textMatch(it, state.q);
  }
  const typeRank = t => Math.max(0, DATA.types.indexOf(t));
  const sortItems = list => list.sort((a, b) =>
    (b.verified ? 1 : 0) - (a.verified ? 1 : 0) ||
    (state.platform ? (a.category === state.platform ? 0 : 1) - (b.category === state.platform ? 0 : 1) : 0) ||
    typeRank(a.type) - typeRank(b.type) || a.title.localeCompare(b.title, "ko"));

  // ── 카드 ──────────────────────────────────────────────
  const brokenLinks = it => (it.links || []).filter(l => l.ok === false).length;
  function badges(it) {
    const p = PLAT[it.category];
    return `<span class="badge">${p ? p.icon + " " + esc(p.name) : ""}</span>
      <span class="badge t-${esc(it.type)}">${esc(it.type)}</span>
      ${it.verified ? `<span class="badge ok">✓ 공식 확인</span>` : ""}
      ${brokenLinks(it) ? `<span class="badge low">링크 확인 필요</span>` : ""}`;
  }
  function stepProgress(it) {
    const n = (it.steps || []).length;
    if (!n) return "";
    const d = it.steps.filter((_, i) => stepDone(it.id, i)).length;
    return d || started(it.id) ? `<span class="mine">✔ ${d}/${n}단계</span>` : "";
  }
  function card(it) {
    const on = favs.has(it.id);
    return `<article class="card" data-id="${it.id}">
      <button class="fav ${on ? "is-on" : ""}" data-fav="${it.id}" aria-label="즐겨찾기">${on ? "★" : "☆"}</button>
      <div class="card-top">${badges(it)}</div>
      <h3>${esc(it.title)}</h3>
      <p>${esc(it.summary)}</p>
      <div class="tags">${it.methods.slice(0, 2).map(m => `<span>#${esc(METH[m]?.name || m)}</span>`).join("")}${stepProgress(it)}</div>
      <div class="row">
        <button class="btn primary" data-open="${it.id}">방법·링크 보기</button>
        <button class="btn start ${started(it.id) ? "is-on" : ""}" data-start="${it.id}">${started(it.id) ? "진행 중" : (isIn() ? "▶ 시작" : "🔒 시작")}</button>
        ${it.links?.[0] ? `<a class="btn" href="${esc(it.links[0].url)}" target="_blank" rel="noopener" data-stop>공식 ↗</a>` : ""}
      </div>
    </article>`;
  }

  // ── 찾기 화면 ──────────────────────────────────────────
  function renderQuick() {
    const n = id => DATA.items.filter(i => i.methods.includes(id)).length;
    $("#quick").innerHTML = DATA.methods.map(m =>
      `<button class="qbtn ${state.method === m.id ? "is-on" : ""}" data-method="${m.id}">${m.icon} ${esc(m.name)} <small>${n(m.id)}</small></button>`).join("");
    $("#tags").innerHTML = TAGS.map(t => `<button data-tag="${esc(t)}">#${esc(t)}</button>`).join("");
  }
  function renderPlatforms() {
    const cnt = {};
    DATA.items.forEach(i => i.platforms.forEach(p => cnt[p] = (cnt[p] || 0) + 1));
    $("#platforms").innerHTML =
      `<button class="area ${state.platform ? "" : "is-on"}" data-platform="">전체 <span class="n">${DATA.items.length}</span></button>` +
      DATA.platforms.map(p => `<button class="area ${state.platform === p.id ? "is-on" : ""}" data-platform="${p.id}">${p.icon} ${esc(p.name)} <span class="n">${cnt[p.id] || 0}</span></button>`).join("");
  }
  function renderTypes() {
    $("#types").innerHTML = ["전체", ...DATA.types].map(t => `<button class="${state.type === t ? "is-on" : ""}" data-type="${esc(t)}">${esc(t)}</button>`).join("");
  }
  function roadmapsFor(it) { return DATA.roadmaps.filter(r => r.steps.some(s => s.item === it.id)); }
  function renderGrid() {
    const list = sortItems(DATA.items.filter(matches));
    $("#grid").innerHTML = list.map(card).join("");
    $("#empty").hidden = list.length > 0;
    $("#count").textContent = `${list.length}개 표시`;
    // 결과에 맞는 로드맵 제안
    const filtered = state.q || state.platform || state.method;
    const ids = new Set(list.map(i => i.id));
    const recs = filtered ? DATA.roadmaps.map(r => [r, r.steps.filter(s => ids.has(s.item)).length]).filter(x => x[1] >= 2).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]) : [];
    $("#suggest").hidden = !recs.length;
    $("#suggest").innerHTML = recs.length ? `<b>이 조건이면 따라 하기 좋은 로드맵</b>` + recs.map(r => `<button data-roadmap="${r.id}">${r.icon} ${esc(r.title)} →</button>`).join("") : "";
  }
  function renderBrowse() { renderQuick(); renderPlatforms(); renderTypes(); renderGrid(); }

  // ── 상세 패널 ──────────────────────────────────────────
  function linkHost(u) { try { return new URL(u).host.replace(/^www\./, ""); } catch (e) { return u; } }
  function openDetail(id, push = true, focusSteps = false) {
    const it = BY_ID[id];
    if (!it) return;
    const rms = roadmapsFor(it);
    $("#detail").innerHTML = `
      <div class="d-head">
        <div class="card-top">${badges(it)}</div>
        <h2 id="d-name">${esc(it.title)}</h2>
        <div class="by">${esc(it.by)} 수집 · ${esc(it.batch_date)} · 기준 ${esc(it.updated)}</div>
      </div>
      <div class="d-sec"><h4>한눈에</h4><p>${esc(it.summary)}</p></div>
      ${it.requirements ? `<div class="d-sec"><h4>조건 · 필요한 것</h4><div class="req">${esc(it.requirements)}</div></div>` : ""}
      <div class="d-start">${isIn()
        ? (started(it.id)
          ? `<span>✔ 진행 중 · ${it.steps?.length ? `${it.steps.filter((_, i) => stepDone(it.id, i)).length}/${it.steps.length}단계 끝` : "대시보드에 담김"}</span><button class="btn" data-dash-item="${it.id}">대시보드에서 보기</button>`
          : `<span>이 방법으로 수익화를 시작할까요?</span><button class="btn primary" data-start="${it.id}">▶ 수익화 시작하기</button>`)
        : `<span>🔒 단계 체크·진행 저장은 회원 전용이에요</span><button class="btn primary" data-start="${it.id}">로그인하고 시작</button>`}</div>
      ${it.steps?.length ? `<div class="d-sec"><h4>따라 하기${isIn() ? " — 끝낸 단계는 체크" : ""}</h4><ul class="checklist ${isIn() ? "" : "locked"}">${it.steps.map((s, i) => {
        const k = it.id + "|" + i, on = stepDone(it.id, i);
        return `<li class="${on ? "done" : ""}"><input type="checkbox" data-step="${k}" ${on ? "checked" : ""} id="s-${k}"><label for="s-${k}"><span>${esc(s)}</span></label></li>`;
      }).join("")}</ul></div>` : ""}
      ${it.links?.length ? `<div class="d-sec"><h4>공식 링크</h4><div class="links">${it.links.map(l =>
        `<a href="${esc(l.url)}" target="_blank" rel="noopener">${l.ok === false ? "⚠ " : ""}${esc(l.label || linkHost(l.url))} <small>${esc(linkHost(l.url))} ↗</small></a>`).join("")}</div>
        ${brokenLinks(it) ? `<p class="hint">⚠ 표시 링크는 자동 점검에서 열리지 않았어요. 공식 사이트에서 직접 찾아 주세요.</p>` : ""}</div>` : ""}
      <div class="d-sec"><h4>수익화 방식 · 관련 플랫폼</h4><div class="chips">
        ${it.methods.map(m => `<button data-goto-method="${m}">${METH[m]?.icon || ""} ${esc(METH[m]?.name || m)}</button>`).join("")}
        ${it.platforms.map(p => `<button data-goto-platform="${p}">${PLAT[p]?.icon || ""} ${esc(PLAT[p]?.name || p)}</button>`).join("")}
      </div></div>
      ${rms.length ? `<div class="d-sec"><h4>이 내용이 들어간 로드맵</h4><div class="chips">${rms.map(r => `<button data-roadmap="${r.id}">${r.icon} ${esc(r.title)}</button>`).join("")}</div></div>` : ""}
      <div class="d-sec"><h4>자료 출처</h4><div class="note-box ${it.verified ? "ok" : ""}">${it.verified ? "✓ " + esc(it.verified) : `${esc(it.by)}가 ${esc(it.batch_date)}에 수집한 내용이에요. 조건·수수료는 바뀔 수 있으니 신청 전에 공식 링크에서 확인하세요.`}</div></div>
      <div class="d-links">
        <button class="btn" data-fav="${it.id}">${favs.has(it.id) ? "★ 즐겨찾기 해제" : "☆ 즐겨찾기"}</button>
        <button class="btn" data-copy="${esc(location.href.split("#")[0] + "#item=" + it.id)}">링크 복사</button>
        <button class="btn" data-copy="${esc(it.title + "\n" + it.summary + "\n\n" + (it.steps || []).map((s, i) => `${i + 1}. ${s}`).join("\n") + "\n\n" + (it.links || []).map(l => l.url).join("\n"))}">내용 복사</button>
      </div>`;
    $("#sheet").hidden = false;
    document.body.style.overflow = "hidden";
    if (push) history.replaceState(null, "", "#item=" + it.id);
    if (focusSteps) {
      const cl = $("#detail .checklist") || $("#detail .d-start");
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      setTimeout(() => { cl?.scrollIntoView({ block: "center", behavior: still ? "auto" : "smooth" }); cl?.classList.add("flash"); }, 60);
    }
  }
  function closeDetail() {
    $("#sheet").hidden = true;
    document.body.style.overflow = "";
    if (location.hash.startsWith("#item=")) history.replaceState(null, "", location.pathname + location.search);
  }

  // ── 로드맵 ────────────────────────────────────────────
  function renderRoadmaps() {
    $("#roadmaps").innerHTML = DATA.roadmaps.map(r => {
      const d = r.steps.filter((_, i) => stepDone("rm-" + r.id, i)).length;
      const pct = Math.round(d / r.steps.length * 100);
      return `<article class="recipe" id="roadmap-${r.id}">
        <div class="recipe-head"><h3>${r.icon} ${esc(r.title)}</h3><span class="prog">${d}/${r.steps.length}</span></div>
        <div class="bar"><i style="width:${pct}%"></i></div>
        <div class="d">${esc(r.desc)}</div>
        <ol>${r.steps.map((s, i) => {
          const k = `rm-${r.id}|${i}`, on = stepDone("rm-" + r.id, i), it = BY_ID[s.item];
          return `<li class="${on ? "done" : ""}"><button class="chk" data-rm="${k}" aria-label="${i + 1}단계 완료 표시">${on ? "✓" : i + 1}</button>
            <span class="say">${esc(s.say)}</span>
            ${it ? `<button class="link" data-open="${it.id}">${esc(it.title)} →</button>` : ""}</li>`;
        }).join("")}</ol>
      </article>`;
    }).join("");
  }
  function gotoRoadmap(id) {
    closeDetail();
    setView("roadmaps");
    const el = document.getElementById("roadmap-" + id);
    if (el) { el.scrollIntoView({ behavior: "smooth", block: "start" }); el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); }
  }

  // ── 추천 ──────────────────────────────────────────────
  const ACT_ROADMAP = { shorts: ["yt-shorts", "insta-reels", "naver-creator"], video: ["yt-shorts", "naver-creator"], writing: ["blog-adsense", "naver-creator", "threads-affiliate"], promo: ["threads-affiliate", "blog-adsense", "insta-reels"], sell: ["knowledge"] };
  const HAS_PLAT = { youtube: ["youtube"], blog: ["naver", "adsense", "kakao", "coupang"], sns: ["instagram", "threads", "facebook"] };
  function renderQuiz() {
    $$(".opts").forEach(g => g.querySelectorAll("button").forEach(b => b.classList.toggle("is-on", quiz[g.dataset.q] === b.dataset.v)));
    const box = $("#quiz-result");
    if (!quiz.act) { box.innerHTML = `<p class="hint">1번부터 골라 보세요. 2·3번은 건너뛰어도 돼요.</p>`; return; }
    const score = it => {
      let n = 0;
      const mi = it.methods.indexOf(quiz.act);
      if (mi >= 0) n += 6 - mi * 2;
      if (quiz.has && HAS_PLAT[quiz.has]?.some(p => it.platforms.includes(p))) n += 4;
      if (quiz.has === "none" && /초보|가입|승인|조건|개설/.test(it.title)) n += 3;
      if (quiz.face === "no" && ["writing", "promo", "sell"].some(m => it.methods.includes(m))) n += 1;
      if (quiz.face === "no" && /라이브|슈퍼챗|멤버십/.test(it.title)) n -= 3;
      if (it.type === "공식" || it.type === "방법") n += 1;
      if (it.verified) n += 1;
      return n;
    };
    const list = DATA.items.map(i => [i, score(i)]).filter(x => x[1] > 2).sort((a, b) => b[1] - a[1]).slice(0, 6).map(x => x[0]);
    const rms = (ACT_ROADMAP[quiz.act] || []).map(id => DATA.roadmaps.find(r => r.id === id)).filter(Boolean);
    const caution = DATA.items.filter(i => i.type === "주의" && i.methods.includes(quiz.act)).slice(0, 2);
    box.innerHTML =
      (rms.length ? `<div class="rec-box">이 로드맵부터 따라 해 보세요 · ${rms.map(r => `<button data-roadmap="${r.id}">${r.icon} ${esc(r.title)} →</button>`).join("")}</div>` : "") +
      `<h3 style="margin-top:18px">먼저 보면 좋은 방법 ${list.length}개</h3><div class="grid">${list.map(card).join("")}</div>` +
      (caution.length ? `<h3>⚠ 함께 알아 둘 주의사항</h3><div class="grid">${caution.map(card).join("")}</div>` : "");
  }

  // ── 트렌드 · 뉴스 ──────────────────────────────────────
  let newsPlat = "all";
  function renderTrends() {
    const trends = DATA.items.filter(i => i.type === "트렌드").sort((a, b) => (b.batch_date || "").localeCompare(a.batch_date || ""));
    $("#trend-grid").innerHTML = trends.map(card).join("");
    const news = DATA.news?.items || [];
    $("#news-updated").textContent = DATA.news?.updated ? `뉴스 갱신: ${DATA.news.updated}` : "아직 뉴스를 모으지 않았어요.";
    $("#news-days").textContent = DATA.news?.days ? `최근 ${DATA.news.days}일 · ${news.length}건` : "";
    const plats = ["all", ...DATA.platforms.map(p => p.id).filter(p => news.some(n => n.platform === p))];
    $("#news-filter").innerHTML = plats.map(p => `<button class="${newsPlat === p ? "is-on" : ""}" data-news="${p}">${p === "all" ? "전체" : PLAT[p].icon + " " + esc(PLAT[p].name)}</button>`).join("");
    const shown = news.filter(n => newsPlat === "all" || n.platform === newsPlat).slice(0, 60);
    $("#news").innerHTML = shown.length ? shown.map(n => `<li><span class="nd">${esc((n.date || "").slice(5))}</span>
      <div><span class="np">${PLAT[n.platform]?.icon || ""}</span> <a href="${esc(n.link)}" target="_blank" rel="noopener">${esc(n.title)}</a><span class="ns">${n.official ? "공식 · " : ""}${esc(n.source)}</span></div></li>`).join("")
      : `<li class="empty">뉴스가 없어요. <code>python tools/update_trends.py</code> 를 실행하세요.</li>`;
    $("#batches").innerHTML = DATA.batches.map(b => `<div class="batch"><b>${esc(b.id)}</b><span>${esc(b.by)} · ${esc(b.date)} · ${b.count}개</span><button class="btn" data-batch="${esc(b.id)}">이 회차 보기</button></div>`).join("");
    // 최근 3일 안 뉴스가 있으면 탭에 점 표시
    const recent = news.some(n => n.date && (Date.now() - new Date(n.date)) < 3 * 864e5);
    $("#news-dot").hidden = !recent;
  }

  // ── 공통 ──────────────────────────────────────────────
  function setView(v) {
    $$(".tab").forEach(t => t.classList.toggle("is-on", t.dataset.view === v));
    $$(".view").forEach(el => el.classList.toggle("is-on", el.id === "view-" + v));
    window.scrollTo({ top: 0 });
    if (v === "dash" && window.renderDash) window.renderDash(true);
    if (v === "dash" && !location.hash.startsWith("#dash")) history.replaceState(null, "", "#dash");
    if (v !== "dash" && location.hash.startsWith("#dash")) history.replaceState(null, "", location.pathname + location.search);
  }
  window.mlSetView = setView;
  let toastT;
  window.mlToast = msg => toast(msg);
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 1600);
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); }
    catch (e) { const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); }
    toast("복사했어요");
  }
  function refreshCards() { renderGrid(); if ($("#view-quiz").classList.contains("is-on")) renderQuiz(); renderTrends(); }

  document.addEventListener("click", e => {
    if (e.target.matches("[data-auth-close]")) return closeAuth();
    const t = e.target.closest("button, a, article.card, [data-close]");
    if (!t) return;
    if (t.matches("[data-stop]")) return;
    if (t.matches("[data-close]")) return closeDetail();
    const d = t.dataset;
    if (d.auth) { e.preventDefault(); e.stopPropagation(); return openAuth(d.auth, d.why); }
    if (d.authTab) return switchAuthTab(d.authTab);
    if (t.matches("[data-auth-close]")) return closeAuth();
    if (d.logout !== undefined) { window.ML?.signOut(); toast("로그아웃했어요"); return; }
    if (d.start) {
      e.stopPropagation();
      return startItem(d.start);
    }
    if (d.dashItem) return gotoDashItem(d.dashItem);
    if (d.view) { e.preventDefault(); closeDetail(); setView(d.view); return; }
    if (d.fav) {
      e.stopPropagation();
      favs.has(d.fav) ? favs.delete(d.fav) : favs.add(d.fav); saveFavs();
      toast(favs.has(d.fav) ? "즐겨찾기에 담았어요" : "즐겨찾기에서 뺐어요");
      refreshCards(); if (!$("#sheet").hidden) openDetail(d.fav, false);
      return;
    }
    if (d.copy !== undefined) { e.stopPropagation(); return copy(d.copy); }
    if (d.open) { e.stopPropagation(); return openDetail(d.open); }
    if (d.roadmap) return gotoRoadmap(d.roadmap);
    if (d.rm) {
      const [id, i] = d.rm.split("|");
      if (!window.mlGate("로드맵 단계를 체크하려면 로그인해 주세요.", () => window.ML.saveItem(id, { steps: { [i]: true } }).then(() => toast("체크했어요 ✓")))) return;
      window.ML.saveItem(id, { steps: { [i]: !stepDone(id, i) } }).catch(err => toast(window.ML.message(err)));
      return;
    }
    if (d.method !== undefined) { state.method = state.method === d.method ? null : d.method; return renderBrowse(); }
    if (d.platform !== undefined) { state.platform = d.platform || null; return renderBrowse(); }
    if (d.type) { state.type = d.type; return renderBrowse(); }
    if (d.tag) { state.q = d.tag; $("#q").value = d.tag; return renderGrid(); }
    if (d.gotoMethod || d.gotoPlatform) {
      closeDetail(); setView("browse");
      Object.assign(state, { q: "", type: "전체", method: d.gotoMethod || null, platform: d.gotoPlatform || null }); $("#q").value = "";
      return renderBrowse();
    }
    if (d.news) { newsPlat = d.news; return renderTrends(); }
    if (d.batch) {
      setView("browse"); Object.assign(state, { q: "", platform: null, method: null, type: "전체" }); $("#q").value = "";
      renderBrowse();
      const ids = new Set(DATA.items.filter(i => i.batch === d.batch).map(i => i.id));
      $("#grid").innerHTML = sortItems(DATA.items.filter(i => ids.has(i.id))).map(card).join("");
      $("#count").textContent = `${d.batch} · ${ids.size}개`;
      return;
    }
    if (t.closest(".opts")) { const q = t.closest(".opts").dataset.q; quiz[q] = quiz[q] === t.dataset.v ? null : t.dataset.v; return renderQuiz(); }
    if (t.matches("article.card")) return openDetail(t.dataset.id);
  });
  document.addEventListener("change", e => {
    const k = e.target.dataset.step;
    if (k) {
      const [id, i] = k.split("|");
      if (!window.mlGate("단계를 체크하려면 로그인해 주세요.", () => window.ML.saveItem(id, { steps: { [i]: true } }).then(() => { toast("체크했어요 ✓ 내 대시보드에 담겼어요"); openDetail(id, false); }))) { e.target.checked = false; return; }
      e.target.closest("li").classList.toggle("done", e.target.checked);
      window.ML.saveItem(id, { steps: { [i]: e.target.checked } }).catch(err => toast(window.ML.message(err)));
    }
  });
  $("#q").addEventListener("input", e => { state.q = e.target.value.trim(); renderGrid(); });
  $("#only-verified").addEventListener("change", e => { state.verified = e.target.checked; renderGrid(); });
  $("#only-fav").addEventListener("change", e => { state.fav = e.target.checked; renderGrid(); });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && !$("#auth").hidden) return closeAuth();
    if (e.key === "Escape" && !$("#sheet").hidden) closeDetail();
    if (e.key === "/" && document.activeElement !== $("#q") && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); setView("browse"); $("#q").focus(); }
  });

  // ── 로그인 창 ──────────────────────────────────────────
  let authReturn = null;
  function openAuth(tab = "login", why) {
    authReturn = document.activeElement;
    $("#auth-why").textContent = why || "로그인하면 수익화 진행 상황이 계정에 저장돼서 폰·PC 어디서든 이어서 할 수 있어요.";
    switchAuthTab(tab);
    $("#auth").hidden = false;
    document.body.style.overflow = "hidden";
    if (!window.ML) setAuthMsg("로그인 기능을 불러오는 중이에요. 인터넷 연결을 확인해 주세요.", "error");
  }
  function closeAuth() {
    $("#auth").hidden = true;
    if (!isIn()) pendingAct = null;
    if ($("#sheet").hidden) document.body.style.overflow = "";
    authReturn?.focus?.();
  }
  function switchAuthTab(tab) {
    $$("[data-auth-tab]").forEach(b => b.classList.toggle("is-on", b.dataset.authTab === tab));
    $("#login-form").hidden = tab !== "login";
    $("#signup-form").hidden = tab !== "signup";
    setAuthMsg("");
    setTimeout(() => (tab === "login" ? $("#login-form") : $("#signup-form")).querySelector("input")?.focus(), 30);
  }
  function setAuthMsg(msg, state = "") { const m = $("#auth-msg"); m.textContent = msg; m.dataset.state = state; }
  async function runAuth(form, fn, okMsg) {
    if (!window.ML) return setAuthMsg("로그인 기능을 아직 불러오지 못했어요. 새로고침해 주세요.", "error");
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true;
    try { await fn(); setAuthMsg(okMsg, "ok"); form.reset(); setTimeout(closeAuth, 500); toast(okMsg); }
    catch (err) { setAuthMsg(window.ML.message(err), "error"); }
    finally { btn.disabled = false; }
  }
  $("#login-form").addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target, email = f.email.value.trim(), password = f.password.value;
    if (!email || !password) return setAuthMsg("이메일과 비밀번호를 입력해 주세요.", "error");
    setAuthMsg("로그인 중…");
    runAuth(f, () => window.ML.signIn({ email, password }), "로그인했어요");
  });
  $("#signup-form").addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target, name = f.elements.name.value.trim(), email = f.email.value.trim(), password = f.password.value;
    if (!name) return setAuthMsg("이름(닉네임)을 입력해 주세요.", "error");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return setAuthMsg("이메일 형식이 올바르지 않아요.", "error");
    if (password.length < 8) return setAuthMsg("비밀번호는 8자 이상으로 정해 주세요.", "error");
    if (password !== f.passwordConfirm.value) { f.passwordConfirm.focus(); return setAuthMsg("비밀번호가 서로 달라요.", "error"); }
    setAuthMsg("계정을 만드는 중…");
    runAuth(f, () => window.ML.signUp({ name, email, password }), `${name}님, 가입을 환영해요`);
  });
  $("#reset-pw").addEventListener("click", async () => {
    const email = $("#login-form").email.value.trim();
    if (!email) return setAuthMsg("위 칸에 가입한 이메일을 먼저 적어 주세요.", "error");
    try { await window.ML.resetPassword(email); setAuthMsg("비밀번호 재설정 메일을 보냈어요. 메일함을 확인해 주세요.", "ok"); }
    catch (err) { setAuthMsg(window.ML?.message(err) || "잠시 후 다시 시도해 주세요.", "error"); }
  });

  function renderAcct() {
    const u = window.ML?.user;
    $("#acct").innerHTML = u
      ? `<button class="acct-me" data-view="dash" title="내 대시보드"><span class="acct-av">${esc(u.name.slice(0, 1))}</span><span class="acct-name">${esc(u.name)}</span></button><button class="btn ghost" data-logout>로그아웃</button>`
      : `<button class="btn primary" data-auth="login">로그인</button>`;
    $(".tab-dash").textContent = u ? "내 대시보드" : "🔒 내 대시보드";
  }
  function startItem(id) {
    if (!window.mlGate("이 수익화를 시작하려면 로그인해 주세요.", () => startItem(id))) return;
    if (started(id)) return openDetail(id, true, true);
    window.ML.saveItem(id, {})
      .then(() => toast("▶ 시작했어요 — 아래 단계를 하나씩 체크해 보세요"))
      .catch(err => toast(window.ML.message(err)));
    openDetail(id, true, true);
  }
  function gotoDashItem(id) {
    closeDetail(); setView("dash");
    window.renderDash?.(false, id);
  }
  function refreshAll() {
    renderGrid(); renderRoadmaps();
    if ($("#view-quiz").classList.contains("is-on")) renderQuiz();
    if (!$("#sheet").hidden) { const m = location.hash.match(/^#item=(.+)$/); if (m) openDetail(decodeURIComponent(m[1]), false); }
    if ($("#view-dash").classList.contains("is-on")) window.renderDash?.();
  }
  document.addEventListener("ml:auth", () => {
    renderAcct(); refreshAll();
    if (!isIn()) return;
    if (!$("#auth").hidden) closeAuth();
    const act = pendingAct; pendingAct = null;
    if (act) Promise.resolve().then(act).catch(err => toast(window.ML.message(err)));
  });
  document.addEventListener("ml:progress", refreshAll);
  window.mlData = { DATA, BY_ID, PLAT, esc, openDetail };

  // 시작
  $("#stat-total").textContent = DATA.items.length;
  $("#built-at").textContent = DATA.built_at || "";
  renderBrowse(); renderRoadmaps(); renderQuiz(); renderTrends();
  const m = location.hash.match(/^#item=(.+)$/);
  if (m) openDetail(decodeURIComponent(m[1]), false);
  if (location.hash.startsWith("#dash")) setView("dash");
})();
