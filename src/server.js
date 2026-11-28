'use strict';

const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { openDatabase, getDb } = require('./db/schema');
const { seedDatabase } = require('./db/seed');
const { hashPassword, verifyPassword, createSession, getAuthenticatedUser } = require('./auth');
const {
  generateRoadmapForUser,
  recordFlashcardReview,
  evaluateExerciseSubmission,
} = require('./engine/roadmap-engine');

const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const KATEX_DIST_DIR = path.join(__dirname, '..', 'node_modules', 'katex', 'dist');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
};

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 262144) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(Object.assign(new Error('Dữ liệu gửi lên vượt quá giới hạn cho phép'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(Object.assign(new Error('JSON đầu vào không hợp lệ'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

function serveStaticFile(res, baseDir, relPath) {
  const safeRel = path.normalize(relPath).replace(/^(\.\.(\/|\\|$))+/, '');
  const fullPath = path.resolve(baseDir, safeRel);
  const resolvedBase = path.resolve(baseDir);
  if (!fullPath.startsWith(resolvedBase)) {
    sendJson(res, 403, { error: 'Truy cập bị từ chối' });
    return;
  }

  let target = fullPath;
  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
    target = path.join(target, 'index.html');
  }
  if (!fs.existsSync(target)) {
    // SPA fallback cho các đường dẫn trang con nếu không phải file tĩnh hoặc API
    if (!path.extname(safeRel)) {
      const indexFile = path.join(PUBLIC_DIR, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        fs.createReadStream(indexFile).pipe(res);
        return;
      }
    }
    sendJson(res, 404, { error: 'Không tìm thấy tài nguyên' });
    return;
  }

  const ext = path.extname(target).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const cacheControl = ext === '.woff2' || ext === '.woff' || ext === '.ttf' ? 'public, max-age=86400' : 'no-cache';
  res.writeHead(200, { 'Content-Type': contentType, 'Cache-Control': cacheControl });
  fs.createReadStream(target).pipe(res);
}

function buildSessionCookie(token, maxAgeSeconds = 14 * 86400) {
  return `hust_alg_session=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}`;
}

function getActiveRoadmapBundle(db, user) {
  let roadmap = db.prepare('SELECT * FROM roadmaps WHERE user_id = ? AND is_active = 1 ORDER BY id DESC LIMIT 1').get(user.id);
  if (!roadmap) {
    generateRoadmapForUser(db, user.id);
    roadmap = db.prepare('SELECT * FROM roadmaps WHERE user_id = ? AND is_active = 1 ORDER BY id DESC LIMIT 1').get(user.id);
  }
  const items = db
    .prepare(
      `SELECT ri.*, t.title AS topic_title, ch.title AS chapter_title
       FROM roadmap_items ri
       LEFT JOIN topics t ON t.id = ri.topic_id
       LEFT JOIN chapters ch ON ch.id = ri.chapter_id
       WHERE ri.roadmap_id = ?
       ORDER BY ri.day_number ASC, ri.order_index ASC`
    )
    .all(roadmap.id);

  return {
    ...roadmap,
    diagnostic_summary: JSON.parse(roadmap.diagnostic_summary_json || '{}'),
    items,
  };
}

function createAppHandler(db) {
  return async function handleRequest(req, res) {
    try {
      const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
      const pathname = urlObj.pathname;
      const method = req.method || 'GET';

      // Phục vụ KaTeX cục bộ (không phụ thuộc mạng ngoài)
      if (pathname.startsWith('/vendor/katex/')) {
        const sub = pathname.slice('/vendor/katex/'.length);
        return serveStaticFile(res, KATEX_DIST_DIR, sub);
      }

      if (!pathname.startsWith('/api/')) {
        const rel = pathname === '/' ? 'index.html' : pathname.slice(1);
        return serveStaticFile(res, PUBLIC_DIR, rel);
      }

      // ================= PUBLIC METADATA API =================
      if (method === 'GET' && pathname === '/api/meta') {
        const courses = db
          .prepare('SELECT * FROM courses ORDER BY code ASC')
          .all()
          .map((c) => ({
            ...c,
            target_majors: JSON.parse(c.target_majors_json || '[]'),
          }));
        const mappings = db.prepare('SELECT * FROM course_chapter_mappings').all();
        const sources = db.prepare('SELECT * FROM sources ORDER BY id ASC').all();
        const chapters = db
          .prepare('SELECT id, chapter_number, title, summary FROM chapters ORDER BY chapter_number ASC')
          .all();

        return sendJson(res, 200, {
          courses,
          mappings,
          sources,
          chapters,
          demoAccounts: [
            { username: 'sv_nhom1', label: 'Nhóm 1 · Năm nhất MI1141 (CNTT IT1)', group: 1, course: 'MI1141' },
            { username: 'sv_kinhte', label: 'Nhóm 1 · Năm nhất MI1143 (Kinh tế SEM)', group: 1, course: 'MI1143' },
            { username: 'sv_nhom2', label: 'Nhóm 2 · Học cải thiện MI1142 (Hóa CH1)', group: 2, course: 'MI1142' },
            { username: 'sv_nhom3', label: 'Nhóm 3 · Đã PASS MI1141 (Tự động hóa EE2)', group: 3, course: 'MI1141' },
            { username: 'admin', label: 'Quản trị viên · Khoa Toán - Tin (Admin)', role: 'admin', course: 'MI1141' },
          ],
        });
      }

      // ================= AUTHENTICATION APIs =================
      if (method === 'POST' && pathname === '/api/auth/register') {
        const body = await readJsonBody(req);
        const username = String(body.username || '').trim().toLowerCase();
        const email = String(body.email || '').trim().toLowerCase();
        const password = String(body.password || '');
        const fullName = String(body.fullName || '').trim();
        const studentCode = String(body.studentCode || '').trim();
        const learnerGroup = Number(body.learnerGroup || 1);
        const majorGroup = String(body.majorGroup || 'Nhóm ngành 1').trim();
        const majorName = String(body.majorName || 'Khoa học máy tính (IT1 – SoICT)').trim();
        const courseCode = String(body.courseCode || 'MI1141').trim().toUpperCase();
        const learningGoal = String(body.learningGoal || 'Hoàn thành tốt học phần Đại số tại HUST').trim();
        const selfLevel = String(body.selfLevel || 'beginner').trim();

        if (!username || username.length < 3 || !/^[a-z0-9_.-]+$/.test(username)) {
          return sendJson(res, 400, { error: 'Tên đăng nhập tối thiểu 3 ký tự (a-z, 0-9, _, ., -).' });
        }
        if (!email || !email.includes('@')) {
          return sendJson(res, 400, { error: 'Email không hợp lệ.' });
        }
        if (password.length < 6) {
          return sendJson(res, 400, { error: 'Mật khẩu tối thiểu 6 ký tự.' });
        }
        if (!fullName) {
          return sendJson(res, 400, { error: 'Vui lòng nhập họ và tên sinh viên.' });
        }
        if (![1, 2, 3].includes(learnerGroup)) {
          return sendJson(res, 400, { error: 'Nhóm đối tượng phải thuộc 1, 2 hoặc 3.' });
        }
        const courseExists = db.prepare('SELECT code FROM courses WHERE code = ?').get(courseCode);
        if (!courseExists) {
          return sendJson(res, 400, { error: `Mã học phần ${courseCode} không tồn tại trong hệ thống.` });
        }
        const dup = db.prepare('SELECT id FROM users WHERE username = ? OR email = ?').get(username, email);
        if (dup) {
          return sendJson(res, 409, { error: 'Tên đăng nhập hoặc email đã được đăng ký.' });
        }

        const ins = db
          .prepare(
            `INSERT INTO users (
              username, email, password_hash, full_name, student_code, role,
              learner_group, major_group, major_name, course_code,
              learning_goal, self_level, onboarding_completed, diagnostic_completed, current_day
            ) VALUES (?, ?, ?, ?, ?, 'student', ?, ?, ?, ?, ?, ?, 1, 0, 1)`
          )
          .run(
            username,
            email,
            hashPassword(password),
            fullName,
            studentCode,
            learnerGroup,
            majorGroup,
            majorName,
            courseCode,
            learningGoal,
            selfLevel
          );

        const userId = Number(ins.lastInsertRowid);
        generateRoadmapForUser(db, userId);
        const token = createSession(db, userId);
        const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
        delete user.password_hash;

        return sendJson(res, 201, { user, token }, { 'Set-Cookie': buildSessionCookie(token) });
      }

      if (method === 'POST' && pathname === '/api/auth/login') {
        const body = await readJsonBody(req);
        const identifier = String(body.identifier || body.username || '').trim().toLowerCase();
        const password = String(body.password || '');

        if (!identifier || !password) {
          return sendJson(res, 400, { error: 'Vui lòng nhập tài khoản và mật khẩu.' });
        }

        const user = db
          .prepare('SELECT * FROM users WHERE LOWER(username) = ? OR LOWER(email) = ?')
          .get(identifier, identifier);

        if (!user || !verifyPassword(password, user.password_hash)) {
          return sendJson(res, 401, { error: 'Tài khoản hoặc mật khẩu không chính xác.' });
        }

        const token = createSession(db, user.id);
        delete user.password_hash;
        return sendJson(res, 200, { user, token }, { 'Set-Cookie': buildSessionCookie(token) });
      }

      if (method === 'POST' && pathname === '/api/auth/logout') {
        const user = getAuthenticatedUser(db, req);
        if (user && user.session_token) {
          db.prepare('DELETE FROM sessions WHERE token = ?').run(user.session_token);
        }
        return sendJson(res, 200, { ok: true }, { 'Set-Cookie': buildSessionCookie('', 0) });
      }

      // ================= PROTECTED ROUTES =================
      const user = getAuthenticatedUser(db, req);
      if (!user) {
        return sendJson(res, 401, { error: 'Phiên đăng nhập hết hạn hoặc chưa đăng nhập.' });
      }

      if (method === 'GET' && pathname === '/api/auth/me') {
        return sendJson(res, 200, { user });
      }

      // Thiết lập / Cấu hình lại Lộ trình cá nhân hóa
      if (method === 'POST' && pathname === '/api/onboarding') {
        const body = await readJsonBody(req);
        const learnerGroup = Number(body.learnerGroup || user.learner_group);
        const courseCode = String(body.courseCode || user.course_code).trim().toUpperCase();
        const majorGroup = String(body.majorGroup || user.major_group).trim();
        const majorName = String(body.majorName || user.major_name).trim();
        const learningGoal = String(body.learningGoal || user.learning_goal).trim();
        const selfLevel = String(body.selfLevel || user.self_level).trim();

        if (![1, 2, 3].includes(learnerGroup)) {
          return sendJson(res, 400, { error: 'Nhóm đối tượng không hợp lệ.' });
        }
        const course = db.prepare('SELECT * FROM courses WHERE code = ?').get(courseCode);
        if (!course) {
          return sendJson(res, 400, { error: 'Mã học phần không tồn tại.' });
        }

        // Nếu Nhóm 2 đã từng có bài Diagnostic thì lấy lại kết quả chẩn đoán gần nhất trừ khi người học chọn resetDiagnostic
        let diagBreakdown = null;
        let diagDone = 0;
        if (learnerGroup === 2 && !body.resetDiagnostic) {
          const lastDiag = db
            .prepare("SELECT chapter_breakdown_json FROM test_attempts WHERE user_id = ? AND test_type = 'diagnostic' ORDER BY id DESC LIMIT 1")
            .get(user.id);
          if (lastDiag) {
            diagBreakdown = JSON.parse(lastDiag.chapter_breakdown_json || '{}');
            diagDone = 1;
          }
        }

        db.prepare(
          `UPDATE users
           SET learner_group = ?, major_group = ?, major_name = ?, course_code = ?,
               learning_goal = ?, self_level = ?, onboarding_completed = 1,
               diagnostic_completed = ?, current_day = 1
           WHERE id = ?`
        ).run(learnerGroup, majorGroup, majorName, courseCode, learningGoal, selfLevel, diagDone, user.id);

        generateRoadmapForUser(db, user.id, diagBreakdown);
        const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
        delete updatedUser.password_hash;
        const roadmap = getActiveRoadmapBundle(db, updatedUser);

        return sendJson(res, 200, { user: updatedUser, roadmap });
      }

      // Dashboard cá nhân tổng hợp
      if (method === 'GET' && pathname === '/api/dashboard') {
        const course = db.prepare('SELECT * FROM courses WHERE code = ?').get(user.course_code);
        const roadmap = getActiveRoadmapBundle(db, user);
        const totalItems = roadmap.items.length;
        const completedItems = roadmap.items.filter((i) => i.completed).length;
        const progressPercent = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

        const todayItems = roadmap.items.filter((i) => i.day_number === user.current_day);
        const nextPendingItems = roadmap.items.filter((i) => !i.completed).slice(0, 4);

        const dueFlashcards = db
          .prepare(
            `SELECT fc.*, fr.memory_level, fr.interval_step, fr.successful_retrievals, fr.total_reviews, fr.next_review_day, fr.next_review_date
             FROM flashcards fc
             LEFT JOIN flashcard_reviews fr ON fr.flashcard_id = fc.id AND fr.user_id = ?
             WHERE COALESCE(fr.next_review_day, 1) <= ?
             ORDER BY CASE COALESCE(fr.memory_level, 'new') WHEN 'forgot' THEN 0 WHEN 'new' THEN 1 WHEN 'partial' THEN 2 ELSE 3 END, fc.id ASC`
          )
          .all(user.id, user.current_day);

        const errorLogs = db
          .prepare(
            `SELECT el.*, ch.title AS chapter_title, t.title AS topic_title
             FROM error_logs el
             LEFT JOIN chapters ch ON ch.id = el.chapter_id
             LEFT JOIN topics t ON t.id = el.topic_id
             WHERE el.user_id = ?
             ORDER BY el.resolved ASC, el.id DESC
             LIMIT 20`
          )
          .all(user.id);

        const reasonCounts = { lapse: 0, slip: 0, mistake: 0, violation: 0 };
        const allUserErrors = db
          .prepare('SELECT reason_type, COUNT(*) AS cnt FROM error_logs WHERE user_id = ? GROUP BY reason_type')
          .all(user.id);
        for (const r of allUserErrors) {
          if (reasonCounts[r.reason_type] !== undefined) reasonCounts[r.reason_type] = r.cnt;
        }

        // Xác định các chương/chủ đề còn yếu dựa trên lỗi sai + chẩn đoán
        const weakChaptersMap = {};
        if (roadmap.diagnostic_summary && Array.isArray(roadmap.diagnostic_summary.chapters)) {
          for (const ch of roadmap.diagnostic_summary.chapters) {
            if (ch.status !== 'mastered') {
              weakChaptersMap[ch.chId] = { chapterId: ch.chId, status: ch.status, pct: ch.pct, errorCount: 0 };
            }
          }
        }
        const errByCh = db
          .prepare('SELECT chapter_id, COUNT(*) AS cnt FROM error_logs WHERE user_id = ? AND resolved = 0 GROUP BY chapter_id')
          .all(user.id);
        for (const e of errByCh) {
          if (!e.chapter_id) continue;
          if (!weakChaptersMap[e.chapter_id]) {
            weakChaptersMap[e.chapter_id] = { chapterId: e.chapter_id, status: 'uncertain', pct: null, errorCount: e.cnt };
          } else {
            weakChaptersMap[e.chapter_id].errorCount = e.cnt;
          }
        }
        const chaptersMeta = Object.fromEntries(
          db.prepare('SELECT id, title FROM chapters').all().map((c) => [c.id, c.title])
        );
        const weakChapters = Object.values(weakChaptersMap).map((w) => ({
          ...w,
          chapterTitle: chaptersMeta[w.chapterId] || w.chapterId,
        }));

        const testHistory = db
          .prepare('SELECT * FROM test_attempts WHERE user_id = ? ORDER BY id DESC LIMIT 10')
          .all(user.id)
          .map((t) => ({
            ...t,
            chapter_breakdown: JSON.parse(t.chapter_breakdown_json || '{}'),
            reason_breakdown: JSON.parse(t.reason_breakdown_json || '{}'),
            comparison_delta: JSON.parse(t.comparison_delta_json || '{}'),
          }));

        const reviewStats = db
          .prepare(
            `SELECT
               COUNT(*) AS totalTracked,
               SUM(CASE WHEN memory_level = 'good' THEN 1 ELSE 0 END) AS masteredCards,
               SUM(successful_retrievals) AS totalRetrievals
             FROM flashcard_reviews
             WHERE user_id = ?`
          )
          .get(user.id);

        return sendJson(res, 200, {
          user,
          course: {
            ...course,
            target_majors: JSON.parse(course.target_majors_json || '[]'),
          },
          roadmap,
          stats: {
            totalItems,
            completedItems,
            progressPercent,
            currentDay: user.current_day,
            remainingDays: Math.max(0, roadmap.total_days - user.current_day),
            streakDays: user.streak_days,
            dueFlashcardCount: dueFlashcards.length,
            masteredCards: reviewStats.masteredCards || 0,
            totalRetrievals: reviewStats.totalRetrievals || 0,
          },
          todayItems: todayItems.length > 0 ? todayItems : nextPendingItems,
          dueFlashcards: dueFlashcards.slice(0, 8),
          weakChapters,
          reasonCounts,
          errorLogs,
          testHistory,
        });
      }

      if (method === 'GET' && pathname === '/api/roadmap') {
        const roadmap = getActiveRoadmapBundle(db, user);
        return sendJson(res, 200, { roadmap, currentDay: user.current_day });
      }

      const toggleMatch = pathname.match(/^\/api\/roadmap\/items\/(\d+)\/toggle$/);
      if (method === 'POST' && toggleMatch) {
        const itemId = Number(toggleMatch[1]);
        const body = await readJsonBody(req);
        const item = db
          .prepare(
            `SELECT ri.* FROM roadmap_items ri
             JOIN roadmaps r ON r.id = ri.roadmap_id
             WHERE ri.id = ? AND r.user_id = ?`
          )
          .get(itemId, user.id);

        if (!item) {
          return sendJson(res, 404, { error: 'Không tìm thấy nhiệm vụ trong lộ trình.' });
        }

        const nextCompleted = body.completed !== undefined ? (body.completed ? 1 : 0) : item.completed ? 0 : 1;

        // Kiểm tra Cổng Flashcard (Retrieval Gate) cho Nhóm 1 & Nhóm 2
        if (nextCompleted === 1 && item.requires_flashcard_gate && !item.flashcard_gate_passed && item.item_type !== 'flashcard_gate') {
          return sendJson(res, 409, {
            gateLocked: true,
            chapterId: item.chapter_id,
            error: 'Cổng Truy xuất chủ động đang khóa: Hãy hoàn thành ít nhất 1 thẻ Flashcard của chương này trước khi đánh dấu xong bài học!',
          });
        }

        db.prepare(
          `UPDATE roadmap_items
           SET completed = ?, completed_at = CASE WHEN ? = 1 THEN datetime('now') ELSE NULL END
           WHERE id = ?`
        ).run(nextCompleted, nextCompleted, itemId);

        const roadmap = getActiveRoadmapBundle(db, user);
        return sendJson(res, 200, { ok: true, itemId, completed: nextCompleted, roadmap });
      }

      if (method === 'POST' && pathname === '/api/roadmap/advance-day') {
        const body = await readJsonBody(req);
        const targetDay = Math.max(1, Math.min(14, Number(body.day || user.current_day + 1)));
        db.prepare('UPDATE users SET current_day = ?, streak_days = streak_days + 1 WHERE id = ?').run(targetDay, user.id);
        const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
        delete updatedUser.password_hash;
        return sendJson(res, 200, { user: updatedUser, currentDay: targetDay });
      }

      // Nội dung học thuật, Tờ công thức 1 trang, Checklist, Mind Map & Nguồn tham khảo
      if (method === 'GET' && pathname === '/api/content') {
        const courseCode = urlObj.searchParams.get('course') || user.course_code;
        const course = db.prepare('SELECT * FROM courses WHERE code = ?').get(courseCode) ||
          db.prepare('SELECT * FROM courses WHERE code = ?').get(user.course_code);

        const mappings = db
          .prepare('SELECT * FROM course_chapter_mappings WHERE course_code = ?')
          .all(course.code);
        const mapByCh = Object.fromEntries(mappings.map((m) => [m.chapter_id, m]));

        const sourcesById = Object.fromEntries(
          db.prepare('SELECT * FROM sources').all().map((s) => [s.id, s])
        );

        const chapters = db
          .prepare('SELECT * FROM chapters ORDER BY chapter_number ASC')
          .all()
          .map((ch) => ({
            ...ch,
            mindmap: JSON.parse(ch.mindmap_json || '{}'),
            downstream_courses: JSON.parse(ch.downstream_courses_json || '[]'),
            course_mapping: mapByCh[ch.id] || { included: 1, depth_level: 'standard', scope_note: '', weight_percent: 20 },
            source: sourcesById[ch.source_id] || null,
          }));

        const topics = db
          .prepare('SELECT * FROM topics ORDER BY order_index ASC')
          .all()
          .map((t) => {
            const chMap = mapByCh[t.chapter_id] || { depth_level: 'full' };
            const isCompactedForCourse = Boolean(t.is_abstract_structure && chMap.depth_level === 'light');
            return {
              ...t,
              condition_checklist: JSON.parse(t.condition_checklist_json || '[]'),
              source: sourcesById[t.source_id] || null,
              course_depth: chMap.depth_level,
              is_compacted_for_course: isCompactedForCourse,
            };
          });

        return sendJson(res, 200, {
          course: { ...course, target_majors: JSON.parse(course.target_majors_json || '[]') },
          chapters,
          topics,
          sources: Object.values(sourcesById),
        });
      }

      // Tra cứu tức thì (Instant Search cho Nhóm 3 & toàn hệ thống)
      if (method === 'GET' && pathname === '/api/search') {
        const q = String(urlObj.searchParams.get('q') || '').trim().toLowerCase();
        if (!q) return sendJson(res, 200, { topics: [], flashcards: [] });
        const pattern = `%${q}%`;
        const topics = db
          .prepare(
            `SELECT id, chapter_id, title, formula_sheet_markdown, specialized_application_markdown, source_ref
             FROM topics
             WHERE LOWER(title) LIKE ? OR LOWER(theory_markdown) LIKE ? OR LOWER(formula_sheet_markdown) LIKE ? OR LOWER(specialized_application_markdown) LIKE ?
             LIMIT 10`
          )
          .all(pattern, pattern, pattern, pattern);
        const flashcards = db
          .prepare(
            `SELECT id, chapter_id, topic_id, front_prompt, back_answer, card_type, source_ref
             FROM flashcards
             WHERE LOWER(front_prompt) LIKE ? OR LOWER(back_answer) LIKE ?
             LIMIT 10`
          )
          .all(pattern, pattern);

        return sendJson(res, 200, { topics, flashcards });
      }

      // Hệ thống Flashcard & Lịch ôn 1–3–7
      if (method === 'GET' && pathname === '/api/flashcards') {
        const chapterId = urlObj.searchParams.get('chapter') || '';
        const dueOnly = urlObj.searchParams.get('dueOnly') === '1';

        let sql = `
          SELECT fc.*,
                 COALESCE(fr.memory_level, 'new') AS memory_level,
                 COALESCE(fr.interval_step, 0) AS interval_step,
                 COALESCE(fr.successful_retrievals, 0) AS successful_retrievals,
                 COALESCE(fr.total_reviews, 0) AS total_reviews,
                 COALESCE(fr.next_review_day, 1) AS next_review_day,
                 fr.next_review_date,
                 fr.last_reviewed_at
          FROM flashcards fc
          LEFT JOIN flashcard_reviews fr ON fr.flashcard_id = fc.id AND fr.user_id = ?
          WHERE 1 = 1
        `;
        const params = [user.id];
        if (chapterId) {
          sql += ' AND fc.chapter_id = ?';
          params.push(chapterId);
        }
        if (dueOnly) {
          sql += ' AND COALESCE(fr.next_review_day, 1) <= ?';
          params.push(user.current_day);
        }
        sql += ' ORDER BY COALESCE(fr.next_review_day, 1) ASC, fc.id ASC';

        const cards = db.prepare(sql).all(...params);
        return sendJson(res, 200, { cards, currentDay: user.current_day });
      }

      const fcReviewMatch = pathname.match(/^\/api\/flashcards\/([^/]+)\/review$/);
      if (method === 'POST' && fcReviewMatch) {
        const cardId = decodeURIComponent(fcReviewMatch[1]);
        const body = await readJsonBody(req);
        const card = db.prepare('SELECT id FROM flashcards WHERE id = ?').get(cardId);
        if (!card) return sendJson(res, 404, { error: 'Không tìm thấy thẻ Flashcard.' });

        const result = recordFlashcardReview(db, user.id, cardId, body.memoryLevel, user.current_day);
        return sendJson(res, 200, { ok: true, review: result });
      }

      // Hệ thống Bài tập tương tác & Gợi ý bậc thang 3 cấp (ẩn đáp án trước khi thử!)
      if (method === 'GET' && pathname === '/api/exercises') {
        const exType = urlObj.searchParams.get('type') || '';
        const chapterId = urlObj.searchParams.get('chapter') || '';
        let sql = 'SELECT * FROM exercises WHERE 1 = 1';
        const params = [];
        if (exType) {
          sql += ' AND exercise_type = ?';
          params.push(exType);
        }
        if (chapterId) {
          sql += ' AND chapter_id = ?';
          params.push(chapterId);
        }
        sql += ' ORDER BY id ASC';

        const attemptedIds = new Set(
          db
            .prepare('SELECT DISTINCT exercise_id FROM exercise_attempts WHERE user_id = ? AND solution_unlocked = 1')
            .all(user.id)
            .map((r) => r.exercise_id)
        );

        const list = db.prepare(sql).all(...params).map((ex) => {
          const unlocked = attemptedIds.has(ex.id);
          return {
            id: ex.id,
            topic_id: ex.topic_id,
            chapter_id: ex.chapter_id,
            course_tags: JSON.parse(ex.course_tags_json || '[]'),
            exercise_type: ex.exercise_type,
            question_markdown: ex.question_markdown,
            options: JSON.parse(ex.options_json || '[]'),
            hint_1_direction: ex.hint_1_direction,
            hint_2_method: ex.hint_2_method,
            hint_3_steps: ex.hint_3_steps,
            requires_sign_grid: ex.requires_sign_grid,
            source_ref: ex.source_ref,
            solution_unlocked: unlocked,
            // Chỉ trả lời giải đầy đủ nếu sinh viên ĐÃ hoàn thành lượt tự giải!
            correct_answer: unlocked ? ex.correct_answer : null,
            full_solution_markdown: unlocked ? ex.full_solution_markdown : null,
          };
        });

        return sendJson(res, 200, { exercises: list });
      }

      const exAttemptMatch = pathname.match(/^\/api\/exercises\/([^/]+)\/attempt$/);
      if (method === 'POST' && exAttemptMatch) {
        const exId = decodeURIComponent(exAttemptMatch[1]);
        const body = await readJsonBody(req);
        const ex = db.prepare('SELECT * FROM exercises WHERE id = ?').get(exId);
        if (!ex) return sendJson(res, 404, { error: 'Không tìm thấy bài tập.' });

        if (!body.forceRevealWithoutAttempt && !body.selectedAnswer) {
          return sendJson(res, 400, { error: 'Vui lòng chọn câu trả lời thử của bạn trước khi kiểm tra!' });
        }

        const evaluation = evaluateExerciseSubmission(db, user.id, ex, body);
        return sendJson(res, evaluation.violationDetected ? 403 : 200, evaluation);
      }

      // Chấm điểm Diagnostic Test (Đầu vào Nhóm 2) & Bài Kiểm tra Đối chiếu / Cuối chặng
      if (method === 'POST' && pathname === '/api/diagnostic/submit') {
        const body = await readJsonBody(req);
        const answers = body.answers || {};
        const mode = String(body.mode || 'diagnostic'); // 'diagnostic' | 'final_comparison' | 'stage_quiz'

        const diagQuestions = db
          .prepare("SELECT * FROM exercises WHERE exercise_type = 'diagnostic' ORDER BY id ASC")
          .all();

        let score = 0;
        const chapterBreakdown = {};
        const reasonBreakdown = { lapse: 0, slip: 0, mistake: 0, violation: 0 };
        const detailedResults = [];

        for (const q of diagQuestions) {
          if (!chapterBreakdown[q.chapter_id]) {
            chapterBreakdown[q.chapter_id] = { correct: 0, total: 0, pct: 0 };
          }
          chapterBreakdown[q.chapter_id].total += 1;

          const picked = String(answers[q.id] || '').trim().toUpperCase();
          const isCorrect = picked === q.correct_answer;
          const trapMap = JSON.parse(q.error_trap_map_json || '{}');

          let errorDetail = null;
          if (isCorrect) {
            score += 1;
            chapterBreakdown[q.chapter_id].correct += 1;
          } else {
            if (!picked) {
              errorDetail = {
                reason: 'violation',
                label: 'Bỏ trống câu hỏi không thử suy luận',
                cause: 'Bỏ qua câu hỏi mà chưa đối chiếu điều kiện cơ bản.',
                remediation: 'Đọc lại Tờ công thức 1 trang của chương tương ứng.',
              };
            } else if (trapMap[picked]) {
              errorDetail = trapMap[picked];
            } else {
              errorDetail = {
                reason: 'mistake',
                label: 'Áp dụng sai điều kiện hoặc công thức',
                cause: 'Nhầm bản chất khái niệm trong chương.',
                remediation: 'Luyện lại bài tập tương tự với Gợi ý bậc thang.',
              };
            }
            reasonBreakdown[errorDetail.reason] = (reasonBreakdown[errorDetail.reason] || 0) + 1;

            db.prepare(
              `INSERT INTO error_logs (user_id, exercise_id, chapter_id, topic_id, reason_type, error_label, cause_explanation, remediation_advice)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
            ).run(
              user.id,
              q.id,
              q.chapter_id,
              q.topic_id,
              errorDetail.reason,
              errorDetail.label,
              errorDetail.cause,
              errorDetail.remediation
            );
          }

          detailedResults.push({
            exerciseId: q.id,
            chapterId: q.chapter_id,
            picked,
            correctAnswer: q.correct_answer,
            isCorrect,
            fullSolutionMarkdown: q.full_solution_markdown,
            errorDetail,
          });
        }

        for (const chId of Object.keys(chapterBreakdown)) {
          const item = chapterBreakdown[chId];
          item.pct = item.total > 0 ? Math.round((item.correct / item.total) * 100) : 0;
          item.status = item.pct >= 80 ? 'mastered' : item.pct >= 45 ? 'uncertain' : 'lost_foundation';
        }

        // Nếu là bài Kiểm tra Đối chiếu (final_comparison), tính độ chênh lệch so với lần Diagnostic đầu tiên
        let comparisonDelta = {};
        if (mode === 'final_comparison') {
          const firstDiag = db
            .prepare("SELECT * FROM test_attempts WHERE user_id = ? AND test_type = 'diagnostic' ORDER BY id ASC LIMIT 1")
            .get(user.id);
          if (firstDiag) {
            const oldCh = JSON.parse(firstDiag.chapter_breakdown_json || '{}');
            const perChapterDelta = {};
            for (const chId of Object.keys(chapterBreakdown)) {
              const prevPct = oldCh[chId] ? oldCh[chId].pct : 0;
              perChapterDelta[chId] = {
                beforePct: prevPct,
                afterPct: chapterBreakdown[chId].pct,
                gainPct: chapterBreakdown[chId].pct - prevPct,
              };
            }
            comparisonDelta = {
              beforeScore: firstDiag.score,
              afterScore: score,
              maxScore: diagQuestions.length,
              scoreGain: score - firstDiag.score,
              chapters: perChapterDelta,
            };
          }
        }

        db.prepare(
          `INSERT INTO test_attempts (user_id, test_type, score, max_score, chapter_breakdown_json, reason_breakdown_json, comparison_delta_json)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        ).run(
          user.id,
          mode,
          score,
          diagQuestions.length,
          JSON.stringify(chapterBreakdown),
          JSON.stringify(reasonBreakdown),
          JSON.stringify(comparisonDelta)
        );

        let regeneratedRoadmap = null;
        if (mode === 'diagnostic' && user.learner_group === 2) {
          db.prepare('UPDATE users SET diagnostic_completed = 1, current_day = MAX(current_day, 2) WHERE id = ?').run(user.id);
          generateRoadmapForUser(db, user.id, chapterBreakdown);
          const refreshedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
          regeneratedRoadmap = getActiveRoadmapBundle(db, refreshedUser);
        }

        return sendJson(res, 200, {
          mode,
          score,
          maxScore: diagQuestions.length,
          chapterBreakdown,
          reasonBreakdown,
          comparisonDelta,
          detailedResults,
          regeneratedRoadmap,
        });
      }

      const errResolveMatch = pathname.match(/^\/api\/errors\/(\d+)\/resolve$/);
      if (method === 'POST' && errResolveMatch) {
        const errId = Number(errResolveMatch[1]);
        db.prepare('UPDATE error_logs SET resolved = 1 WHERE id = ? AND user_id = ?').run(errId, user.id);
        return sendJson(res, 200, { ok: true, id: errId });
      }

      // ================= ADMIN ROUTES =================
      if (pathname.startsWith('/api/admin/')) {
        if (user.role !== 'admin') {
          return sendJson(res, 403, { error: 'Chỉ Quản trị viên (Admin) mới có quyền truy cập chức năng này.' });
        }

        if (method === 'GET' && pathname === '/api/admin/overview') {
          const groupStats = db
            .prepare("SELECT learner_group, COUNT(*) AS count FROM users WHERE role = 'student' GROUP BY learner_group")
            .all();
          const courseStats = db
            .prepare("SELECT course_code, COUNT(*) AS count FROM users WHERE role = 'student' GROUP BY course_code")
            .all();
          const reasonStats = db
            .prepare('SELECT reason_type, COUNT(*) AS count FROM error_logs GROUP BY reason_type')
            .all();
          const chapterErrorStats = db
            .prepare(
              `SELECT ch.id, ch.title, COUNT(el.id) AS error_count
               FROM chapters ch
               LEFT JOIN error_logs el ON el.chapter_id = ch.id
               GROUP BY ch.id
               ORDER BY ch.chapter_number ASC`
            )
            .all();
          const students = db
            .prepare(
              `SELECT u.id, u.username, u.full_name, u.student_code, u.learner_group, u.course_code, u.current_day,
                      (SELECT ROUND(100.0 * SUM(completed) / MAX(1, COUNT(*)))
                       FROM roadmap_items ri
                       JOIN roadmaps r ON r.id = ri.roadmap_id
                       WHERE r.user_id = u.id AND r.is_active = 1) AS progress_pct
               FROM users u
               WHERE u.role = 'student'
               ORDER BY u.id ASC`
            )
            .all();

          return sendJson(res, 200, {
            groupStats,
            courseStats,
            reasonStats,
            chapterErrorStats,
            students,
          });
        }

        const adminCourseMatch = pathname.match(/^\/api\/admin\/courses\/([^/]+)$/);
        if (method === 'PUT' && adminCourseMatch) {
          const code = decodeURIComponent(adminCourseMatch[1]).toUpperCase();
          const body = await readJsonBody(req);
          const existing = db.prepare('SELECT * FROM courses WHERE code = ?').get(code);
          if (!existing) return sendJson(res, 404, { error: 'Không tìm thấy mã học phần.' });

          const name = String(body.name || existing.name).trim();
          const credits = Number(body.credits || existing.credits);
          const creditStructure = String(body.credit_structure || existing.credit_structure).trim();
          const comparison = String(body.comparison_to_mi1141 || existing.comparison_to_mi1141).trim();
          const verificationStatus = String(body.verification_status || existing.verification_status).trim();
          const verificationNote = String(body.verification_note ?? existing.verification_note).trim();

          if (!['verified', 'partial', 'unverified'].includes(verificationStatus)) {
            return sendJson(res, 400, { error: 'Trạng thái xác minh không hợp lệ.' });
          }

          db.prepare(
            `UPDATE courses
             SET name = ?, credits = ?, credit_structure = ?, comparison_to_mi1141 = ?,
                 verification_status = ?, verification_note = ?, updated_at = datetime('now')
             WHERE code = ?`
          ).run(name, credits, creditStructure, comparison, verificationStatus, verificationNote, code);

          const updated = db.prepare('SELECT * FROM courses WHERE code = ?').get(code);
          return sendJson(res, 200, { course: { ...updated, target_majors: JSON.parse(updated.target_majors_json || '[]') } });
        }

        if (method === 'POST' && pathname === '/api/admin/courses') {
          const body = await readJsonBody(req);
          const code = String(body.code || '').trim().toUpperCase();
          const name = String(body.name || '').trim();
          if (!code || !name) return sendJson(res, 400, { error: 'Cần nhập mã học phần và tên học phần.' });

          db.prepare(
            `INSERT OR REPLACE INTO courses (
              code, name, credits, credit_structure, major_group_label,
              target_majors_json, comparison_to_mi1141, focus_profile,
              verification_status, verification_note, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`
          ).run(
            code,
            name,
            Number(body.credits || 3),
            String(body.credit_structure || '3(2-2-0-6)'),
            String(body.major_group_label || 'Chương trình bổ sung'),
            JSON.stringify(Array.isArray(body.target_majors) ? body.target_majors : ['Đang cập nhật ngành']),
            String(body.comparison_to_mi1141 || 'Đối chiếu với khung chuẩn MI1141.'),
            String(body.focus_profile || 'standard'),
            String(body.verification_status || 'unverified'),
            String(body.verification_note || 'Mới khởi tạo bởi Quản trị viên – cần đối chiếu đề cương chính thức.')
          );

          // Khởi tạo mapping mặc định từ MI1141 nếu chưa có
          const chs = db.prepare('SELECT id FROM chapters').all();
          const insMap = db.prepare(
            `INSERT OR IGNORE INTO course_chapter_mappings (course_code, chapter_id, included, depth_level, scope_note, weight_percent)
             VALUES (?, ?, 1, 'standard', 'Kế thừa khung chuẩn MI1141', 20)`
          );
          for (const ch of chs) insMap.run(code, ch.id);

          return sendJson(res, 201, { ok: true, code });
        }

        if (method === 'POST' && pathname === '/api/admin/flashcards') {
          const body = await readJsonBody(req);
          const topicId = String(body.topic_id || '').trim();
          const front = String(body.front_prompt || '').trim();
          const back = String(body.back_answer || '').trim();
          const sourceRef = String(body.source_ref || '').trim();
          if (!topicId || !front || !back || !sourceRef) {
            return sendJson(res, 400, { error: 'Cần nhập đầy đủ chủ đề, mặt trước, mặt sau và nguồn tham khảo.' });
          }
          const topic = db.prepare('SELECT id, chapter_id FROM topics WHERE id = ?').get(topicId);
          if (!topic) return sendJson(res, 404, { error: 'Chủ đề không tồn tại.' });

          const id = `FC-ADM-${Date.now()}`;
          db.prepare(
            `INSERT INTO flashcards (id, topic_id, chapter_id, front_prompt, back_answer, card_type, for_groups_json, source_ref)
             VALUES (?, ?, ?, ?, ?, ?, '[1,2,3]', ?)`
          ).run(id, topic.id, topic.chapter_id, front, back, String(body.card_type || 'definition'), sourceRef);

          return sendJson(res, 201, { ok: true, id });
        }

        if (method === 'POST' && pathname === '/api/admin/sources') {
          const body = await readJsonBody(req);
          const title = String(body.title || '').trim();
          const authors = String(body.authors || '').trim();
          const publisher = String(body.publisher || '').trim();
          const chapterSection = String(body.chapter_section || '').trim();
          if (!title || !authors || !publisher) {
            return sendJson(res, 400, { error: 'Cần nhập tên tài liệu, tác giả và đơn vị phát hành.' });
          }
          const id = `SRC-ADM-${Date.now()}`;
          db.prepare(
            `INSERT INTO sources (id, title, authors, publisher, chapter_section, url, verified)
             VALUES (?, ?, ?, ?, ?, ?, ?)`
          ).run(id, title, authors, publisher, chapterSection || 'Toàn bộ học phần', String(body.url || ''), body.verified ? 1 : 0);

          return sendJson(res, 201, { ok: true, id });
        }

        const adminTopicMatch = pathname.match(/^\/api\/admin\/topics\/([^/]+)$/);
        if (method === 'PUT' && adminTopicMatch) {
          const topicId = decodeURIComponent(adminTopicMatch[1]);
          const body = await readJsonBody(req);
          const existing = db.prepare('SELECT * FROM topics WHERE id = ?').get(topicId);
          if (!existing) return sendJson(res, 404, { error: 'Không tìm thấy chủ đề.' });

          db.prepare(
            `UPDATE topics
             SET title = ?, theory_markdown = ?, formula_sheet_markdown = ?, source_ref = ?
             WHERE id = ?`
          ).run(
            String(body.title || existing.title).trim(),
            String(body.theory_markdown || existing.theory_markdown),
            String(body.formula_sheet_markdown || existing.formula_sheet_markdown),
            String(body.source_ref || existing.source_ref).trim(),
            topicId
          );
          return sendJson(res, 200, { ok: true, id: topicId });
        }
      }

      return sendJson(res, 404, { error: `API không tồn tại: ${method} ${pathname}` });
    } catch (err) {
      const status = err.status || 500;
      return sendJson(res, status, { error: err.message || 'Lỗi máy chủ nội bộ' });
    }
  };
}

function startServer(port = Number(process.env.PORT || 3000), dbInstance = null) {
  const db = dbInstance || getDb();
  seedDatabase(db, { reset: false });
  const server = http.createServer(createAppHandler(db));
  return new Promise((resolve) => {
    server.listen(port, '0.0.0.0', () => {
      resolve({ server, db, port: server.address().port });
    });
  });
}

if (require.main === module) {
  startServer().then(({ port }) => {
    console.log(`HUST Algebra Roadmap Server running at http://localhost:${port}`);
  });
}

module.exports = {
  createAppHandler,
  startServer,
  openDatabase,
};
