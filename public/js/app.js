import {
  escapeHtml,
  renderMathMarkdown,
  showToast,
  apiFetch,
  REASON_META,
  GROUP_META,
} from './render-utils.js';
import { mountMatrixSignGrid } from './matrix-grid.js';
import { renderMindmapAndErrorsView } from './mindmap.js';

const state = {
  meta: null,
  user: null,
  dashboard: null,
  content: null,
  activeTab: 'dashboard',
  selectedChapterId: 'CH1',
  selectedTopicId: null,
  studySubView: 'theory', // 'theory' | 'formula' | 'checklist' | 'application'
  checklistTicks: {},
  flashcards: [],
  fcIndex: 0,
  fcFlipped: false,
  fcDueOnly: false,
  exercises: [],
  exChapterFilter: '',
  exHintLevels: {},
  exSelectedOpt: {},
  exStartTimes: {},
  exFeedback: {},
  diagMode: 'diagnostic', // 'diagnostic' | 'final_comparison'
  diagAnswers: {},
  diagResult: null,
  quickTimerSeconds: 600,
  quickTimerInterval: null,
  adminOverview: null,
};

// ================= THEME & HEADER CONTROLS =================
function initTheme() {
  const saved = localStorage.getItem('bk_alg_theme') || 'light';
  applyTheme(saved);
  document.getElementById('theme-toggle').addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme') || 'light';
    applyTheme(cur === 'light' ? 'dark' : 'light');
  });

  const menuBtn = document.getElementById('mobile-menu-btn');
  const sheet = document.getElementById('mobile-sheet');
  menuBtn.addEventListener('click', () => {
    const open = sheet.hasAttribute('hidden');
    if (open) {
      sheet.removeAttribute('hidden');
      menuBtn.setAttribute('aria-expanded', 'true');
    } else {
      sheet.setAttribute('hidden', '');
      menuBtn.setAttribute('aria-expanded', 'false');
    }
  });

  document.getElementById('modal-close-btn').addEventListener('click', closeModal);
  document.getElementById('modal-root').addEventListener('click', (e) => {
    if (e.target.id === 'modal-root') closeModal();
  });

  document.getElementById('brand-home').addEventListener('click', (e) => {
    if (state.user) {
      e.preventDefault();
      switchTab('dashboard');
    }
  });
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('bk_alg_theme', theme);
  const icon = document.getElementById('theme-icon');
  if (icon) icon.textContent = theme === 'dark' ? '☀' : '☾';
}

function applyGroupAccent(groupNum) {
  document.documentElement.setAttribute('data-group', String(groupNum || 1));
}

function openModal(title, htmlContent, bindFn) {
  document.getElementById('modal-title').textContent = title;
  const body = document.getElementById('modal-body');
  body.innerHTML = htmlContent;
  document.getElementById('modal-root').removeAttribute('hidden');
  if (bindFn) bindFn(body);
}

function closeModal() {
  document.getElementById('modal-root').setAttribute('hidden', '');
}

// ================= BOOTSTRAP =================
async function boot() {
  initTheme();
  try {
    state.meta = await apiFetch('/api/meta');
    try {
      const me = await apiFetch('/api/auth/me');
      state.user = me.user;
      await loadAuthenticatedData();
      renderApp();
    } catch {
      state.user = null;
      renderLanding();
    }
  } catch (err) {
    document.getElementById('app-root').innerHTML = `
      <div class="wrap" style="padding-top:120px;">
        <div class="card">
          <h1 class="t-h2">Không thể tải dữ liệu máy chủ</h1>
          <p>${escapeHtml(err.message)}</p>
        </div>
      </div>
    `;
  }
}

async function loadAuthenticatedData() {
  applyGroupAccent(state.user.learner_group);
  const [dash, content] = await Promise.all([
    apiFetch('/api/dashboard'),
    apiFetch(`/api/content?course=${encodeURIComponent(state.user.course_code)}`),
  ]);
  state.dashboard = dash;
  state.user = dash.user;
  state.content = content;
  if (!state.selectedTopicId && content.topics.length > 0) {
    state.selectedTopicId = content.topics[0].id;
  }
}

// ================= NAVIGATION RENDER =================
function renderNav() {
  const navLinks = document.getElementById('nav-links');
  const navActions = document.getElementById('nav-actions');
  const mobileContent = document.getElementById('mobile-sheet-content');
  const themeBtn = document.getElementById('theme-toggle');
  const mobileBtn = document.getElementById('mobile-menu-btn');

  if (!state.user) {
    const publicItems = [
      { href: '#doi-tuong', label: 'Nhóm học' },
      { href: '#hoc-phan', label: 'Mã học phần' },
      { href: '#phuong-phap', label: 'Phương pháp' },
      { href: '#thiet-lap', label: 'Tài khoản' },
    ];
    navLinks.innerHTML = publicItems
      .map((i) => `<a class="nav__link" href="${i.href}">${escapeHtml(i.label)}</a>`)
      .join('');

    navActions.innerHTML = '';
    navActions.appendChild(themeBtn);
    const cta = document.createElement('a');
    cta.href = '#thiet-lap';
    cta.className = 'btn btn--primary nav__cta-desktop';
    cta.textContent = 'Thiết lập lộ trình';
    navActions.appendChild(cta);
    navActions.appendChild(mobileBtn);

    mobileContent.innerHTML =
      publicItems.map((i) => `<a class="btn btn--secondary" href="${i.href}">${escapeHtml(i.label)}</a>`).join('') +
      `<a class="btn btn--primary" href="#thiet-lap">Thiết lập lộ trình</a>`;
    return;
  }

  const tabs = [
    { id: 'dashboard', label: 'Tổng quan' },
    { id: 'roadmap', label: 'Lộ trình' },
    { id: 'study', label: 'Học liệu & Công thức' },
    { id: 'flashcards', label: `Flashcard (${state.dashboard?.stats?.dueFlashcardCount || 0})` },
    { id: 'practice', label: 'Luyện tập & Lưới dấu' },
    { id: 'diagnostic', label: state.user.learner_group === 2 ? 'Chẩn đoán & Đối chiếu' : 'Kiểm tra' },
    { id: 'mindmap', label: 'Sơ đồ & Lỗi sai' },
  ];
  if (state.user.role === 'admin') {
    tabs.push({ id: 'admin', label: 'Quản trị' });
  }

  navLinks.innerHTML = tabs
    .map(
      (t) => `
      <button type="button" class="nav__link" data-tab="${t.id}" ${state.activeTab === t.id ? 'aria-current="page"' : ''}>
        ${escapeHtml(t.label)}
      </button>
    `
    )
    .join('');

  navActions.innerHTML = '';
  navActions.appendChild(themeBtn);
  const logoutBtn = document.createElement('button');
  logoutBtn.type = 'button';
  logoutBtn.className = 'btn btn--secondary btn--sm';
  logoutBtn.textContent = 'Đăng xuất';
  logoutBtn.addEventListener('click', handleLogout);
  navActions.appendChild(logoutBtn);
  navActions.appendChild(mobileBtn);

  mobileContent.innerHTML =
    tabs
      .map(
        (t) => `
      <button type="button" class="btn ${state.activeTab === t.id ? 'btn--primary' : 'btn--secondary'}" data-tab="${t.id}">
        ${escapeHtml(t.label)}
      </button>
    `
      )
      .join('') +
    `<button type="button" class="btn btn--secondary" id="mobile-logout-btn">Đăng xuất (${escapeHtml(state.user.username)})</button>`;

  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById('mobile-sheet').setAttribute('hidden', '');
      document.getElementById('mobile-menu-btn').setAttribute('aria-expanded', 'false');
      switchTab(btn.dataset.tab);
    });
  });

  const mLogout = document.getElementById('mobile-logout-btn');
  if (mLogout) mLogout.addEventListener('click', handleLogout);
}

