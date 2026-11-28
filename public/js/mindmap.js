import { escapeHtml, renderMathMarkdown, apiFetch, REASON_META, showToast } from './render-utils.js';

export function renderMindmapAndErrorsView(container, { contentData, dashboardData, onResolvedError, onOpenTopic }) {
  const chapters = contentData.chapters || [];
  let selectedChId = chapters[2] ? chapters[2].id : (chapters[0]?.id || 'CH1');

  const coords = {
    CH1: { x: 120, y: 150, short: 'Ch.1 · Logic & Số phức' },
    CH2: { x: 350, y: 70, short: 'Ch.2 · Ma trận & Hệ PTTT' },
    CH3: { x: 380, y: 230, short: 'Ch.3 · Không gian Véc-tơ' },
    CH4: { x: 630, y: 90, short: 'Ch.4 · Ánh xạ TT & Trị riêng' },
    CH5: { x: 660, y: 235, short: 'Ch.5 · Euclide & Toàn phương' },
  };

  const edges = [
    ['CH1', 'CH3', 'Trường K & Phủ định ĐLTT'],
    ['CH1', 'CH4', 'Song ánh → Đẳng cấu & Nghiệm phức P(λ)'],
    ['CH2', 'CH3', 'Khử Gauss r(A) → Số chiều & Cơ sở'],
    ['CH2', 'CH4', 'det(A−λI)=0 & Nghiệm ker(f)'],
    ['CH3', 'CH4', 'Đổi cơ sở A\' = P⁻¹AP'],
    ['CH3', 'CH5', 'Bổ sung tích vô hướng ⟨u,v⟩'],
    ['CH4', 'CH5', 'Chéo hóa trực giao QᵀAQ = D'],
    ['CH2', 'CH5', 'Ma trận đối xứng ω = XᵀAX'],
  ];

  function draw() {
    const activeCh = chapters.find((c) => c.id === selectedChId) || chapters[0];
    const mm = activeCh ? activeCh.mindmap : { nodes: [] };
    const downstreams = activeCh ? activeCh.downstream_courses : [];
    const errors = dashboardData?.errorLogs || [];

    const svgEdges = edges
      .map(([a, b]) => {
        const p1 = coords[a];
        const p2 = coords[b];
        const highlighted = a === selectedChId || b === selectedChId;
        return `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}"
          stroke="${highlighted ? 'var(--action)' : 'var(--line-strong)'}"
          stroke-width="${highlighted ? '2.6' : '1.4'}"
          stroke-dasharray="${highlighted ? 'none' : '4 4'}" />`;
      })
      .join('');

    const svgNodes = chapters
      .map((ch) => {
        const p = coords[ch.id] || { x: 100, y: 100, short: ch.id };
        const isSel = ch.id === selectedChId;
        return `
          <g class="mm-node" data-ch="${ch.id}" style="cursor:pointer;" role="button" tabindex="0" aria-label="Xem liên kết ${escapeHtml(ch.title)}">
            <rect x="${p.x - 95}" y="${p.y - 26}" width="190" height="52" rx="10"
              fill="${isSel ? 'var(--action)' : 'var(--g-elevated)'}"
              stroke="${isSel ? 'var(--action)' : 'var(--line-strong)'}" stroke-width="1.6" />
            <text x="${p.x}" y="${p.y + 5}" text-anchor="middle"
              fill="${isSel ? 'var(--action-ink)' : 'var(--ink)'}"
              font-family="IBM Plex Sans, sans-serif" font-size="13" font-weight="500">
              ${escapeHtml(p.short)}
            </text>
          </g>
        `;
      })
      .join('');

    container.innerHTML = `
      <div class="grid-12">
        <div class="col-12">
          <div class="card">
            <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; margin-bottom:16px;">
              <div>
                <h2 class="t-h3" style="margin-bottom:4px;">Tra cứu Nhanh Khái niệm, Định lý &amp; Công thức Đại số</h2>
                <p class="t-label">Gõ từ khóa bất kỳ (ví dụ: Sylvester, Gram-Schmidt, Leontief, ker, Moivre, P_n[x]) để tra cứu trong 1 giây.</p>
              </div>
            </div>
            <div style="display:flex; gap:10px; flex-wrap:wrap;">
              <label for="instant-search-input" class="skip-link">Từ khóa tra cứu Đại số</label>
              <input id="instant-search-input" type="search" placeholder="Nhập tên định lý, công thức hoặc học phần chuyên ngành (VD: Sylvester, Gram, Leontief, PCA)..."
                style="flex:1; min-width:240px; min-height:46px; padding:0 14px; border-radius:var(--r-sm); border:1px solid var(--line-strong); background:var(--g-elevated); color:var(--ink); font-size:16px;">
              <button type="button" class="btn btn--primary" id="instant-search-btn">Tìm kiếm nhanh</button>
            </div>
            <div id="instant-search-results" style="margin-top:14px;"></div>
          </div>
        </div>

        <div class="col-12">
          <div class="card">
            <h2 class="t-h3">Sơ đồ Tư duy Liên kết 5 Chương &amp; Bản đồ Ứng dụng Chuyên ngành HUST</h2>
            <p class="muted" style="margin-bottom:16px;">Bấm vào từng nút chương trên sơ đồ để xem cách các khái niệm móc xích với nhau và vận dụng trực tiếp vào học phần chuyên ngành tiếp theo.</p>

            <div style="overflow-x:auto; border:1px solid var(--line); border-radius:var(--r-md); background:var(--g-alt); padding:12px;">
              <svg viewBox="0 0 800 300" width="100%" height="290" role="img" aria-label="Sơ đồ tư duy liên kết 5 chương môn Đại số HUST">
                ${svgEdges}
                ${svgNodes}
              </svg>
            </div>

            ${
              activeCh
                ? `
                <div class="grid-12" style="margin-top:20px;">
                  <div class="col-6">
                    <h3 class="t-h3">${escapeHtml(activeCh.title)}</h3>
                    <p class="muted">${escapeHtml(activeCh.summary)}</p>
                    <div class="rows">
                      ${(mm.nodes || [])
                        .map(
                          (n) => `
                        <div class="row-item">
                          <div>
                            <strong>${escapeHtml(n.label)}</strong>
                            <p class="t-label" style="margin:4px 0 0;">${escapeHtml(n.relation)}</p>
                          </div>
                          <span class="tag mono">→ ${(n.linksTo || []).join(', ')}</span>
                        </div>
                      `
                        )
                        .join('')}
                    </div>
                    <div style="margin-top:16px;">
                      <button type="button" class="btn btn--secondary btn--sm" data-jump-ch="${activeCh.id}">Mở Tờ công thức &amp; Chủ đề ${activeCh.id}</button>
                    </div>
                  </div>

                  <div class="col-6">
                    <div style="padding:18px; border-radius:var(--r-md); background:var(--g-alt); border:1px solid var(--line);">
                      <span class="tag tag--group-3">Định hướng Dài hạn &amp; Nhóm 3</span>
                      <h3 class="t-h3" style="margin-top:10px;">Vận dụng trong Học phần Chuyên ngành Tiếp theo</h3>
                      <div class="rows">
                        ${downstreams
                          .map(
                            (d) => `
                          <div class="row-item">
                            <div>
                              <strong><span class="mono">${escapeHtml(d.code)}</span> · ${escapeHtml(d.name)}</strong>
                              <p style="margin:4px 0 0; font-size:15px; color:var(--muted);">${escapeHtml(d.usage)}</p>
                            </div>
                          </div>
                        `
                          )
                          .join('')}
                      </div>
                    </div>
                  </div>
                </div>
              `
                : ''
            }
          </div>
        </div>

        <div class="col-12">
          <div class="card">
            <h2 class="t-h3">Nhật ký Phân loại Lỗi sai Cá nhân (Mô hình James Reason)</h2>
            <p class="muted">Hệ thống không chỉ báo Đúng/Sai mà phân tích gốc rễ theo 4 cơ chế nhận thức: Lapse (Quên), Slip (Sơ suất dấu), Mistake (Sai bản chất) và Violation (Đốt cháy giai đoạn).</p>

            ${
              errors.length === 0
                ? '<p class="t-label" style="padding:16px 0;">Chưa ghi nhận lỗi sai nào trong hồ sơ của bạn.</p>'
                : `<div class="rows">
                    ${errors
                      .map((err) => {
                        const meta = REASON_META[err.reason_type] || REASON_META.mistake;
                        return `
                          <div class="row-item" style="opacity:${err.resolved ? '0.6' : '1'};">
                            <div style="max-width:760px;">
                              <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:6px;">
                                <span class="tag ${meta.badge}">${escapeHtml(meta.title)}</span>
                                <span class="tag mono">${escapeHtml(err.chapter_id || 'CH')}</span>
                                ${err.resolved ? '<span class="tag tag--ok">Đã khắc phục</span>' : ''}
                              </div>
                              <strong>${escapeHtml(err.error_label)}</strong>
                              <p style="margin:4px 0; font-size:15px;" class="muted"><strong>Nguyên nhân:</strong> ${escapeHtml(err.cause_explanation)}</p>
                              <p style="margin:4px 0 0; font-size:15px;"><strong>Cách sửa &amp; phòng tái phát:</strong> ${escapeHtml(err.remediation_advice)}</p>
                            </div>
                            ${
                              !err.resolved
                                ? `<button type="button" class="btn btn--secondary btn--sm" data-resolve-err="${err.id}">Đánh dấu đã sửa</button>`
                                : ''
                            }
                          </div>
                        `;
                      })
                      .join('')}
                  </div>`
            }
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('.mm-node').forEach((node) => {
      const handler = () => {
        selectedChId = node.dataset.ch;
        draw();
      };
      node.addEventListener('click', handler);
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handler();
        }
      });
    });

    const jumpBtn = container.querySelector('[data-jump-ch]');
    if (jumpBtn && onOpenTopic) {
      jumpBtn.addEventListener('click', () => onOpenTopic(jumpBtn.dataset.jumpCh));
    }

    container.querySelectorAll('[data-resolve-err]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await apiFetch(`/api/errors/${btn.dataset.resolveErr}/resolve`, { method: 'POST' });
          showToast('Đã đánh dấu khắc phục lỗi sai trong hồ sơ.');
          if (onResolvedError) await onResolvedError();
        } catch (err) {
          showToast(err.message);
        }
      });
    });

    const searchInput = container.querySelector('#instant-search-input');
    const searchBtn = container.querySelector('#instant-search-btn');
    const searchOut = container.querySelector('#instant-search-results');

    async function runSearch() {
      const q = searchInput.value.trim();
      if (!q) {
        searchOut.innerHTML = '';
        return;
      }
      try {
        const res = await apiFetch(`/api/search?q=${encodeURIComponent(q)}`);
        if (res.topics.length === 0 && res.flashcards.length === 0) {
          searchOut.innerHTML = `<p class="muted">Không tìm thấy mục nào khớp từ khóa "${escapeHtml(q)}".</p>`;
          return;
        }
        searchOut.innerHTML = `
          <div class="rows">
            ${res.topics
              .map(
                (t) => `
              <div class="row-item">
                <div>
                  <span class="tag mono">${escapeHtml(t.chapter_id)}</span>
                  <strong style="margin-left:8px;">${escapeHtml(t.title)}</strong>
                  <div style="margin-top:8px;">${renderMathMarkdown(t.formula_sheet_markdown)}</div>
                  <p class="t-label" style="margin:6px 0 0;">Nguồn: ${escapeHtml(t.source_ref)}</p>
                </div>
                <button type="button" class="btn btn--secondary btn--sm" data-open-ch="${escapeHtml(t.chapter_id)}">Xem bài học</button>
              </div>
            `
              )
              .join('')}
            ${res.flashcards
              .map(
                (f) => `
              <div class="row-item">
                <div>
                  <span class="tag">Flashcard · ${escapeHtml(f.chapter_id)}</span>
                  <div style="margin-top:6px; font-weight:500;">${renderMathMarkdown(f.front_prompt)}</div>
                  <div style="margin-top:6px;">${renderMathMarkdown(f.back_answer)}</div>
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        `;
        searchOut.querySelectorAll('[data-open-ch]').forEach((b) => {
          b.addEventListener('click', () => onOpenTopic && onOpenTopic(b.dataset.openCh));
        });
      } catch (err) {
        showToast(err.message);
      }
    }

    searchBtn.addEventListener('click', runSearch);
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') runSearch();
    });
  }

  draw();
}
