'use strict';

const { openDatabase } = require('./schema');
const { hashPassword } = require('../auth');
const {
  SOURCES,
  COURSES,
  CHAPTERS,
  COURSE_CHAPTER_MAPPINGS,
  TOPICS,
  FLASHCARDS,
  EXERCISES,
} = require('./academic-data');
const { generateRoadmapForUser, recordFlashcardReview } = require('../engine/roadmap-engine');

function seedDatabase(db, { reset = false } = {}) {
  if (reset) {
    db.exec(`
      DELETE FROM test_attempts;
      DELETE FROM error_logs;
      DELETE FROM exercise_attempts;
      DELETE FROM flashcard_reviews;
      DELETE FROM roadmap_items;
      DELETE FROM roadmaps;
      DELETE FROM sessions;
      DELETE FROM users;
      DELETE FROM exercises;
      DELETE FROM flashcards;
      DELETE FROM topics;
      DELETE FROM course_chapter_mappings;
      DELETE FROM chapters;
      DELETE FROM courses;
      DELETE FROM sources;
    `);
  }

  const existingCourseCount = db.prepare('SELECT COUNT(*) AS c FROM courses').get().c;
  if (existingCourseCount > 0 && !reset) {
    return;
  }

  const insSource = db.prepare(
    `INSERT OR REPLACE INTO sources (id, title, authors, publisher, chapter_section, url, verified)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  for (const s of SOURCES) {
    insSource.run(s.id, s.title, s.authors, s.publisher, s.chapter_section, s.url, s.verified);
  }

  const insCourse = db.prepare(
    `INSERT OR REPLACE INTO courses (
      code, name, credits, credit_structure, major_group_label,
      target_majors_json, comparison_to_mi1141, focus_profile,
      verification_status, verification_note
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const c of COURSES) {
    insCourse.run(
      c.code,
      c.name,
      c.credits,
      c.credit_structure,
      c.major_group_label,
      JSON.stringify(c.target_majors),
      c.comparison_to_mi1141,
      c.focus_profile,
      c.verification_status,
      c.verification_note
    );
  }

  const insChapter = db.prepare(
    `INSERT OR REPLACE INTO chapters (id, chapter_number, title, summary, mindmap_json, downstream_courses_json, source_id)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  for (const ch of CHAPTERS) {
    insChapter.run(
      ch.id,
      ch.chapter_number,
      ch.title,
      ch.summary,
      JSON.stringify(ch.mindmap),
      JSON.stringify(ch.downstream_courses),
      ch.source_id
    );
  }

  const insMapping = db.prepare(
    `INSERT OR REPLACE INTO course_chapter_mappings (course_code, chapter_id, included, depth_level, scope_note, weight_percent)
     VALUES (?, ?, ?, ?, ?, ?)`
  );
  for (const m of COURSE_CHAPTER_MAPPINGS) {
    insMapping.run(m.course_code, m.chapter_id, m.included, m.depth_level, m.scope_note, m.weight_percent);
  }

  const insTopic = db.prepare(
    `INSERT OR REPLACE INTO topics (
      id, chapter_id, order_index, title, is_abstract_structure, is_economics_focus,
      difficulty, theory_markdown, formula_sheet_markdown, condition_checklist_json,
      specialized_application_markdown, common_pitfalls_markdown, source_id, source_ref
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const t of TOPICS) {
    insTopic.run(
      t.id,
      t.chapter_id,
      t.order_index,
      t.title,
      t.is_abstract_structure,
      t.is_economics_focus,
      t.difficulty,
      t.theory_markdown,
      t.formula_sheet_markdown,
      JSON.stringify(t.condition_checklist),
      t.specialized_application_markdown,
      t.common_pitfalls_markdown,
      t.source_id,
      t.source_ref
    );
  }

  const insCard = db.prepare(
    `INSERT OR REPLACE INTO flashcards (id, topic_id, chapter_id, front_prompt, back_answer, card_type, for_groups_json, source_ref)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const fc of FLASHCARDS) {
    insCard.run(
      fc.id,
      fc.topic_id,
      fc.chapter_id,
      fc.front_prompt,
      fc.back_answer,
      fc.card_type,
      JSON.stringify(fc.for_groups),
      fc.source_ref
    );
  }

  const insEx = db.prepare(
    `INSERT OR REPLACE INTO exercises (
      id, topic_id, chapter_id, course_tags_json, exercise_type,
      question_markdown, options_json, correct_answer,
      hint_1_direction, hint_2_method, hint_3_steps,
      full_solution_markdown, error_trap_map_json, requires_sign_grid, source_ref
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const ex of EXERCISES) {
    insEx.run(
      ex.id,
      ex.topic_id,
      ex.chapter_id,
      JSON.stringify(ex.course_tags),
      ex.exercise_type,
      ex.question_markdown,
      JSON.stringify(ex.options),
      ex.correct_answer,
      ex.hint_1_direction,
      ex.hint_2_method,
      ex.hint_3_steps,
      ex.full_solution_markdown,
      JSON.stringify(ex.error_trap_map),
      ex.requires_sign_grid,
      ex.source_ref
    );
  }

  // Tạo tài khoản mẫu cho cả 3 nhóm sinh viên, nhiều mã học phần + Admin
  const insUser = db.prepare(
    `INSERT INTO users (
      username, email, password_hash, full_name, student_code, role,
      learner_group, major_group, major_name, course_code,
      learning_goal, self_level, onboarding_completed, diagnostic_completed, current_day, streak_days
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`
  );

  // 1. Sinh viên Nhóm 1 – MI1141 (Khoa học máy tính IT1)
  const u1Res = insUser.run(
    'sv_nhom1',
    'minh.nq261045@sis.hust.edu.vn',
    hashPassword('123456'),
    'Nguyễn Quang Minh',
    '20261045',
    'student',
    1,
    'Nhóm ngành 1',
    'Khoa học máy tính (IT1 – SoICT)',
    'MI1141',
    'Đạt điểm A/A+ kỳ thi cuối kỳ Đại số MI1141 và nắm chắc nền tảng cho Học máy',
    'beginner',
    0,
    4,
    4
  );
  const u1Id = Number(u1Res.lastInsertRowid);
  const rm1Id = generateRoadmapForUser(db, u1Id);
  // Đánh dấu hoàn thành Chặng 1 (Ngày 1–3) cho tài khoản demo Nhóm 1
  db.prepare('UPDATE roadmap_items SET completed = 1, flashcard_gate_passed = 1, completed_at = datetime(\'now\', \'-1 day\') WHERE roadmap_id = ? AND day_number <= 3').run(rm1Id);
  recordFlashcardReview(db, u1Id, 'FC-CH1-01', 'good', 1);
  recordFlashcardReview(db, u1Id, 'FC-CH1-02', 'partial', 2);
  recordFlashcardReview(db, u1Id, 'FC-CH1-03', 'good', 2);
  db.prepare(
    `INSERT INTO test_attempts (user_id, test_type, score, max_score, chapter_breakdown_json, reason_breakdown_json)
     VALUES (?, 'stage_1', 9, 10, '{"CH1":{"correct":9,"total":10,"pct":90}}', '{"slip":1}')`
  ).run(u1Id);
  db.prepare(
    `INSERT INTO error_logs (user_id, exercise_id, chapter_id, topic_id, reason_type, error_label, cause_explanation, remediation_advice)
     VALUES (?, 'EX-DIAG-02', 'CH1', 'T1_STRUCT_COMPLEX', 'slip', 'Sơ suất góc phần tư thứ II khi chuyển dạng lượng giác', 'Lấy arctan(-1) = -π/4 mà quên hoành độ thực a = -1 < 0.', 'Vẽ điểm (-1, 1) trên mặt phẳng phức trước khi áp dụng công thức Moivre.')`
  ).run(u1Id);

  // 2. Sinh viên Nhóm 1 – MI1143 (Trường Kinh tế SEM) để kiểm chứng khác biệt lộ trình theo mã học phần
  const uEconRes = insUser.run(
    'sv_kinhte',
    'linh.pt264112@sis.hust.edu.vn',
    hashPassword('123456'),
    'Phạm Thùy Linh',
    '20264112',
    'student',
    1,
    'Nhóm ngành 3 – Kinh tế',
    'Phân tích kinh doanh (BA – SEM)',
    'MI1143',
    'Nắm vững Hệ phương trình Leontief và Dạng toàn phương phục vụ Kinh tế lượng',
    'intermediate',
    0,
    2,
    2
  );
  const uEconId = Number(uEconRes.lastInsertRowid);
  const rmEconId = generateRoadmapForUser(db, uEconId);
  db.prepare('UPDATE roadmap_items SET completed = 1, flashcard_gate_passed = 1 WHERE roadmap_id = ? AND day_number = 1').run(rmEconId);

  // 3. Sinh viên Nhóm 2 – Học cải thiện MI1142 (Kỹ thuật Hóa học CH1), đã có kết quả Chẩn đoán thực tế
  const u2Res = insUser.run(
    'sv_nhom2',
    'hoang.vd253088@sis.hust.edu.vn',
    hashPassword('123456'),
    'Vũ Đức Hoàng',
    '20253088',
    'student',
    2,
    'Nhóm ngành 2',
    'Kỹ thuật Hóa học (CH1 – SCHLS)',
    'MI1142',
    'Cải thiện từ điểm D lên B+/A, khắc phục triệt để mất gốc Không gian Véc-tơ & sai dấu Ma trận',
    'retake',
    1,
    3,
    3
  );
  const u2Id = Number(u2Res.lastInsertRowid);
  const sampleDiagBreakdown = {
    CH1: { correct: 2, total: 2, pct: 100 }, // Đã nắm vững -> tự động rút gọn!
    CH2: { correct: 1, total: 2, pct: 50 },  // Chưa chắc chắn (sai dấu & bẫy Kronecker-Capelli)
    CH3: { correct: 0, total: 2, pct: 0 },   // Mất gốc (Không gian véc-tơ) -> ưu tiên số 1!
    CH4: { correct: 1, total: 2, pct: 50 },  // Chưa chắc chắn (bội hình học chéo hóa)
    CH5: { correct: 0, total: 2, pct: 0 },   // Mất gốc (quên trực giao hóa trước khi chiếu & quên chia 2 hệ số chéo)
  };
  const rm2Id = generateRoadmapForUser(db, u2Id, sampleDiagBreakdown);
  db.prepare('UPDATE roadmap_items SET completed = 1, flashcard_gate_passed = 1 WHERE roadmap_id = ? AND day_number <= 2').run(rm2Id);

  db.prepare(
    `INSERT INTO test_attempts (user_id, test_type, score, max_score, chapter_breakdown_json, reason_breakdown_json)
     VALUES (?, 'diagnostic', 4, 10, ?, ?)`
  ).run(u2Id, JSON.stringify(sampleDiagBreakdown), JSON.stringify({ lapse: 2, slip: 1, mistake: 3, violation: 0 }));

  const insErr = db.prepare(
    `INSERT INTO error_logs (user_id, exercise_id, chapter_id, topic_id, reason_type, error_label, cause_explanation, remediation_advice)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  insErr.run(
    u2Id,
    'EX-DIAG-05',
    'CH3',
    'T3_SUBSPACE_INDEP',
    'lapse',
    'Quên kiểm tra véc-tơ không θ = (0,0,0) thuộc W',
    'Chọn mặt phẳng x + y + z = 1 làm không gian con mà quên kiểm tra gốc tọa độ.',
    'Luôn thay θ vào phương trình xác định W ở bước đầu tiên trong Checklist.'
  );
  insErr.run(
    u2Id,
    'EX-DIAG-06',
    'CH3',
    'T3_BASIS_COORD',
    'lapse',
    'Nhầm số chiều dim P_2[x] = 2 thay vì 3',
    'Bỏ sót đa thức hằng 1 trong cơ sở chính tắc {1, x, x^2} của P_2[x].',
    'Ôn lại thẻ Flashcard FC-CH3-02 theo lịch giãn cách 1–3–7.'
  );
  insErr.run(
    u2Id,
    'EX-DIAG-04',
    'CH2',
    'T2_RANK_SYSTEMS',
    'mistake',
    'Đánh đồng det(A) = 0 với hệ phương trình vô nghiệm',
    'Kết luận m = ±2 đều vô nghiệm mà không thay m = 2 vào ma trận bổ sung [A|B].',
    'So sánh hạng r(A) và r([A|B]) theo đúng định lý Kronecker–Capelli.'
  );
  insErr.run(
    u2Id,
    'EX-DIAG-10',
    'CH5',
    'T5_QUAD_SYLVESTER',
    'slip',
    'Quên chia đôi hệ số chéo 4x_1x_2 khi lập ma trận dạng toàn phương',
    'Viết a_12 = 4 thay vì 2 dẫn đến tính sai Δ_2 = m - 16.',
    'Bật Lưới dấu & kiểm tra đối xứng 2·a_ij = hệ số x_i·x_j.'
  );
  recordFlashcardReview(db, u2Id, 'FC-CH3-01', 'forgot', 2);
  recordFlashcardReview(db, u2Id, 'FC-CH3-02', 'partial', 2);

  // 4. Sinh viên Nhóm 3 – Đã PASS MI1141 (Điều khiển & Tự động hóa EE2), duy trì dài hạn
  const u3Res = insUser.run(
    'sv_nhom3',
    'trang.lt242190@sis.hust.edu.vn',
    hashPassword('123456'),
    'Lê Thu Trang',
    '20242190',
    'student',
    3,
    'Nhóm ngành 1',
    'Kỹ thuật điều khiển & Tự động hóa (EE2 – SEEE)',
    'MI1141',
    'Duy trì bản chất Không gian trạng thái, Trị riêng và Hình chiếu phục vụ Điều khiển tự động & AI',
    'passed',
    0,
    6,
    9
  );
  const u3Id = Number(u3Res.lastInsertRowid);
  const rm3Id = generateRoadmapForUser(db, u3Id);
  db.prepare('UPDATE roadmap_items SET completed = 1 WHERE roadmap_id = ? AND day_number <= 4').run(rm3Id);
  recordFlashcardReview(db, u3Id, 'FC-CH4-03', 'good', 2);
  recordFlashcardReview(db, u3Id, 'FC-CH5-01', 'good', 4);
  recordFlashcardReview(db, u3Id, 'FC-CH3-03', 'partial', 5);

  // 5. Quản trị viên (Admin – Khoa Toán - Tin)
  insUser.run(
    'admin',
    'admin.fmi@hust.edu.vn',
    hashPassword('admin123'),
    'Quản trị Học thuật – Khoa Toán - Tin',
    'FMI-ADMIN',
    'admin',
    1,
    'Quản trị hệ thống',
    'Khoa Toán – Tin (FMI)',
    'MI1141',
    'Quản trị đề cương, xác minh mã học phần và theo dõi chất lượng học tập',
    'passed',
    1,
    1,
    1
  );
}

if (require.main === module) {
  const reset = process.argv.includes('--reset');
  const db = openDatabase();
  seedDatabase(db, { reset });
  console.log(`Seeded HUST Algebra database successfully (reset=${reset}).`);
  db.close();
}

module.exports = { seedDatabase };