async function switchTab(tabId) {
  state.activeTab = tabId;
  if (state.quickTimerInterval && tabId !== 'dashboard') {
    clearInterval(state.quickTimerInterval);
    state.quickTimerInterval = null;
  }
  renderNav();
  await renderActiveWorkspaceTab();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

// ================= PUBLIC LANDING & ONBOARDING VIEW =================
function renderLanding() {
  applyGroupAccent(1);
  renderNav();
  const courses = state.meta?.courses || [];
  const demos = state.meta?.demoAccounts || [];

  const sampleFormula = renderMathMarkdown(
    '$$\\dim(\\ker f) + \\dim(\\operatorname{Im} f) = \\dim V, \\qquad \\det(A - \\lambda I) = 0$$'
  );

  const root = document.getElementById('app-root');
  root.innerHTML = `
    <section class="landing-hero">
      <div class="wrap">
        <div class="grid-12" style="align-items:center;">
          <div class="col-6">
            <p class="t-label mono" style="margin-bottom:12px;">Khoa Toán – Tin (FMI / SAMI) · Chuẩn tham chiếu gốc MI1141</p>
            <h1 class="t-h1">Lộ trình học Đại số cá nhân hóa cho sinh viên Bách khoa Hà Nội</h1>
            <p class="t-lead" style="margin-bottom:24px;">
              Phân tách thực tế theo 5 mã học phần (MI1141–MI1141Q) và 3 nhóm người học: lộ trình 4 chặng 14 ngày cho sinh viên năm nhất, chẩn đoán lấp lỗ hổng khi học cải thiện, và duy trì dài hạn 10 phút cho sinh viên đã qua môn.
            </p>
            <div class="btn-row" style="margin-bottom:24px;">
              <a class="btn btn--primary" href="#thiet-lap">Thiết lập lộ trình</a>
              <button type="button" class="btn btn--secondary" data-demo-login="sv_nhom1">Dùng thử tài khoản mẫu</button>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:8px;">
              <span class="tag mono">5 Mã học phần HUST</span>
              <span class="tag mono">Nhịp ôn 1–3–7</span>
              <span class="tag mono">4 Nhóm lỗi James Reason</span>
            </div>
          </div>

          <div class="col-6">
            <div class="app-frame" role="region" aria-label="Giao diện lộ trình thực tế BK-Algebra">
              <div class="app-frame__bar">
                <span>MI1141 · Đại số Nhóm ngành 1 (4 tín chỉ)</span>
                <span class="tag tag--ok" style="padding:2px 8px; font-size:12px;">Đã xác minh đề cương</span>
              </div>
              <div class="app-frame__body">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                  <strong>Chặng 3 · Ngày 10 / 14</strong>
                  <span class="mono t-label">Nhịp ôn +1 · +3 · +7</span>
                </div>
                <div class="progress-track" style="margin-bottom:16px;">
                  <div class="progress-fill" style="width:68%;"></div>
                </div>
                <div class="rows">
                  <div class="row-item" style="padding:10px 0;">
                    <div>
                      <span class="tag tag--group-1">Cổng Flashcard</span>
                      <p style="margin:4px 0 0; font-weight:500;">Truy xuất Định lý số chiều trước khi mở bài Chéo hóa</p>
                    </div>
                    <span class="tag tag--ok">Đã mở khóa</span>
                  </div>
                  <div class="row-item" style="padding:10px 0; border-bottom:0;">
                    <div style="width:100%;">
                      <span class="t-label">Tờ công thức 1 trang · Chương 4 (TS. Bùi Xuân Diệu)</span>
                      <div style="margin-top:4px;">${sampleFormula}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="landing-section" id="doi-tuong">
      <div class="wrap">
        <h2 class="t-h2">Ba nhóm sinh viên, ba cơ chế học tập tách biệt</h2>
        <p class="t-lead" style="margin-bottom:36px;">Hệ thống không dùng chung một danh sách bài học rồi đổi nhãn: mỗi nhóm có cấu trúc chặng, điều kiện mở khóa và hình thức kiểm tra riêng.</p>
        <div class="grid-12">
          <div class="col-4 card" style="border-top:4px solid var(--g1-color);">
            <span class="tag tag--group-1">Nhóm 1 · Năm nhất đang học</span>
            <h3 class="t-h3" style="margin-top:12px;">Chinh phục học phần trong 14 ngày (4 chặng)</h3>
            <p class="muted">Chia nhỏ phiên học 15–25 phút, khóa bài mới sau cổng Flashcard truy xuất chủ động, kèm Lưới dấu ma trận, gợi ý bậc thang 3 cấp và kiểm tra cuối từng chặng.</p>
            <button type="button" class="btn btn--secondary btn--sm" data-demo-login="sv_nhom1">Vào demo Nhóm 1 (MI1141)</button>
          </div>

          <div class="col-4 card" style="border-top:4px solid var(--g2-color);">
            <span class="tag tag--group-2">Nhóm 2 · Học cải thiện / Học lại</span>
            <h3 class="t-h3" style="margin-top:12px;">Chẩn đoán Ngày 1 &amp; Lấp đúng lỗ hổng mất điểm</h3>
            <p class="muted">Bắt buộc làm Diagnostic Test ngày đầu tiên: tự động rút gọn chương đã nắm vững, ưu tiên Không gian Véc-tơ &amp; Ma trận nếu yếu, đối chiếu kết quả ở Ngày 14.</p>
            <button type="button" class="btn btn--secondary btn--sm" data-demo-login="sv_nhom2">Vào demo Nhóm 2 (MI1142)</button>
          </div>

          <div class="col-4 card" style="border-top:4px solid var(--g3-color);">
            <span class="tag tag--group-3">Nhóm 3 · Đã PASS Đại số</span>
            <h3 class="t-h3" style="margin-top:12px;">Duy trì trí nhớ dài hạn cho môn chuyên ngành</h3>
            <p class="muted">Loại bỏ bài tập tính tay nặng: ôn nhanh 5–15 phút qua Flashcard bản chất, Sơ đồ tư duy 5 chương, tra cứu công thức tức thì và liên kết sang Học máy, Điều khiển, Kinh tế lượng.</p>
            <button type="button" class="btn btn--secondary btn--sm" data-demo-login="sv_nhom3">Vào demo Nhóm 3 (Đã PASS)</button>
          </div>
        </div>
      </div>
    </section>

    <section class="landing-section landing-section--alt" id="hoc-phan">
      <div class="wrap">
        <h2 class="t-h2">Đối chiếu mã học phần Đại số tại ĐHBK Hà Nội</h2>
        <p class="t-lead" style="margin-bottom:32px;">Lấy MI1141 làm khung chuẩn gốc để điều chỉnh độ sâu lý thuyết, bài toán ứng dụng và thời lượng cho từng khối ngành.</p>
        <div class="card" style="overflow-x:auto;">
          <div class="rows">
            ${courses
              .map((c) => {
                const statusBadge =
                  c.verification_status === 'verified'
                    ? '<span class="tag tag--ok">Đã xác minh</span>'
                    : c.verification_status === 'partial'
                      ? '<span class="tag tag--warn">Xác minh khung chung</span>'
                      : '<span class="tag tag--danger">Chưa xác minh chi tiết</span>';
                return `
                  <div class="row-item">
                    <div style="max-width:820px;">
                      <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:6px;">
                        <strong class="mono" style="font-size:17px;">${escapeHtml(c.code)}</strong>
                        <span><strong>${escapeHtml(c.name)}</strong></span>
                        <span class="tag mono">${escapeHtml(c.credit_structure)}</span>
                        ${statusBadge}
                      </div>
                      <p style="margin:4px 0; font-size:15px;"><strong>Nhóm ngành:</strong> ${escapeHtml(c.major_group_label)}</p>
                      <p style="margin:4px 0 0; font-size:15px;" class="muted"><strong>Đối chiếu với MI1141:</strong> ${escapeHtml(c.comparison_to_mi1141)}</p>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      </div>
    </section>

    <section class="landing-section" id="phuong-phap">
      <div class="wrap">
        <h2 class="t-h2">Cơ sở tâm lý học nhận thức chống mất điểm phòng thi</h2>
        <div class="grid-12" style="margin-top:24px;">
          <div class="col-6 card">
            <h3 class="t-h3">Giảm tải nhận thức (Cognitive Load Theory) &amp; Nhịp 1–3–7</h3>
            <p class="muted">Mỗi màn hình chỉ giải quyết một nhiệm vụ trọng tâm kèm Tờ công thức 1 trang. Thẻ Flashcard bắt buộc người học tự truy xuất từ trí nhớ trước khi lật đáp án và tự động xếp lịch lặp lại sau 1, 3, 7 ngày.</p>
          </div>
          <div class="col-6 card">
            <h3 class="t-h3">Phân loại 4 cơ chế lỗi James Reason</h3>
            <p class="muted">Tách bạch lỗi Quên điều kiện (Lapse → Checklist), Sai dấu biến đổi ma trận (Slip → Lưới dấu ma trận), Hiểu sai bản chất (Mistake → Phản ví dụ) và Học lướt xem giải sớm (Violation → Khóa đáp án sau 3 bậc gợi ý).</p>
          </div>
        </div>
      </div>
    </section>

    <section class="landing-section landing-section--alt" id="thiet-lap">
      <div class="wrap">
        <div class="grid-12">
          <div class="col-5">
            <h2 class="t-h2">Trải nghiệm nhanh hoặc đăng nhập</h2>
            <p class="muted" style="margin-bottom:18px;">Chọn một tài khoản mẫu có sẵn dữ liệu thực tế cho từng nhóm sinh viên (mật khẩu chung sinh viên: <code class="mono">123456</code>, quản trị: <code class="mono">admin123</code>):</p>
            <div style="display:flex; flex-direction:column; gap:10px; margin-bottom:24px;">
              ${demos
                .map(
                  (d) => `
                <button type="button" class="btn btn--secondary demo-btn" data-demo-login="${escapeHtml(d.username)}">
                  <span>${escapeHtml(d.label)}</span>
                  <span class="mono t-label" style="flex-shrink:0;">Vào ngay →</span>
                </button>
              `
                )
                .join('')}
            </div>

            <div class="card">
              <h3 class="t-h3">Đăng nhập tài khoản đã tạo</h3>
              <form id="login-form" novalidate>
                <div class="field">
                  <label for="login-id">Tên đăng nhập hoặc Email HUST</label>
                  <input id="login-id" name="identifier" type="text" autocomplete="username" required>
                </div>
                <div class="field">
                  <label for="login-pw">Mật khẩu</label>
                  <input id="login-pw" name="password" type="password" autocomplete="current-password" required>
                </div>
                <p class="field__error" id="login-error" hidden></p>
                <button type="submit" class="btn btn--primary" style="width:100%;">Đăng nhập tiếp tục lộ trình</button>
              </form>
            </div>
          </div>

          <div class="col-7">
            <div class="card">
              <h2 class="t-h3">Đăng ký &amp; Thiết lập lộ trình cá nhân hóa (5 bước)</h2>
              <p class="muted" style="margin-bottom:16px;">Hệ thống tự động sinh lộ trình tương ứng ngay sau khi bạn chọn nhóm đối tượng và mã học phần.</p>
              <form id="register-form" novalidate>
                <div class="grid-12" style="gap:14px;">
                  <div class="col-6 field" style="margin-bottom:0;">
                    <label for="reg-fullname">Họ và tên sinh viên</label>
                    <input id="reg-fullname" name="fullName" type="text" autocomplete="name" required>
                  </div>
                  <div class="col-6 field" style="margin-bottom:0;">
                    <label for="reg-mssv">Mã số sinh viên (MSSV)</label>
                    <input id="reg-mssv" name="studentCode" type="text" inputmode="numeric">
                  </div>
                  <div class="col-6 field" style="margin-bottom:0;">
                    <label for="reg-username">Tên đăng nhập</label>
                    <input id="reg-username" name="username" type="text" autocomplete="username" required>
                  </div>
                  <div class="col-6 field" style="margin-bottom:0;">
                    <label for="reg-email">Email sinh viên</label>
                    <input id="reg-email" name="email" type="email" autocomplete="email" required>
                  </div>
                  <div class="col-12 field" style="margin-bottom:0;">
                    <label for="reg-password">Mật khẩu (tối thiểu 6 ký tự)</label>
                    <input id="reg-password" name="password" type="password" autocomplete="new-password" required>
                  </div>

                  <div class="col-12 field" style="margin-bottom:0;">
                    <label for="reg-group">1. Nhóm đối tượng người học</label>
                    <select id="reg-group" name="learnerGroup">
                      <option value="1">Nhóm 1 – Sinh viên năm nhất đang học Đại số (Lộ trình 4 chặng / 14 ngày)</option>
                      <option value="2">Nhóm 2 – Sinh viên học cải thiện / học lại (Chẩn đoán Ngày 1 &amp; Khắc phục lỗ hổng)</option>
                      <option value="3">Nhóm 3 – Sinh viên đã PASS Đại số (Duy trì dài hạn 5–15p &amp; Liên kết chuyên ngành)</option>
                    </select>
                  </div>

                  <div class="col-6 field" style="margin-bottom:0;">
                    <label for="reg-course">2 &amp; 3. Mã học phần Đại số HUST</label>
                    <select id="reg-course" name="courseCode">
                      ${courses
                        .map(
                          (c) => `<option value="${escapeHtml(c.code)}">${escapeHtml(c.code)} – ${escapeHtml(c.name)} (${c.credits} TC)</option>`
                        )
                        .join('')}
                    </select>
                  </div>

                  <div class="col-6 field" style="margin-bottom:0;">
                    <label for="reg-major">Ngành / Trường trực thuộc HUST</label>
                    <select id="reg-major" name="majorName"></select>
                  </div>

                  <div class="col-6 field" style="margin-bottom:0;">
                    <label for="reg-level">5. Mức độ kiến thức hiện tại</label>
                    <select id="reg-level" name="selfLevel">
                      <option value="beginner">Mới bắt đầu học chương đầu tiên</option>
                      <option value="midterm">Đang chuẩn bị thi Giữa kỳ / Cuối kỳ</option>
                      <option value="retake">Mất gốc một số chương, hay nhầm dấu &amp; điều kiện</option>
                      <option value="passed">Đã qua môn, muốn giữ nền tảng học chuyên ngành</option>
                    </select>
                  </div>

                  <div class="col-6 field" style="margin-bottom:0;">
                    <label for="reg-goal">4. Mục tiêu học tập cụ thể</label>
                    <input id="reg-goal" name="learningGoal" type="text" value="Đạt kết quả A/B+ và nắm vững bản chất Đại số">
                  </div>
                </div>

                <p class="field__error" id="reg-error" hidden style="margin-top:12px;"></p>
                <div style="margin-top:18px;">
                  <button type="submit" class="btn btn--primary" style="width:100%;">Tạo tài khoản &amp; Sinh lộ trình cá nhân</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  // Đồng bộ danh sách ngành theo mã học phần được chọn
  const courseSelect = document.getElementById('reg-course');
  const majorSelect = document.getElementById('reg-major');
  function syncMajors() {
    const picked = courses.find((c) => c.code === courseSelect.value) || courses[0];
    if (!picked) return;
    majorSelect.innerHTML = (picked.target_majors || [])
      .map((m) => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`)
      .join('');
  }
  courseSelect.addEventListener('change', syncMajors);
  syncMajors();

  // Xử lý Demo Login 1-click
  root.querySelectorAll('[data-demo-login]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const username = btn.dataset.demoLogin;
      const password = username === 'admin' ? 'admin123' : '123456';
      try {
        const res = await apiFetch('/api/auth/login', {
          method: 'POST',
          body: { identifier: username, password },
        });
        state.user = res.user;
        state.activeTab = res.user.role === 'admin' ? 'admin' : 'dashboard';
        await loadAuthenticatedData();
        showToast(`Đã đăng nhập: ${res.user.full_name} (${res.user.course_code})`);
        renderApp();
        window.scrollTo({ top: 0, behavior: 'auto' });
      } catch (err) {
        showToast(err.message);
      }
    });
  });

  // Xử lý Login form
  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('login-error');
    errEl.hidden = true;
    const fd = new FormData(e.currentTarget);
    const identifier = String(fd.get('identifier') || '').trim();
    const password = String(fd.get('password') || '');
    if (!identifier || !password) {
      errEl.textContent = 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.';
      errEl.hidden = false;
      return;
    }
    try {
      const res = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: { identifier, password },
      });
      state.user = res.user;
      state.activeTab = res.user.role === 'admin' ? 'admin' : 'dashboard';
      await loadAuthenticatedData();
      renderApp();
    } catch (err) {
      errEl.textContent = err.message;
      errEl.hidden = false;
    }
  });

  // Xử lý Register & Onboarding form
  document.getElementById('register-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('reg-error');
    errEl.hidden = true;
    const fd = new FormData(e.currentTarget);
    const pickedCourse = courses.find((c) => c.code === fd.get('courseCode'));
    const payload = {
      fullName: fd.get('fullName'),
      studentCode: fd.get('studentCode'),
      username: fd.get('username'),
      email: fd.get('email'),
      password: fd.get('password'),
      learnerGroup: Number(fd.get('learnerGroup')),
      courseCode: fd.get('courseCode'),
      majorGroup: pickedCourse ? pickedCourse.major_group_label : 'Nhóm ngành 1',
      majorName: fd.get('majorName'),
      selfLevel: fd.get('selfLevel'),
      learningGoal: fd.get('learningGoal'),
    };
    try {
      const res = await apiFetch('/api/auth/register', { method: 'POST', body: payload });
      state.user = res.user;
      state.activeTab = payload.learnerGroup === 2 ? 'diagnostic' : 'dashboard';
      await loadAuthenticatedData();
      showToast('Đã khởi tạo tài khoản và sinh lộ trình cá nhân hóa!');
      renderApp();
    } catch (err) {
      errEl.textContent = err.message;
      errEl.hidden = false;
    }
  });
}

async function handleLogout() {
  try {
    await apiFetch('/api/auth/logout', { method: 'POST' });
  } catch {
    // ignore
  }
  state.user = null;
  state.dashboard = null;
  renderLanding();
  showToast('Đã đăng xuất. Tiến độ của bạn đã được lưu an toàn.');
}

// ================= AUTHENTICATED WORKSPACE SHELL =================
async function renderApp() {
  renderNav();
  await renderActiveWorkspaceTab();
}

function openReconfigureModal() {
  const courses = state.meta?.courses || [];
  const u = state.user;
  openModal(
    'Thiết lập lại Nhóm đối tượng & Mã học phần Đại số',
    `
      <form id="reconfig-form">
        <div class="field">
          <label for="rc-group">Nhóm đối tượng sinh viên</label>
          <select id="rc-group" name="learnerGroup">
            <option value="1" ${u.learner_group === 1 ? 'selected' : ''}>Nhóm 1 – Năm nhất đang học (4 chặng / 14 ngày)</option>
            <option value="2" ${u.learner_group === 2 ? 'selected' : ''}>Nhóm 2 – Học cải thiện / Học lại (Chẩn đoán &amp; Khắc phục)</option>
            <option value="3" ${u.learner_group === 3 ? 'selected' : ''}>Nhóm 3 – Đã PASS (Duy trì dài hạn 5–15p &amp; Liên môn)</option>
          </select>
        </div>
        <div class="field">
          <label for="rc-course">Mã học phần Đại số HUST</label>
          <select id="rc-course" name="courseCode">
            ${courses
              .map(
                (c) =>
                  `<option value="${escapeHtml(c.code)}" ${u.course_code === c.code ? 'selected' : ''}>${escapeHtml(c.code)} – ${escapeHtml(c.name)} (${c.credits} TC)</option>`
              )
              .join('')}
          </select>
        </div>
        <div class="field">
          <label for="rc-major">Ngành học tại HUST</label>
          <input id="rc-major" name="majorName" type="text" value="${escapeHtml(u.major_name)}">
        </div>
        <div class="field">
          <label for="rc-goal">Mục tiêu học tập</label>
          <input id="rc-goal" name="learningGoal" type="text" value="${escapeHtml(u.learning_goal)}">
        </div>
        <div class="field" style="flex-direction:row; align-items:center; gap:10px;">
          <input id="rc-reset-diag" name="resetDiagnostic" type="checkbox" style="min-height:20px; width:20px;">
          <label for="rc-reset-diag" style="margin:0;">Làm mới bài Chẩn đoán Ngày 1 (dành cho Nhóm 2)</label>
        </div>
        <button type="submit" class="btn btn--primary" style="width:100%;">Tái tạo Lộ trình Cá nhân hóa</button>
      </form>
    `,
    (body) => {
      body.querySelector('#reconfig-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const pickedCourse = courses.find((c) => c.code === fd.get('courseCode'));
        try {
          await apiFetch('/api/onboarding', {
            method: 'POST',
            body: {
              learnerGroup: Number(fd.get('learnerGroup')),
              courseCode: fd.get('courseCode'),
              majorGroup: pickedCourse ? pickedCourse.major_group_label : u.major_group,
              majorName: fd.get('majorName'),
              learningGoal: fd.get('learningGoal'),
              resetDiagnostic: fd.get('resetDiagnostic') === 'on',
            },
          });
          closeModal();
          await loadAuthenticatedData();
          renderNav();
          await renderActiveWorkspaceTab();
          showToast('Đã cập nhật và tái tạo lộ trình học tập mới!');
        } catch (err) {
          showToast(err.message);
        }
      });
    }
  );
}

async function renderActiveWorkspaceTab() {
  const root = document.getElementById('app-root');
  const u = state.user;
  const gMeta = GROUP_META[u.learner_group] || GROUP_META[1];
  const course = state.dashboard?.course || {};

  const verifBadge =
    course.verification_status === 'verified'
      ? '<span class="tag tag--ok">Đề cương đã xác minh</span>'
      : course.verification_status === 'partial'
        ? '<span class="tag tag--warn">Xác minh khung chung</span>'
        : '<span class="tag tag--danger">Chưa xác minh đầy đủ – Cho phép Admin bổ sung</span>';

  root.innerHTML = `
    <div class="workspace">
      <div class="wrap">
        <div class="workspace__banner">
          <div>
            <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:8px;">
              <span class="tag ${gMeta.tagClass}">${escapeHtml(gMeta.short)}</span>
              <span class="tag mono">${escapeHtml(u.course_code)} · ${escapeHtml(course.credit_structure || '')}</span>
              ${verifBadge}
            </div>
            <h1 class="t-h2" style="margin-bottom:4px;">${escapeHtml(u.full_name)} ${u.student_code ? `<span class="muted mono" style="font-size:18px;">(${escapeHtml(u.student_code)})</span>` : ''}</h1>
            <p class="t-label">${escapeHtml(u.major_name)} · Mục tiêu: ${escapeHtml(u.learning_goal)}</p>
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn--secondary btn--sm" id="reconfig-btn">Đổi Nhóm / Mã học phần</button>
          </div>
        </div>

        <div id="tab-stage"></div>
      </div>
    </div>
  `;

  document.getElementById('reconfig-btn').addEventListener('click', openReconfigureModal);
  const stage = document.getElementById('tab-stage');

  if (state.activeTab === 'dashboard') return renderDashboardTab(stage);
  if (state.activeTab === 'roadmap') return renderRoadmapTab(stage);
  if (state.activeTab === 'study') return renderStudyTab(stage);
  if (state.activeTab === 'flashcards') return renderFlashcardsTab(stage);
  if (state.activeTab === 'practice') return renderPracticeTab(stage);
  if (state.activeTab === 'diagnostic') return renderDiagnosticTab(stage);
  if (state.activeTab === 'mindmap') {
    return renderMindmapAndErrorsView(stage, {
      contentData: state.content,
      dashboardData: state.dashboard,
      onResolvedError: async () => {
        await loadAuthenticatedData();
        renderActiveWorkspaceTab();
      },
      onOpenTopic: (chId) => {
        state.selectedChapterId = chId;
        const firstTp = state.content.topics.find((t) => t.chapter_id === chId);
        if (firstTp) state.selectedTopicId = firstTp.id;
        switchTab('study');
      },
    });
  }
  if (state.activeTab === 'admin') return renderAdminTab(stage);
}

// ================= TAB 1: PERSONAL DASHBOARD =================
function renderDashboardTab(stage) {
  const d = state.dashboard;
  const rm = d.roadmap;
  const st = d.stats;
  const u = state.user;

  const diagPendingBanner =
    u.learner_group === 2 && rm.diagnostic_summary?.pending
      ? `
      <div class="card card--accent" style="margin-bottom:24px; background:var(--warn-soft);">
        <h2 class="t-h3">Yêu cầu bắt buộc Ngày 1 (Nhóm 2): Hoàn thành Bài Kiểm tra Chẩn đoán</h2>
        <p style="margin-bottom:14px;">Hệ thống không giả định mọi sinh viên học lại đều yếu cùng một chương. Hãy làm 10 câu Chẩn đoán để tự động rút gọn phần đã vững và tạo lộ trình khắc phục 14 ngày của riêng bạn.</p>
        <button type="button" class="btn btn--primary" id="go-diag-now">Làm Bài Kiểm tra Chẩn đoán ngay</button>
      </div>
    `
      : '';

  const group3Banner =
    u.learner_group === 3
      ? `
      <div class="card card--accent" style="margin-bottom:24px;">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:16px;">
          <div>
            <span class="tag tag--group-3">Chế độ Duy trì 5–15 phút · Không bài tập tính nặng</span>
            <h2 class="t-h3" style="margin-top:8px; margin-bottom:4px;">Phiên Ôn Nhanh Bản Chất Đại Số</h2>
            <p class="t-label">Duy trì phản xạ khái niệm cho Học máy, Điều khiển tự động, Xử lý tín hiệu và Tối ưu hóa.</p>
          </div>
          <div style="display:flex; align-items:center; gap:12px;">
            <strong class="mono" id="quick-timer-display" style="font-size:26px;">10:00</strong>
            <button type="button" class="btn btn--primary btn--sm" id="quick-timer-start">Bắt đầu phiên 10p</button>
            <button type="button" class="btn btn--secondary btn--sm" id="quick-go-mm">Mở Sơ đồ tư duy</button>
          </div>
        </div>
      </div>
    `
      : '';

  const diagChaptersHtml =
    u.learner_group === 2 && Array.isArray(rm.diagnostic_summary?.chapters)
      ? `
      <div class="card" style="margin-bottom:24px;">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; margin-bottom:14px;">
          <div>
            <h2 class="t-h3" style="margin-bottom:4px;">Bản đồ Phân loại Năng lực từ Bài Chẩn đoán</h2>
            <p class="t-label">Các chương Đã nắm vững đã được tự động rút gọn 80% thời lượng để ưu tiên lấp lỗ hổng.</p>
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn--secondary btn--sm" id="btn-retake-diag">Chẩn đoán lại</button>
            <button type="button" class="btn btn--primary btn--sm" id="btn-compare-test">Làm Bài Đối chiếu Ngày 14</button>
          </div>
        </div>
        <div class="grid-12" style="gap:12px;">
          ${rm.diagnostic_summary.chapters
            .map((ch) => {
              const badge =
                ch.status === 'mastered'
                  ? '<span class="tag tag--ok">Đã nắm vững (Rút gọn)</span>'
                  : ch.status === 'uncertain'
                    ? '<span class="tag tag--warn">Chưa chắc chắn</span>'
                    : '<span class="tag tag--danger">Mất gốc (Ưu tiên #1)</span>';
              return `
                <div class="col-4" style="padding:14px; border:1px solid var(--line); border-radius:var(--r-md); background:var(--g-alt);">
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                    <strong class="mono">${escapeHtml(ch.chId)}</strong>
                    <strong class="mono">${ch.pct}%</strong>
                  </div>
                  ${badge}
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    `
      : '';

  stage.innerHTML = `
    ${diagPendingBanner}
    ${group3Banner}

    <div class="grid-12" style="margin-bottom:24px;">
      <div class="col-8 card">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-start; gap:12px; margin-bottom:12px;">
          <div>
            <span class="t-label">Lộ trình cá nhân đang hoạt động</span>
            <h2 class="t-h3" style="margin-top:4px; margin-bottom:6px;">${escapeHtml(rm.title)}</h2>
          </div>
          <strong class="mono" style="font-size:28px; color:var(--action);">${st.progressPercent}%</strong>
        </div>
        <div class="progress-track" style="margin-bottom:14px;">
          <div class="progress-fill" style="width:${st.progressPercent}%;"></div>
        </div>
        <p class="muted" style="font-size:15px; margin-bottom:16px;">${escapeHtml(rm.strategy_summary)}</p>
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; padding-top:12px; border-top:1px solid var(--line);">
          <div style="display:flex; flex-wrap:wrap; gap:16px; font-size:14px;">
            <span>Hoàn thành: <strong>${st.completedItems}/${st.totalItems} nhiệm vụ</strong></span>
            <span>Tiến độ ngày: <strong>Ngày ${st.currentDay} / ${rm.total_days}</strong> (còn ${st.remainingDays} ngày)</span>
            <span>Truy xuất thành công: <strong>${st.totalRetrievals} lượt</strong></span>
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn--secondary btn--sm" id="prev-day-btn" ${st.currentDay <= 1 ? 'disabled' : ''}>← Ngày ${st.currentDay - 1}</button>
            <button type="button" class="btn btn--secondary btn--sm" id="next-day-btn" ${st.currentDay >= 14 ? 'disabled' : ''}>Sang Ngày ${st.currentDay + 1} →</button>
          </div>
        </div>
      </div>

      <div class="col-4 card">
        <h2 class="t-h3">Thống kê Lỗi James Reason</h2>
        <p class="t-label" style="margin-bottom:12px;">Nhận diện cơ chế sai để khắc phục tận gốc</p>
        <div class="rows">
          <div class="row-item" style="padding:10px 0;">
            <span>Lapse (Quên điều kiện/công thức)</span>
            <strong class="mono">${d.reasonCounts.lapse}</strong>
          </div>
          <div class="row-item" style="padding:10px 0;">
            <span>Slip (Sơ suất dấu ma trận)</span>
            <strong class="mono">${d.reasonCounts.slip}</strong>
          </div>
          <div class="row-item" style="padding:10px 0;">
            <span>Mistake (Hiểu sai bản chất)</span>
            <strong class="mono">${d.reasonCounts.mistake}</strong>
          </div>
          <div class="row-item" style="padding:10px 0; border-bottom:0;">
            <span>Violation (Đòi mở giải sớm)</span>
            <strong class="mono">${d.reasonCounts.violation}</strong>
          </div>
        </div>
        <button type="button" class="btn btn--secondary btn--sm" style="width:100%; margin-top:10px;" id="dash-open-errors">Xem cách sửa từng lỗi →</button>
      </div>
    </div>

    ${diagChaptersHtml}

    <div class="grid-12">
      <div class="col-7 card">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <h2 class="t-h3" style="margin-bottom:0;">Nhiệm vụ trọng tâm Hôm nay (Ngày ${st.currentDay})</h2>
          <button type="button" class="btn btn--secondary btn--sm" id="dash-view-full-rm">Toàn bộ lộ trình</button>
        </div>
        ${
          d.todayItems.length === 0
            ? '<p class="muted">Bạn đã hoàn thành toàn bộ nhiệm vụ của ngày hôm nay!</p>'
            : d.todayItems
                .map(
                  (item) => `
                <div class="task-item ${item.completed ? 'task-item--done' : ''}">
                  <div style="display:flex; gap:12px; align-items:flex-start;">
                    <input type="checkbox" class="task-check" data-toggle-item="${item.id}" ${item.completed ? 'checked' : ''} aria-label="Đánh dấu hoàn thành ${escapeHtml(item.title)}">
                    <div>
                      <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:4px;">
                        <span class="tag mono">Ngày ${item.day_number} · ${item.estimated_minutes} phút</span>
                        ${item.requires_flashcard_gate && !item.flashcard_gate_passed ? '<span class="tag tag--warn">Cần ôn Flashcard mở khóa</span>' : ''}
                        ${item.review_origin_day ? `<span class="tag tag--group-3">Ôn 1–3–7 (từ Ngày ${item.review_origin_day})</span>` : ''}
                      </div>
                      <strong>${escapeHtml(item.title)}</strong>
                      <p class="t-label" style="margin:4px 0 0;">${escapeHtml(item.description)}</p>
                    </div>
                  </div>
                  <button type="button" class="btn btn--primary btn--sm" data-launch-item="${item.id}" data-type="${item.item_type}" data-ch="${item.chapter_id || 'CH1'}" data-tp="${item.topic_id || ''}">
                    Thực hiện
                  </button>
                </div>
              `
                )
                .join('')
        }
      </div>

      <div class="col-5" style="display:flex; flex-direction:column; gap:24px;">
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <h2 class="t-h3" style="margin-bottom:0;">Flashcard cần ôn hôm nay (${st.dueFlashcardCount})</h2>
            <button type="button" class="btn btn--primary btn--sm" id="dash-go-fc">Ôn ngay</button>
          </div>
          <p class="t-label" style="margin-bottom:12px;">Nhịp 1–3–7 ưu tiên các thẻ Chưa nhớ &amp; đến hạn truy xuất.</p>
          <div class="rows">
            ${
              d.dueFlashcards.length === 0
                ? '<p class="t-label">Không còn thẻ nào quá hạn trong ngày hôm nay.</p>'
                : d.dueFlashcards
                    .slice(0, 3)
                    .map(
                      (fc) => `
                    <div class="row-item" style="padding:10px 0;">
                      <div>
                        <span class="tag mono">${escapeHtml(fc.chapter_id)}</span>
                        <div style="margin-top:4px; font-size:15px;">${renderMathMarkdown(fc.front_prompt)}</div>
                      </div>
                    </div>
                  `
                    )
                    .join('')
            }
          </div>
        </div>

        <div class="card">
          <h2 class="t-h3">Chủ đề cần củng cố &amp; Lịch sử kiểm tra</h2>
          ${
            d.weakChapters.length > 0
              ? `<div style="margin-bottom:14px;">
                  ${d.weakChapters
                    .map(
                      (w) => `
                    <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-bottom:1px solid var(--line);">
                      <span>${escapeHtml(w.chapterTitle)}</span>
                      <span class="tag ${w.status === 'lost_foundation' ? 'tag--danger' : 'tag--warn'}">
                        ${w.status === 'lost_foundation' ? 'Mất gốc' : 'Cần củng cố'}${w.errorCount ? ` · ${w.errorCount} lỗi` : ''}
                      </span>
                    </div>
                  `
                    )
                    .join('')}
                </div>`
              : '<p class="t-label">Chưa phát hiện chương mất gốc nghiêm trọng.</p>'
          }

          ${
            d.testHistory.length > 0
              ? `<div class="rows">
                  ${d.testHistory
                    .slice(0, 4)
                    .map(
                      (th) => `
                    <div class="row-item" style="padding:8px 0;">
                      <div>
                        <strong>${th.test_type === 'diagnostic' ? 'Kiểm tra Chẩn đoán Đầu vào' : th.test_type === 'final_comparison' ? 'Kiểm tra Đối chiếu Cuối kỳ' : `Kiểm tra ${escapeHtml(th.test_type)}`}</strong>
                        ${
                          th.comparison_delta && th.comparison_delta.scoreGain !== undefined
                            ? `<p class="t-label" style="margin:2px 0 0; color:var(--ok);">Tăng trưởng so với Ngày 1: ${th.comparison_delta.scoreGain >= 0 ? '+' : ''}${th.comparison_delta.scoreGain} điểm</p>`
                            : ''
                        }
                      </div>
                      <strong class="mono">${th.score}/${th.max_score}</strong>
                    </div>
                  `
                    )
                    .join('')}
                </div>`
              : '<p class="t-label">Chưa có bài kiểm tra nào được lưu.</p>'
          }
        </div>
      </div>
    </div>
  `;

  bindTaskActions(stage);

  const goDiag = document.getElementById('go-diag-now');
  if (goDiag) goDiag.addEventListener('click', () => { state.diagMode = 'diagnostic'; switchTab('diagnostic'); });

  const retakeBtn = document.getElementById('btn-retake-diag');
  if (retakeBtn) retakeBtn.addEventListener('click', () => { state.diagMode = 'diagnostic'; state.diagResult = null; switchTab('diagnostic'); });

  const cmpBtn = document.getElementById('btn-compare-test');
  if (cmpBtn) cmpBtn.addEventListener('click', () => { state.diagMode = 'final_comparison'; state.diagResult = null; switchTab('diagnostic'); });

  document.getElementById('dash-open-errors').addEventListener('click', () => switchTab('mindmap'));
  document.getElementById('dash-view-full-rm').addEventListener('click', () => switchTab('roadmap'));
  document.getElementById('dash-go-fc').addEventListener('click', () => { state.fcDueOnly = true; switchTab('flashcards'); });

  const prevDayBtn = document.getElementById('prev-day-btn');
  if (prevDayBtn) {
    prevDayBtn.addEventListener('click', async () => {
      await apiFetch('/api/roadmap/advance-day', { method: 'POST', body: { day: st.currentDay - 1 } });
      await loadAuthenticatedData();
      renderNav();
      renderActiveWorkspaceTab();
    });
  }
  const nextDayBtn = document.getElementById('next-day-btn');
  if (nextDayBtn) {
    nextDayBtn.addEventListener('click', async () => {
      await apiFetch('/api/roadmap/advance-day', { method: 'POST', body: { day: st.currentDay + 1 } });
      await loadAuthenticatedData();
      renderNav();
      renderActiveWorkspaceTab();
      showToast(`Đã chuyển sang Ngày ${st.currentDay + 1} – lịch ôn 1–3–7 đã được cập nhật!`);
    });
  }

  // Đồng hồ phiên 10 phút cho Nhóm 3
  const qStart = document.getElementById('quick-timer-start');
  const qDisp = document.getElementById('quick-timer-display');
  const qMm = document.getElementById('quick-go-mm');
  if (qMm) qMm.addEventListener('click', () => switchTab('mindmap'));
  if (qStart && qDisp) {
    const fmt = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
    qDisp.textContent = fmt(state.quickTimerSeconds);
    qStart.addEventListener('click', () => {
      if (state.quickTimerInterval) {
        clearInterval(state.quickTimerInterval);
        state.quickTimerInterval = null;
        qStart.textContent = 'Tiếp tục phiên';
        return;
      }
      qStart.textContent = 'Tạm dừng';
      state.quickTimerInterval = setInterval(() => {
        state.quickTimerSeconds = Math.max(0, state.quickTimerSeconds - 1);
        const el = document.getElementById('quick-timer-display');
        if (el) el.textContent = fmt(state.quickTimerSeconds);
        if (state.quickTimerSeconds === 0) {
          clearInterval(state.quickTimerInterval);
          state.quickTimerInterval = null;
          state.quickTimerSeconds = 600;
          showToast('Hoàn thành phiên duy trì 10 phút!');
        }
      }, 1000);
    });
  }
}

function bindTaskActions(container) {
  container.querySelectorAll('[data-toggle-item]').forEach((chk) => {
    chk.addEventListener('change', async () => {
      const id = chk.dataset.toggleItem;
      try {
        await apiFetch(`/api/roadmap/items/${id}/toggle`, {
          method: 'POST',
          body: { completed: chk.checked },
        });
        await loadAuthenticatedData();
        renderNav();
        renderActiveWorkspaceTab();
      } catch (err) {
        chk.checked = !chk.checked;
        if (err.data && err.data.gateLocked) {
          showToast(err.message);
          state.selectedChapterId = err.data.chapterId || 'CH1';
          switchTab('flashcards');
        } else {
          showToast(err.message);
        }
      }
    });
  });

  container.querySelectorAll('[data-launch-item]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.type;
      const ch = btn.dataset.ch || 'CH1';
      const tp = btn.dataset.tp || '';
      if (type === 'flashcard_gate' || type === 'spaced_review' || type === 'quick_maintenance') {
        state.selectedChapterId = ch;
        switchTab('flashcards');
      } else if (type === 'diagnostic_test') {
        state.diagMode = 'diagnostic';
        switchTab('diagnostic');
      } else if (type === 'stage_test') {
        state.diagMode = state.user.learner_group === 2 ? 'final_comparison' : 'stage_quiz';
        switchTab('diagnostic');
      } else if (type === 'guided_practice' || type === 'remedial_drill') {
        state.exChapterFilter = ch;
        switchTab('practice');
      } else if (type === 'mindmap_connect') {
        switchTab('mindmap');
      } else {
        state.selectedChapterId = ch;
        if (tp) state.selectedTopicId = tp;
        switchTab('study');
      }
    });
  });
}

// ================= TAB 2: INTERACTIVE ROADMAP =================
function renderRoadmapTab(stage) {
  const rm = state.dashboard.roadmap;
  const stagesMap = new Map();
  for (const item of rm.items) {
    if (!stagesMap.has(item.stage_number)) {
      stagesMap.set(item.stage_number, {
        number: item.stage_number,
        title: item.stage_title,
        goal: item.stage_goal,
        criteria: item.completion_criteria,
        items: [],
      });
    }
    stagesMap.get(item.stage_number).items.push(item);
  }

  stage.innerHTML = `
    <div class="card" style="margin-bottom:24px;">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px;">
        <div>
          <h2 class="t-h3" style="margin-bottom:4px;">${escapeHtml(rm.title)}</h2>
          <p class="muted" style="margin:0;">${escapeHtml(rm.strategy_summary)}</p>
        </div>
        <span class="tag mono">Ngày hiện tại: ${state.user.current_day}/${rm.total_days}</span>
      </div>
    </div>

    ${Array.from(stagesMap.values())
      .map((st) => {
        const doneCount = st.items.filter((i) => i.completed).length;
        return `
          <div class="stage-block">
            <div class="card">
              <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-start; gap:12px; margin-bottom:8px;">
                <div>
                  <h3 class="t-h3" style="margin-bottom:4px;">${escapeHtml(st.title)}</h3>
                  <p style="margin:0 0 6px; font-size:15px;"><strong>Mục tiêu cần đạt:</strong> ${escapeHtml(st.goal)}</p>
                  <p class="t-label" style="margin:0;"><strong>Điều kiện hoàn thành chặng:</strong> ${escapeHtml(st.criteria)}</p>
                </div>
                <span class="tag ${doneCount === st.items.length ? 'tag--ok' : ''}">${doneCount}/${st.items.length} hoàn thành</span>
              </div>

              <div>
                ${st.items
                  .map((item) => {
                    const masteryBadge =
                      item.mastery_tag === 'lost_foundation'
                        ? '<span class="tag tag--danger">Ưu tiên Mất gốc</span>'
                        : item.mastery_tag === 'mastered'
                          ? '<span class="tag tag--ok">Đã vững · Rút gọn</span>'
                          : item.mastery_tag === 'compacted'
                            ? '<span class="tag">Rút gọn theo mã HP</span>'
                            : item.mastery_tag === 'priority_applied'
                              ? '<span class="tag tag--group-2">Trọng tâm ngành</span>'
                              : '';

                    return `
                      <div class="task-item ${item.completed ? 'task-item--done' : ''}">
                        <div style="display:flex; gap:12px; align-items:flex-start;">
                          <input type="checkbox" class="task-check" data-toggle-item="${item.id}" ${item.completed ? 'checked' : ''} aria-label="Hoàn thành ${escapeHtml(item.title)}">
                          <div>
                            <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:4px;">
                              <span class="tag mono">Ngày ${item.day_number} · ${item.estimated_minutes}p</span>
                              ${item.chapter_id ? `<span class="tag mono">${escapeHtml(item.chapter_id)}</span>` : ''}
                              ${masteryBadge}
                              ${item.requires_flashcard_gate && !item.flashcard_gate_passed ? '<span class="tag tag--warn">Khóa cổng Flashcard</span>' : ''}
                              ${item.review_origin_day ? `<span class="tag tag--group-3">Ôn 1–3–7 (gốc Ngày ${item.review_origin_day})</span>` : ''}
                            </div>
                            <strong>${escapeHtml(item.title)}</strong>
                            <p class="t-label" style="margin:4px 0 0;">${escapeHtml(item.description)}</p>
                          </div>
                        </div>
                        <button type="button" class="btn btn--secondary btn--sm" data-launch-item="${item.id}" data-type="${item.item_type}" data-ch="${item.chapter_id || 'CH1'}" data-tp="${item.topic_id || ''}">
                          Mở học phần →
                        </button>
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            </div>
          </div>
        `;
      })
      .join('')}
  `;

  bindTaskActions(stage);
}

// ================= TAB 3: STUDY, 1-PAGE FORMULA SHEET & CONDITION CHECKLIST =================
function renderStudyTab(stage) {
  const chapters = state.content.chapters || [];
  const topics = state.content.topics || [];
  const activeTopic = topics.find((t) => t.id === state.selectedTopicId) || topics[0];
  if (activeTopic) state.selectedChapterId = activeTopic.chapter_id;
  const activeChapter = chapters.find((c) => c.id === state.selectedChapterId) || chapters[0];
  const chTopics = topics.filter((t) => t.chapter_id === activeChapter.id);

  let mainBodyHtml = '';
  if (activeTopic) {
    if (state.studySubView === 'theory') {
      mainBodyHtml = `
        ${
          activeTopic.is_compacted_for_course
            ? `<div style="padding:12px 16px; margin-bottom:16px; border-radius:var(--r-sm); background:var(--warn-soft);">
                <strong>Lưu ý đối chiếu mã học phần ${escapeHtml(state.user.course_code)}:</strong> Phần Cấu trúc đại số trừu tượng được rút gọn trong đề cương ${escapeHtml(state.user.course_code)} so với MI1141 — bạn chỉ cần tập trung vào phần Số phức &amp; Công thức Moivre bên dưới.
              </div>`
            : ''
        }
        ${renderMathMarkdown(activeTopic.theory_markdown)}
        <div style="margin-top:20px; padding:16px; border-radius:var(--r-md); background:var(--danger-soft);">
          <strong>Bẫy lỗi sai thường gặp (James Reason):</strong>
          ${renderMathMarkdown(activeTopic.common_pitfalls_markdown)}
        </div>
      `;
    } else if (state.studySubView === 'formula') {
      mainBodyHtml = `
        <div style="padding:20px; border:1px solid var(--line-strong); border-radius:var(--r-md); background:var(--g-elevated);">
          <span class="tag tag--group-1" style="margin-bottom:10px;">Tờ Công thức 1 Trang (Cognitive Load Theory)</span>
          <h3 class="t-h3">${escapeHtml(activeTopic.title)}</h3>
          ${renderMathMarkdown(activeTopic.formula_sheet_markdown)}
        </div>
      `;
    } else if (state.studySubView === 'checklist') {
      mainBodyHtml = `
        <div>
          <span class="tag tag--warn" style="margin-bottom:10px;">Chống lỗi Lapse (Quên điều kiện biên)</span>
          <h3 class="t-h3">Checklist Kiểm tra Điều kiện Trước Khi Áp dụng Công thức</h3>
          <p class="muted">Hãy tích xác nhận từng điều kiện dưới đây trước khi đặt bút biến đổi:</p>
          <div class="option-list">
            ${activeTopic.condition_checklist
              .map((cond, idx) => {
                const key = `${activeTopic.id}_${idx}`;
                const checked = Boolean(state.checklistTicks[key]);
                return `
                  <label class="option-item">
                    <input type="checkbox" data-chk-cond="${escapeHtml(key)}" ${checked ? 'checked' : ''} style="width:20px; height:20px; margin-top:3px; accent-color:var(--action);">
                    <span>${escapeHtml(cond)}</span>
                  </label>
                `;
              })
              .join('')}
          </div>
        </div>
      `;
    } else {
      mainBodyHtml = `
        <div>
          <span class="tag tag--group-3" style="margin-bottom:10px;">Liên kết Chuyên ngành HUST</span>
          <h3 class="t-h3">Kiến thức này dùng để làm gì ở các kỳ sau?</h3>
          ${renderMathMarkdown(activeTopic.specialized_application_markdown)}
          <h3 class="t-h3" style="margin-top:20px;">Các học phần tiếp theo sử dụng ${escapeHtml(activeChapter.id)}:</h3>
          <div class="rows">
            ${(activeChapter.downstream_courses || [])
              .map(
                (dc) => `
              <div class="row-item">
                <div>
                  <strong><span class="mono">${escapeHtml(dc.code)}</span> · ${escapeHtml(dc.name)}</strong>
                  <p class="muted" style="margin:4px 0 0;">${escapeHtml(dc.usage)}</p>
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      `;
    }
  }

  stage.innerHTML = `
    <div class="pill-tabs" role="tablist" aria-label="Chọn chương học">
      ${chapters
        .map(
          (ch) => `
        <button type="button" class="pill-tab" role="tab" aria-selected="${ch.id === activeChapter.id}" data-pick-ch="${ch.id}">
          Ch.${ch.chapter_number} (${ch.course_mapping.weight_percent}%)
        </button>
      `
        )
        .join('')}
    </div>

    <div class="grid-12">
      <div class="col-4">
        <div class="card">
          <h2 class="t-h3" style="margin-bottom:6px;">${escapeHtml(activeChapter.title)}</h2>
          <p class="t-label" style="margin-bottom:14px;">Phạm vi ${escapeHtml(state.user.course_code)}: ${escapeHtml(activeChapter.course_mapping.scope_note)}</p>
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${chTopics
              .map(
                (tp) => `
              <button type="button" class="btn ${tp.id === activeTopic?.id ? 'btn--primary' : 'btn--secondary'}" style="justify-content:flex-start; text-align:left; white-space:normal; padding:10px 14px;" data-pick-tp="${tp.id}">
                ${escapeHtml(tp.title)}
              </button>
            `
              )
              .join('')}
          </div>
        </div>
      </div>

      <div class="col-8">
        ${
          activeTopic
            ? `
          <div class="card">
            <div class="pill-tabs" role="tablist" aria-label="Chế độ xem chủ đề">
              <button type="button" class="pill-tab" aria-selected="${state.studySubView === 'theory'}" data-subview="theory">Bài học nhỏ (Micro)</button>
              <button type="button" class="pill-tab" aria-selected="${state.studySubView === 'formula'}" data-subview="formula">Tờ công thức 1 trang</button>
              <button type="button" class="pill-tab" aria-selected="${state.studySubView === 'checklist'}" data-subview="checklist">Checklist điều kiện</button>
              <button type="button" class="pill-tab" aria-selected="${state.studySubView === 'application'}" data-subview="application">Ứng dụng chuyên ngành</button>
            </div>

            <h2 class="t-h2" style="font-size:26px;">${escapeHtml(activeTopic.title)}</h2>
            ${mainBodyHtml}

            <div style="margin-top:24px; padding-top:14px; border-top:1px solid var(--line); display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px;">
              <div class="t-label">
                <strong>Nguồn học thuật:</strong> ${escapeHtml(activeTopic.source_ref)}
                ${activeTopic.source ? ` · <em>${escapeHtml(activeTopic.source.publisher)}</em>` : ''}
              </div>
              <div class="btn-row">
                <button type="button" class="btn btn--secondary btn--sm" id="study-to-fc">Lật Flashcard chương này</button>
                ${
                  state.user.learner_group !== 3
                    ? `<button type="button" class="btn btn--primary btn--sm" id="study-to-prac">Luyện bài tập →</button>`
                    : ''
                }
              </div>
            </div>
          </div>
        `
            : ''
        }
      </div>
    </div>
  `;

  stage.querySelectorAll('[data-pick-ch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedChapterId = btn.dataset.pickCh;
      const first = topics.find((t) => t.chapter_id === state.selectedChapterId);
      if (first) state.selectedTopicId = first.id;
      renderStudyTab(stage);
    });
  });

  stage.querySelectorAll('[data-pick-tp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedTopicId = btn.dataset.pickTp;
      renderStudyTab(stage);
    });
  });

  stage.querySelectorAll('[data-subview]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.studySubView = btn.dataset.subview;
      renderStudyTab(stage);
    });
  });

  stage.querySelectorAll('[data-chk-cond]').forEach((chk) => {
    chk.addEventListener('change', () => {
      state.checklistTicks[chk.dataset.chkCond] = chk.checked;
    });
  });

  const toFc = document.getElementById('study-to-fc');
  if (toFc) {
    toFc.addEventListener('click', () => {
      state.fcDueOnly = false;
      switchTab('flashcards');
    });
  }
  const toPrac = document.getElementById('study-to-prac');
  if (toPrac) {
    toPrac.addEventListener('click', () => {
      state.exChapterFilter = activeChapter.id;
      switchTab('practice');
    });
  }
}

