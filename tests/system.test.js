'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { openDatabase, startServer } = require('../src/server');

async function requestJson(baseUrl, path, { method = 'GET', body, cookie = '' } = {}) {
  const headers = {};
  if (cookie) headers.Cookie = cookie;
  let payload;
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  const res = await fetch(`${baseUrl}${path}`, { method, headers, body: payload });
  const setCookie = res.headers.get('set-cookie') || '';
  const cookiePair = setCookie ? setCookie.split(';')[0] : '';
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data, cookie: cookiePair };
}

test('HUST Algebra Personalized Learning System – Full Acceptance Suite (Criteria 1–9)', async (t) => {
  const memDb = openDatabase(':memory:');
  const { server, port } = await startServer(0, memDb);
  const baseUrl = `http://127.0.0.1:${port}`;

  t.after(() => {
    server.close();
    memDb.close();
  });

  await t.test('1 & 8. Public metadata, HUST courses (MI1141–MI1141Q), verification status & official sources', async () => {
    const { status, data } = await requestJson(baseUrl, '/api/meta');
    assert.equal(status, 200);
    const codes = data.courses.map((c) => c.code);
    assert.ok(codes.includes('MI1141'));
    assert.ok(codes.includes('MI1142'));
    assert.ok(codes.includes('MI1143'));
    assert.ok(codes.includes('MI1144'));
    assert.ok(codes.includes('MI1141Q'));

    const mi1141q = data.courses.find((c) => c.code === 'MI1141Q');
    assert.equal(mi1141q.verification_status, 'unverified', 'MI1141Q phải ghi rõ chưa xác minh đầy đủ');
    assert.ok(data.sources.length >= 4, 'Phải có nguồn tài liệu chính thức HUST');
  });

  await t.test('1, 2 & 3. Group 1 (14-day / 4-stage roadmap), course-specific differentiation (MI1141 vs MI1143) & Flashcard Gate', async () => {
    // Đăng ký SV Nhóm 1 học MI1141
    const r1 = await requestJson(baseUrl, '/api/auth/register', {
      method: 'POST',
      body: {
        username: 'test_g1_mi1141',
        email: 'g1_1141@sis.hust.edu.vn',
        password: 'password123',
        fullName: 'Trần Văn An',
        studentCode: '20260001',
        learnerGroup: 1,
        courseCode: 'MI1141',
        majorName: 'Khoa học máy tính (IT1)',
        learningGoal: 'Đạt điểm A MI1141',
      },
    });
    assert.equal(r1.status, 201);
    const c1 = r1.cookie;

    // Đăng ký SV Nhóm 1 học MI1143 (Kinh tế)
    const rEcon = await requestJson(baseUrl, '/api/auth/register', {
      method: 'POST',
      body: {
        username: 'test_g1_mi1143',
        email: 'g1_1143@sis.hust.edu.vn',
        password: 'password123',
        fullName: 'Lê Thị Bình',
        studentCode: '20260002',
        learnerGroup: 1,
        courseCode: 'MI1143',
        majorName: 'Phân tích kinh doanh (SEM)',
        learningGoal: 'Nắm vững Leontief & Sylvester',
      },
    });
    assert.equal(rEcon.status, 201);

    const rm1Res = await requestJson(baseUrl, '/api/roadmap', { cookie: c1 });
    const rmEconRes = await requestJson(baseUrl, '/api/roadmap', { cookie: rEcon.cookie });

    assert.equal(rm1Res.data.roadmap.mode, 'structured_14d_4stages');
    assert.equal(rm1Res.data.roadmap.total_days, 14);
    const stageSet = new Set(rm1Res.data.roadmap.items.map((i) => i.stage_number));
    assert.deepEqual([...stageSet].sort(), [1, 2, 3, 4], 'Nhóm 1 phải có đủ 4 chặng');
    const maxDay = Math.max(...rm1Res.data.roadmap.items.map((i) => i.day_number));
    assert.equal(maxDay, 14, 'Nhóm 1 hoàn thành trong 14 ngày');

    // Khác biệt nội dung theo mã học phần: MI1143 nhấn mạnh Leontief, MI1141 học đầy đủ Cấu trúc đại số
    assert.notEqual(rm1Res.data.roadmap.strategy_summary, rmEconRes.data.roadmap.strategy_summary);
    assert.ok(rmEconRes.data.roadmap.items.some((i) => i.title.includes('Leontief')));
    assert.ok(rm1Res.data.roadmap.items.some((i) => i.title.includes('Nhóm – Vành – Trường')));

    // Kiểm tra Cổng Flashcard (Retrieval Gate): bài mới bị khóa nếu chưa ôn Flashcard chương đó
    const gatedTask = rm1Res.data.roadmap.items.find(
      (i) => i.requires_flashcard_gate === 1 && i.item_type !== 'flashcard_gate' && i.chapter_id === 'CH2'
    );
    assert.ok(gatedTask, 'Phải có nhiệm vụ yêu cầu vượt qua cổng Flashcard');
    const blockedToggle = await requestJson(baseUrl, `/api/roadmap/items/${gatedTask.id}/toggle`, {
      method: 'POST',
      cookie: c1,
      body: { completed: true },
    });
    assert.equal(blockedToggle.status, 409);
    assert.equal(blockedToggle.data.gateLocked, true);

    // Thực hiện truy xuất Flashcard CH2 -> Cổng tự động mở khóa!
    const fcRes = await requestJson(baseUrl, '/api/flashcards/FC-CH2-01/review', {
      method: 'POST',
      cookie: c1,
      body: { memoryLevel: 'good' },
    });
    assert.equal(fcRes.status, 200);

    const unlockedToggle = await requestJson(baseUrl, `/api/roadmap/items/${gatedTask.id}/toggle`, {
      method: 'POST',
      cookie: c1,
      body: { completed: true },
    });
    assert.equal(unlockedToggle.status, 200);
    assert.equal(unlockedToggle.data.completed, 1);
  });

  await t.test('4. Group 2: Mandatory Day 1 Diagnostic -> Personalized 14-day Remediation -> Day 14 Comparison', async () => {
    const reg2 = await requestJson(baseUrl, '/api/auth/register', {
      method: 'POST',
      body: {
        username: 'test_g2_retake',
        email: 'g2@sis.hust.edu.vn',
        password: 'password123',
        fullName: 'Phạm Quốc Khánh',
        learnerGroup: 2,
        courseCode: 'MI1142',
        majorName: 'Kỹ thuật Hóa học',
        learningGoal: 'Cải thiện điểm D lên B+',
      },
    });
    assert.equal(reg2.status, 201);
    const c2 = reg2.cookie;

    // Trước khi làm bài chẩn đoán: chỉ mở nhiệm vụ Chẩn đoán Ngày 1
    const initRm = await requestJson(baseUrl, '/api/roadmap', { cookie: c2 });
    assert.equal(initRm.data.roadmap.diagnostic_summary.pending, true);
    assert.equal(initRm.data.roadmap.items.length, 1);
    assert.equal(initRm.data.roadmap.items[0].item_type, 'diagnostic_test');

    // Nộp bài Chẩn đoán: CH1 & CH2 đúng 100% (mastered), CH3 sai cả 2 câu (lost_foundation), CH4 đúng 1/2 (uncertain), CH5 sai cả 2 (lost_foundation)
    const diagSubmit = await requestJson(baseUrl, '/api/diagnostic/submit', {
      method: 'POST',
      cookie: c2,
      body: {
        mode: 'diagnostic',
        answers: {
          'EX-DIAG-01': 'A',
          'EX-DIAG-02': 'A', // CH1: 100% -> mastered
          'EX-DIAG-03': 'A',
          'EX-DIAG-04': 'A', // CH2: 100% -> mastered
          'EX-DIAG-05': 'B', // CH3: sai (bẫy Lapse quên kiểm tra θ ∈ W)
          'EX-DIAG-06': 'B', // CH3: sai (bẫy Lapse dim P_2[x] = 2) -> CH3: 0% lost_foundation!
          'EX-DIAG-07': 'A', // CH4: đúng
          'EX-DIAG-08': 'B', // CH4: sai -> 50% uncertain
          'EX-DIAG-09': 'B', // CH5: sai (bẫy Mistake chiếu chưa trực giao)
          'EX-DIAG-10': 'B', // CH5: sai (bẫy Slip quên chia 2 hệ số chéo) -> 0% lost_foundation!
        },
      },
    });
    assert.equal(diagSubmit.status, 200);
    assert.equal(diagSubmit.data.score, 5);
    assert.equal(diagSubmit.data.chapterBreakdown.CH1.status, 'mastered');
    assert.equal(diagSubmit.data.chapterBreakdown.CH2.status, 'mastered');
    assert.equal(diagSubmit.data.chapterBreakdown.CH3.status, 'lost_foundation');
    assert.ok(diagSubmit.data.regeneratedRoadmap, 'Phải tự động sinh lộ trình khắc phục 14 ngày');

    const newItems = diagSubmit.data.regeneratedRoadmap.items;
    assert.ok(newItems.length >= 10);
    // CH1 & CH2 đã vững nên phải được gắn mastery_tag = 'mastered' (rút gọn 8 phút)
    const masteredTasks = newItems.filter((i) => i.mastery_tag === 'mastered');
    assert.equal(masteredTasks.length, 2);
    // CH3 mất gốc phải được xếp lên đầu lộ trình khắc phục (Ngày 2)
    const day2Task = newItems.find((i) => i.day_number === 2);
    assert.equal(day2Task.chapter_id, 'CH3', 'Không gian Véc-tơ mất gốc được ưu tiên ngay Ngày 2');

    // Nộp bài Kiểm tra Đối chiếu Ngày 14 (cải thiện lên 9/10)
    const cmpSubmit = await requestJson(baseUrl, '/api/diagnostic/submit', {
      method: 'POST',
      cookie: c2,
      body: {
        mode: 'final_comparison',
        answers: {
          'EX-DIAG-01': 'A',
          'EX-DIAG-02': 'A',
          'EX-DIAG-03': 'A',
          'EX-DIAG-04': 'A',
          'EX-DIAG-05': 'A',
          'EX-DIAG-06': 'A',
          'EX-DIAG-07': 'A',
          'EX-DIAG-08': 'A',
          'EX-DIAG-09': 'A',
          'EX-DIAG-10': 'B',
        },
      },
    });
    assert.equal(cmpSubmit.status, 200);
    assert.equal(cmpSubmit.data.comparisonDelta.beforeScore, 5);
    assert.equal(cmpSubmit.data.comparisonDelta.afterScore, 9);
    assert.equal(cmpSubmit.data.comparisonDelta.scoreGain, 4);
    assert.equal(cmpSubmit.data.comparisonDelta.chapters.CH3.gainPct, 100);
  });

  await t.test('5. Group 3: Long-term retention (5–15m), no heavy exam tasks & Instant Search', async () => {
    const reg3 = await requestJson(baseUrl, '/api/auth/register', {
      method: 'POST',
      body: {
        username: 'test_g3_passed',
        email: 'g3@sis.hust.edu.vn',
        password: 'password123',
        fullName: 'Hoàng Minh Đức',
        learnerGroup: 3,
        courseCode: 'MI1144',
        majorName: 'CNTT Việt - Nhật',
        learningGoal: 'Duy trì kiến thức cho AI',
      },
    });
    assert.equal(reg3.status, 201);
    const rm3 = await requestJson(baseUrl, '/api/roadmap', { cookie: reg3.cookie });
    assert.equal(rm3.data.roadmap.mode, 'long_term_retention_5_15m');
    assert.ok(
      rm3.data.roadmap.items.every((i) => i.item_type !== 'stage_test' && i.item_type !== 'diagnostic_test' && i.estimated_minutes <= 15),
      'Nhóm 3 không bị giao bài kiểm tra tính toán nặng và mỗi phiên ≤ 15 phút'
    );

    const searchRes = await requestJson(baseUrl, '/api/search?q=Sylvester', { cookie: reg3.cookie });
    assert.equal(searchRes.status, 200);
    assert.ok(searchRes.data.topics.length >= 1);
    assert.ok(searchRes.data.flashcards.length >= 1);
  });

  await t.test('6 & 7. Spaced Repetition 1–3–7, Anti-Violation Solution Lock & Session Persistence across Logout/Login', async () => {
    // Đăng nhập tài khoản mẫu sv_nhom1
    const login1 = await requestJson(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { identifier: 'sv_nhom1', password: '123456' },
    });
    assert.equal(login1.status, 200);
    const cookie = login1.cookie;

    // Kiểm tra bài tập ẩn đáp án trước khi thử
    const exList = await requestJson(baseUrl, '/api/exercises?chapter=CH2', { cookie });
    const targetEx = exList.data.exercises.find((e) => e.id === 'EX-PRAC-CH2-SIGNGRID');
    assert.equal(targetEx.solution_unlocked, false);
    assert.equal(targetEx.full_solution_markdown, null);

    // Đòi mở đáp án ngay không tự thử -> bị chặn 403 & ghi lỗi Violation
    const peekAttempt = await requestJson(baseUrl, '/api/exercises/EX-PRAC-CH2-SIGNGRID/attempt', {
      method: 'POST',
      cookie,
      body: { forceRevealWithoutAttempt: true },
    });
    assert.equal(peekAttempt.status, 403);
    assert.equal(peekAttempt.data.violationDetected, true);

    // Nộp lượt tự giải thật -> mở khóa lời giải đầy đủ
    const realAttempt = await requestJson(baseUrl, '/api/exercises/EX-PRAC-CH2-SIGNGRID/attempt', {
      method: 'POST',
      cookie,
      body: { selectedAnswer: 'A', hintsUsed: 2, timeSpentSeconds: 25 },
    });
    assert.equal(realAttempt.status, 200);
    assert.equal(realAttempt.data.isCorrect, true);
    assert.ok(realAttempt.data.fullSolutionMarkdown.includes('A_{23}'));

    // Kiểm tra nhịp ôn 1–3–7: good -> +1 -> +3 -> +7; forgot -> reset về +1
    const step1 = await requestJson(baseUrl, '/api/flashcards/FC-CH5-01/review', {
      method: 'POST',
      cookie,
      body: { memoryLevel: 'good' },
    });
    assert.equal(step1.data.review.nextIntervalDays, 1);

    const step2 = await requestJson(baseUrl, '/api/flashcards/FC-CH5-01/review', {
      method: 'POST',
      cookie,
      body: { memoryLevel: 'good' },
    });
    assert.equal(step2.data.review.nextIntervalDays, 3);

    const step3 = await requestJson(baseUrl, '/api/flashcards/FC-CH5-01/review', {
      method: 'POST',
      cookie,
      body: { memoryLevel: 'good' },
    });
    assert.equal(step3.data.review.nextIntervalDays, 7);

    const resetStep = await requestJson(baseUrl, '/api/flashcards/FC-CH5-01/review', {
      method: 'POST',
      cookie,
      body: { memoryLevel: 'forgot' },
    });
    assert.equal(resetStep.data.review.nextIntervalDays, 1);

    // Ghi nhận tiến độ hiện tại rồi Đăng xuất & Đăng nhập lại
    const dashBefore = await requestJson(baseUrl, '/api/dashboard', { cookie });
    const logoutRes = await requestJson(baseUrl, '/api/auth/logout', { method: 'POST', cookie });
    assert.equal(logoutRes.status, 200);

    const afterLogoutMe = await requestJson(baseUrl, '/api/auth/me', { cookie });
    assert.equal(afterLogoutMe.status, 401);

    const relogin = await requestJson(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { identifier: 'sv_nhom1', password: '123456' },
    });
    assert.equal(relogin.status, 200);
    const dashAfter = await requestJson(baseUrl, '/api/dashboard', { cookie: relogin.cookie });
    assert.equal(dashAfter.data.stats.completedItems, dashBefore.data.stats.completedItems);
    assert.equal(dashAfter.data.stats.totalRetrievals, dashBefore.data.stats.totalRetrievals);

    // Sinh viên không được phép truy cập API Admin
    const forbiddenAdmin = await requestJson(baseUrl, '/api/admin/overview', { cookie: relogin.cookie });
    assert.equal(forbiddenAdmin.status, 403);
  });

  await t.test('9. Admin Role: Overview analytics, verifying MI1141Q syllabus & adding academic content', async () => {
    const adminLogin = await requestJson(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { identifier: 'admin', password: 'admin123' },
    });
    assert.equal(adminLogin.status, 200);
    const admCookie = adminLogin.cookie;

    const overview = await requestJson(baseUrl, '/api/admin/overview', { cookie: admCookie });
    assert.equal(overview.status, 200);
    assert.ok(overview.data.students.length >= 4);

    // Admin xác minh đề cương MI1141Q
    const verifyRes = await requestJson(baseUrl, '/api/admin/courses/MI1141Q', {
      method: 'PUT',
      cookie: admCookie,
      body: {
        verification_status: 'verified',
        verification_note: 'Đã đối chiếu đề cương ELITECH K71 Khoa Toán – Tin ban hành.',
      },
    });
    assert.equal(verifyRes.status, 200);
    assert.equal(verifyRes.data.course.verification_status, 'verified');

    const addFc = await requestJson(baseUrl, '/api/admin/flashcards', {
      method: 'POST',
      cookie: admCookie,
      body: {
        topic_id: 'T4_EIGEN_DIAG',
        front_prompt: 'Liên hệ giữa vết $\\operatorname{tr}(A)$ và các trị riêng của ma trận $A$?',
        back_answer: '$$\\operatorname{tr}(A) = \\sum_{i=1}^n \\lambda_i$$',
        source_ref: 'Bài giảng Đại số TS. Bùi Xuân Diệu – Ch.4',
      },
    });
    assert.equal(addFc.status, 201);
  });
});
