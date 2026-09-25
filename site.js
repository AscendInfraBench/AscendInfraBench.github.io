(() => {
  /* ==========================================================================
     0. Bilingual i18n Engine (Default: Simplified Chinese 'zh', toggleable 'en')
     ========================================================================== */
  const urlLang = new URLSearchParams(location.search).get('lang');
  let currentLang = 'zh';
  try {
    if (urlLang === 'en' || urlLang === 'zh') {
      currentLang = urlLang;
      localStorage.setItem('ascend_lang', currentLang);
    } else if (localStorage.getItem('ascend_lang') === 'en') {
      currentLang = 'en';
    }
  } catch (_) {
    if (urlLang === 'en') currentLang = 'en';
  }

  const isZh = () => currentLang === 'zh';
  const t = (zh, en) => (currentLang === 'zh' ? zh : en);

  const STAGE_LABELS = {
    S: { zh: '推理服务', en: 'Serving' },
    T: { zh: '预训练', en: 'Pre-Training' },
    R: { zh: '强化学习训练', en: 'RL Training' },
  };

  const SCOPE_LABELS = {
    Fixed: { zh: '实现优化', en: 'Implementation Optimization' },
    Joint: { zh: '联合优化', en: 'Joint Optimization' },
    Adapt: { zh: '模型适配', en: 'Model Adaptation' },
    OpenBuild: { zh: '开放构建', en: 'Open Build' },
  };

  const OUTCOME_LABELS = {
    admitted: { zh: '有效', en: 'Valid' },
    correctness_failure: { zh: '正确性未通过', en: 'Correctness rejected' },
    source_rejection: { zh: '源码审查拒绝', en: 'Source review rejected' },
    measurement_failure: { zh: '性能测量失败', en: 'Measurement failed' },
  };

  const PHASE_LABELS = {
    inspect: { zh: '探索查看', en: 'Inspect' },
    edit: { zh: '代码编辑', en: 'Edit' },
    validate: { zh: '验证测试', en: 'Validate' },
    execute: { zh: '执行运行', en: 'Execute' },
    build: { zh: '构建编译', en: 'Build' },
    profile: { zh: '性能剖析', en: 'Profile' },
    rollback: { zh: '回滚操作', en: 'Rollback' },
    other: { zh: '其他', en: 'Other' },
  };

  const langListeners = [];
  function onLangChange(fn) {
    langListeners.push(fn);
  }

  const cssHref = document.querySelector('link[rel="stylesheet"]')?.getAttribute('href') || '';
  const rootPrefix = cssHref.startsWith('../') ? '../' : '';

  /* Inject Ascend NPU × Coding Agent SVG favicon & upgrade header brand emblem across all 217 pages */
  if (!document.querySelector('link[rel="icon"]')) {
    const iconLink = document.createElement('link');
    iconLink.rel = 'icon';
    iconLink.type = 'image/svg+xml';
    iconLink.href = `${rootPrefix}favicon.svg`;
    document.head.append(iconLink);
  }
  document.querySelectorAll('.brand-mark').forEach(mark => {
    mark.classList.add('is-emblem');
    const img = document.createElement('img');
    img.src = `${rootPrefix}favicon.svg`;
    img.alt = '';
    img.width = 34;
    img.height = 34;
    mark.replaceChildren(img);
  });

  /* Official self-hosted AI lab SVG logos (icons/) */
  const AGENT_ICONS = {
    astra: 'icons/openai.svg',
    codex: 'icons/openai.svg',
    fable: 'icons/claude-color.svg',
    opus: 'icons/claude-color.svg',
    glm: 'icons/zai.svg',
    kimi: 'icons/kimi-color.svg',
    deepseek: 'icons/deepseek-color.svg',
    gemini: 'icons/gemini-color.svg',
    minimax: 'icons/minimax-color.svg',
  };

  const NAME_TO_AGENT = {
    'GPT-6 Astra': 'astra',
    'GPT-5.6 Sol': 'codex',
    'Claude Fable 5.1': 'fable',
    'GLM-5.3': 'glm',
    'Kimi K3': 'kimi',
    'Claude Opus 5': 'opus',
    'DeepSeek-V4-Pro': 'deepseek',
    'Gemini 3.7 Flash': 'gemini',
    'MiniMax M3': 'minimax',
  };

  function makeLogoImg(agentId, className, size) {
    const src = AGENT_ICONS[agentId];
    if (!src) return null;
    const img = document.createElement('img');
    img.className = className;
    img.src = `${rootPrefix}${src}`;
    img.alt = '';
    img.width = size;
    img.height = size;
    img.decoding = 'async';
    return img;
  }

  /* ==========================================================================
     1. Shared Header Chrome, Footer & Evaluation Code Availability Modal
     ========================================================================== */
  const langButtons = [...document.querySelectorAll('.lang-btn[data-lang]')];
  let codeModal = null;

  function renderCodeModalContent() {
    if (!codeModal) return;
    codeModal.innerHTML =
      '<div class="code-modal-bar"></div>' +
      '<div class="code-modal-body">' +
        '<div class="code-modal-head">' +
          '<div>' +
            `<span class="code-modal-kicker">${t('代码与评测产物开放状态', 'CODE & ARTIFACT AVAILABILITY')}</span>` +
            `<h3 id="code-modal-title">${t('基准评测代码开源进度', 'Benchmark Evaluation Code')}</h3>` +
          '</div>' +
          `<button type="button" class="code-modal-close" aria-label="${t('关闭弹窗', 'Close dialog')}">&times;</button>` +
        '</div>' +
        `<span class="code-modal-status"><span class="code-status-dot" aria-hidden="true"></span>${t('内部开源审查进行中', 'Under internal open-source review')}</span>` +
        `<p class="code-modal-quote">${t(
          '基准评测代码目前正处于内部开源审查流程，审查完成后将第一时间公开。',
          'The benchmark evaluation code is currently undergoing internal open-source review and will be made publicly available as soon as the process concludes.'
        )}</p>` +
        `<p class="code-modal-sub">${t(
          '在此期间，全部 216 次评测的完整轨迹、候选 Git 代码补丁及原始榜单数据表均已开放，可直接在站内浏览或下载。',
          'In the meantime, all 216 evaluation runs, tool trajectories, candidate Git patches, and raw leaderboard tables are available to inspect and download here.'
        )}</p>` +
        '<div class="code-modal-actions">' +
          `<a class="btn" href="${rootPrefix}leaderboard.csv" download>↓ leaderboard.csv</a>` +
          `<a class="btn" href="${rootPrefix}leaderboard.json" download>↓ leaderboard.json</a>` +
          `<button type="button" class="btn btn-primary code-modal-done">${t('知道了', 'Got it')}</button>` +
        '</div>' +
      '</div>';
    const closeModal = () => { if (codeModal.open) codeModal.close(); };
    codeModal.querySelector('.code-modal-close').addEventListener('click', closeModal);
    codeModal.querySelector('.code-modal-done').addEventListener('click', closeModal);
  }

  const codeTriggers = [...document.querySelectorAll('[data-code-modal]')];
  if (codeTriggers.length) {
    codeModal = document.createElement('dialog');
    codeModal.className = 'code-modal';
    codeModal.setAttribute('aria-labelledby', 'code-modal-title');
    renderCodeModalContent();
    document.body.append(codeModal);
    codeModal.addEventListener('click', event => {
      if (event.target === codeModal && codeModal.open) codeModal.close();
    });
    codeTriggers.forEach(btn =>
      btn.addEventListener('click', () => {
        if (typeof codeModal.showModal === 'function') codeModal.showModal();
        else codeModal.setAttribute('open', '');
      })
    );
  }

  function applySharedChromeI18n() {
    document.documentElement.lang = isZh() ? 'zh-CN' : 'en';
    langButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === currentLang)));

    const skip = document.querySelector('.skip');
    if (skip) skip.textContent = t('跳至正文内容', 'Skip to content');

    const nav = document.querySelector('.site-header nav');
    if (nav) {
      const links = [...nav.querySelectorAll('a')];
      if (links[0]) links[0].textContent = t('概览', 'Overview');
      if (links[1]) links[1].textContent = t('排行榜', 'Leaderboard');
      if (links[2]) links[2].textContent = t('评测记录', 'Runs');
      if (links[3]) links[3].textContent = t('阅读指南', 'Guide');
      const codeLbl = nav.querySelector('.nav-code-label');
      if (codeLbl) codeLbl.textContent = t('代码', 'Code');
      const codeTag = nav.querySelector('.nav-pill-tag');
      if (codeTag) codeTag.textContent = t('即将开源', 'Soon');
    }

    const footerSpan = document.querySelector('.footer-inner span');
    if (footerSpan) {
      footerSpan.textContent = t(
        '面向昇腾 NPU 的大模型全生命周期基础设施工程编程智能体评测基准。',
        'Benchmarking coding agents for full-lifecycle LLM infrastructure engineering on Ascend NPUs.'
      );
    }
    const footerLink = document.querySelector('.footer-inner a');
    if (footerLink) footerLink.textContent = t('返回顶部 ↑', 'Back to overview ↑');

    renderCodeModalContent();
  }

  function setLanguage(lang) {
    currentLang = lang === 'en' ? 'en' : 'zh';
    try {
      localStorage.setItem('ascend_lang', currentLang);
    } catch (_) {}
    applySharedChromeI18n();
    langListeners.forEach(fn => fn());
  }

  langButtons.forEach(btn =>
    btn.addEventListener('click', () => setLanguage(btn.dataset.lang))
  );

  /* ==========================================================================
     2. Run Detail Pages (runs/*.html)
     ========================================================================== */
  const detailHero = document.querySelector('.detail-hero');
  if (detailHero) {
    document.querySelectorAll('.legend span').forEach(el => {
      el.dataset.phase = el.textContent.trim().toLowerCase();
    });
    document.querySelectorAll('.phase-count').forEach(el => {
      const label = el.querySelector('span');
      if (label) el.dataset.phase = label.textContent.trim().toLowerCase();
    });

    const h1Text = detailHero.querySelector('h1')?.textContent.trim() || '';
    const taskMatch = h1Text.match(/^([STR]\d{2})\b/);
    const taskCode = taskMatch ? taskMatch[1] : '';
    const stageKey = taskCode ? taskCode[0] : 'S';
    const runMatch = location.pathname.match(/(run-[a-f0-9]+)\.html$/i);
    const currentRunId = runMatch ? runMatch[1] : '';

    /* Snapshot original static texts so bilingual toggle is 100% lossless */
    const eyebrowEl = detailHero.querySelector('.eyebrow');
    const origEyebrowParts = eyebrowEl ? eyebrowEl.textContent.trim().split('·').map(s => s.trim()) : ['', ''];
    const agentDisplayName = origEyebrowParts[0] || '';

    const statusTagEl = detailHero.querySelector('.status-tag');
    const origStatusEn = statusTagEl?.textContent.trim() || 'Valid';
    let outcomeKey = 'admitted';
    if (/correctness/i.test(origStatusEn)) outcomeKey = 'correctness_failure';
    else if (/measurement/i.test(origStatusEn)) outcomeKey = 'measurement_failure';
    else if (/source/i.test(origStatusEn)) outcomeKey = 'source_rejection';

    const subtitleEl = detailHero.querySelector('.detail-subtitle');
    const origSubtitle = subtitleEl?.textContent.trim() || '';
    const subParts = origSubtitle.split('·').map(s => s.trim());
    const taskSpecEn = subParts[0] || origSubtitle;
    const scopeNameEn = subParts[1] || '';
    let scopeKey = '';
    Object.entries(SCOPE_LABELS).forEach(([k, v]) => {
      if (v.en.toLowerCase() === scopeNameEn.toLowerCase()) scopeKey = k;
    });

    /* Diff & trajectory counts */
    const patchDetailsAll = [...document.querySelectorAll('.artifacts details')];
    let totalDiffAdd = 0;
    let totalDiffDel = 0;
    let totalChangedFiles = 0;
    patchDetailsAll.forEach(det => {
      const pEl = det.querySelector('pre.patch');
      if (pEl) {
        totalDiffAdd += pEl.querySelectorAll('.line.add').length;
        totalDiffDel += pEl.querySelectorAll('.line.del').length;
      }
      const sumTxt = det.querySelector('summary')?.textContent || '';
      const fm = sumTxt.match(/(\d+)\s+changed\s+files?/i);
      if (fm) totalChangedFiles += Number(fm[1]);
    });
    const binaryCount = document.querySelectorAll('.binary-list li').length;
    const subagentCount = document.querySelectorAll('.agent-branch').length;
    const rawMetrics = [...detailHero.querySelectorAll('.detail-metrics .metric')];
    const origRatioText = rawMetrics[0]?.querySelector('strong')?.textContent.trim() || '—';
    const origEventsText = rawMetrics[1]?.querySelector('strong')?.textContent.trim() || '0';
    const isRunValid = outcomeKey === 'admitted';

    const metricsGrid = detailHero.querySelector('.detail-metrics');
    let mRatio = null;
    let rankMetricEl = null;
    let mEvents = null;
    let mDiff = null;

    /* Sidebar references */
    const asidePanels = [...document.querySelectorAll('.detail-aside .panel')];
    const detailsPanel = asidePanels[0];
    const resultPanel = asidePanels[1];
    const contextRows = [];

    if (detailsPanel) {
      const h2 = detailsPanel.querySelector('h2');
      const agentId = NAME_TO_AGENT[h2?.textContent.trim() || ''];
      if (h2 && agentId) {
        const logo = makeLogoImg(agentId, 'aside-logo', 24);
        if (logo) {
          h2.classList.add('aside-brand');
          h2.prepend(logo);
        }
      }
      detailsPanel.querySelectorAll('.context-list li').forEach(li => {
        const keyEl = li.querySelector('span');
        const valEl = li.querySelector('strong');
        const keyEn = keyEl?.textContent.trim() || '';
        const valEn = valEl?.textContent.trim() || '';
        if (keyEn === 'Agent') {
          li.remove();
          return;
        }
        contextRows.push({ li, keyEl, valEl, keyEn, valEn });
        if (keyEn === 'Run' && valEl && valEn) {
          const cbtn = document.createElement('button');
          cbtn.type = 'button';
          cbtn.className = 'copy-id-btn';
          cbtn.textContent = t('复制', 'Copy');
          cbtn.addEventListener('click', () => {
            if (navigator.clipboard?.writeText) {
              navigator.clipboard.writeText(valEn).then(() => {
                cbtn.textContent = '✓';
                cbtn.classList.add('is-copied');
                setTimeout(() => {
                  cbtn.textContent = t('复制', 'Copy');
                  cbtn.classList.remove('is-copied');
                }, 1500);
              }).catch(() => {});
            }
          });
          valEl.append(cbtn);
        }
      });
    }

    if (resultPanel) {
      resultPanel.classList.add('result-panel');
      if (outcomeKey === 'admitted') resultPanel.classList.add('is-ok');
      else if (outcomeKey === 'correctness_failure') resultPanel.classList.add('is-c');
      else if (outcomeKey === 'measurement_failure') resultPanel.classList.add('is-m');
      else resultPanel.classList.add('is-s');
    }

    /* Trajectory profiler state */
    const timeline = document.querySelector('.timeline-disclosure');
    const activityPanel = document.getElementById('activity');
    const allEvents = [...document.querySelectorAll('.timeline-event')];
    const allPhaseBars = [...document.querySelectorAll('.phase-bars')];
    const allBars = [...document.querySelectorAll('.phase-bars i')];
    const phaseCounts = [...document.querySelectorAll('.phase-count')];
    const legendSpans = [...document.querySelectorAll('.legend span')];
    const isClockRun = Boolean(document.querySelector('.agent-clock'));

    const eventMeta = allEvents.map(el => ({
      el,
      agentId: el.dataset.agentId || 'main',
      first: Number(el.dataset.firstCall || 0),
      last: Number(el.dataset.lastCall || 0),
      summary: el.querySelector('.event-summary')?.textContent.trim() || '',
      attention: el.classList.contains('attention'),
    }));

    function findEventForCall(callNum, agentId) {
      return (
        eventMeta.find(e => e.agentId === agentId && e.first <= callNum && callNum <= e.last) ||
        eventMeta.find(e => e.first <= callNum && callNum <= e.last) ||
        null
      );
    }

    let errorCallCount = 0;
    let missingCallCount = 0;
    allBars.forEach(bar => {
      const titleStr = bar.getAttribute('title') || '';
      const m = titleStr.match(/^#(\d+)\s+(\w+)\s*·\s*(.+)$/);
      if (m) {
        bar.dataset.call = m[1];
        bar.dataset.phase = m[2].toLowerCase();
        bar.dataset.status = m[3].trim().toLowerCase();
        bar.dataset.origTitle = titleStr;
        bar.removeAttribute('title');
        if (bar.dataset.status === 'error') {
          bar.classList.add('is-error');
          errorCallCount += 1;
        } else if (bar.dataset.status === 'missing_return') {
          bar.classList.add('is-missing');
          missingCallCount += 1;
        }
      }
    });

    const attentionEvents = allEvents.filter(e => e.classList.contains('attention'));
    const totalErrorSignals = allBars.length ? errorCallCount + missingCallCount : attentionEvents.length;

    /* Snapshot phase counts before rewriting innerHTML */
    const phaseEntries = phaseCounts
      .map(el => ({
        el,
        phase: el.dataset.phase || 'other',
        count: Number(el.querySelector('strong')?.textContent.trim() || 0),
      }))
      .filter(p => p.count > 0);
    const totalPhaseCalls = phaseEntries.reduce((s, p) => s + p.count, 0);

    let stackWrap = null;
    if (activityPanel && phaseEntries.length && totalPhaseCalls > 0) {
      activityPanel.classList.add('has-phase-counts');
      stackWrap = document.createElement('div');
      stackWrap.className = 'phase-stack-wrap';
      const anchor = activityPanel.querySelector('.agent-activity, .agent-clock, .legend');
      if (anchor) activityPanel.insertBefore(stackWrap, anchor);
    }

    const scrubBars = [];
    allPhaseBars.forEach(barsEl => {
      const container = barsEl.closest('.agent-activity') || barsEl.parentElement;
      const agentId = container?.dataset.agentId || 'main';
      const totalInBar = barsEl.querySelectorAll('i').length;

      const scrub = document.createElement('div');
      scrub.className = 'scrub-bar';
      barsEl.parentElement.insertBefore(scrub, barsEl);
      scrubBars.push(scrub);

      barsEl.addEventListener('pointermove', event => {
        const bar = event.target.closest('i[data-call]');
        if (!bar) return;
        const callNum = Number(bar.dataset.call);
        const phase = bar.dataset.phase || 'other';
        const status = bar.dataset.status || 'returned';
        const ev = findEventForCall(callNum, agentId);
        const isErr = status === 'error' || status === 'missing_return';
        const phLabel = PHASE_LABELS[phase] ? t(PHASE_LABELS[phase].zh, PHASE_LABELS[phase].en) : phase;
        const stLabel =
          status === 'error'
            ? t('报错', 'error')
            : status === 'missing_return'
            ? t('缺失返回', 'missing return')
            : t('正常返回', 'returned');
        scrub.innerHTML =
          `<span class="scrub-call">#${String(callNum).padStart(3, '0')} / ${totalInBar}</span>` +
          `<span class="scrub-phase">${phLabel}</span>` +
          `<span class="scrub-status${isErr ? ' is-err' : ''}">${stLabel}</span>` +
          (ev ? `<span class="scrub-summary">${ev.summary}</span>` : '');
      });

      barsEl.addEventListener('pointerleave', () => {
        scrub.innerHTML = `<span>${t('悬停色条查看工具调用详情 · 点击任意色条直达下方对应事件', 'Hover bars to inspect tool calls · click any bar to jump to its event in the timeline')}</span>`;
      });

      barsEl.addEventListener('click', event => {
        const bar = event.target.closest('i[data-call]');
        if (!bar) return;
        const callNum = Number(bar.dataset.call);
        const ev = findEventForCall(callNum, agentId);
        if (!ev) return;
        setTrajFilter('all', false);
        revealElement(ev.el);
      });
    });

    /* Timeline filter bar */
    let activeTrajFilter = 'all';
    let trajStatusEl = null;
    const trajChips = [];
    const timelineScroll = document.querySelector('.timeline-scroll');
    let trajFilterLabelEl = null;

    if (timelineScroll && allEvents.length) {
      const filterBar = document.createElement('div');
      filterBar.className = 'traj-filter-bar';
      trajFilterLabelEl = document.createElement('span');
      trajFilterLabelEl.className = 'traj-filter-label';
      filterBar.append(trajFilterLabelEl);

      const addChip = (key, cnt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'traj-chip';
        btn.dataset.filterKey = key;
        btn.dataset.count = String(cnt);
        btn.setAttribute('aria-pressed', String(key === 'all'));
        btn.addEventListener('click', () => togglePhaseFilter(key, false));
        trajChips.push(btn);
        filterBar.append(btn);
      };

      addChip('all', allEvents.length);
      if (attentionEvents.length) addChip('attention', attentionEvents.length);
      const seenPhases = new Set();
      phaseEntries.forEach(p => {
        if (seenPhases.has(p.phase)) return;
        const cnt = allEvents.filter(e => e.classList.contains(p.phase)).length;
        if (cnt > 0) {
          seenPhases.add(p.phase);
          addChip(p.phase, cnt);
        }
      });

      trajStatusEl = document.createElement('span');
      trajStatusEl.className = 'traj-filter-status';
      filterBar.append(trajStatusEl);

      const helpNode = timelineScroll.querySelector('.timeline-help');
      if (helpNode) helpNode.insertAdjacentElement('afterend', filterBar);
      else timelineScroll.prepend(filterBar);
    }

    function updateTrajStatusText() {
      if (!trajStatusEl) return;
      const shown = allEvents.filter(e => !e.hidden).length;
      trajStatusEl.textContent =
        activeTrajFilter === 'all'
          ? t(`共 ${allEvents.length} 个事件组`, `${allEvents.length} groups`)
          : t(`已筛选 ${shown} / ${allEvents.length} 组`, `${shown} of ${allEvents.length} groups`);
    }

    function setTrajFilter(key, openTimeline) {
      activeTrajFilter = key;
      allEvents.forEach(ev => {
        const match =
          key === 'all' ||
          (key === 'attention' ? ev.classList.contains('attention') : ev.classList.contains(key));
        ev.hidden = !match;
      });
      allPhaseBars.forEach(pb => {
        pb.classList.toggle('is-filtering', key !== 'all');
        pb.querySelectorAll('i').forEach(bar => {
          const match =
            key === 'all' ||
            (key === 'attention'
              ? bar.classList.contains('is-error') || bar.classList.contains('is-missing')
              : bar.classList.contains(key));
          bar.classList.toggle('is-match', match);
        });
      });
      document.querySelectorAll('.agent-clock').forEach(clock => {
        clock.classList.toggle('is-filtering', key !== 'all');
        clock.querySelectorAll('.clock-mark').forEach(mark => {
          const match =
            key === 'all' ||
            (key === 'attention' ? mark.classList.contains('is-error') : mark.classList.contains(key));
          mark.classList.toggle('is-match', match);
        });
      });
      phaseCounts.forEach(pc => pc.classList.toggle('is-active', pc.dataset.phase === key));
      legendSpans.forEach(sp => sp.classList.toggle('is-active', sp.dataset.phase === key));
      trajChips.forEach(ch => ch.setAttribute('aria-pressed', String(ch.dataset.filterKey === key)));
      updateTrajStatusText();
      if (openTimeline && timeline) {
        timeline.open = true;
        timeline.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }

    function togglePhaseFilter(key, openTimeline) {
      const next = activeTrajFilter === key && key !== 'all' ? 'all' : key;
      setTrajFilter(next, openTimeline);
    }

    phaseCounts.forEach(pc => {
      pc.classList.add('is-clickable');
      pc.addEventListener('click', () => togglePhaseFilter(pc.dataset.phase, true));
    });
    legendSpans.forEach(sp => {
      sp.classList.add('is-clickable');
      sp.addEventListener('click', () => togglePhaseFilter(sp.dataset.phase, true));
    });

    function revealElement(el) {
      for (let node = el; node; node = node.parentElement) {
        if (node.tagName === 'DETAILS') node.open = true;
      }
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.classList.remove('is-flash');
      void el.offsetWidth;
      el.classList.add('is-flash');
    }

    /* Snapshot original text snippets in detail chrome for clean lossless ZH/EN toggle */
    const activityLabelSpans = [...document.querySelectorAll('.agent-activity-label')].map(el => ({
      strong: el.querySelector('strong'),
      strongEn: el.querySelector('strong')?.textContent.trim() || '',
      span: el.querySelector('span'),
      spanEn: el.querySelector('span')?.textContent.trim() || '',
    }));
    const timelineTotalEl = document.querySelector('.timeline-total');
    const timelineTotalEn = timelineTotalEl?.textContent.trim() || '';
    const timelineHelpEl = document.querySelector('.timeline-help');
    const timelineHelpEn = timelineHelpEl?.innerHTML || '';
    const mainAgentHeading = document.getElementById('agent-main');
    const clockCaptionEl = document.querySelector('.clock-caption');
    const clockCaptionEn = clockCaptionEl?.textContent.trim() || '';
    const patchSummaryMeta = patchDetailsAll.map(det => {
      const sum = det.querySelector('summary');
      const firstText = sum?.firstChild;
      const origTxt = firstText && firstText.nodeType === Node.TEXT_NODE ? firstText.textContent.trim() : '';
      const commitP = det.querySelector(':scope > p');
      const sha = commitP?.querySelector('code')?.textContent.trim() || '';
      return { sum, firstText, origTxt, commitP, sha };
    });

    /* Git Diff PR-Style +N/-M Diffstats & Copy Diff */
    const artifactsPanel = document.querySelector('.artifacts .panel');
    const copyDiffButtons = [];
    let expandAllBtn = null;
    let collapseAllBtn = null;

    if (patchDetailsAll.length) {
      patchDetailsAll.forEach(det => {
        const summary = det.querySelector('summary');
        const patchEl = det.querySelector('pre.patch');
        if (!summary || !patchEl) return;
        const addCount = patchEl.querySelectorAll('.line.add').length;
        const delCount = patchEl.querySelectorAll('.line.del').length;

        const right = document.createElement('span');
        right.className = 'diff-meta-right';
        right.innerHTML =
          `<span class="diff-stat"><span class="diff-add">+${addCount}</span><span class="diff-del">-${delCount}</span></span>`;

        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'diff-copy';
        copyBtn.addEventListener('click', event => {
          event.preventDefault();
          event.stopPropagation();
          const rawDiff = [...patchEl.querySelectorAll('.line')].map(l => l.textContent).join('\n');
          if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(rawDiff).then(() => {
              copyBtn.textContent = t('已复制 ✓', 'Copied ✓');
              copyBtn.classList.add('is-copied');
              setTimeout(() => {
                copyBtn.textContent = t('复制补丁', 'Copy diff');
                copyBtn.classList.remove('is-copied');
              }, 1800);
            }).catch(() => {});
          }
        });
        copyDiffButtons.push(copyBtn);
        right.append(copyBtn);
        summary.append(right);
      });

      if (patchDetailsAll.length >= 2 && artifactsPanel) {
        const bar = document.createElement('div');
        bar.className = 'artifacts-toolbar';
        expandAllBtn = document.createElement('button');
        expandAllBtn.type = 'button';
        expandAllBtn.className = 'btn';
        expandAllBtn.addEventListener('click', () => patchDetailsAll.forEach(d => { d.open = true; }));
        collapseAllBtn = document.createElement('button');
        collapseAllBtn.type = 'button';
        collapseAllBtn.className = 'btn';
        collapseAllBtn.addEventListener('click', () => patchDetailsAll.forEach(d => { d.open = false; }));
        bar.append(expandAllBtn, collapseAllBtn);
        artifactsPanel.insertBefore(bar, patchDetailsAll[0]);
      }
    }

    /* Loaded leaderboard.json context cache so language switching re-renders switcher, rank & sidebar cleanly */
    let loadedTaskCtx = null;
    let switcherEl = null;

    function renderDetailHeroMetrics() {
      if (!metricsGrid || rawMetrics.length !== 4) return;
      if (!mRatio) {
        mRatio = document.createElement('div');
        mRatio.className = 'metric';
        rankMetricEl = document.createElement('div');
        rankMetricEl.className = 'metric';
        mEvents = document.createElement('div');
        mEvents.className = 'metric';
        mDiff = document.createElement('div');
        mDiff.className = 'metric';
        metricsGrid.replaceChildren(mRatio, rankMetricEl, mEvents, mDiff);
      }

      const outLabel = t(OUTCOME_LABELS[outcomeKey].zh, OUTCOME_LABELS[outcomeKey].en);
      mRatio.innerHTML =
        `<strong>${origRatioText}</strong>` +
        `<span>${t('性能加速比', 'PERFORMANCE RATIO')}</span>` +
        `<small class="metric-sub">${isRunValid ? t('相对初始基线代码', 'vs. starting code') : outLabel}</small>`;

      rankMetricEl.className = 'metric';
      if (loadedTaskCtx && loadedTaskCtx.curEntry) {
        const { entries, validEntries, curEntry } = loadedTaskCtx;
        if (curEntry.isValid) {
          const rankNum = validEntries.findIndex(e => e.runId === currentRunId) + 1;
          if (rankNum === 1) rankMetricEl.classList.add('is-rank-top');
          rankMetricEl.innerHTML =
            `<strong>#${rankNum} / ${entries.length}</strong>` +
            `<span>${t('同任务排名', 'TASK RANK')}</span>` +
            `<small class="metric-sub">${t(`${taskCode} 共 ${validEntries.length}/${entries.length} 有效`, `${validEntries.length}/${entries.length} valid on ${taskCode}`)}</small>`;
        } else {
          rankMetricEl.classList.add('is-rejected');
          rankMetricEl.innerHTML =
            `<strong>${t('未通过', 'Rejected')}</strong>` +
            `<span>${t('同任务排名', 'TASK RANK')}</span>` +
            `<small class="metric-sub">${t(`${taskCode} 共 ${validEntries.length}/${entries.length} 智能体有效`, `${validEntries.length}/${entries.length} agents valid on ${taskCode}`)}</small>`;
        }
      } else {
        if (!isRunValid) rankMetricEl.classList.add('is-rejected');
        rankMetricEl.innerHTML =
          `<strong>${isRunValid ? '—' : t('未通过', 'Rejected')}</strong>` +
          `<span>${t('同任务排名', 'TASK RANK')}</span>` +
          `<small class="metric-sub">${taskCode ? t(`${taskCode} · 9 个智能体`, `on ${taskCode} · 9 agents`) : outLabel}</small>`;
      }

      const evSubParts = [];
      if (allBars.length) {
        evSubParts.push(errorCallCount ? t(`${errorCallCount} 次报错`, `${errorCallCount} errors`) : t('0 次工具报错', '0 errors'));
      } else if (attentionEvents.length) {
        evSubParts.push(t(`${attentionEvents.length} 处异常关注`, `${attentionEvents.length} attention`));
      }
      if (subagentCount) {
        evSubParts.push(t(`${subagentCount} 个子智能体`, `${subagentCount} subagent${subagentCount === 1 ? '' : 's'}`));
      }
      mEvents.innerHTML =
        `<strong>${origEventsText}</strong>` +
        `<span>${t('工具调用数', 'TOOL EVENTS')}</span>` +
        `<small class="metric-sub">${evSubParts.join(' · ') || t('已记录工具调用', 'Recorded tool calls')}</small>`;

      const hasDiff = patchDetailsAll.length > 0 && (totalDiffAdd > 0 || totalDiffDel > 0);
      const diffSub = patchDetailsAll.length === 0
        ? (binaryCount ? t(`${binaryCount} 个二进制文件`, `${binaryCount} binary file${binaryCount === 1 ? '' : 's'}`) : t('无代码变更', 'No captured changes'))
        : isZh()
          ? `${patchDetailsAll.length} 份补丁${totalChangedFiles ? ` · ${totalChangedFiles} 个文件` : ''}${binaryCount ? ` · +${binaryCount} 二进制` : ''}`
          : `${patchDetailsAll.length} patch${patchDetailsAll.length === 1 ? '' : 'es'}${totalChangedFiles ? ` · ${totalChangedFiles} file${totalChangedFiles === 1 ? '' : 's'}` : ''}${binaryCount ? ` · +${binaryCount} bin` : ''}`;
      mDiff.innerHTML =
        (hasDiff
          ? `<div class="metric-diff"><span class="metric-diff-add">+${totalDiffAdd}</span><span class="metric-diff-del">-${totalDiffDel}</span></div>`
          : `<strong>${patchDetailsAll.length ? t('0 行', '0 lines') : t('无改动', 'No diff')}</strong>`) +
        `<span>${t('代码改动', 'CODE DIFF')}</span>` +
        `<small class="metric-sub">${diffSub}</small>`;
    }

    function renderDetailTaskContext() {
      if (!loadedTaskCtx) return;
      const { entries, validEntries, curEntry } = loadedTaskCtx;

      /* 1. Same-task 9-agent switcher */
      if (!switcherEl) {
        switcherEl = document.createElement('div');
        switcherEl.className = 'task-switcher';
        const detailNav = detailHero.querySelector('.detail-nav');
        if (detailNav) detailHero.insertBefore(switcherEl, detailNav);
        else detailHero.append(switcherEl);
      }
      switcherEl.innerHTML = '';
      const head = document.createElement('div');
      head.className = 'task-switcher-head';
      head.innerHTML =
        `<span>${t(`同任务 <strong>${taskCode}</strong> 智能体横向对比`, `Compare agents on <strong>${taskCode}</strong>`)}</span>` +
        `<span>${t(`${validEntries.length}/${entries.length} 有效`, `${validEntries.length}/${entries.length} valid`)}</span>`;
      const list = document.createElement('div');
      list.className = 'task-switcher-list';
      entries.forEach(entry => {
        const a = document.createElement('a');
        a.className = 'switcher-pill' + (entry.isValid ? '' : ' is-rejected');
        a.href = `${entry.runId}.html`;
        if (entry.runId === currentRunId) a.setAttribute('aria-current', 'page');
        const shortName = entry.name.replace(/^Claude\s+/, '').replace(/^Gemini\s+/, 'Gem ');
        a.title = `${entry.name} · ${taskCode}: ${entry.badge}`;
        const logo = makeLogoImg(entry.agentId, 'switcher-logo', 15);
        if (logo) a.append(logo);
        const nameSpan = document.createElement('span');
        nameSpan.textContent = shortName;
        const scoreStrong = document.createElement('strong');
        scoreStrong.textContent = entry.badge;
        a.append(nameSpan, scoreStrong);
        list.append(a);
      });
      switcherEl.append(head, list);

      /* 2. Sidebar Result Panel Benchmark Context */
      if (resultPanel && curEntry) {
        const validRatios = validEntries.map(e => e.ratio).sort((a, b) => a - b);
        const med = validRatios.length
          ? validRatios.length % 2
            ? validRatios[(validRatios.length - 1) / 2]
            : (validRatios[validRatios.length / 2 - 1] + validRatios[validRatios.length / 2]) / 2
          : null;
        const bestEntry = validEntries[0] || null;

        resultPanel.querySelectorAll('p:not(.section-kicker), .task-ctx-list, .task-range').forEach(el => el.remove());
        const btn = resultPanel.querySelector('a.btn');
        const ctxList = document.createElement('ul');
        ctxList.className = 'task-ctx-list';
        ctxList.innerHTML =
          `<li><span>${t('同任务有效率', 'Task valid rate')}</span><strong>${validEntries.length} / ${entries.length}</strong></li>` +
          `<li><span>${t('同任务中位数', 'Task median')}</span><strong>${med !== null ? `${med.toFixed(2)}×` : '—'}</strong></li>` +
          (bestEntry
            ? `<li><span>${t('同任务最佳', 'Task best')}</span><a href="${bestEntry.runId}.html">${bestEntry.name.replace(/^Claude\s+/, '')} · ${bestEntry.ratio.toFixed(2)}×</a></li>`
            : '') +
          `<li><span>${t('该智能体总均值', 'Agent overall')}</span><strong>${curEntry.overallGm ? `${curEntry.overallGm.toFixed(2)}× (#${curEntry.overallRank})` : '—'}</strong></li>`;

        if (btn) resultPanel.insertBefore(ctxList, btn);
        else resultPanel.append(ctxList);

        if (curEntry.isValid && validRatios.length >= 2) {
          const minR = validRatios[0];
          const maxR = validRatios[validRatios.length - 1];
          const span = Math.max(1e-6, maxR - minR);
          const curPct = Math.min(100, Math.max(0, ((curEntry.ratio - minR) / span) * 100));
          const medPct = Math.min(100, Math.max(0, ((med - minR) / span) * 100));
          const rangeEl = document.createElement('div');
          rangeEl.className = 'task-range';
          rangeEl.innerHTML =
            `<div class="task-range-labels"><span>${t('最低', 'Min')} ${minR.toFixed(2)}×</span><span>${t('当前位置', 'This run')}</span><span>${t('最高', 'Max')} ${maxR.toFixed(2)}×</span></div>` +
            '<div class="task-range-track">' +
              `<span class="task-range-med" style="left:${medPct.toFixed(1)}%" title="${t('中位数', 'Median')} ${med.toFixed(2)}×"></span>` +
              `<span class="task-range-pin" style="left:${curPct.toFixed(1)}%" title="${t('本次评测', 'This run')}: ${curEntry.ratio.toFixed(2)}×"></span>` +
            '</div>';
          ctxList.insertAdjacentElement('afterend', rangeEl);
        }
      }
    }

    function applyDetailI18n() {
      const bcLink = detailHero.querySelector('.breadcrumb a');
      if (bcLink) bcLink.textContent = t('← 智能体评测列表', '← Agent runs');

      if (eyebrowEl && STAGE_LABELS[stageKey]) {
        eyebrowEl.innerHTML = `<span class="live-dot"></span> ${agentDisplayName} · ${t(STAGE_LABELS[stageKey].zh, STAGE_LABELS[stageKey].en)}`;
      }
      if (statusTagEl) {
        statusTagEl.textContent = t(OUTCOME_LABELS[outcomeKey].zh, OUTCOME_LABELS[outcomeKey].en);
      }
      if (subtitleEl) {
        const scText = scopeKey ? t(SCOPE_LABELS[scopeKey].zh, SCOPE_LABELS[scopeKey].en) : scopeNameEn;
        subtitleEl.textContent = scText ? `${taskSpecEn} · ${scText}` : origSubtitle;
      }

      const dNavLinks = [...detailHero.querySelectorAll('.detail-nav a')];
      if (dNavLinks[0]) dNavLinks[0].textContent = t('过程图谱', 'Activity');
      if (dNavLinks[1]) dNavLinks[1].textContent = t('事件时间轴', 'Event timeline');
      if (dNavLinks[2]) dNavLinks[2].textContent = t('候选代码补丁', 'Candidate artifact');

      /* Section 01: Activity */
      if (activityPanel) {
        const k1 = activityPanel.querySelector('.section-kicker');
        const h2 = activityPanel.querySelector('h2');
        const note = activityPanel.querySelector('.panel-note');
        if (k1) k1.textContent = t('01 / 过程图谱', '01 / PROCESS MAP');
        if (h2) h2.textContent = isClockRun ? t('多智能体并行时间轴', 'Agents over time') : t('工具活动分布', 'Tool activity');
        if (note) {
          note.textContent = isClockRun
            ? t('在同一时间轴上对比主智能体与子智能体的并行执行区间；点击任意智能体或时间条可定位对应事件。', 'Compare agents on one time axis; overlapping spans line up vertically. Select an agent or bar to inspect its events.')
            : t('按时间顺序展示智能体的每一次工具调用。不同颜色代表操作阶段，顶部红点标出报错或缺失返回。', 'Each row shows one agent’s tool events in its own recorded order. Colors show broad activities; red dots mark errors.');
        }

        if (stackWrap && totalPhaseCalls > 0) {
          const errLabel = allBars.length
            ? t(
                `${errorCallCount} 次报错${missingCallCount ? ` · ${missingCallCount} 缺失` : ''}`,
                `${errorCallCount} error${errorCallCount === 1 ? '' : 's'}${missingCallCount ? ` · ${missingCallCount} missing` : ''}`
              )
            : t(`${attentionEvents.length} 处异常关注`, `${attentionEvents.length} attention group${attentionEvents.length === 1 ? '' : 's'}`);
          stackWrap.innerHTML = '';
          const stackHead = document.createElement('div');
          stackHead.className = 'phase-stack-head';
          stackHead.innerHTML =
            `<span>${t(`阶段构成 · 共 ${totalPhaseCalls} 次调用（点击色段或下方卡片可筛选时间轴）`, `PHASE COMPOSITION · ${totalPhaseCalls} CALLS (click any segment or card to filter timeline)`)}</span>` +
            `<span class="error-pill${totalErrorSignals === 0 ? ' is-clean' : ''}">${totalErrorSignals === 0 ? t('0 次工具报错', '0 tool errors') : errLabel}</span>`;
          const stackBar = document.createElement('div');
          stackBar.className = 'phase-stack';
          phaseEntries.forEach(p => {
            const seg = document.createElement('span');
            const pct = (100 * p.count) / totalPhaseCalls;
            const phName = PHASE_LABELS[p.phase] ? t(PHASE_LABELS[p.phase].zh, PHASE_LABELS[p.phase].en) : p.phase;
            seg.dataset.phase = p.phase;
            seg.style.width = `${pct.toFixed(2)}%`;
            seg.title = t(`${phName}：${p.count} 次调用 (${pct.toFixed(1)}%) — 点击筛选`, `${phName}: ${p.count} calls (${pct.toFixed(1)}%) — click to filter`);
            seg.addEventListener('click', () => togglePhaseFilter(p.phase, true));
            stackBar.append(seg);
          });
          stackWrap.append(stackHead, stackBar);
        }

        phaseEntries.forEach(p => {
          const pct = (100 * p.count) / totalPhaseCalls;
          const phName = PHASE_LABELS[p.phase] ? t(PHASE_LABELS[p.phase].zh, PHASE_LABELS[p.phase].en) : p.phase;
          p.el.innerHTML =
            `<div class="phase-count-top"><strong>${p.count}</strong><em class="phase-pct">${pct.toFixed(1)}%</em></div>` +
            `<span><i class="phase-dot" aria-hidden="true"></i>${phName}</span>`;
          p.el.title = t('点击按该阶段筛选事件时间轴', 'Click to filter timeline by this phase');
        });
      }

      scrubBars.forEach(sc => {
        sc.innerHTML = `<span>${
          sc.classList.contains('clock-scrub')
            ? t('在时间轴上滑动查看对应调用 · 点击任意彩色刻度直达该次事件（含子智能体分支）', 'Hover ticks on the timeline to inspect calls · click any tick to jump to that event (including subagents)')
            : t('悬停色条查看工具调用详情 · 点击任意色条直达下方对应事件', 'Hover bars to inspect tool calls · click any bar to jump to its event in the timeline')
        }</span>`;
      });

      /* Clock controls & labels */
      const clockNoTime = document.querySelector('.clock-no-time');
      if (clockNoTime) {
        clockNoTime.textContent = t('该轨迹未记录精确时间戳，点击下方智能体可查看其保留的事件记录。', 'This trace has no timestamps. Select an agent to inspect its retained events.');
      }
      const clockToolbarP = document.querySelector('.clock-toolbar p');
      if (clockToolbarP) clockToolbarP.textContent = t('经过时间 · 分:秒', 'Elapsed time · mm:ss');
      const clockAxisLbl = document.querySelector('.clock-axis-label');
      if (clockAxisLbl) clockAxisLbl.textContent = t('智能体 / 模型', 'Agent / model');
      if (clockCaptionEl) {
        clockCaptionEl.textContent = t(
          '时间从首次记录的活动开始计数，点击任意时间条或智能体名称可定位其事件。色条跨度覆盖首尾观测区间（含间隔），彩色刻度标记各次工具调用；空心菱形表示缺少子分支时间戳的委托调用。',
          clockCaptionEn
        );
      }
      document.querySelectorAll('[data-clock-window="focus"]').forEach(b => { b.textContent = t('子智能体窗口', 'Subagent window'); });
      document.querySelectorAll('[data-clock-window="full"]').forEach(b => { b.textContent = t('全程视图', 'Full run'); });

      /* Activity labels (Main agent · N visible calls) */
      activityLabelSpans.forEach(item => {
        if (item.strong && item.strongEn === 'Main agent') {
          item.strong.textContent = t('主智能体', 'Main agent');
        }
        if (item.span && item.spanEn) {
          const m = item.spanEn.match(/^(.*?)·\s*(\d+)\s+visible calls$/);
          if (m) {
            item.span.textContent = isZh() ? `${m[1].trim()} · ${m[2]} 次可见调用` : item.spanEn;
          }
        }
      });

      /* Section 02: Events */
      const eventsPanel = document.getElementById('events');
      if (eventsPanel) {
        const k2 = eventsPanel.querySelector('.section-kicker');
        const h2 = eventsPanel.querySelector('h2');
        const note2 = eventsPanel.querySelector('.panel-note');
        const showLbl = eventsPanel.querySelector('.timeline-show');
        const hideLbl = eventsPanel.querySelector('.timeline-hide');
        if (k2) k2.textContent = t('02 / 事件序列', '02 / EVENT SEQUENCE');
        if (h2) h2.textContent = t('事件时间轴', 'Event timeline');
        if (note2) {
          note2.textContent = t(
            '工具请求按智能体、操作阶段与主题自动聚合；子智能体委托任务以分支展开。摘要展示可见请求，工具报错与缺失返回均显式标注（注：单次命令返回不直接等同于最终通过或性能提升）。',
            'Requests are grouped by agent, activity and topic. Delegations open into child branches. Summaries describe visible requests; tool errors and missing responses are flagged. A recorded response does not establish command success or a performance improvement.'
          );
        }
        if (showLbl) showLbl.textContent = t('展开事件时间轴', 'Show event timeline');
        if (hideLbl) hideLbl.textContent = t('收起事件时间轴', 'Hide event timeline');
        if (timelineTotalEl && timelineTotalEn) {
          const m = timelineTotalEn.match(/^(\d+)\s+groups\s*·\s*(\d+)\s+calls(?:\s*·\s*(\d+)\s+subagents)?$/);
          if (m) {
            timelineTotalEl.textContent = isZh()
              ? `${m[1]} 个事件组 · ${m[2]} 次调用${m[3] ? ` · ${m[3]} 个子智能体` : ''}`
              : timelineTotalEn;
          }
        }
        if (timelineHelpEl && timelineHelpEn) {
          timelineHelpEl.innerHTML = isZh()
            ? '在此面板内滚动浏览全部事件。命令概要保留常用程序与参数，具体数值脱敏为 <code>&lt;val&gt;</code> 或 <code>&lt;n&gt;</code>，路径、地址与脚本正文隐藏为 <code>&lt;path&gt;</code>、<code>&lt;url&gt;</code> 和 <code>&lt;script&gt;</code>。各分支归属对应智能体，可展开子分支查看并行委托；调用编号保留原始记录顺序。'
            : timelineHelpEn;
        }
        if (mainAgentHeading) mainAgentHeading.textContent = t('主智能体', 'Main agent');
      }

      if (trajFilterLabelEl) trajFilterLabelEl.textContent = t('筛选：', 'Filter:');
      trajChips.forEach(ch => {
        const key = ch.dataset.filterKey;
        const cnt = ch.dataset.count;
        if (key === 'all') ch.textContent = t(`全部 (${cnt})`, `All (${cnt})`);
        else if (key === 'attention') ch.textContent = t(`报错 / 异常 (${cnt})`, `Errors / Attention (${cnt})`);
        else {
          const phName = PHASE_LABELS[key] ? t(PHASE_LABELS[key].zh, PHASE_LABELS[key].en) : key;
          ch.textContent = `${phName} (${cnt})`;
        }
      });
      updateTrajStatusText();

      /* Section 03: Artifacts */
      if (artifactsPanel) {
        const k3 = artifactsPanel.querySelector('.section-kicker');
        const h2 = artifactsPanel.querySelector('h2');
        const note = artifactsPanel.querySelector('.panel-note');
        const callout = artifactsPanel.querySelector('.callout');
        if (k3) k3.textContent = t('03 / 候选代码产物', '03 / CANDIDATE ARTIFACT');
        if (h2) h2.textContent = t('文本代码补丁与二进制清单', 'Text patches & binary names');
        if (note) note.textContent = t('以标准 Git diff 格式审阅候选代码修改（敏感标识已脱敏）；如有二进制文件则列出其完整相对路径。', 'Read code changes as Git diffs. Identifying strings are masked; binary files are listed by their full relative names.');
        if (callout) callout.textContent = t('本次评测未捕获到文件修改。', 'This run has no captured file changes.');
      }
      copyDiffButtons.forEach(b => { if (!b.classList.contains('is-copied')) b.textContent = t('复制补丁', 'Copy diff'); });
      patchSummaryMeta.forEach(pm => {
        if (pm.firstText && pm.origTxt) {
          const m = pm.origTxt.match(/^(.*?)\s*·\s*(\d+)\s+changed\s+files?$/i);
          if (m) {
            pm.firstText.textContent = isZh()
              ? `${m[1]} · 修改 ${m[2]} 个文件`
              : `${m[1]} · ${m[2]} changed file${Number(m[2]) === 1 ? '' : 's'}`;
          }
        }
        if (pm.commitP && pm.sha) {
          pm.commitP.innerHTML = `${t('基线提交：', 'Base commit: ')}<code>${pm.sha}</code>`;
        }
      });
      if (expandAllBtn) expandAllBtn.textContent = t('展开全部补丁', 'Expand all patches');
      if (collapseAllBtn) collapseAllBtn.textContent = t('全部折叠', 'Collapse all');

      /* Sidebar Details & Result */
      if (detailsPanel) {
        const k = detailsPanel.querySelector('.section-kicker');
        if (k) k.textContent = t('评测详情', 'RUN DETAILS');
        const keyMap = {
          Run: ['评测 ID', 'Run'],
          Harness: ['智能体框架', 'Harness'],
          'Harness version': ['框架版本', 'Harness version'],
          'Harness snapshot': ['框架快照', 'Harness snapshot'],
          Effort: ['推理深度', 'Effort'],
          Stage: ['阶段', 'Stage'],
          Scope: ['工程范畴', 'Scope'],
          Budget: ['开发预算', 'Budget'],
        };
        contextRows.forEach(row => {
          const pair = keyMap[row.keyEn];
          if (pair && row.keyEl) row.keyEl.textContent = t(pair[0], pair[1]);
          if (row.keyEn === 'Stage' && row.valEl && STAGE_LABELS[stageKey]) {
            row.valEl.textContent = t(STAGE_LABELS[stageKey].zh, STAGE_LABELS[stageKey].en);
          } else if (row.keyEn === 'Scope' && row.valEl && scopeKey) {
            row.valEl.textContent = t(SCOPE_LABELS[scopeKey].zh, SCOPE_LABELS[scopeKey].en);
          } else if (row.keyEn === 'Budget' && row.valEl) {
            row.valEl.textContent = t('2 小时', '2 hours');
          } else if (row.keyEn === 'Run') {
            const cbtn = row.valEl?.querySelector('.copy-id-btn');
            if (cbtn && !cbtn.classList.contains('is-copied')) cbtn.textContent = t('复制', 'Copy');
          }
        });
      }

      if (resultPanel) {
        const k = resultPanel.querySelector('.section-kicker');
        const h2 = resultPanel.querySelector('h2');
        const btn = resultPanel.querySelector('a.btn');
        if (k) k.textContent = t('评测结果与基准对照', 'RESULT & BENCHMARK CONTEXT');
        if (h2) h2.textContent = t(OUTCOME_LABELS[outcomeKey].zh, OUTCOME_LABELS[outcomeKey].en);
        if (btn) btn.textContent = t('查看主排行榜 ↗', 'View leaderboard ↗');
      }

      renderDetailHeroMetrics();
      renderDetailTaskContext();
    }

    onLangChange(applyDetailI18n);

    if (taskCode && currentRunId) {
      fetch(`${rootPrefix}leaderboard.json`)
        .then(r => (r.ok ? r.json() : null))
        .then(data => {
          if (!data || !Array.isArray(data.configurations)) return;
          const overallRanked = [...data.configurations]
            .sort((a, b) => (b.conditional_geomean || 0) - (a.conditional_geomean || 0));
          const overallRankMap = new Map(overallRanked.map((c, i) => [c.agent_id, i + 1]));

          const entries = data.configurations
            .map(cfg => {
              const res = cfg.task_results?.[taskCode];
              if (!res || !res.run_id) return null;
              const isValid = res.status === 'admitted' && typeof res.ratio === 'number';
              let badge = '—';
              if (isValid) badge = `${res.ratio.toFixed(2)}×`;
              else if (res.status === 'correctness_failure') badge = 'C';
              else if (res.status === 'measurement_failure') badge = 'M';
              else if (res.status === 'source_rejection') badge = 'S';
              return {
                agentId: cfg.agent_id,
                name: cfg.configuration,
                runId: res.run_id,
                isValid,
                ratio: isValid ? res.ratio : -1,
                badge,
                overallGm: cfg.conditional_geomean,
                overallRank: overallRankMap.get(cfg.agent_id) || 0,
              };
            })
            .filter(Boolean)
            .sort((a, b) => b.ratio - a.ratio);

          if (!entries.length) return;
          const validEntries = entries.filter(e => e.isValid);
          const curEntry = entries.find(e => e.runId === currentRunId) || null;
          loadedTaskCtx = { entries, validEntries, curEntry };
          renderDetailHeroMetrics();
          renderDetailTaskContext();
        })
        .catch(() => {});
    }

    /* Existing timeline & agent clock handlers */
    if (timeline) {
      function reveal(id) {
        const target = document.getElementById(id);
        if (!target || !target.matches('.agent-branch,.agent-heading')) return;
        for (let node = target; node; node = node.parentElement) {
          if (node.tagName === 'DETAILS') node.open = true;
        }
        target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        (target.querySelector('summary') || target).focus({ preventScroll: true });
      }
      document.querySelectorAll('.agent-reference').forEach(link =>
        link.addEventListener('click', event => {
          event.preventDefault();
          reveal(link.getAttribute('href').slice(1));
        })
      );
      document.querySelectorAll('.agent-clock[data-full-end]').forEach(clock => {
        const grid = clock.querySelector('.clock-grid');
        const buttons = [...clock.querySelectorAll('[data-clock-window]')];
        const readout = clock.querySelector('.clock-readout');
        let start = Number(clock.dataset.focusStart);
        let end = Number(clock.dataset.focusEnd);
        const stamp = value => {
          const seconds = Math.floor(value / 1000);
          return '+' + String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
        };

        /* Tag error/attention marks & build live scrub readout for multi-agent timeline */
        clock.querySelectorAll('.clock-row').forEach(row => {
          const agentId = row.dataset.agentId || 'main';
          row.querySelectorAll('.clock-mark[data-call]').forEach(mark => {
            const ev = findEventForCall(Number(mark.dataset.call), agentId);
            if (ev && ev.attention) mark.classList.add('is-error');
          });
        });

        const clockScrub = document.createElement('div');
        clockScrub.className = 'scrub-bar clock-scrub';
        const scrollWrap = clock.querySelector('.clock-scroll');
        if (scrollWrap) clock.insertBefore(clockScrub, scrollWrap);
        scrubBars.push(clockScrub);

        let hoveredMark = null;
        const clearHoverMark = () => {
          if (hoveredMark) {
            hoveredMark.classList.remove('is-hover-mark');
            hoveredMark = null;
          }
          clockScrub.innerHTML = `<span>${t(
            '在时间轴上滑动查看对应调用 · 点击任意彩色刻度直达该次事件（含子智能体分支）',
            'Hover ticks on the timeline to inspect calls · click any tick to jump to that event (including subagents)'
          )}</span>`;
        };

        function nearestVisibleMark(row, clientX, maxDistPx = 16) {
          if (!row) return null;
          let best = null;
          let bestDist = maxDistPx;
          row.querySelectorAll('.clock-mark[data-call]:not([hidden])').forEach(mark => {
            const rect = mark.getBoundingClientRect();
            const dist = Math.abs(rect.left + rect.width / 2 - clientX);
            if (dist <= bestDist) {
              bestDist = dist;
              best = mark;
            }
          });
          return best;
        }

        function markPhaseOf(mark) {
          for (const ph of ['inspect', 'edit', 'validate', 'execute', 'build', 'profile', 'rollback', 'other']) {
            if (mark.classList.contains(ph)) return ph;
          }
          return 'other';
        }

        function windowTo(mode) {
          start = mode === 'full' ? 0 : Number(clock.dataset.focusStart);
          end = Number(mode === 'full' ? clock.dataset.fullEnd : clock.dataset.focusEnd);
          const position = value => (100 * (value - start)) / (end - start);
          clock.dataset.window = mode;
          buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.clockWindow === mode)));
          clock.querySelectorAll('.clock-ticks span').forEach((tick, i) => {
            tick.textContent = stamp(start + ((end - start) * i) / 4);
          });
          clock.querySelectorAll('[data-clock-ms]').forEach(mark => {
            const value = Number(mark.dataset.clockMs);
            mark.hidden = value < start || value > end;
            mark.style.left = position(value) + '%';
          });
          clock.querySelectorAll('.clock-span').forEach(span => {
            const a = Number(span.dataset.start);
            const b = Number(span.dataset.end);
            span.hidden = b < start || a > end;
            span.style.left = position(Math.max(start, a)) + '%';
            span.style.width = Math.max(0, position(Math.min(end, b)) - position(Math.max(start, a))) + '%';
          });
          grid.classList.remove('scanning');
          readout.textContent = '';
          clearHoverMark();
        }
        buttons.forEach(button => button.addEventListener('click', () => windowTo(button.dataset.clockWindow)));

        grid.addEventListener('pointermove', event => {
          const axis = clock.querySelector('.clock-ticks').getBoundingClientRect();
          const x = event.clientX - axis.left;
          if (x < 0 || x > axis.width || event.target.closest('.clock-label,.clock-axis-label')) {
            grid.classList.remove('scanning');
            readout.textContent = '';
            clearHoverMark();
            return;
          }
          grid.classList.add('scanning');
          clock.querySelector('.clock-scan').style.left = event.clientX - grid.getBoundingClientRect().left + 'px';
          readout.textContent = stamp(start + ((end - start) * x) / axis.width);

          const row = event.target.closest('.clock-row');
          const mark = nearestVisibleMark(row, event.clientX, 16);
          if (mark !== hoveredMark) {
            if (hoveredMark) hoveredMark.classList.remove('is-hover-mark');
            hoveredMark = mark;
            if (hoveredMark) hoveredMark.classList.add('is-hover-mark');
          }
          if (mark && row) {
            const agentId = row.dataset.agentId || 'main';
            const rawName = row.querySelector('.clock-label > a')?.textContent.trim() || agentId;
            const agentLabel = rawName === 'Main agent' ? t('主智能体', 'Main agent') : rawName;
            const callNum = Number(mark.dataset.call);
            const ph = markPhaseOf(mark);
            const phLabel = PHASE_LABELS[ph] ? t(PHASE_LABELS[ph].zh, PHASE_LABELS[ph].en) : ph;
            const ts = mark.dataset.clockMs ? stamp(Number(mark.dataset.clockMs)) : '';
            const ev = findEventForCall(callNum, agentId);
            clockScrub.innerHTML =
              `<span class="scrub-call">${agentLabel} · #${String(callNum).padStart(3, '0')}${ts ? ` (${ts})` : ''}</span>` +
              `<span class="scrub-phase">${phLabel}</span>` +
              (ev && ev.attention ? `<span class="scrub-status is-err">${t('异常关注', 'attention')}</span>` : '') +
              (ev ? `<span class="scrub-summary">${ev.summary}</span>` : '');
          }
        });

        grid.addEventListener('pointerleave', () => {
          grid.classList.remove('scanning');
          readout.textContent = '';
          clearHoverMark();
        });

        /* Click any tick (or within 14px on a track) to jump directly to that exact call event! */
        clock.querySelectorAll('.clock-track').forEach(track => {
          track.addEventListener(
            'click',
            event => {
              if (event.target.closest('.clock-point')) return;
              const row = track.closest('.clock-row');
              const mark = event.target.closest('.clock-mark[data-call]') || nearestVisibleMark(row, event.clientX, 14);
              if (!mark || !row) return;
              const agentId = row.dataset.agentId || 'main';
              const callNum = Number(mark.dataset.call);
              const ev = findEventForCall(callNum, agentId);
              if (!ev) return;
              event.preventDefault();
              event.stopPropagation();
              setTrajFilter('all', false);
              revealElement(ev.el);
            },
            true
          );
        });
      });
      if (location.hash.startsWith('#agent-')) reveal(location.hash.slice(1));
    }

    applySharedChromeI18n();
    applyDetailI18n();
    return;
  }

  /* ==========================================================================
     3. Index Page (index.html)
     ========================================================================== */
  const panels = [...document.querySelectorAll('.board-panel')];
  const tabs = [...document.querySelectorAll('[data-board]')];
  if (!panels.length) return;

  const AGENT_COLORS = {
    astra: '#CE0E2D',
    codex: '#334155',
    fable: '#C25818',
    opus: '#8C3B0E',
    glm: '#3730A3',
    kimi: '#0E7490',
    deepseek: '#1D4ED8',
    gemini: '#6D28D9',
    minimax: '#BE185D',
  };

  /* Replace single-letter agent avatars with official brand SVG logos */
  document.querySelectorAll('.leaderboard-table tr[data-agent] .agent-avatar').forEach(avatar => {
    const agentId = avatar.closest('tr')?.dataset.agent;
    const logo = makeLogoImg(agentId, 'agent-logo', 20);
    if (logo) avatar.replaceChildren(logo);
  });

  const MULTI_AGENT_RUNS = new Set([
    'run-11699ece64a9', 'run-1e0c4aa60a21', 'run-22051e4dafa3', 'run-30c502b29298',
    'run-348bd981fb27', 'run-387d2c6f3cdc', 'run-3c5b28b4ff6b', 'run-4e5ad70c4bd8',
    'run-6f868885724d', 'run-6fa08fb49788', 'run-6faffe4905cf', 'run-7b946ad148fb',
    'run-7efde54d710d', 'run-859c4079057c', 'run-96e0dad9b993', 'run-9dcacc851b9c',
    'run-9f8769d98a00', 'run-9fa3be88b4b1', 'run-a8383847fbd9', 'run-b4af128d1a3d',
    'run-bbf8fd08c783', 'run-bf72fa9d0bfd', 'run-c1e8245fb916', 'run-d8c3368859eb',
    'run-da354d17e938', 'run-dc5f915d5d89', 'run-e5866c892940', 'run-e61e2337541f',
    'run-e862e46a41b9', 'run-e9be1a12326e', 'run-eaa43511a91e', 'run-fb2eec9449b0',
    'run-fc034599f1f8',
  ]);

  /* Precompute stage & outcome stats from existing DOM */
  const allRunRows = [...document.querySelectorAll('#run-rows tr')];
  const stageStats = {
    S: { tasks: 13, valid: 0, total: 0, peak: 0, code: '', shortTitle: '', href: '#runs' },
    T: { tasks: 6, valid: 0, total: 0, peak: 0, code: '', shortTitle: '', href: '#runs' },
    R: { tasks: 5, valid: 0, total: 0, peak: 0, code: '', shortTitle: '', href: '#runs' },
  };
  let admittedCount = 0;
  let cCount = 0;
  let mCount = 0;
  let sCount = 0;
  let breakthroughCount = 0;

  allRunRows.forEach(r => {
    const dom = r.dataset.domain;
    const out = r.dataset.outcome;
    if (stageStats[dom]) stageStats[dom].total += 1;
    if (out === 'admitted') {
      admittedCount += 1;
      if (stageStats[dom]) stageStats[dom].valid += 1;
      const ratio = Number(r.cells[5]?.textContent.replace('×', '').trim() || '0');
      if (ratio >= 2.0) breakthroughCount += 1;
      if (stageStats[dom] && ratio > stageStats[dom].peak) {
        stageStats[dom].peak = ratio;
        stageStats[dom].code = r.querySelector('.run-icon')?.textContent.trim() || '';
        stageStats[dom].shortTitle = r.querySelector('.run-link strong')?.textContent.trim() || '';
        stageStats[dom].href = r.querySelector('.run-link')?.getAttribute('href') || '#runs';
      }
    } else if (out === 'correctness_failure') cCount += 1;
    else if (out === 'measurement_failure') mCount += 1;
    else if (out === 'source_rejection') sCount += 1;
  });

  /* --- A. Hero Obsidian Card (Unified Stages: Pre-Training / RL Training / Serving) --- */
  const heroMatrix = document.querySelector('.portfolio-card .matrix');
  function renderHeroMatrix() {
    if (!heroMatrix) return;
    const cardTopP = document.querySelector('.portfolio-card .card-top p');
    const cardTopBadge = document.querySelector('.portfolio-card .card-top .badge');
    if (cardTopP) cardTopP.textContent = t('基准全景概览', 'BENCHMARK AT A GLANCE');
    if (cardTopBadge) cardTopBadge.textContent = t('216 次评测', '216 RUNS');

    const heads = [...heroMatrix.querySelectorAll('.matrix-head')];
    if (heads.length === 3) {
      heads[0].textContent = t('任务数', 'TASKS');
      heads[1].textContent = t('有效率', 'VALID RATE');
      heads[2].textContent = t('峰值加速', 'PEAK');
    }

    const stageKeys = ['S', 'T', 'R'];
    const labels = [...heroMatrix.querySelectorAll('.matrix-label')];
    const cells = [...heroMatrix.querySelectorAll('.matrix-cell')];

    stageKeys.forEach((key, idx) => {
      const st = stageStats[key];
      if (labels[idx]) labels[idx].textContent = t(STAGE_LABELS[key].zh, STAGE_LABELS[key].en);
      const taskCell = cells[idx * 3];
      const validCell = cells[idx * 3 + 1];
      const peakCell = cells[idx * 3 + 2];
      if (taskCell) {
        taskCell.innerHTML = `<strong>${st.tasks}</strong><span>${t('项任务', 'tasks')}</span>`;
      }
      if (validCell && st.total) {
        const pct = ((100 * st.valid) / st.total).toFixed(1);
        validCell.innerHTML = `<strong>${pct}%</strong><span>${st.valid}/${st.total}</span>`;
      }
      if (peakCell && st.peak > 0) {
        peakCell.classList.add('is-link');
        peakCell.title = t(`查看 ${st.code} (${st.peak.toFixed(2)}×) 轨迹`, `Inspect ${st.code} (${st.peak.toFixed(2)}×) trajectory`);
        const fillPct = Math.min(100, Math.max(22, (Math.log(st.peak) / Math.log(17)) * 100));
        peakCell.innerHTML =
          `<strong>${st.peak.toFixed(2)}×</strong>` +
          `<span>${st.code} ↗</span>` +
          `<i class="matrix-fill" aria-hidden="true" style="width:${fillPct.toFixed(1)}%"></i>`;
        if (!peakCell.dataset.boundClick) {
          peakCell.dataset.boundClick = '1';
          peakCell.addEventListener('click', () => { location.href = st.href; });
        }
      }
    });

    const cardBottom = document.querySelector('.portfolio-card .card-bottom');
    if (cardBottom) {
      cardBottom.innerHTML = `<span>${t('24 项任务 × 9 个智能体', '24 tasks × 9 agents')}</span><strong>${t('216 次评测', '216 runs')}</strong>`;
    }
  }

  /* --- B. Headline Breakthrough Findings Strip --- */
  let activateRunPreset = null;
  const overviewWrap = document.getElementById('overview');
  const highlightsBand = document.createElement('section');
  highlightsBand.className = 'highlights-band wrap';
  if (overviewWrap && allRunRows.length) {
    overviewWrap.insertAdjacentElement('afterend', highlightsBand);
  }

  function renderHighlights() {
    if (!allRunRows.length) return;
    const totalRuns = allRunRows.length;
    const validPct = ((100 * admittedCount) / totalRuns).toFixed(1);
    const topRow = document.querySelector('#board-overview tbody tr:not(.reference-row)');
    const topName = topRow?.querySelector('.agent-name')?.childNodes[0]?.textContent.trim() || 'GPT-6 Astra';
    const topGm = topRow?.querySelector('.overview-gm')?.textContent.trim() || '1.63×';
    const topValid = topRow?.querySelector('.overview-valid')?.textContent.trim() || '24/24';
    const topHref = topRow?.querySelector('.agent-link')?.getAttribute('href') || '#runs';

    const chipsHtml = ['R', 'T', 'S']
      .map(k => stageStats[k])
      .filter(b => b.peak > 0)
      .map(
        b =>
          `<a class="hl-chip" href="${b.href}" title="${t(`查看 ${b.code} (${b.shortTitle}) 轨迹`, `Inspect ${b.code} (${b.shortTitle}) trajectory`)}">${b.code} ${b.peak.toFixed(2)}× <small>${b.shortTitle}</small></a>`
      )
      .join('');

    highlightsBand.setAttribute('aria-label', t('核心评测发现', 'Key benchmark findings'));
    highlightsBand.innerHTML =
      '<div class="highlights-grid">' +
        '<article class="hl-card is-accent">' +
          `<span class="hl-kicker">${t('当前总榜领跑', 'Current Leader')}</span>` +
          `<div class="hl-main"><span class="hl-value">${topGm}</span><span class="hl-sub">${topName}</span></div>` +
          `<p class="hl-desc">${t(`全部任务几何均值第一，${topValid} 项提交全部有效通过。`, `Highest geometric mean across all tasks with ${topValid} valid submissions.`)}</p>` +
          `<a class="hl-link" href="${topHref}">${t(`查看 ${topName} 评测记录 →`, `Browse ${topName} runs →`)}</a>` +
        '</article>' +
        '<article class="hl-card">' +
          `<span class="hl-kicker">${t('阶段峰值加速 · 点击直达轨迹', 'Peak Speedups · Click to Inspect')}</span>` +
          `<div class="hl-chips">${chipsHtml}</div>` +
          `<p class="hl-desc">${t(`共有 ${breakthroughCount} 次有效评测相对初始代码实现 ≥ 2.0× 提速。`, `${breakthroughCount} valid runs achieve ≥ 2.0× speedup over starting code.`)}</p>` +
          `<button type="button" class="hl-link" data-jump-preset="breakthrough" style="background:none;border:0;padding:0;text-align:left;">${t('筛选 ≥ 2× 突破案例 →', 'Filter ≥ 2× breakthroughs →')}</button>` +
        '</article>' +
        '<article class="hl-card">' +
          `<span class="hl-kicker">${t('评测有效率分布', 'Evaluation Reliability')}</span>` +
          `<div class="hl-main"><span class="hl-value">${validPct}%</span><span class="hl-sub">${admittedCount}/${totalRuns} ${t('有效', 'valid')}</span></div>` +
          `<div class="hl-rel-bar" role="img">` +
            `<i class="seg-ok" style="width:${(100 * admittedCount / totalRuns).toFixed(2)}%"></i>` +
            `<i class="seg-c" style="width:${(100 * cCount / totalRuns).toFixed(2)}%"></i>` +
            `<i class="seg-m" style="width:${(100 * mCount / totalRuns).toFixed(2)}%"></i>` +
            `<i class="seg-s" style="width:${(100 * sCount / totalRuns).toFixed(2)}%"></i>` +
          '</div>' +
          `<div class="hl-rel-legend">` +
            `<span><i class="dot-c"></i>${cCount} ${t('正确性未通过', 'Correctness')}</span>` +
            `<span><i class="dot-m"></i>${mCount} ${t('性能测量失败', 'Measure failed')}</span>` +
            `<span><i class="dot-s"></i>${sCount} ${t('源码审查拒绝', 'Source rejected')}</span>` +
          '</div>' +
          `<button type="button" class="hl-link" data-jump-preset="rejected" style="background:none;border:0;padding:0;text-align:left;">${t(`查看 ${cCount + mCount + sCount} 次未通过案例 →`, `Filter ${cCount + mCount + sCount} rejected runs →`)}</button>` +
        '</article>' +
        '<article class="hl-card">' +
          `<span class="hl-kicker">${t('真实工程轨迹与补丁', 'Captured Engineering Traces')}</span>` +
          `<div class="hl-main"><span class="hl-value">51.4k</span><span class="hl-sub">${t('次调用 · 247 份补丁', 'tool calls · 247 diffs')}</span></div>` +
          `<p class="hl-desc">${t(`包含 ${MULTI_AGENT_RUNS.size} 条含并行子智能体分支的多智能体协作轨迹。`, `Includes ${MULTI_AGENT_RUNS.size} multi-agent runs with parallel subagent branches.`)}</p>` +
          `<button type="button" class="hl-link" data-jump-preset="multi" style="background:none;border:0;padding:0;text-align:left;">${t('查看多智能体轨迹 →', 'Explore multi-agent traces →')}</button>` +
        '</article>' +
      '</div>';

    highlightsBand.querySelectorAll('[data-jump-preset]').forEach(btn =>
      btn.addEventListener('click', () => {
        if (activateRunPreset) activateRunPreset(btn.dataset.jumpPreset, true);
        document.getElementById('runs')?.scrollIntoView({ behavior: 'smooth' });
      })
    );
  }

  /* --- C. Multi-View Leaderboard Visual Snapshot --- */
  let activeBoardId = 'board-overview';
  let activeVizView = 'ranking';

  const toolbar = document.querySelector('#leaderboard .toolbar');
  const vizCard = document.createElement('section');
  vizCard.className = 'viz-card';
  vizCard.id = 'leaderboard-viz';
  vizCard.innerHTML =
    '<div class="viz-head">' +
      '<div class="viz-title-wrap">' +
        '<span class="viz-kicker" id="viz-kicker"></span>' +
        '<h3 class="viz-title" id="viz-title"></h3>' +
      '</div>' +
      '<div class="viz-meta">' +
        '<div class="viz-views" role="group">' +
          '<button type="button" class="viz-view-btn" data-viz-view="ranking" aria-pressed="true"></button>' +
          '<button type="button" class="viz-view-btn" data-viz-view="pareto" aria-pressed="false"></button>' +
          '<button type="button" class="viz-view-btn" data-viz-view="stages" aria-pressed="false"></button>' +
        '</div>' +
        '<div class="viz-legend" id="viz-legend">' +
          '<span class="viz-legend-item"><i class="viz-swatch leader"></i><em id="viz-leg-top" style="font-style:normal"></em></span>' +
          '<span class="viz-legend-item" id="viz-base-legend"><i class="viz-swatch base"></i><em id="viz-leg-base" style="font-style:normal"></em></span>' +
        '</div>' +
        '<button type="button" class="viz-toggle" id="viz-toggle" aria-expanded="true"></button>' +
      '</div>' +
    '</div>' +
    '<div class="viz-body" id="viz-body"></div>';

  if (toolbar) toolbar.insertAdjacentElement('afterend', vizCard);

  const vizKicker = vizCard.querySelector('#viz-kicker');
  const vizTitle = vizCard.querySelector('#viz-title');
  const vizBody = vizCard.querySelector('#viz-body');
  const vizLegend = vizCard.querySelector('#viz-legend');
  const vizBaseLegend = vizCard.querySelector('#viz-base-legend');
  const vizToggle = vizCard.querySelector('#viz-toggle');
  const vizViewButtons = [...vizCard.querySelectorAll('[data-viz-view]')];

  function updateVizChromeLabels() {
    vizKicker.textContent = t('性能全景视图', 'PERFORMANCE SNAPSHOT');
    vizViewButtons[0].textContent = t('排名对比', 'Ranking');
    vizViewButtons[1].textContent = t('帕累托前沿', 'Pareto Frontier');
    vizViewButtons[2].textContent = t('分阶段对比', 'By Stage');
    vizCard.querySelector('#viz-leg-top').textContent = t('排名第一', 'Top ranked');
    vizCard.querySelector('#viz-leg-base').textContent = t('1.00× 初始基线', '1.00× baseline');
    vizToggle.textContent = vizBody.hidden ? t('展开图表', 'Show chart') : t('收起图表', 'Hide chart');
  }

  vizToggle.addEventListener('click', () => {
    const collapsed = !vizBody.hidden;
    vizBody.hidden = collapsed;
    vizToggle.setAttribute('aria-expanded', String(!collapsed));
    updateVizChromeLabels();
  });

  vizViewButtons.forEach(btn =>
    btn.addEventListener('click', () => {
      activeVizView = btn.dataset.vizView;
      vizViewButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.vizView === activeVizView)));
      renderViz();
    })
  );

  function sortValue(row, column) {
    const cell = row.cells[column];
    const value = cell.dataset.sortValue ?? cell.dataset.ratio;
    return value === '' || value === undefined ? null : Number(value);
  }

  function formatMetricValue(val, unit) {
    if (val === null || Number.isNaN(val)) return '—';
    if (unit === '×') return `${val.toFixed(2)}×`;
    if (unit === 'M') return `${val.toFixed(2)}M`;
    if (unit === 'k') return `${val.toFixed(1)}k`;
    if (unit === 'calls') return Number.isInteger(val) ? String(val) : val.toFixed(1);
    return val.toFixed(2);
  }

  function renderParetoChart() {
    const isUsage = activeBoardId === 'board-usage';
    const srcPanel = document.getElementById(isUsage ? 'board-usage' : activeBoardId === 'board-overview' ? 'board-overview' : 'board-stage');
    const table = srcPanel?.querySelector('table.leaderboard-table');
    if (!table) return;

    const agentRows = [...table.tBodies[0].rows].filter(r => r.dataset.agent !== 'reference');
    const points = agentRows
      .map(row => {
        const agentId = row.dataset.agent;
        const nameText = row.querySelector('.agent-name')?.childNodes[0]?.textContent.trim() || agentId;
        const href = row.querySelector('.agent-link')?.getAttribute('href') || '#runs';
        const validText = row.cells[2]?.textContent.trim() || '';
        const gm = sortValue(row, 3);
        const xVal = isUsage ? sortValue(row, 6) : sortValue(row, 2);
        return { agentId, nameText, href, validText, xVal, yVal: gm };
      })
      .filter(p => p.xVal !== null && p.yVal !== null);

    vizLegend.hidden = true;
    if (!points.length) {
      vizTitle.textContent = t('帕累托前沿 · 当前无选中任务', 'Pareto Frontier · No valid selection');
      vizBody.innerHTML = `<p class="viz-empty">${t('请至少选择一个阶段与工程范畴以绘制前沿图。', 'Select at least one stage and scope to plot the Pareto frontier.')}</p>`;
      return;
    }

    const countEl = document.getElementById('overview-count');
    vizTitle.textContent = isUsage
      ? t('效率前沿 · 单次工具调用中位数 vs. 任务几何均值', 'Efficiency Frontier · Median Tool Calls vs. Task GM')
      : t(
          `稳定性 vs. 加速比帕累托前沿${activeBoardId === 'board-overview' && countEl ? ' · ' + countEl.textContent : ''}`,
          `Reliability vs. Speedup Frontier${activeBoardId === 'board-overview' && countEl ? ' · ' + countEl.textContent : ''}`
        );

    const W = 920;
    const H = 328;
    const pad = { top: 24, right: 34, bottom: 48, left: 64 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const xVals = points.map(p => p.xVal);
    const yVals = points.map(p => p.yVal);
    const maxTasks = isUsage ? Math.ceil(Math.max(...xVals) / 50) * 50 : Number(points[0].validText.split('/')[1] || 24);
    const xMin = isUsage ? Math.max(0, Math.floor(Math.min(...xVals) / 50) * 50 - 25) : Math.max(0, Math.min(...xVals) - 2);
    const xMax = isUsage ? maxTasks + 20 : Math.max(maxTasks, Math.max(...xVals)) + 0.6;
    const yMin = Math.min(0.95, Math.floor(Math.min(...yVals) * 10) / 10 - 0.05);
    const yMax = Math.max(1.25, Math.max(...yVals) * 1.07);

    const sx = x => pad.left + ((x - xMin) / Math.max(1e-6, xMax - xMin)) * plotW;
    const sy = y => pad.top + plotH - ((y - yMin) / Math.max(1e-6, yMax - yMin)) * plotH;

    const frontier = [];
    if (isUsage) {
      [...points]
        .sort((a, b) => a.xVal - b.xVal || b.yVal - a.yVal)
        .forEach(p => {
          if (!frontier.length || p.yVal > frontier[frontier.length - 1].yVal) frontier.push(p);
        });
    } else {
      [...points]
        .sort((a, b) => b.xVal - a.xVal || b.yVal - a.yVal)
        .forEach(p => {
          if (!frontier.length || p.yVal > frontier[frontier.length - 1].yVal) frontier.push(p);
        });
      frontier.reverse();
    }

    const ns = 'http://www.w3.org/2000/svg';
    const mk = (tag, attrs = {}) => {
      const el = document.createElementNS(ns, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
      return el;
    };

    const wrap = document.createElement('div');
    wrap.className = 'pareto-wrap';
    const svg = mk('svg', { class: 'pareto-svg', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vizTitle.textContent });

    const ySteps = 5;
    for (let i = 0; i <= ySteps; i++) {
      const yv = yMin + ((yMax - yMin) * i) / ySteps;
      const py = sy(yv);
      svg.append(mk('line', { class: 'pareto-grid', x1: pad.left, x2: W - pad.right, y1: py, y2: py }));
      const lbl = mk('text', { class: 'pareto-tick', x: pad.left - 10, y: py + 4, 'text-anchor': 'end' });
      lbl.textContent = `${yv.toFixed(2)}×`;
      svg.append(lbl);
    }

    const xSteps = 5;
    const seenXTicks = new Set();
    for (let i = 0; i <= xSteps; i++) {
      const xv = xMin + ((xMax - xMin) * i) / xSteps;
      const tickText = String(Math.round(xv));
      if (seenXTicks.has(tickText)) continue;
      seenXTicks.add(tickText);
      const px = sx(xv);
      svg.append(mk('line', { class: 'pareto-grid', x1: px, x2: px, y1: pad.top, y2: pad.top + plotH }));
      const lbl = mk('text', { class: 'pareto-tick', x: px, y: pad.top + plotH + 20, 'text-anchor': 'middle' });
      lbl.textContent = tickText;
      svg.append(lbl);
    }

    svg.append(mk('line', { class: 'pareto-axis', x1: pad.left, x2: W - pad.right, y1: pad.top + plotH, y2: pad.top + plotH }));
    svg.append(mk('line', { class: 'pareto-axis', x1: pad.left, x2: pad.left, y1: pad.top, y2: pad.top + plotH }));

    const xTitle = mk('text', { class: 'pareto-axis-label', x: pad.left + plotW / 2, y: H - 6, 'text-anchor': 'middle' });
    xTitle.textContent = isUsage
      ? t('单次评测工具调用中位数（越低越精简）→', 'Median tool calls per run (lower = more concise) →')
      : t('有效完成任务数（越高越稳定）→', 'Valid tasks completed (higher = more reliable) →');
    svg.append(xTitle);

    const yTitle = mk('text', {
      class: 'pareto-axis-label',
      x: 16,
      y: pad.top + plotH / 2,
      'text-anchor': 'middle',
      transform: `rotate(-90 16 ${pad.top + plotH / 2})`,
    });
    yTitle.textContent = t('任务几何均值 (×) →', 'Task GM (×) →');
    svg.append(yTitle);

    if (1.0 >= yMin && 1.0 <= yMax) {
      const by = sy(1.0);
      svg.append(mk('line', { class: 'pareto-base', x1: pad.left, x2: W - pad.right, y1: by, y2: by }));
      const bl = mk('text', { class: 'pareto-frontier-label', x: W - pad.right - 4, y: by - 6, 'text-anchor': 'end' });
      bl.textContent = t('1.00× 初始基线', '1.00× STARTING CODE');
      svg.append(bl);
    }

    if (frontier.length >= 2) {
      const pathD = frontier.map((p, i) => `${i === 0 ? 'M' : 'L'} ${sx(p.xVal).toFixed(1)} ${sy(p.yVal).toFixed(1)}`).join(' ');
      svg.append(mk('path', { class: 'pareto-frontier', d: pathD }));
      const mid = frontier[Math.floor(frontier.length / 2)];
      const fl = mk('text', {
        class: 'pareto-frontier-label',
        x: sx(mid.xVal) - 8,
        y: sy(mid.yVal) - 16,
        'text-anchor': 'end',
      });
      fl.textContent = t('帕累托前沿', 'PARETO FRONTIER');
      svg.append(fl);
    }

    const tip = document.createElement('div');
    tip.className = 'pareto-tip';
    tip.hidden = true;

    const topGm = Math.max(...yVals);
    const placed = [];
    const sortedForLabels = [...points].sort((a, b) => b.yVal - a.yVal);

    sortedForLabels.forEach(p => {
      const cx = sx(p.xVal);
      const cy = sy(p.yVal);
      const isLeader = p.yVal === topGm;
      const g = mk('g', { class: 'pareto-node' + (isLeader ? ' is-leader' : '') });
      if (isLeader) g.append(mk('circle', { cx, cy, r: 15, fill: 'rgba(206, 14, 45, 0.14)' }));
      g.append(mk('circle', { class: 'dot-main', cx, cy, r: isLeader ? 8.5 : 7.5, fill: AGENT_COLORS[p.agentId] || '#CE0E2D' }));

      const candidates =
        cx > W - pad.right - 195
          ? [[-14, 4, 'end'], [-14, -12, 'end'], [-14, 18, 'end']]
          : [[13, 4, 'start'], [-13, 4, 'end'], [13, -12, 'start'], [13, 18, 'start'], [0, -14, 'middle']];
      let chosen = candidates[0];
      for (const c of candidates) {
        const lx = cx + c[0];
        const ly = cy + c[1];
        if (!placed.some(q => Math.abs(q.x - lx) < 92 && Math.abs(q.y - ly) < 18)) {
          chosen = c;
          break;
        }
      }
      placed.push({ x: cx + chosen[0], y: cy + chosen[1] });
      const label = mk('text', { x: cx + chosen[0], y: cy + chosen[1], 'text-anchor': chosen[2] });
      label.textContent = `${p.nameText} (${p.yVal.toFixed(2)}×)`;
      g.append(label);

      g.addEventListener('pointerenter', () => {
        tip.innerHTML =
          `<strong>${p.nameText}</strong>` +
          `<span>${t('任务均值', 'Task GM')}: ${p.yVal.toFixed(2)}× · ${t('有效', 'Valid')}: ${p.validText}</span>` +
          (isUsage ? `<span>${t('工具调用中位数', 'Median tool calls')}: ${p.xVal}</span>` : '') +
          `<em>${t('点击查看该智能体评测记录 →', 'Click to browse agent runs →')}</em>`;
        tip.style.left = `${(cx / W) * 100}%`;
        tip.style.top = `${(cy / H) * 100}%`;
        tip.hidden = false;
      });
      g.addEventListener('pointerleave', () => { tip.hidden = true; });
      g.addEventListener('click', () => { location.href = p.href; });
      svg.append(g);
    });

    wrap.append(svg, tip);
    vizBody.replaceChildren(wrap);
  }

  function renderStageMultiples() {
    const stageTable = document.querySelector('#board-stage table.leaderboard-table');
    if (!stageTable) return;
    vizLegend.hidden = true;
    vizTitle.textContent = t(
      '分阶段对比 · 预训练 / 强化学习训练 / 推理服务（各阶段独立量程）',
      'Stage Breakdown · Pre-Training / RL Training / Serving (scaled per stage)'
    );

    const rows = [...stageTable.tBodies[0].rows].filter(r => r.dataset.agent !== 'reference');
    /* Ordered in unified paper lifecycle order: Pre-Training -> RL Training -> Serving */
    const stages = [
      { col: 4, key: 'T', metaZh: '6 项任务', metaEn: '6 tasks', color: '#1B4FD0' },
      { col: 5, key: 'R', metaZh: '5 项任务', metaEn: '5 tasks', color: '#CE0E2D' },
      { col: 6, key: 'S', metaZh: '13 项任务', metaEn: '13 tasks', color: '#0F6B43' },
    ];

    const grid = document.createElement('div');
    grid.className = 'stage-grid';

    stages.forEach(st => {
      const entries = rows
        .map(r => ({
          agentId: r.dataset.agent,
          name: r.querySelector('.agent-name')?.childNodes[0]?.textContent.trim() || r.dataset.agent,
          val: sortValue(r, st.col),
          href: r.cells[st.col]?.querySelector('a')?.getAttribute('href') || '#runs',
        }))
        .sort((a, b) => (b.val ?? -1) - (a.val ?? -1));

      const maxVal = Math.max(1.25, ...entries.map(e => e.val || 0)) * 1.06;
      const basePct = (1.0 / maxVal) * 100;
      const stLabel = t(STAGE_LABELS[st.key].zh, STAGE_LABELS[st.key].en);

      const col = document.createElement('div');
      col.className = 'stage-col';
      col.innerHTML =
        `<div class="stage-col-head">` +
          `<span class="stage-col-title"><i style="background:${st.color}"></i>${stLabel}</span>` +
          `<span class="stage-col-meta">${t(st.metaZh, st.metaEn)}</span>` +
        `</div>`;

      const list = document.createElement('div');
      list.className = 'stage-mini-list';
      entries.forEach((e, idx) => {
        const rowEl = document.createElement('div');
        rowEl.className = 'stage-mini-row';
        const pct = e.val ? Math.min(100, Math.max(3, (e.val / maxVal) * 100)) : 0;
        const barColor = idx === 0 ? st.color : '#64748B';
        rowEl.innerHTML =
          `<a class="stage-mini-name" href="${e.href}" title="${e.name} · ${stLabel}">${e.name}</a>` +
          `<div class="stage-mini-track">` +
            `<span class="stage-mini-base" style="left:${basePct.toFixed(1)}%"></span>` +
            `<div class="stage-mini-bar" style="width:${pct.toFixed(1)}%;background:${barColor}"></div>` +
          `</div>` +
          `<span class="stage-mini-val" style="${idx === 0 ? 'color:' + st.color : ''}">${e.val ? e.val.toFixed(2) + '×' : '—'}</span>`;
        list.append(rowEl);
      });

      col.append(list);
      grid.append(col);
    });

    vizBody.replaceChildren(grid);
  }

  function renderViz() {
    updateVizChromeLabels();
    if (activeVizView === 'pareto') {
      renderParetoChart();
      return;
    }
    if (activeVizView === 'stages') {
      renderStageMultiples();
      return;
    }

    vizLegend.hidden = false;
    const panel = document.getElementById(activeBoardId);
    if (!panel) return;
    const table = panel.querySelector('table.leaderboard-table');
    if (!table) return;

    const headers = [...table.tHead.rows[0].cells];
    let col = Number(table.dataset.sortColumn || '3');
    if (col < 3 || !headers[col] || headers[col].hidden) col = 3;

    const header = headers[col];
    const btn = header.querySelector('.sort-button');
    const rawLabel = (btn ? btn.dataset.label : header.textContent).trim();
    const subLabel = header.querySelector('small') ? header.querySelector('small').textContent.trim() : '';

    let isRatio = true;
    let unit = '×';
    if (activeBoardId === 'board-usage' && col >= 4) {
      isRatio = false;
      if (col === 4) unit = 'M';
      else if (col === 5) unit = 'k';
      else unit = 'calls';
    }

    let heading = rawLabel;
    if (activeBoardId === 'board-overview') {
      const countEl = document.getElementById('overview-count');
      const countText = countEl ? countEl.textContent : t('已选 24 / 24 项任务', '24 of 24 tasks');
      heading = col === 3
        ? t(`任务几何均值 · ${countText}`, `Task Geometric Mean · ${countText}`)
        : `${rawLabel}${subLabel ? ' · ' + subLabel : ''} — ${t('加速比对比', 'Speedup Ratio')}`;
    } else if (activeBoardId === 'board-stage') {
      heading = `${rawLabel} · ${t('基础设施阶段', 'Infrastructure Stage')}`;
    } else if (activeBoardId === 'board-scope') {
      heading = `${rawLabel} · ${t('工程范畴', 'Engineering Scope')}`;
    } else if (activeBoardId === 'board-usage') {
      heading = `${rawLabel} · ${t('智能体消耗', 'Agent Usage')}`;
    }

    vizTitle.textContent = heading;
    vizBaseLegend.hidden = !isRatio;

    const agentRows = [...table.tBodies[0].rows].filter(r => r.dataset.agent !== 'reference');
    const items = agentRows.map(row => {
      const agentId = row.dataset.agent;
      const nameNode = row.querySelector('.agent-name');
      const nameText = nameNode ? nameNode.childNodes[0].textContent.trim() : agentId;
      const link = row.querySelector('.agent-link');
      const href = link ? link.getAttribute('href') : '#runs';
      const validText = row.cells[2] ? row.cells[2].textContent.trim() : '';
      const val = sortValue(row, col);
      return { agentId, nameText, href, validText, val };
    });

    const numericVals = items.map(it => it.val).filter(v => v !== null && !Number.isNaN(v));
    if (!numericVals.length) {
      vizBody.innerHTML = `<p class="viz-empty">${t('当前筛选条件下暂无有效任务结果。', 'No valid task results in the current selection.')}</p>`;
      return;
    }

    const maxVal = isRatio ? Math.max(1.25, ...numericVals) * 1.08 : Math.max(...numericVals) * 1.1;
    const basePct = isRatio ? (1.0 / maxVal) * 100 : 0;
    const topVal = Math.max(...numericVals);

    const rowsEl = document.createElement('div');
    rowsEl.className = 'viz-rows';

    items.forEach((item, idx) => {
      const rowEl = document.createElement('div');
      const isLeader = item.val !== null && item.val === topVal && (!isRatio || item.val > 1.0);
      const isRegress = isRatio && item.val !== null && item.val < 0.995;
      const isPodium = !isLeader && idx < 3 && item.val !== null;
      rowEl.className = 'viz-row' + (isLeader ? ' is-leader' : '') + (isPodium ? ' is-podium' : '') + (isRegress ? ' is-regress' : '');

      const rankEl = document.createElement('span');
      rankEl.className = 'viz-rank';
      rankEl.textContent = item.val === null ? '—' : String(idx + 1).padStart(2, '0');

      const agentEl = document.createElement('a');
      agentEl.className = 'viz-agent';
      agentEl.href = item.href;
      agentEl.title = t(`查看 ${item.nameText} 评测记录`, `Browse ${item.nameText} runs`);
      const logo = makeLogoImg(item.agentId, 'viz-logo', 17);
      if (logo) {
        agentEl.append(logo, document.createTextNode(item.nameText));
      } else {
        const dot = document.createElement('i');
        dot.className = 'viz-dot';
        dot.style.background = AGENT_COLORS[item.agentId] || '#CE0E2D';
        agentEl.append(dot, document.createTextNode(item.nameText));
      }

      const trackEl = document.createElement('div');
      trackEl.className = 'viz-track';
      if (isRatio) {
        const baseEl = document.createElement('span');
        baseEl.className = 'viz-baseline';
        baseEl.style.left = `${basePct.toFixed(2)}%`;
        trackEl.append(baseEl);
      }
      if (item.val !== null && item.val > 0) {
        const barEl = document.createElement('div');
        barEl.className = 'viz-bar';
        barEl.style.width = `${Math.min(100, Math.max(1.5, (item.val / maxVal) * 100)).toFixed(2)}%`;
        trackEl.append(barEl);
      }

      const scoreEl = document.createElement('span');
      scoreEl.className = 'viz-score';
      scoreEl.textContent = formatMetricValue(item.val, unit);

      const validEl = document.createElement('span');
      const parts = item.validText.split('/');
      const isFull = parts.length === 2 && Number(parts[0]) > 0 && parts[0] === parts[1];
      validEl.className = 'viz-valid' + (isFull ? ' full' : '');
      validEl.textContent = item.validText ? `${item.validText} ${t('有效', 'valid')}` : '';

      rowEl.append(rankEl, agentEl, trackEl, scoreEl, validEl);
      rowsEl.append(rowEl);
    });

    vizBody.replaceChildren(rowsEl);
  }

  function showBoard(id) {
    activeBoardId = id;
    panels.forEach(p => { p.hidden = p.id !== id; });
    tabs.forEach(tBtn => tBtn.setAttribute('aria-pressed', String(tBtn.dataset.board === id)));
    renderViz();
  }

  tabs.forEach(tBtn => tBtn.addEventListener('click', () => showBoard(tBtn.dataset.board)));

  function sortBoard(table) {
    const headers = [...table.tHead.rows[0].cells];
    if (headers[Number(table.dataset.sortColumn)].hidden) {
      table.dataset.sortColumn = '3';
      table.dataset.sortDirection = 'descending';
    }
    const column = Number(table.dataset.sortColumn);
    const direction = table.dataset.sortDirection;
    const body = table.tBodies[0];
    const rows = [...body.rows];
    rows
      .filter(r => r.dataset.agent !== 'reference')
      .sort((a, b) => {
        const av = sortValue(a, column);
        const bv = sortValue(b, column);
        if (av === null && bv !== null) return 1;
        if (bv === null && av !== null) return -1;
        return (
          (av === null ? 0 : direction === 'descending' ? bv - av : av - bv) ||
          Number(a.dataset.order) - Number(b.dataset.order)
        );
      })
      .forEach((row, i) => {
        row.querySelector('.rank').textContent = sortValue(row, column) === null ? '—' : String(i + 1).padStart(2, '0');
        body.append(row);
      });
    const refRow = rows.find(r => r.dataset.agent === 'reference');
    if (refRow) body.append(refRow);
    headers.forEach((header, i) => {
      const button = header.querySelector('.sort-button');
      if (!button) return;
      const active = i === column;
      const next = active && direction === 'descending' ? 'ascending' : 'descending';
      header.setAttribute('aria-sort', active ? direction : 'none');
      button.setAttribute('aria-pressed', String(active));
      button.setAttribute('aria-label', `${button.dataset.label}: sort ${next}`);
      button.title = t(`按「${button.dataset.label}」排序`, `Sort by ${button.dataset.label}, ${next}`);
      button.querySelector('.sort-arrow').textContent = active ? (direction === 'descending' ? '↓' : '↑') : '↕';
    });

    if (table.closest('.board-panel')?.id === activeBoardId) {
      renderViz();
    }
  }

  document.querySelectorAll('.leaderboard-table').forEach(table => {
    table.dataset.sortColumn = '3';
    table.dataset.sortDirection = 'descending';
    [...table.tBodies[0].rows].forEach((row, i) => { row.dataset.order = String(i); });
    [...table.tHead.rows[0].cells].slice(2).forEach(header => {
      const detail = header.querySelector('small');
      if (detail) detail.remove();
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'sort-button';
      button.dataset.label = header.textContent.trim();
      const textWrap = document.createElement('span');
      textWrap.className = 'sort-label';
      textWrap.append(...header.childNodes);
      button.append(textWrap);
      const arrow = document.createElement('span');
      arrow.className = 'sort-arrow';
      arrow.setAttribute('aria-hidden', 'true');
      button.append(arrow);
      header.append(button);
      if (detail) header.append(detail);
      button.addEventListener('click', () => {
        const column = String(header.cellIndex);
        table.dataset.sortDirection =
          table.dataset.sortColumn === column && table.dataset.sortDirection === 'descending'
            ? 'ascending'
            : 'descending';
        table.dataset.sortColumn = column;
        sortBoard(table);
      });
    });
    sortBoard(table);
  });

  /* Inline Micro-Bars in Stage / Scope / Usage Tables */
  ['#board-stage', '#board-scope', '#board-usage'].forEach(sel => {
    const table = document.querySelector(`${sel} table.leaderboard-table`);
    if (!table) return;
    const rows = [...table.tBodies[0].rows].filter(r => r.dataset.agent !== 'reference');
    const colCount = table.tHead.rows[0].cells.length;
    for (let col = 4; col < colCount; col++) {
      const vals = rows.map(r => sortValue(r, col)).filter(v => v !== null && !Number.isNaN(v));
      if (!vals.length) continue;
      const maxV = Math.max(...vals);
      rows.forEach(r => {
        const v = sortValue(r, col);
        if (v === null || v <= 0) return;
        const meter = document.createElement('span');
        meter.className = 'cell-meter' + (Math.abs(v - maxV) < 1e-9 && sel !== '#board-usage' ? ' is-top' : '');
        meter.setAttribute('aria-hidden', 'true');
        const fill = document.createElement('i');
        fill.style.width = `${Math.max(6, (v / maxV) * 100).toFixed(1)}%`;
        meter.append(fill);
        r.cells[col].append(meter);
      });
    }
  });

  /* --- D. Overview Matrix Heatmap + Crosshair + Instant Floating Tooltip --- */
  const overview = document.getElementById('board-overview');
  const taskHeaders = [...overview.querySelectorAll('th[data-task]')];
  const taskHeaderMap = new Map(taskHeaders.map(th => [th.dataset.task, th]));
  const matrixRows = [...overview.querySelectorAll('tbody tr')];
  const taskFilters = [...overview.querySelectorAll('input[type=checkbox]')];

  function decorateOverviewMatrix() {
    const colBest = new Map();
    matrixRows.forEach(row => {
      if (row.dataset.agent === 'reference') return;
      row.querySelectorAll('td[data-task]').forEach(cell => {
        const raw = cell.dataset.ratio;
        if (raw !== '' && raw !== undefined) {
          const r = Number(raw);
          let tier = 'heat-flat';
          if (r < 0.995) tier = 'heat-regress';
          else if (r >= 3.5) tier = 'heat-peak';
          else if (r >= 1.8) tier = 'heat-high';
          else if (r >= 1.25) tier = 'heat-mid';
          else if (r >= 1.05) tier = 'heat-low';
          cell.classList.add(tier);
          const task = cell.dataset.task;
          const prev = colBest.get(task);
          if (prev === undefined || r > prev) colBest.set(task, r);
        } else if (cell.classList.contains('rejected-result')) {
          const code = cell.textContent.trim().toUpperCase();
          if (code === 'C') cell.classList.add('rej-c');
          else if (code === 'M') cell.classList.add('rej-m');
          else if (code === 'S') cell.classList.add('rej-s');
        }
      });
    });

    matrixRows.forEach(row => {
      if (row.dataset.agent === 'reference') return;
      row.querySelectorAll('td[data-task]').forEach(cell => {
        if (cell.dataset.ratio === '' || cell.dataset.ratio === undefined) return;
        const r = Number(cell.dataset.ratio);
        const best = colBest.get(cell.dataset.task);
        if (best !== undefined && best > 1.0 && Math.abs(r - best) < 1e-9) {
          cell.classList.add('is-col-best');
        }
      });
    });
  }
  decorateOverviewMatrix();

  const matrixTooltip = document.createElement('div');
  matrixTooltip.className = 'matrix-tooltip';
  matrixTooltip.hidden = true;
  document.body.append(matrixTooltip);

  const overviewTable = overview.querySelector('table.overview-table');
  let hoveredHeader = null;

  overviewTable.querySelectorAll('td[data-task]').forEach(cell => {
    if (cell.title) {
      cell.dataset.origTip = cell.title;
      cell.removeAttribute('title');
    }
    const a = cell.querySelector('a');
    if (a && a.title) {
      a.dataset.origTip = a.title;
      a.removeAttribute('title');
    }
  });

  function positionTooltip(clientX, clientY) {
    const pad = 16;
    const tw = matrixTooltip.offsetWidth || 260;
    const th = matrixTooltip.offsetHeight || 96;
    let left = clientX + 16;
    let top = clientY - th - 14;
    if (left + tw + pad > window.innerWidth) left = clientX - tw - 16;
    if (top < pad) top = clientY + 18;
    matrixTooltip.style.left = `${Math.max(pad, left)}px`;
    matrixTooltip.style.top = `${Math.max(pad, top)}px`;
  }

  overviewTable.querySelectorAll('th[data-task] abbr').forEach(abbr => {
    if (abbr.title) {
      abbr.dataset.origTitle = abbr.title;
      abbr.removeAttribute('title');
    }
  });

  overviewTable.addEventListener('pointerover', event => {
    const headerTh = event.target.closest('th[data-task]');
    if (headerTh) {
      const taskCode = headerTh.dataset.task;
      if (hoveredHeader && hoveredHeader !== headerTh) hoveredHeader.classList.remove('is-col-hover');
      headerTh.classList.add('is-col-hover');
      hoveredHeader = headerTh;
      const fullMeta = headerTh.querySelector('abbr')?.dataset.origTitle || taskCode;
      const taskTitle = fullMeta.split('·')[0]?.trim() || taskCode;
      const stKey = headerTh.dataset.stage || taskCode[0];
      const scKey = headerTh.dataset.scope || '';
      const taskSub = [
        STAGE_LABELS[stKey] ? t(STAGE_LABELS[stKey].zh, STAGE_LABELS[stKey].en) : '',
        SCOPE_LABELS[scKey] ? t(SCOPE_LABELS[scKey].zh, SCOPE_LABELS[scKey].en) : '',
      ].filter(Boolean).join(' · ');
      matrixTooltip.innerHTML =
        `<div class="mt-head"><span class="mt-code">${taskCode}</span><span class="mt-title">${taskTitle}</span></div>` +
        (taskSub ? `<div class="mt-meta">${taskSub}</div>` : '') +
        `<div class="mt-score"><span>${t('点击列头按该任务排序', 'Click header to sort by this task')}</span></div>`;
      matrixTooltip.hidden = false;
      positionTooltip(event.clientX, event.clientY);
      return;
    }

    const cell = event.target.closest('td[data-task]');
    if (!cell) return;
    const taskCode = cell.dataset.task;
    const th = taskHeaderMap.get(taskCode);
    if (hoveredHeader && hoveredHeader !== th) hoveredHeader.classList.remove('is-col-hover');
    if (th) {
      th.classList.add('is-col-hover');
      hoveredHeader = th;
    }

    const fullMeta = th?.querySelector('abbr')?.dataset.origTitle || th?.querySelector('abbr')?.getAttribute('title') || taskCode;
    const parts = fullMeta.split('·').map(s => s.trim());
    const taskTitle = parts[0] || taskCode;
    const stKey = th?.dataset.stage || taskCode[0];
    const scKey = th?.dataset.scope || '';
    const taskSub = [
      STAGE_LABELS[stKey] ? t(STAGE_LABELS[stKey].zh, STAGE_LABELS[stKey].en) : '',
      SCOPE_LABELS[scKey] ? t(SCOPE_LABELS[scKey].zh, SCOPE_LABELS[scKey].en) : '',
    ].filter(Boolean).join(' · ');

    const row = cell.closest('tr');
    const agentName = row?.querySelector('.agent-name')?.childNodes[0]?.textContent.trim() || '';
    const rawRatio = cell.dataset.ratio;
    let scoreStr = '';
    if (rawRatio !== '') {
      scoreStr = `${Number(rawRatio).toFixed(2)}×`;
    } else if (cell.classList.contains('rej-c')) {
      scoreStr = t('正确性未通过', 'Correctness rejected');
    } else if (cell.classList.contains('rej-m')) {
      scoreStr = t('性能测量失败', 'Measurement failed');
    } else if (cell.classList.contains('rej-s')) {
      scoreStr = t('源码审查拒绝', 'Source review rejected');
    } else {
      scoreStr = t('初始代码未实现', 'Not implemented in starting code');
    }
    const isBest = cell.classList.contains('is-col-best');

    matrixTooltip.innerHTML =
      `<div class="mt-head"><span class="mt-code">${taskCode}</span><span class="mt-title">${taskTitle}</span></div>` +
      (taskSub ? `<div class="mt-meta">${taskSub}</div>` : '') +
      `<div class="mt-score"><span>${agentName}</span><strong>${scoreStr}${isBest ? t(' · 最佳', ' · Best') : ''}</strong></div>`;
    matrixTooltip.hidden = false;
    positionTooltip(event.clientX, event.clientY);
  });

  overviewTable.addEventListener('pointermove', event => {
    if (!matrixTooltip.hidden) positionTooltip(event.clientX, event.clientY);
  });

  overviewTable.addEventListener('pointerleave', () => {
    if (hoveredHeader) {
      hoveredHeader.classList.remove('is-col-hover');
      hoveredHeader = null;
    }
    matrixTooltip.hidden = true;
  });

  const overviewScroll = overview.querySelector('.overview-scroll');
  if (overviewScroll) {
    const syncScrollShadow = () => {
      overviewScroll.classList.toggle('is-scrolled-x', overviewScroll.scrollLeft > 4);
    };
    overviewScroll.addEventListener('scroll', syncScrollShadow, { passive: true });
    syncScrollShadow();
  }

  function selectedFilters(container) {
    const selected = {};
    container.querySelectorAll('[data-filter-count]').forEach(counter => {
      const group = [...counter.closest('details').querySelectorAll('input[type=checkbox]')];
      const values = new Set(group.filter(f => f.checked).map(f => f.value));
      selected[counter.dataset.filterCount] = values;
      counter.textContent = `${values.size}/${group.length}`;
    });
    return selected;
  }

  document.addEventListener('click', event => {
    document.querySelectorAll('.multi-filter[open]').forEach(filter => {
      if (!filter.contains(event.target)) filter.open = false;
    });
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      document.querySelectorAll('.multi-filter[open]').forEach(filter => {
        filter.open = false;
        filter.querySelector('summary').focus();
      });
    }
  });

  document.querySelectorAll('[data-selection]').forEach(button =>
    button.addEventListener('click', () => {
      const inputs = [...button.closest('fieldset').querySelectorAll('input[type=checkbox]')];
      inputs.forEach(input => { input.checked = button.dataset.selection === 'all'; });
      inputs[0].dispatchEvent(new Event('change', { bubbles: true }));
    })
  );

  function updateOverview() {
    const selected = selectedFilters(overview);
    const visible = taskHeaders.filter(h => selected.stage.has(h.dataset.stage) && selected.scope.has(h.dataset.scope));
    const codes = new Set(visible.map(h => h.dataset.task));
    taskHeaders.forEach(h => { h.hidden = !codes.has(h.dataset.task); });
    matrixRows.forEach(row => {
      const values = [];
      row.querySelectorAll('td[data-task]').forEach(cell => {
        cell.hidden = !codes.has(cell.dataset.task);
        if (!cell.hidden && cell.dataset.ratio !== '') values.push(Number(cell.dataset.ratio));
      });
      const gm = values.length ? Math.exp(values.reduce((sum, x) => sum + Math.log(x), 0) / values.length) : null;
      row.querySelector('.overview-valid').textContent = `${values.length}/${visible.length}`;
      row.querySelector('.overview-gm').textContent = gm === null ? '—' : `${gm.toFixed(2)}×`;
      row.querySelector('.overview-valid').dataset.sortValue = visible.length ? String(values.length) : '';
      row.querySelector('.overview-gm').dataset.sortValue = gm ?? '';
    });
    document.getElementById('overview-count').textContent = t(
      `已选 ${visible.length} / ${taskHeaders.length} 项任务`,
      `${visible.length} of ${taskHeaders.length} tasks`
    );
    document.getElementById('overview-empty').hidden = visible.length !== 0;
    overview.querySelector('table').style.setProperty('--visible-tasks', visible.length);
    sortBoard(overview.querySelector('table'));
  }

  taskFilters.forEach(f => f.addEventListener('change', updateOverview));
  document.getElementById('overview-reset').addEventListener('click', () => {
    taskFilters.forEach(f => { f.checked = true; });
    updateOverview();
  });

  /* ==========================================================================
     4. Index Page: Runs Explorer Quick Presets, Artifact Cleanup & Bilingual Search
     ========================================================================== */
  const rows = allRunRows;
  const runTbody = document.getElementById('run-rows');
  const runTable = document.querySelector('#runs table.run-table');
  const runFilters = document.getElementById('run-filters');
  const choices = [...runFilters.querySelectorAll('input[type=checkbox]')];
  const search = document.getElementById('run-search');
  const count = document.getElementById('run-count');
  const more = document.getElementById('show-more');
  const moreRow = document.getElementById('show-more-row');
  const empty = document.getElementById('empty-state');
  const params = new URLSearchParams(location.search);
  let limit = 24;
  let activePreset = 'all';
  let runSortCol = null;
  let runSortDir = 'descending';

  let presetBreakthroughs = 0;
  let presetRejected = 0;
  let presetMulti = 0;

  rows.forEach((r, idx) => {
    r.dataset.origIdx = String(idx);
    const ratioStr = r.cells[5]?.textContent.replace('×', '').trim() || '';
    const ratioVal = ratioStr && ratioStr !== '—' ? Number(ratioStr) : null;
    r.dataset.ratioNum = ratioVal === null || Number.isNaN(ratioVal) ? '' : String(ratioVal);
    const evVal = Number(r.cells[6]?.textContent.trim() || '0');
    r.dataset.eventsNum = Number.isNaN(evVal) ? '' : String(evVal);
    const runId = r.querySelector('.run-link small')?.textContent.trim() || '';
    const isMulti = MULTI_AGENT_RUNS.has(runId);
    r.dataset.multi = isMulti ? '1' : '0';

    /* Enrich data-search with Chinese stage/scope/outcome keywords so both ZH & EN queries work */
    const extraSearch = [
      STAGE_LABELS[r.dataset.domain]?.zh,
      STAGE_LABELS[r.dataset.domain]?.en?.toLowerCase(),
      SCOPE_LABELS[r.dataset.scope]?.zh,
      OUTCOME_LABELS[r.dataset.outcome]?.zh,
    ].filter(Boolean).join(' ');
    r.dataset.search = `${r.dataset.search} ${extraSearch}`;

    if (ratioVal !== null && !Number.isNaN(ratioVal)) {
      if (ratioVal >= 2.0) {
        r.cells[5].classList.add('run-ratio-peak');
        presetBreakthroughs += 1;
      } else if (ratioVal >= 1.25) {
        r.cells[5].classList.add('run-ratio-good');
      } else if (ratioVal < 0.995) {
        r.cells[5].classList.add('run-ratio-low');
      }
    }
    if (r.dataset.outcome !== 'admitted') presetRejected += 1;
    if (isMulti) presetMulti += 1;

    /* Snapshot artifact numbers once so bilingual renderer can format cleanly */
    const artCell = r.cells[7];
    if (artCell) {
      const m = artCell.textContent.trim().match(/^(\d+)\s+patch\s*·\s*(\d+)\s+binary$/i);
      if (m) {
        r.dataset.patches = m[1];
        r.dataset.binaries = m[2];
      }
    }
  });

  const presetsBar = document.createElement('div');
  presetsBar.className = 'run-presets';
  presetsBar.setAttribute('role', 'group');
  presetsBar.innerHTML =
    '<span class="run-presets-label" id="presets-label"></span>' +
    `<button type="button" class="preset-pill" data-preset="all" aria-pressed="true"></button>` +
    `<button type="button" class="preset-pill" data-preset="breakthrough" aria-pressed="false"></button>` +
    `<button type="button" class="preset-pill" data-preset="rejected" aria-pressed="false"></button>` +
    `<button type="button" class="preset-pill" data-preset="multi" aria-pressed="false"></button>`;
  runFilters.parentElement.insertBefore(presetsBar, runFilters);

  const presetButtons = [...presetsBar.querySelectorAll('.preset-pill')];
  activateRunPreset = (preset, resetFilters = false) => {
    if (resetFilters) {
      choices.forEach(f => { f.checked = true; });
      search.value = '';
    }
    activePreset = preset;
    presetButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.preset === preset)));
    if (preset === 'breakthrough') {
      runSortCol = 5;
      runSortDir = 'descending';
    }
    limit = 24;
    update();
  };
  presetButtons.forEach(b => b.addEventListener('click', () => activateRunPreset(b.dataset.preset)));

  const runSortHeaders = [5, 6]
    .map(idx => runTable?.tHead.rows[0].cells[idx])
    .filter(Boolean);

  runSortHeaders.forEach(header => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'sort-button';
    button.dataset.label = header.textContent.trim();
    const labelSpan = document.createElement('span');
    labelSpan.className = 'sort-label';
    labelSpan.append(...header.childNodes);
    button.append(labelSpan);
    const arrow = document.createElement('span');
    arrow.className = 'sort-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '↕';
    button.append(arrow);
    header.append(button);
    button.addEventListener('click', () => {
      const idx = header.cellIndex;
      if (runSortCol === idx) {
        if (runSortDir === 'descending') runSortDir = 'ascending';
        else runSortCol = null;
      } else {
        runSortCol = idx;
        runSortDir = 'descending';
      }
      limit = 24;
      update();
    });
  });

  for (const kind of ['domain', 'scope', 'agent', 'outcome']) {
    const group = choices.filter(f => f.name === `runs-${kind}`);
    if (group.some(f => f.value === params.get(kind))) {
      group.forEach(f => { f.checked = f.value === params.get(kind); });
    }
  }

  function update() {
    const selected = selectedFilters(runFilters);
    const q = search.value.trim().toLowerCase();
    const matches = rows.filter(r => {
      if (!['domain', 'scope', 'agent', 'outcome'].every(kind => selected[kind].has(r.dataset[kind]))) return false;
      if (!r.dataset.search.includes(q)) return false;
      if (activePreset === 'breakthrough') return r.dataset.ratioNum !== '' && Number(r.dataset.ratioNum) >= 2.0;
      if (activePreset === 'rejected') return r.dataset.outcome !== 'admitted';
      if (activePreset === 'multi') return r.dataset.multi === '1';
      return true;
    });

    if (runSortCol !== null) {
      const key = runSortCol === 5 ? 'ratioNum' : 'eventsNum';
      matches.sort((a, b) => {
        const av = a.dataset[key] === '' ? null : Number(a.dataset[key]);
        const bv = b.dataset[key] === '' ? null : Number(b.dataset[key]);
        if (av === null && bv !== null) return 1;
        if (bv === null && av !== null) return -1;
        return (av === null ? 0 : runSortDir === 'descending' ? bv - av : av - bv) || Number(a.dataset.origIdx) - Number(b.dataset.origIdx);
      });
    } else {
      matches.sort((a, b) => Number(a.dataset.origIdx) - Number(b.dataset.origIdx));
    }

    runSortHeaders.forEach(header => {
      const btn = header.querySelector('.sort-button');
      const active = runSortCol === header.cellIndex;
      header.setAttribute('aria-sort', active ? runSortDir : 'none');
      btn.setAttribute('aria-pressed', String(active));
      btn.querySelector('.sort-arrow').textContent = active ? (runSortDir === 'descending' ? '↓' : '↑') : '↕';
    });

    rows.forEach(r => { r.hidden = true; });
    matches.slice(0, limit).forEach(r => {
      r.hidden = false;
      runTbody.append(r);
    });
    count.textContent = t(
      `显示 ${Math.min(limit, matches.length)} / ${matches.length} 条评测记录`,
      `Showing ${Math.min(limit, matches.length)} of ${matches.length} runs`
    );
    moreRow.hidden = matches.length <= limit;
    const nextBatch = Math.max(0, Math.min(24, matches.length - limit));
    more.textContent = t(`加载更多（下 ${nextBatch} 条）↓`, `Show more runs (${nextBatch} next) ↓`);
    empty.hidden = matches.length !== 0;
  }

  search.addEventListener('input', () => { limit = 24; update(); });
  choices.forEach(el => el.addEventListener('change', () => { limit = 24; update(); }));
  document.getElementById('run-reset').addEventListener('click', () => {
    choices.forEach(f => { f.checked = true; });
    search.value = '';
    activePreset = 'all';
    runSortCol = null;
    presetButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.preset === 'all')));
    limit = 24;
    update();
  });
  more.addEventListener('click', () => { limit += 24; update(); });

  /* ==========================================================================
     5. Index Page Bilingual Renderer (applies default 'zh' + instant 'en' switch)
     ========================================================================== */
  function setSummaryPrefix(summaryEl, text) {
    if (!summaryEl) return;
    const first = summaryEl.firstChild;
    if (first && first.nodeType === Node.TEXT_NODE) first.textContent = `${text} `;
  }

  function setSortHeaderLabel(th, zhText, enText) {
    if (!th) return;
    const txt = t(zhText, enText);
    const btn = th.querySelector('.sort-button');
    if (btn) {
      btn.dataset.label = txt;
      const lbl = btn.querySelector('.sort-label');
      if (lbl) lbl.textContent = txt;
    } else {
      th.textContent = txt;
    }
  }

  function setCheckboxLabel(input, zhText, enText) {
    if (!input || !input.parentElement) return;
    const label = input.parentElement;
    [...label.childNodes].forEach(n => {
      if (n.nodeType === Node.TEXT_NODE) n.remove();
    });
    label.append(document.createTextNode(' ' + t(zhText, enText)));
  }

  function applyIndexI18n() {
    document.title = t('排行榜与评测轨迹 · AscendInfraBench', 'Leaderboard & runs · AscendInfraBench');

    /* Hero */
    const eyebrow = document.querySelector('.hero .eyebrow');
    if (eyebrow) {
      eyebrow.innerHTML = `<span class="live-dot"></span> ${t('编程智能体 × 大模型基础设施评测', 'Coding Agents × LLM Infrastructure')}`;
    }
    const heroH1 = document.querySelector('.hero h1');
    if (heroH1) {
      heroH1.innerHTML = t('真实基础设施。<br><span>全生命周期评测。</span>', 'Real infrastructure.<br><span>Full lifecycle.</span>');
    }
    const heroDesc = document.querySelector('.hero-desc');
    if (heroDesc) {
      heroDesc.innerHTML = t(
        '<strong>AscendInfraBench：面向昇腾 NPU 的大模型基础设施工程基准</strong>，覆盖<strong>预训练（Pre-Training）、强化学习训练（RL Training）与推理服务（Serving）</strong>三大阶段共 24 项真实任务，横跨<strong>实现优化、联合优化、模型适配与开放构建</strong>四大工程范畴。',
        '<strong>AscendInfraBench</strong>: 24 real LLM infrastructure engineering tasks on Ascend NPUs across <strong>Pre-Training, Reinforcement Learning (RL) Training, and Serving</strong>, spanning 4 engineering scopes—<strong>Implementation Optimization, Joint Optimization, Model Adaptation, and Open Build</strong>.'
      );
    }
    const heroBtns = [...document.querySelectorAll('.hero .actions a')];
    if (heroBtns[0]) heroBtns[0].textContent = t('查看排行榜 ↘', 'Explore leaderboard ↘');
    if (heroBtns[1]) heroBtns[1].textContent = t('浏览 216 次评测 →', 'Browse 216 runs →');

    const capSpans = [...document.querySelectorAll('.hero .caption span')];
    ['Fixed', 'Joint', 'Adapt', 'OpenBuild'].forEach((k, i) => {
      if (capSpans[i]) capSpans[i].textContent = t(SCOPE_LABELS[k].zh, SCOPE_LABELS[k].en);
    });

    /* Facts Strip */
    const facts = [...document.querySelectorAll('.facts .fact')];
    const factCopy = [
      ['工程任务', '预训练 · 强化学习训练 · 推理服务', 'Engineering tasks', 'Pre-Training · RL Training · Serving'],
      ['评测智能体', '模型 + 框架 + 推理深度', 'Agents', 'Model + harness + effort'],
      ['总评测次数', '每个智能体 × 任务实测 1 次', 'Development runs', 'One per agent × task'],
      ['单次时间预算', '固定工程开发时间上限', 'Budget per run', 'Fixed development budget'],
    ];
    facts.forEach((f, i) => {
      const sp = f.querySelector('span');
      const c = factCopy[i];
      if (sp && c) sp.innerHTML = `${t(c[0], c[2])}<small>${t(c[1], c[3])}</small>`;
    });

    /* Section 01: Leaderboard */
    const lbSec = document.getElementById('leaderboard');
    if (lbSec) {
      const kicker = lbSec.querySelector('.section-kicker');
      const h2 = lbSec.querySelector('.section-head h2');
      const p = lbSec.querySelector('.section-head p:last-child');
      const csvBtn = lbSec.querySelector('.section-head a.btn');
      if (kicker) kicker.textContent = t('01 / 评测结果总览', '01 / RESULTS EXPLORER');
      if (h2) h2.textContent = t('排行榜', 'Leaderboard');
      if (p) p.textContent = t('横向对比各智能体表现，点击任意成绩深入查看完整评测轨迹与补丁。', 'Compare agents across stages and scopes, then inspect any run trajectory.');
      if (csvBtn) csvBtn.textContent = t('↓ 导出全部 CSV', '↓ Export all CSV');

      const tabCopy = {
        'board-overview': ['总览矩阵', 'Overview'],
        'board-stage': ['基础设施阶段', 'Infrastructure stage'],
        'board-scope': ['工程范畴', 'Engineering scope'],
        'board-usage': ['智能体消耗', 'Agent usage'],
      };
      tabs.forEach(tb => {
        const pair = tabCopy[tb.dataset.board];
        if (pair) tb.textContent = t(pair[0], pair[1]);
      });

      const ovTitle = document.getElementById('board-overview-title');
      if (ovTitle) ovTitle.textContent = t('总览 · 全部 24 项任务成绩矩阵', 'Overview · all 24 task results');
      const stTitle = document.getElementById('board-stage-title');
      if (stTitle) {
        stTitle.textContent = t('按基础设施阶段（预训练 / 强化学习训练 / 推理服务）统计几何均值，点击任意分值可直达对应评测记录。', 'Geometric mean across Pre-Training, RL Training, and Serving · click any cell score to browse its runs.');
        stTitle.classList.add('is-caption');
      }
      const scTitle = document.getElementById('board-scope-title');
      if (scTitle) {
        scTitle.textContent = t('按四大工程范畴统计几何均值，点击任意分值可直达对应评测记录。', 'Geometric mean by engineering scope · click any cell score to browse its runs.');
        scTitle.classList.add('is-caption');
      }
      const usTitle = document.getElementById('board-usage-title');
      if (usTitle) {
        usTitle.textContent = t('各智能体在 24 项任务上的单次评测 Token 消耗与工具调用中位数。', 'Per-run median token consumption and tool calls across 24 tasks.');
        usTitle.classList.add('is-caption');
      }

      /* Multi-filter headers & buttons in Overview */
      const ovSums = [...overview.querySelectorAll('.multi-filter > summary')];
      setSummaryPrefix(ovSums[0], t('基础设施阶段', 'Infrastructure stage'));
      setSummaryPrefix(ovSums[1], t('工程范畴', 'Engineering scope'));
      const ovReset = document.getElementById('overview-reset');
      if (ovReset) ovReset.textContent = t('重置筛选', 'Reset filters');
      const ovNote = overview.querySelector('.overview-note');
      if (ovNote) ovNote.textContent = t('支持多选基础设施阶段与工程范畴，有效数与任务均值会按已选任务实时重算；横向滚动对比 24 项任务，点击任意数值打开对应轨迹页。', 'Choose multiple stages and scopes. Valid and Task GM recalculate over selected tasks. Scroll horizontally to compare tasks; click any cell to open its run.');
      const ovEmpty = document.getElementById('overview-empty');
      if (ovEmpty) ovEmpty.textContent = t('未选中任何任务，请至少勾选一个阶段和一个工程范畴。', 'No tasks selected. Select at least one stage and one scope.');

      const ovLegend = overview.querySelector('.overview-legend');
      if (ovLegend) {
        ovLegend.innerHTML =
          `<span><strong>C</strong> ${t('正确性未通过', 'Correctness rejected')}</span>` +
          `<span><strong>M</strong> ${t('性能测量失败', 'Measurement failed')}</span>` +
          `<span><strong>S</strong> ${t('源码审查拒绝', 'Source review rejected')}</span>` +
          `<span><strong>—</strong> ${t('初始代码未实现', 'Not implemented in starting code')}</span>`;
      }

      /* Leaderboard table headers */
      document.querySelectorAll('.leaderboard-table').forEach(tbl => {
        const ths = tbl.tHead.rows[0].cells;
        ths[1].textContent = t('智能体', 'Agent');
        setSortHeaderLabel(ths[2], '有效数', 'Valid');
        setSortHeaderLabel(ths[3], '任务均值', 'Task GM');
      });

      const stageThs = document.querySelector('#board-stage table')?.tHead.rows[0].cells;
      if (stageThs) {
        setSortHeaderLabel(stageThs[4], '预训练', 'Pre-Training');
        setSortHeaderLabel(stageThs[5], '强化学习训练', 'RL Training');
        setSortHeaderLabel(stageThs[6], '推理服务', 'Serving');
        setSortHeaderLabel(stageThs[7], '阶段均值', 'Stage GM');
      }

      const scopeThs = document.querySelector('#board-scope table')?.tHead.rows[0].cells;
      if (scopeThs) {
        setSortHeaderLabel(scopeThs[4], '实现优化', 'Impl. opt.');
        setSortHeaderLabel(scopeThs[5], '联合优化', 'Joint opt.');
        setSortHeaderLabel(scopeThs[6], '模型适配', 'Model adapt.');
        setSortHeaderLabel(scopeThs[7], '开放构建', 'Open build');
        setSortHeaderLabel(scopeThs[8], '范畴均值', 'Scope GM');
      }

      const usageThs = document.querySelector('#board-usage table')?.tHead.rows[0].cells;
      if (usageThs) {
        setSortHeaderLabel(usageThs[4], '输入 Token · M', 'Input tokens · M');
        setSortHeaderLabel(usageThs[5], '输出 Token · k', 'Output tokens · k');
        setSortHeaderLabel(usageThs[6], '工具调用数', 'Tool calls');
      }

      /* Reference row & category small valid labels */
      lbSec.querySelectorAll('.reference-row').forEach(ref => {
        const nm = ref.querySelector('.agent-name');
        const mt = ref.querySelector('.agent-meta');
        if (nm) nm.textContent = t('未修改初始代码', 'Unmodified starting code');
        if (mt) mt.textContent = t('基线参考 · 不计入评测总数', 'Reference · excluded from run count');
      });
      lbSec.querySelectorAll('.score-cell small').forEach(sm => {
        const m = sm.textContent.match(/(\d+\/\d+)/);
        if (m) sm.textContent = `${m[1]} ${t('有效', 'valid')}`;
      });

      /* Board notes */
      const notes = [...lbSec.querySelectorAll('.board-note')];
      if (notes[0]) {
        notes[0].innerHTML = t(
          '点击任意列头可降序排列，再次点击切换升序；缺失成绩排在末尾，初始代码基线固定置底。<strong>任务均值（Task GM）</strong>为所有有效任务相对基线加速比的几何均值，越高越好；<strong>有效数（Valid）</strong>包含未改动初始代码且通过校验的 1.00× 提交。<strong>阶段均值 / 范畴均值</strong>对各类别几何均值等权取几何平均，“—”表示必需类别尚无有效结果。消耗指标取单次评测中位数；点击任意智能体或类别成绩可直接浏览对应评测记录。',
          'Click a column header to sort descending; click again for ascending. Missing results stay last; the starting-code reference stays at the bottom. <strong>Task GM</strong> is the geometric mean of candidate-to-baseline performance ratios over valid tasks; higher is better. <strong>Valid</strong> includes accepted unchanged starting-code submissions at 1.00×. Each category shows its valid-task count. <strong>Stage GM / Scope GM</strong> give equal weight to category geometric means; “—” means a required category has no valid result. Usage values are per-run medians; click an agent or category result to browse its runs.'
        );
      }
      if (notes[1]) {
        notes[1].innerHTML = t(
          '<strong>智能体框架版本快照：</strong>首批 7 个智能体采集于 <strong>2026-08-24</strong>，GPT-6 Astra 与 Claude Fable 5.1 采集于 <strong>2026-09-14</strong>。',
          '<strong>Harness snapshots.</strong> The latest harness versions were collected on <strong>2026-08-24</strong> for the initial seven agents and <strong>2026-09-14</strong> for GPT-6 Astra and Claude Fable 5.1.'
        );
      }
    }

    /* All select-all / clear buttons & stage/scope/outcome filter checkboxes across page */
    document.querySelectorAll('[data-selection="all"]').forEach(b => { b.textContent = t('全选', 'Select all'); });
    document.querySelectorAll('[data-selection="none"]').forEach(b => { b.textContent = t('清空', 'Clear'); });
    document.querySelectorAll('input[name="overview-stage"], input[name="runs-domain"]').forEach(inp => {
      const st = STAGE_LABELS[inp.value];
      if (st) setCheckboxLabel(inp, st.zh, st.en);
    });
    document.querySelectorAll('input[name="overview-scope"], input[name="runs-scope"]').forEach(inp => {
      const sc = SCOPE_LABELS[inp.value];
      if (sc) setCheckboxLabel(inp, sc.zh, sc.en);
    });
    document.querySelectorAll('input[name="runs-outcome"]').forEach(inp => {
      const oc = OUTCOME_LABELS[inp.value];
      if (oc) setCheckboxLabel(inp, oc.zh, oc.en);
    });

    /* Section 02: Runs Explorer */
    const runsSec = document.getElementById('runs');
    if (runsSec) {
      const k = runsSec.querySelector('.section-kicker');
      const h2 = runsSec.querySelector('.section-head h2');
      const p = runsSec.querySelector('.section-head p:last-child');
      if (k) k.textContent = t('02 / 评测轨迹浏览', '02 / RUN EXPLORER');
      if (h2) h2.textContent = t('深入单次评测轨迹。', 'Look inside a run.');
      if (p) {
        p.textContent = t(
          `共 ${admittedCount} 次有效结果；${cCount} 次正确性未通过，${mCount} 次性能测量失败，${sCount} 次源码审查拒绝。`,
          `${admittedCount} valid results; ${cCount} correctness rejections, ${mCount} measurement failures, and ${sCount} source-review rejections.`
        );
      }

      const presetLbl = document.getElementById('presets-label');
      if (presetLbl) presetLbl.textContent = t('快捷探索：', 'Quick explore:');
      const presetMap = {
        all: [`全部评测 (${rows.length})`, `All runs (${rows.length})`],
        breakthrough: [`突破加速 ≥ 2× (${presetBreakthroughs})`, `Breakthroughs ≥ 2× (${presetBreakthroughs})`],
        rejected: [`未通过案例 (${presetRejected})`, `Rejected (${presetRejected})`],
        multi: [`多智能体轨迹 (${presetMulti})`, `Multi-agent traces (${presetMulti})`],
      };
      presetButtons.forEach(b => {
        const pair = presetMap[b.dataset.preset];
        if (pair) b.textContent = t(pair[0], pair[1]);
      });

      const runSums = [...runFilters.querySelectorAll('.multi-filter > summary')];
      setSummaryPrefix(runSums[0], t('基础设施阶段', 'Infrastructure stage'));
      setSummaryPrefix(runSums[1], t('工程范畴', 'Engineering scope'));
      setSummaryPrefix(runSums[2], t('智能体', 'Agent'));
      setSummaryPrefix(runSums[3], t('评测结果', 'Outcome'));
      const runReset = document.getElementById('run-reset');
      if (runReset) runReset.textContent = t('重置筛选', 'Reset filters');
      search.placeholder = t('搜索任务、智能体或评测 ID…', 'Search task, agent, run…');

      const runNote = runsSec.querySelector('.overview-note');
      if (runNote) runNote.textContent = t('支持组合筛选阶段、工程范畴、智能体与结果状态，也可按加速比或工具调用数排序。', 'Choose multiple stages, scopes, agents and outcomes to narrow the runs, or sort by Ratio / Events.');

      const rThs = runTable?.tHead.rows[0].cells;
      if (rThs) {
        rThs[0].textContent = t('任务 / 评测 ID', 'Task / run');
        rThs[1].textContent = t('智能体', 'Agent');
        rThs[2].textContent = t('阶段', 'Stage');
        rThs[3].textContent = t('工程范畴', 'Scope');
        rThs[4].textContent = t('评测结果', 'Outcome');
        setSortHeaderLabel(rThs[5], '加速比', 'Ratio');
        setSortHeaderLabel(rThs[6], '工具调用', 'Events');
        rThs[7].textContent = t('代码产物', 'Artifact');
      }

      rows.forEach(r => {
        const domTag = r.querySelector('.domain-tag');
        if (domTag && STAGE_LABELS[r.dataset.domain]) {
          domTag.textContent = t(STAGE_LABELS[r.dataset.domain].zh, STAGE_LABELS[r.dataset.domain].en);
        }
        if (r.cells[3] && SCOPE_LABELS[r.dataset.scope]) {
          r.cells[3].textContent = t(SCOPE_LABELS[r.dataset.scope].zh, SCOPE_LABELS[r.dataset.scope].en);
        }
        const stTag = r.querySelector('.status-tag');
        if (stTag && OUTCOME_LABELS[r.dataset.outcome]) {
          stTag.textContent = t(OUTCOME_LABELS[r.dataset.outcome].zh, OUTCOME_LABELS[r.dataset.outcome].en);
        }
        const artCell = r.cells[7];
        if (artCell && r.dataset.patches !== undefined) {
          const patches = Number(r.dataset.patches);
          const bins = Number(r.dataset.binaries || 0);
          if (patches === 0 && bins === 0) {
            artCell.innerHTML = `<span class="artifact-zero">${t('无改动', 'No changes')}</span>`;
          } else {
            const pText = isZh()
              ? (patches ? `${patches} 份补丁` : '无文本补丁')
              : (patches ? `${patches} patch${patches === 1 ? '' : 'es'}` : 'No patch');
            const bTag = bins > 0 ? `<span class="artifact-bin">+${bins} ${t('二进制', 'bin')}</span>` : '';
            artCell.innerHTML = `${pText}${bTag}`;
          }
        }
      });

      const tblHint = runsSec.querySelector('.table-note strong');
      if (tblHint) tblHint.textContent = t('点击任意一行查看轨迹与代码 ↗', 'Open a run to inspect ↗');
      empty.textContent = t('当前筛选条件下没有匹配的评测记录。', 'No runs match these filters.');
    }

    /* Section 03: Reading Guide & Code Release Notice */
    const rgSec = document.getElementById('reading-guide');
    if (rgSec) {
      const k = rgSec.querySelector('.section-kicker');
      const h2 = rgSec.querySelector('.section-head h2');
      const p = rgSec.querySelector('.section-head p:last-child');
      if (k) k.textContent = t('03 / 阅读指南', '03 / READING GUIDE');
      if (h2) h2.textContent = t('从成绩榜单直达真实代码。', 'From results to code.');
      if (p) p.textContent = t('沿着每一次评测的工具调用序列，完整审阅智能体的工程决策与最终候选补丁。', 'Follow each run from its event sequence to the final candidate changes.');

      const cards = [...rgSec.querySelectorAll('.scope-card')];
      const cardCopy = [
        [
          '01 / 评测结果', '一任务一评测',
          '每个智能体在全部 24 项真实任务上各自独立评测 1 次（固定 2 小时预算），排行榜汇总展示这 216 次评测的最终通过状态与有效加速比。',
          '01 / RESULTS', 'One task, one run',
          'Each agent has one run on each of the 24 tasks under a fixed 2-hour budget. The leaderboard reports final outcomes and valid performance ratios from these 216 runs.',
        ],
        [
          '02 / 执行轨迹', '事件流与子智能体分支',
          '完整追踪智能体的阶段切换与命令概要，支持展开并行委托的子智能体分支；敏感路径、地址与脚本正文已脱敏，工具报错与缺失返回如实保留。',
          '02 / TRAJECTORY', 'Events & agent branches',
          'Follow each agent’s summaries and command sketches. Expand delegated work into child branches, with observed models and overlapping activity. Parameter values, paths and script bodies are hidden; tool errors and missing returns remain visible.',
        ],
        [
          '03 / 候选补丁', '可读 Git 代码差异',
          '以标准 Git diff 格式呈现所有文本代码改动（敏感标识已脱敏），并同步列出涉及的二进制文件完整相对路径。',
          '03 / CANDIDATE', 'Readable text patches',
          'Review text changes as standard Git diffs, with identifying strings masked. Binary files have their full relative names listed alongside the patches.',
        ],
      ];
      cards.forEach((c, i) => {
        const d = cardCopy[i];
        if (!d) return;
        c.querySelector('.step').textContent = t(d[0], d[3]);
        c.querySelector('h3').textContent = t(d[1], d[4]);
        c.querySelector('p').textContent = t(d[2], d[5]);
      });

      const stats = [...rgSec.querySelectorAll('.scope-stats > span')];
      if (stats[0]) stats[0].innerHTML = `<strong>51,407</strong> ${t('次工具调用事件', 'tool events')}`;
      if (stats[1]) stats[1].innerHTML = `<strong>247</strong> ${t('份文本代码补丁', 'text patches')}`;
      if (stats[2]) stats[2].innerHTML = `<strong>28</strong> ${t('个二进制文件名', 'binary filenames')}`;

      const notice = document.getElementById('code-status');
      if (notice) {
        const badge = notice.querySelector('.code-notice-badge');
        const np = notice.querySelector('p');
        if (badge) {
          badge.innerHTML = `<span class="code-status-dot" aria-hidden="true"></span>${t('评测代码 · 内部开源审查中', 'Evaluation code · Open-source review')}`;
        }
        if (np) {
          np.textContent = t(
            '基准评测代码目前正处于内部开源审查流程，审查完成后将第一时间公开。',
            'The benchmark evaluation code is currently undergoing internal open-source review and will be made publicly available as soon as the process concludes.'
          );
        }
      }
    }

    renderHeroMatrix();
    renderHighlights();
    updateOverview();
    update();
  }

  onLangChange(applyIndexI18n);

  showBoard('board-overview');
  applySharedChromeI18n();
  applyIndexI18n();
})();