// ================= TAB 4: ACTIVE RETRIEVAL FLASHCARDS & 1-3-7 CALENDAR =================
async function renderFlashcardsTab(stage) {
  const res = await apiFetch('/api/flashcards');
  const allCards = res.cards || [];
  const filtered = state.fcDueOnly
    ? allCards.filter((c) => c.next_review_day <= res.currentDay)
    : allCards;

  if (state.fcIndex >= filtered.length) state.fcIndex = 0;
  const card = filtered[state.fcIndex] || null;

  // Dựng lịch ôn 1–3–7 trên 14 ngày
  const byDay = {};
  for (let d = 1; d <= 14; d++) byDay[d] = [];
  for (const c of allCards) {
    const dayBucket = Math.min(14, Math.max(1, c.next_review_day || 1));
    byDay[dayBucket].push(c);
  }

  stage.innerHTML = `
    <div class="grid-12">
      <div class="col-7">
        <div class="card">
          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-bottom:16px;">
            <div>
              <span class="tag tag--group-1">Truy xuất chủ động (Retrieval Practice)</span>
              <h2 class="t-h3" style="margin-top:6px; margin-bottom:0;">Flashcard Tự Nhớ Trước Khi Xem Đáp Án</h2>
            </div>
            <div class="btn-row">
              <button type="button" class="btn btn--sm ${!state.fcDueOnly ? 'btn--primary' : 'btn--secondary'}" id="fc-all-btn">Tất cả (${allCards.length})</button>
              <button type="button" class="btn btn--sm ${state.fcDueOnly ? 'btn--primary' : 'btn--secondary'}" id="fc-due-btn">Đến hạn hôm nay</button>
            </div>
          </div>

          ${
            !card
              ? `<div class="flashcard-stage" style="align-items:center; justify-content:center; text-align:center;">
                  <p class="t-h3">Bạn đã hoàn thành toàn bộ thẻ Flashcard đến hạn hôm nay!</p>
                  <button type="button" class="btn btn--secondary" id="fc-switch-all">Ôn thêm toàn bộ kho thẻ</button>
                </div>`
              : `
                <div class="flashcard-stage">
                  <div>
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
                      <span class="tag mono">${escapeHtml(card.chapter_id)} · Thẻ ${state.fcIndex + 1}/${filtered.length}</span>
                      <span class="t-label">Truy xuất thành công: <strong>${card.successful_retrievals}</strong> lần · Hẹn ôn: Ngày ${card.next_review_day}</span>
                    </div>
                    <p class="t-label" style="margin-bottom:6px;">Câu hỏi truy xuất:</p>
                    <div style="font-size:18px; font-weight:500;">${renderMathMarkdown(card.front_prompt)}</div>

                    ${
                      !state.fcFlipped
                        ? `
                          <div style="margin-top:20px;">
                            <label for="fc-scratch" class="t-label" style="display:block; margin-bottom:6px;">Gõ nhanh ý chính / công thức bạn nhớ được vào ô nháp trước khi lật thẻ:</label>
                            <input id="fc-scratch" type="text" placeholder="Nhẩm trong đầu hoặc gõ nhanh công thức bạn nhớ..."
                              style="width:100%; min-height:44px; padding:8px 12px; border-radius:var(--r-sm); border:1px solid var(--line-strong); background:var(--g-main); color:var(--ink); font-size:15px;">
                          </div>
                        `
                        : `
                          <div style="margin-top:20px; padding-top:16px; border-top:1px solid var(--line-strong);">
                            <span class="tag tag--ok" style="margin-bottom:8px;">Đáp án &amp; Bản chất chuẩn HUST</span>
                            ${renderMathMarkdown(card.back_answer)}
                            <p class="t-label" style="margin-top:10px;">Nguồn: ${escapeHtml(card.source_ref)}</p>
                          </div>
                        `
                    }
                  </div>

                  <div style="margin-top:24px;">
                    ${
                      !state.fcFlipped
                        ? `<button type="button" class="btn btn--primary" style="width:100%;" id="fc-flip-btn">Lật thẻ đối chiếu đáp án</button>`
                        : `
                          <p class="t-label" style="margin-bottom:8px;">Tự đánh giá mức độ nhớ để xếp lịch 1–3–7:</p>
                          <div class="grid-12" style="gap:10px;">
                            <button type="button" class="col-4 btn btn--secondary" data-rate-fc="forgot" style="border-color:var(--danger); color:var(--danger);">
                              Chưa nhớ (+1 ngày)
                            </button>
                            <button type="button" class="col-4 btn btn--secondary" data-rate-fc="partial" style="border-color:var(--warn); color:var(--warn);">
                              Nhớ một phần (+1/+3 ngày)
                            </button>
                            <button type="button" class="col-4 btn btn--primary" data-rate-fc="good">
                              Nhớ tốt (Nhịp 1→3→7)
                            </button>
                          </div>
                        `
                    }
                  </div>
                </div>

                <div style="display:flex; justify-content:space-between; margin-top:12px;">
                  <button type="button" class="btn btn--secondary btn--sm" id="fc-prev" ${state.fcIndex <= 0 ? 'disabled' : ''}>← Thẻ trước</button>
                  <button type="button" class="btn btn--secondary btn--sm" id="fc-next" ${state.fcIndex >= filtered.length - 1 ? 'disabled' : ''}>Thẻ tiếp →</button>
                </div>
              `
          }
        </div>
      </div>

      <div class="col-5">
        <div class="card">
          <h2 class="t-h3">Lịch Ôn Tập Giãn Cách 1–3–7 (14 Ngày)</h2>
          <p class="t-label" style="margin-bottom:14px;">Thẻ đánh dấu "Chưa nhớ" tự động quay lại ngay Ngày +1; thẻ "Nhớ tốt" giãn dần 1 → 3 → 7 → 14 ngày.</p>
          <div class="calendar-14">
            ${Array.from({ length: 14 }, (_, i) => i + 1)
              .map((dayNum) => {
                const list = byDay[dayNum] || [];
                const isToday = dayNum === res.currentDay;
                return `
                  <div class="cal-day ${isToday ? 'cal-day--today' : ''}">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                      <strong class="mono">N${dayNum}</strong>
                      ${isToday ? '<span class="mono" style="font-size:11px;">Hôm nay</span>' : ''}
                    </div>
                    <p style="margin:6px 0 0; font-size:13px; color:${list.length ? 'var(--ink)' : 'var(--muted)'};">
                      ${list.length ? `<strong>${list.length}</strong> thẻ ôn` : 'Trống'}
                    </p>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('fc-all-btn').addEventListener('click', () => {
    state.fcDueOnly = false;
    state.fcIndex = 0;
    state.fcFlipped = false;
    renderFlashcardsTab(stage);
  });
  document.getElementById('fc-due-btn').addEventListener('click', () => {
    state.fcDueOnly = true;
    state.fcIndex = 0;
    state.fcFlipped = false;
    renderFlashcardsTab(stage);
  });

  const swAll = document.getElementById('fc-switch-all');
  if (swAll) {
    swAll.addEventListener('click', () => {
      state.fcDueOnly = false;
      renderFlashcardsTab(stage);
    });
  }

  const flipBtn = document.getElementById('fc-flip-btn');
  if (flipBtn) {
    flipBtn.addEventListener('click', () => {
      state.fcFlipped = true;
      renderFlashcardsTab(stage);
    });
  }

  const prevBtn = document.getElementById('fc-prev');
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      state.fcIndex = Math.max(0, state.fcIndex - 1);
      state.fcFlipped = false;
      renderFlashcardsTab(stage);
    });
  }
  const nextBtn = document.getElementById('fc-next');
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      state.fcIndex = Math.min(filtered.length - 1, state.fcIndex + 1);
      state.fcFlipped = false;
      renderFlashcardsTab(stage);
    });
  }

  stage.querySelectorAll('[data-rate-fc]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const level = btn.dataset.rateFc;
      try {
        const rv = await apiFetch(`/api/flashcards/${encodeURIComponent(card.id)}/review`, {
          method: 'POST',
          body: { memoryLevel: level },
        });
        showToast(
          `Đã lưu truy xuất (${level === 'good' ? 'Nhớ tốt' : level === 'partial' ? 'Nhớ một phần' : 'Chưa nhớ'}) → Hẹn ôn lại ở Ngày ${rv.review.nextReviewDay} (+${rv.review.nextIntervalDays} ngày) & đã mở khóa cổng bài học ${card.chapter_id}!`
        );
        state.fcFlipped = false;
        state.fcIndex = Math.min(filtered.length - 1, state.fcIndex + 1);
        await loadAuthenticatedData();
        renderNav();
        renderFlashcardsTab(stage);
      } catch (err) {
        showToast(err.message);
      }
    });
  });
}

// ================= TAB 5: GUIDED PRACTICE, 3-TIER HINTS & MATRIX SIGN GRID =================
async function renderPracticeTab(stage) {
  const q = state.exChapterFilter ? `?chapter=${encodeURIComponent(state.exChapterFilter)}` : '';
  const res = await apiFetch(`/api/exercises${q}`);
  state.exercises = res.exercises || [];

  const group3Notice =
    state.user.learner_group === 3
      ? `<div class="card" style="margin-bottom:20px; background:var(--g3-soft);">
          <strong>Lưu ý cho Nhóm 3 (Đã PASS Đại số):</strong> Lộ trình duy trì của bạn <strong>không bắt buộc</strong> làm bài tập tính toán tay nặng. Khu vực này hoàn toàn tùy chọn nếu bạn muốn thử lại phản xạ biến đổi ma trận.
        </div>`
      : '';

  stage.innerHTML = `
    ${group3Notice}

    <div class="pill-tabs" role="tablist" aria-label="Lọc bài tập theo chương">
      <button type="button" class="pill-tab" aria-selected="${state.exChapterFilter === ''}" data-ex-ch="">Tất cả chương</button>
      ${['CH1', 'CH2', 'CH3', 'CH4', 'CH5']
        .map(
          (ch) => `<button type="button" class="pill-tab" aria-selected="${state.exChapterFilter === ch}" data-ex-ch="${ch}">${ch}</button>`
        )
        .join('')}
    </div>

    <div id="sign-grid-mount" style="margin-bottom:24px;"></div>

    <div style="display:flex; flex-direction:column; gap:20px;">
      ${state.exercises
        .map((ex, idx) => {
          const hintLv = state.exHintLevels[ex.id] || 0;
          const picked = state.exSelectedOpt[ex.id] || '';
          const fb = state.exFeedback[ex.id] || null;
          if (!state.exStartTimes[ex.id]) state.exStartTimes[ex.id] = Date.now();

          return `
            <div class="card" id="ex-card-${escapeHtml(ex.id)}">
              <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px;">
                <div style="display:flex; flex-wrap:wrap; gap:8px;">
                  <span class="tag mono">Bài ${idx + 1} · ${escapeHtml(ex.chapter_id)}</span>
                  ${ex.requires_sign_grid ? '<span class="tag tag--danger">Khuyên dùng Lưới dấu ma trận ở trên</span>' : ''}
                  ${ex.course_tags.includes('MI1143') && ex.course_tags.length <= 2 ? '<span class="tag tag--group-2">Trọng tâm Kinh tế MI1143</span>' : ''}
                </div>
                <span class="t-label">${escapeHtml(ex.source_ref)}</span>
              </div>

              <div style="font-size:17px; margin-bottom:14px;">${renderMathMarkdown(ex.question_markdown)}</div>

              <div class="option-list">
                ${ex.options
                  .map(
                    (opt) => `
                  <label class="option-item">
                    <input type="radio" name="opt_${escapeHtml(ex.id)}" value="${escapeHtml(opt.key)}"
                      ${picked === opt.key ? 'checked' : ''} data-pick-opt="${escapeHtml(ex.id)}">
                    <div><strong>${escapeHtml(opt.key)}.</strong> ${renderMathMarkdown(opt.text)}</div>
                  </label>
                `
                  )
                  .join('')}
              </div>

              <!-- Hệ thống Gợi ý bậc thang 3 cấp -->
              <div class="btn-row" style="margin-top:14px;">
                <button type="button" class="btn btn--secondary btn--sm" data-hint-ex="${escapeHtml(ex.id)}" data-lv="1">
                  Gợi ý 1: Định hướng ${hintLv >= 1 ? '✓' : ''}
                </button>
                <button type="button" class="btn btn--secondary btn--sm" data-hint-ex="${escapeHtml(ex.id)}" data-lv="2" ${hintLv < 1 ? 'disabled title="Mở Gợi ý 1 trước"' : ''}>
                  Gợi ý 2: Phương pháp ${hintLv >= 2 ? '✓' : ''}
                </button>
                <button type="button" class="btn btn--secondary btn--sm" data-hint-ex="${escapeHtml(ex.id)}" data-lv="3" ${hintLv < 2 ? 'disabled title="Mở Gợi ý 2 trước"' : ''}>
                  Gợi ý 3: Các bước giải ${hintLv >= 3 ? '✓' : ''}
                </button>
              </div>

              ${
                hintLv >= 1
                  ? `<div style="margin-top:12px; padding:14px; border-radius:var(--r-sm); background:var(--g-alt);">
                      ${hintLv >= 1 ? `<p style="margin:0 0 8px;"><strong>Gợi ý 1 (Định hướng):</strong> ${renderMathMarkdown(ex.hint_1_direction)}</p>` : ''}
                      ${hintLv >= 2 ? `<p style="margin:0 0 8px;"><strong>Gợi ý 2 (Công thức/Phương pháp):</strong> ${renderMathMarkdown(ex.hint_2_method)}</p>` : ''}
                      ${hintLv >= 3 ? `<p style="margin:0;"><strong>Gợi ý 3 (Các bước giải):</strong> ${renderMathMarkdown(ex.hint_3_steps)}</p>` : ''}
                    </div>`
                  : ''
              }

              <div class="btn-row" style="margin-top:16px; padding-top:14px; border-top:1px solid var(--line);">
                <button type="button" class="btn btn--primary" data-submit-ex="${escapeHtml(ex.id)}">
                  Nộp lượt tự giải &amp; Mở đáp án chi tiết
                </button>
                ${
                  !ex.solution_unlocked && !fb?.allowedSolution
                    ? `<button type="button" class="btn btn--secondary btn--sm" data-peek-ex="${escapeHtml(ex.id)}">
                        Xem đáp án ngay không cần thử
                      </button>`
                    : ''
                }
              </div>

              ${
                fb
                  ? `
                  <div style="margin-top:16px; padding:16px; border-radius:var(--r-md); border:1px solid var(--line-strong); background:${fb.violationDetected ? 'var(--warn-soft)' : fb.isCorrect ? 'var(--ok-soft)' : 'var(--danger-soft)'};">
                    ${
                      fb.violationDetected
                        ? `
                          <span class="tag tag--group-2">Cảnh báo Lỗi Violation (James Reason)</span>
                          <p style="margin:8px 0 0;"><strong>${escapeHtml(fb.message)}</strong></p>
                        `
                        : `
                          <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:8px;">
                            <strong style="font-size:17px;">
                              ${fb.isCorrect ? 'Chính xác! Bạn đã tự giải đúng.' : `Chưa chính xác (Đáp án đúng: ${escapeHtml(fb.correctAnswer)})`}
                            </strong>
                            ${
                              fb.reasonAnalysis
                                ? `<span class="tag ${REASON_META[fb.reasonAnalysis.reason]?.badge || 'tag--danger'}">${escapeHtml(REASON_META[fb.reasonAnalysis.reason]?.title || fb.reasonAnalysis.reason)}</span>`
                                : ''
                            }
                          </div>
                          ${
                            fb.reasonAnalysis
                              ? `
                                <p style="margin:4px 0;"><strong>Phân tích lỗi:</strong> ${escapeHtml(fb.reasonAnalysis.label)} — ${escapeHtml(fb.reasonAnalysis.cause)}</p>
                                <p style="margin:4px 0 12px;"><strong>Biện pháp khắc phục:</strong> ${escapeHtml(fb.reasonAnalysis.remediation)}</p>
                              `
                              : ''
                          }
                          <div style="padding-top:10px; border-top:1px solid var(--line);">
                            <strong>Lời giải đầy đủ (Đã mở khóa sau lượt tự giải):</strong>
                            ${renderMathMarkdown(fb.fullSolutionMarkdown)}
                          </div>
                        `
                    }
                  </div>
                `
                  : ex.solution_unlocked && ex.full_solution_markdown
                    ? `
                      <div style="margin-top:14px; padding:14px; border-radius:var(--r-md); background:var(--g-alt);">
                        <strong>Lời giải đầy đủ (Đã mở khóa): Đáp án ${escapeHtml(ex.correct_answer)}</strong>
                        ${renderMathMarkdown(ex.full_solution_markdown)}
                      </div>
                    `
                    : ''
              }
            </div>
          `;
        })
        .join('')}
    </div>
  `;

  mountMatrixSignGrid(document.getElementById('sign-grid-mount'));

  stage.querySelectorAll('[data-ex-ch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.exChapterFilter = btn.dataset.exCh;
      renderPracticeTab(stage);
    });
  });

  stage.querySelectorAll('[data-pick-opt]').forEach((radio) => {
    radio.addEventListener('change', () => {
      state.exSelectedOpt[radio.dataset.pickOpt] = radio.value;
    });
  });

  stage.querySelectorAll('[data-hint-ex]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.hintEx;
      const lv = Number(btn.dataset.lv);
      state.exHintLevels[id] = Math.max(state.exHintLevels[id] || 0, lv);
      renderPracticeTab(stage);
    });
  });

  stage.querySelectorAll('[data-submit-ex]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.submitEx;
      const selectedAnswer = state.exSelectedOpt[id];
      if (!selectedAnswer) {
        showToast('Hãy chọn một phương án trả lời thử trước khi kiểm tra!');
        return;
      }
      const elapsed = Math.max(5, Math.round((Date.now() - (state.exStartTimes[id] || Date.now())) / 1000));
      try {
        const fb = await apiFetch(`/api/exercises/${encodeURIComponent(id)}/attempt`, {
          method: 'POST',
          body: {
            selectedAnswer,
            hintsUsed: state.exHintLevels[id] || 0,
            timeSpentSeconds: elapsed,
          },
        });
        state.exFeedback[id] = fb;
        await loadAuthenticatedData();
        renderPracticeTab(stage);
      } catch (err) {
        showToast(err.message);
      }
    });
  });

  // Kiểm tra hành vi bấm xem đáp án sớm không tự thử -> Hệ thống bắt lỗi Violation
  stage.querySelectorAll('[data-peek-ex]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.peekEx;
      try {
        await apiFetch(`/api/exercises/${encodeURIComponent(id)}/attempt`, {
          method: 'POST',
          body: { forceRevealWithoutAttempt: true },
        });
      } catch (err) {
        if (err.data && err.data.violationDetected) {
          state.exFeedback[id] = err.data;
          await loadAuthenticatedData();
          showToast('Đã ghi nhận cảnh báo Violation: Vui lòng tự thử giải hoặc dùng Gợi ý bậc thang trước!');
          renderPracticeTab(stage);
        } else {
          showToast(err.message);
        }
      }
    });
  });
}

// ================= TAB 6: DIAGNOSTIC TEST & FINAL COMPARISON =================
async function renderDiagnosticTab(stage) {
  const res = await apiFetch('/api/exercises?type=diagnostic');
  const questions = res.exercises || [];

  const isGroup2 = state.user.learner_group === 2;
  const modeTitle =
    state.diagMode === 'final_comparison'
      ? `Bài Kiểm tra Đối chiếu Cuối Lộ trình (${state.user.course_code})`
      : isGroup2
        ? `Bài Kiểm tra Chẩn đoán Lỗ hổng Đầu vào Ngày 1 (${state.user.course_code})`
        : `Bài Kiểm tra Tổng hợp 5 Chương Đại số (${state.user.course_code})`;

  if (state.diagResult) {
    const r = state.diagResult;
    const cmp = r.comparisonDelta;
    stage.innerHTML = `
      <div class="card" style="margin-bottom:24px;">
        <span class="tag tag--ok">Đã chấm điểm &amp; Phân tích nhận thức</span>
        <h2 class="t-h2" style="margin-top:10px;">Kết quả: ${r.score} / ${r.maxScore} câu đúng (${Math.round((r.score / r.maxScore) * 100)}%)</h2>
        ${
          r.regeneratedRoadmap
            ? `<p style="font-size:16px; color:var(--ok); font-weight:500;">
                Lộ trình 14 ngày của bạn đã được tự động tái cấu trúc dựa trên kết quả thực tế này!
              </p>`
            : ''
        }

        ${
          cmp && cmp.chapters
            ? `
              <div style="margin:18px 0; padding:18px; border-radius:var(--r-md); background:var(--g-alt); border:1px solid var(--line);">
                <h3 class="t-h3">Bảng Đối chiếu Trước – Sau 14 Ngày Khắc phục (Ngày 1 vs Ngày 14)</h3>
                <p class="muted">Tổng điểm: <strong>${cmp.beforeScore}/${cmp.maxScore}</strong> → <strong>${cmp.afterScore}/${cmp.maxScore}</strong> (${cmp.scoreGain >= 0 ? '+' : ''}${cmp.scoreGain} câu)</p>
                <div class="grid-12" style="gap:10px;">
                  ${Object.entries(cmp.chapters)
                    .map(
                      ([chId, d]) => `
                    <div class="col-4" style="padding:12px; border-radius:var(--r-sm); background:var(--g-card); border:1px solid var(--line);">
                      <strong class="mono">${escapeHtml(chId)}</strong>
                      <p style="margin:4px 0 0; font-size:14px;">Trước: ${d.beforePct}% → Sau: <strong>${d.afterPct}%</strong> (<span style="color:${d.gainPct >= 0 ? 'var(--ok)' : 'var(--danger)'}">${d.gainPct >= 0 ? '+' : ''}${d.gainPct}%</span>)</p>
                    </div>
                  `
                    )
                    .join('')}
                </div>
              </div>
            `
            : ''
        }

        <div class="grid-12" style="gap:12px; margin-top:16px;">
          ${Object.entries(r.chapterBreakdown)
            .map(([chId, info]) => {
              const stLabel =
                info.status === 'mastered'
                  ? '<span class="tag tag--ok">Đã nắm vững (≥80%)</span>'
                  : info.status === 'uncertain'
                    ? '<span class="tag tag--warn">Chưa chắc chắn</span>'
                    : '<span class="tag tag--danger">Mất gốc (&lt;45%)</span>';
              return `
                <div class="col-4" style="padding:14px; border:1px solid var(--line); border-radius:var(--r-md);">
                  <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
                    <strong class="mono">${escapeHtml(chId)}</strong>
                    <span class="mono">${info.correct}/${info.total} (${info.pct}%)</span>
                  </div>
                  ${stLabel}
                </div>
              `;
            })
            .join('')}
        </div>

        <div class="btn-row" style="margin-top:20px;">
          <button type="button" class="btn btn--primary" id="diag-go-roadmap">Xem Lộ trình Cá nhân hóa Mới →</button>
          <button type="button" class="btn btn--secondary" id="diag-redo-btn">Làm lại bài kiểm tra</button>
        </div>
      </div>

      <div class="card">
        <h3 class="t-h3">Giải thích Nguyên nhân từng Câu &amp; Cách Khắc phục</h3>
        <div class="rows">
          ${r.detailedResults
            .map(
              (item, i) => `
            <div class="row-item">
              <div style="width:100%;">
                <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:6px;">
                  <strong class="mono">Câu ${i + 1} (${escapeHtml(item.chapterId)})</strong>
                  ${
                    item.isCorrect
                      ? '<span class="tag tag--ok">Đúng</span>'
                      : `<span class="tag tag--danger">Sai (Chọn ${escapeHtml(item.picked || 'Trống')} · Đúng: ${escapeHtml(item.correctAnswer)})</span>`
                  }
                  ${
                    item.errorDetail
                      ? `<span class="tag ${REASON_META[item.errorDetail.reason]?.badge || 'tag--warn'}">${escapeHtml(REASON_META[item.errorDetail.reason]?.title || item.errorDetail.reason)}</span>`
                      : ''
                  }
                </div>
                ${
                  item.errorDetail
                    ? `
                      <p style="margin:4px 0;"><strong>Nguyên nhân mất điểm:</strong> ${escapeHtml(item.errorDetail.label)} — ${escapeHtml(item.errorDetail.cause)}</p>
                      <p style="margin:4px 0 8px;"><strong>Cách sửa:</strong> ${escapeHtml(item.errorDetail.remediation)}</p>
                    `
                    : ''
                }
                <div style="padding:10px 14px; border-radius:var(--r-sm); background:var(--g-alt);">
                  ${renderMathMarkdown(item.fullSolutionMarkdown)}
                </div>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `;

    document.getElementById('diag-go-roadmap').addEventListener('click', () => switchTab('roadmap'));
    document.getElementById('diag-redo-btn').addEventListener('click', () => {
      state.diagResult = null;
      state.diagAnswers = {};
      renderDiagnosticTab(stage);
    });
    return;
  }

  stage.innerHTML = `
    <div class="card" style="margin-bottom:20px;">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px;">
        <div>
          <h2 class="t-h3" style="margin-bottom:4px;">${escapeHtml(modeTitle)}</h2>
          <p class="muted" style="margin:0;">10 câu phân hóa phủ đủ 5 chương Đại số HUST. Mỗi phương án nhiễu được gắn với một bẫy lỗi nhận thức thực tế để phân tích chính xác lỗ hổng của bạn.</p>
        </div>
        ${
          isGroup2
            ? `<div class="pill-tabs" style="margin:0;">
                <button type="button" class="pill-tab" aria-selected="${state.diagMode === 'diagnostic'}" data-diag-mode="diagnostic">Chẩn đoán Ngày 1</button>
                <button type="button" class="pill-tab" aria-selected="${state.diagMode === 'final_comparison'}" data-diag-mode="final_comparison">Đối chiếu Ngày 14</button>
              </div>`
            : ''
        }
      </div>
    </div>

    <form id="diag-form" style="display:flex; flex-direction:column; gap:18px;">
      ${questions
        .map(
          (q, idx) => `
        <div class="card">
          <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
            <span class="tag mono">Câu ${idx + 1}/10 · ${escapeHtml(q.chapter_id)}</span>
            <span class="t-label">${escapeHtml(q.source_ref)}</span>
          </div>
          <div style="font-size:17px;">${renderMathMarkdown(q.question_markdown)}</div>
          <div class="option-list">
            ${q.options
              .map(
                (opt) => `
              <label class="option-item">
                <input type="radio" name="diag_${escapeHtml(q.id)}" value="${escapeHtml(opt.key)}"
                  ${state.diagAnswers[q.id] === opt.key ? 'checked' : ''} data-diag-q="${escapeHtml(q.id)}">
                <div><strong>${escapeHtml(opt.key)}.</strong> ${renderMathMarkdown(opt.text)}</div>
              </label>
            `
              )
              .join('')}
          </div>
        </div>
      `
        )
        .join('')}

      <div class="card" style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px;">
        <span>Đã chọn: <strong id="diag-answered-count">${Object.keys(state.diagAnswers).length}</strong> / ${questions.length} câu</span>
        <button type="submit" class="btn btn--primary">Nộp bài &amp; Phân tích Lỗ hổng Kiến thức</button>
      </div>
    </form>
  `;

  stage.querySelectorAll('[data-diag-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.diagMode = btn.dataset.diagMode;
      renderDiagnosticTab(stage);
    });
  });

  stage.querySelectorAll('[data-diag-q]').forEach((r) => {
    r.addEventListener('change', () => {
      state.diagAnswers[r.dataset.diagQ] = r.value;
      const cntEl = document.getElementById('diag-answered-count');
      if (cntEl) cntEl.textContent = String(Object.keys(state.diagAnswers).length);
    });
  });

  document.getElementById('diag-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const result = await apiFetch('/api/diagnostic/submit', {
        method: 'POST',
        body: {
          mode: state.diagMode,
          answers: state.diagAnswers,
        },
      });
      state.diagResult = result;
      await loadAuthenticatedData();
      showToast('Đã hoàn thành phân tích bài kiểm tra!');
      renderDiagnosticTab(stage);
      window.scrollTo({ top: 0, behavior: 'auto' });
    } catch (err) {
      showToast(err.message);
    }
  });
}

// ================= TAB 8: ADMIN PORTAL =================
async function renderAdminTab(stage) {
  if (state.user.role !== 'admin') {
    stage.innerHTML = '<div class="card"><p>Bạn không có quyền truy cập khu vực Quản trị viên.</p></div>';
    return;
  }

  const [overview, meta] = await Promise.all([
    apiFetch('/api/admin/overview'),
    apiFetch('/api/meta'),
  ]);
  state.adminOverview = overview;
  state.meta = meta;

  stage.innerHTML = `
    <div class="grid-12" style="margin-bottom:24px;">
      <div class="col-4 card">
        <h2 class="t-h3">Sinh viên theo Nhóm đối tượng</h2>
        <div class="rows">
          ${overview.groupStats
            .map(
              (g) => `
            <div class="row-item" style="padding:10px 0;">
              <span>Nhóm ${g.learner_group} (${escapeHtml(GROUP_META[g.learner_group]?.short || '')})</span>
              <strong class="mono">${g.count} SV</strong>
            </div>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="col-4 card">
        <h2 class="t-h3">Thống kê Lỗi James Reason Toàn trường</h2>
        <div class="rows">
          ${overview.reasonStats
            .map(
              (r) => `
            <div class="row-item" style="padding:10px 0;">
              <span>${escapeHtml(REASON_META[r.reason_type]?.title || r.reason_type)}</span>
              <strong class="mono">${r.count} lượt</strong>
            </div>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="col-4 card">
        <h2 class="t-h3">Điểm nóng Lỗi sai theo Chương</h2>
        <div class="rows">
          ${overview.chapterErrorStats
            .map(
              (c) => `
            <div class="row-item" style="padding:8px 0;">
              <span>${escapeHtml(c.id)}</span>
              <strong class="mono">${c.error_count} lỗi</strong>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </div>

    <div class="card" style="margin-bottom:24px;">
      <h2 class="t-h3">Quản lý Mã học phần &amp; Trạng thái Xác minh Đề cương HUST</h2>
      <p class="muted">Quản trị viên có thể cập nhật đối chiếu nội dung với MI1141 và xác minh các mã học phần mới (như MI1141Q) khi Phòng Đào tạo ban hành đề cương.</p>
      <div class="rows">
        ${meta.courses
          .map(
            (c) => `
          <div class="row-item">
            <div style="flex:1;">
              <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:6px;">
                <strong class="mono" style="font-size:17px;">${escapeHtml(c.code)}</strong>
                <span>${escapeHtml(c.name)} (${escapeHtml(c.credit_structure)})</span>
                <span class="tag ${c.verification_status === 'verified' ? 'tag--ok' : c.verification_status === 'partial' ? 'tag--warn' : 'tag--danger'}">
                  ${escapeHtml(c.verification_status)}
                </span>
              </div>
              <p class="t-label" style="margin:0 0 4px;">${escapeHtml(c.comparison_to_mi1141)}</p>
              <p class="t-label" style="margin:0;">Ghi chú xác minh: ${escapeHtml(c.verification_note)}</p>
            </div>
            <button type="button" class="btn btn--secondary btn--sm" data-edit-course="${escapeHtml(c.code)}">Chỉnh sửa / Xác minh</button>
          </div>
        `
          )
          .join('')}
      </div>
    </div>

    <div class="grid-12" style="margin-bottom:24px;">
      <div class="col-6 card">
        <h2 class="t-h3">Bổ sung Thẻ Flashcard Học thuật Mới</h2>
        <form id="admin-fc-form">
          <div class="field">
            <label for="adm-fc-topic">Chủ đề thuộc khung MI1141</label>
            <select id="adm-fc-topic" name="topic_id">
              ${(state.content.topics || [])
                .map((t) => `<option value="${escapeHtml(t.id)}">${escapeHtml(t.chapter_id)} · ${escapeHtml(t.title)}</option>`)
                .join('')}
            </select>
          </div>
          <div class="field">
            <label for="adm-fc-front">Câu hỏi truy xuất mặt trước (hỗ trợ LaTeX $...$)</label>
            <input id="adm-fc-front" name="front_prompt" type="text" required>
          </div>
          <div class="field">
            <label for="adm-fc-back">Đáp án &amp; giải thích mặt sau (hỗ trợ LaTeX $$...$$)</label>
            <textarea id="adm-fc-back" name="back_answer" required></textarea>
          </div>
          <div class="field">
            <label for="adm-fc-src">Nguồn tài liệu &amp; chương/mục</label>
            <input id="adm-fc-src" name="source_ref" type="text" value="Bài giảng Đại số TS. Bùi Xuân Diệu – Khoa Toán - Tin HUST" required>
          </div>
          <button type="submit" class="btn btn--primary">Lưu Flashcard mới</button>
        </form>
      </div>

      <div class="col-6 card">
        <h2 class="t-h3">Bổ sung Nguồn Tài liệu Tham khảo Chính thức</h2>
        <form id="admin-src-form">
          <div class="field">
            <label for="adm-src-title">Tên giáo trình / đề cương</label>
            <input id="adm-src-title" name="title" type="text" required>
          </div>
          <div class="field">
            <label for="adm-src-authors">Tác giả / Chủ biên</label>
            <input id="adm-src-authors" name="authors" type="text" required>
          </div>
          <div class="field">
            <label for="adm-src-pub">Đơn vị phát hành</label>
            <input id="adm-src-pub" name="publisher" type="text" value="Khoa Toán – Tin, Đại học Bách khoa Hà Nội" required>
          </div>
          <div class="field">
            <label for="adm-src-sec">Chương / Mục áp dụng</label>
            <input id="adm-src-sec" name="chapter_section" type="text" value="Chương 1 – Chương 5" required>
          </div>
          <button type="submit" class="btn btn--primary">Thêm nguồn tham khảo</button>
        </form>
      </div>
    </div>

    <div class="card">
      <h2 class="t-h3">Theo dõi Tiến độ Sinh viên Toàn hệ thống</h2>
      <div class="rows">
        ${overview.students
          .map(
            (s) => `
          <div class="row-item">
            <div>
              <strong>${escapeHtml(s.full_name)}</strong> <span class="mono muted">(${escapeHtml(s.username)} · MSSV: ${escapeHtml(s.student_code || 'N/A')})</span>
              <p class="t-label" style="margin:2px 0 0;">Nhóm ${s.learner_group} · Học phần ${escapeHtml(s.course_code)} · Ngày ${s.current_day}/14</p>
            </div>
            <strong class="mono">${s.progress_pct || 0}% hoàn thành</strong>
          </div>
        `
          )
          .join('')}
      </div>
    </div>
  `;

  stage.querySelectorAll('[data-edit-course]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const c = meta.courses.find((x) => x.code === btn.dataset.editCourse);
      if (!c) return;
      openModal(
        `Cập nhật & Xác minh Học phần ${c.code}`,
        `
          <form id="edit-course-form">
            <div class="field">
              <label for="ec-name">Tên học phần</label>
              <input id="ec-name" name="name" type="text" value="${escapeHtml(c.name)}" required>
            </div>
            <div class="field">
              <label for="ec-struct">Cấu trúc tín chỉ</label>
              <input id="ec-struct" name="credit_structure" type="text" value="${escapeHtml(c.credit_structure)}" required>
            </div>
            <div class="field">
              <label for="ec-comp">Đối chiếu nội dung với chuẩn gốc MI1141</label>
              <textarea id="ec-comp" name="comparison_to_mi1141" required>${escapeHtml(c.comparison_to_mi1141)}</textarea>
            </div>
            <div class="field">
              <label for="ec-status">Trạng thái xác minh học thuật</label>
              <select id="ec-status" name="verification_status">
                <option value="verified" ${c.verification_status === 'verified' ? 'selected' : ''}>verified – Đã xác minh chính thức</option>
                <option value="partial" ${c.verification_status === 'partial' ? 'selected' : ''}>partial – Đã xác minh khung chung</option>
                <option value="unverified" ${c.verification_status === 'unverified' ? 'selected' : ''}>unverified – Chưa xác minh đầy đủ</option>
              </select>
            </div>
            <div class="field">
              <label for="ec-note">Ghi chú nguồn xác minh</label>
              <input id="ec-note" name="verification_note" type="text" value="${escapeHtml(c.verification_note)}">
            </div>
            <button type="submit" class="btn btn--primary" style="width:100%;">Lưu cập nhật học phần</button>
          </form>
        `,
        (body) => {
          body.querySelector('#edit-course-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            try {
              await apiFetch(`/api/admin/courses/${encodeURIComponent(c.code)}`, {
                method: 'PUT',
                body: Object.fromEntries(fd.entries()),
              });
              closeModal();
              showToast(`Đã cập nhật học phần ${c.code}!`);
              renderAdminTab(stage);
            } catch (err) {
              showToast(err.message);
            }
          });
        }
      );
    });
  });

  document.getElementById('admin-fc-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    try {
      await apiFetch('/api/admin/flashcards', {
        method: 'POST',
        body: Object.fromEntries(fd.entries()),
      });
      e.currentTarget.reset();
      showToast('Đã thêm thẻ Flashcard mới vào kho học liệu!');
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById('admin-src-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    try {
      await apiFetch('/api/admin/sources', {
        method: 'POST',
        body: { ...Object.fromEntries(fd.entries()), verified: 1 },
      });
      e.currentTarget.reset();
      showToast('Đã bổ sung nguồn tài liệu tham khảo chính thức!');
    } catch (err) {
      showToast(err.message);
    }
  });
}

boot();
