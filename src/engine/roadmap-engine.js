'use strict';

// Bộ máy cá nhân hóa lộ trình học tập Đại số HUST (Personalized Learning Engine)
// Triển khai 3 cơ chế hoàn toàn khác biệt cho Nhóm 1, Nhóm 2, Nhóm 3 + Đối chiếu Mã học phần + Nhịp 1–3–7 + James Reason.

const SPACED_INTERVALS = [1, 3, 7, 14];

function filterTopicsForCourse(allTopics, course, mappingsByChapter) {
  return allTopics.filter((t) => {
    const map = mappingsByChapter[t.chapter_id];
    if (!map || !map.included) return false;
    // MI1142, MI1143, MI1144 lược bỏ phần Nhóm - Vành - Trường trừu tượng, chỉ giữ Số phức
    if (t.is_abstract_structure && map.depth_level === 'light' && course.code === 'MI1144') {
      return true; // Vẫn giữ dưới chế độ rút gọn Số phức (đánh dấu mastery_tag = 'compacted_scope')
    }
    return true;
  });
}

function buildGroup1Roadmap(db, user, course, mappings, topics) {
  // NHÓM 1: Sinh viên năm nhất đang học Đại số – 4 Chặng / 14 Ngày + Ôn giãn cách 1–3–7 + Mở khóa bằng Flashcard
  const mapByCh = Object.fromEntries(mappings.map((m) => [m.chapter_id, m]));
  const isLightCh1 = mapByCh.CH1 && mapByCh.CH1.depth_level === 'light';
  const isEcon = course.code === 'MI1143';

  const title = `Lộ trình 14 Ngày Chinh phục ${course.code} – 4 Chặng Chuẩn HUST`;
  const strategy =
    `Thiết kế theo Lý thuyết Tải nhận thức (Micro-learning 15–25p/nhiệm vụ) và nhịp ôn giãn cách 1–3–7 cho ${course.name} (${course.credit_structure}). ` +
    `Đầu mỗi phiên bắt buộc vượt qua cổng Flashcard Truy xuất chủ động trước khi mở bài mới. ` +
    (isEcon
      ? 'Tăng cường Mô hình cân đối liên ngành Leontief (Ch.2) và Tiêu chuẩn Sylvester (Ch.5) cho khối Kinh tế.'
      : isLightCh1
        ? `Rút gọn chứng minh Cấu trúc đại số trừu tượng theo chuẩn ${course.code}, tập trung kỹ năng Ma trận – Không gian R^n.`
        : 'Bao phủ đầy đủ Cấu trúc đại số, Không gian véc-tơ tổng quát và Chéo hóa trực giao chuẩn MI1141.');

  const stages = [
    {
      stage_number: 1,
      stage_title: 'Chặng 1 (Ngày 1–3): Ngôn ngữ Đại số, Ánh xạ & Số phức',
      stage_goal: isLightCh1
        ? `Nắm chắc suy luận logic, điều kiện song ánh và công thức Moivre trên C (lược nhẹ Nhóm–Vành–Trường theo chuẩn ${course.code}).`
        : 'Làm chủ tương đương logic, song ánh, cấu trúc Nhóm–Vành–Trường và khai căn số phức trên C.',
      completion_criteria: 'Hoàn thành cổng Flashcard Ch.1, đạt ≥ 70% Bài kiểm tra ngắn Chặng 1.',
    },
    {
      stage_number: 2,
      stage_title: 'Chặng 2 (Ngày 4–7): Ma trận, Định thức & Hệ PTTT (Mốc Giữa kỳ)',
      stage_goal: isEcon
        ? 'Tính thành thạo định thức, nghịch đảo, biện luận Kronecker–Capelli và giải bài toán Input–Output Leontief.'
        : 'Thành thạo phép nhân ma trận, định thức cấp n, hạng và biện luận hệ PTTT không mắc lỗi sai dấu (Slip).',
      completion_criteria: 'Sử dụng Lưới dấu ma trận không sai dấu (-1)^{i+j}, hoàn thành ôn 1–3–7 Chặng 1 & đạt ≥ 70% Kiểm tra Chặng 2.',
    },
    {
      stage_number: 3,
      stage_title: 'Chặng 3 (Ngày 8–11): Không gian Véc-tơ & Ánh xạ tuyến tính',
      stage_goal: 'Vượt qua phần trừu tượng nhất của học phần: cơ sở, số chiều, đổi cơ sở, ker(f), Im(f), trị riêng và chéo hóa.',
      completion_criteria: 'Áp dụng đúng Checklist điều kiện không gian con & chéo hóa, đạt ≥ 70% Kiểm tra Chặng 3.',
    },
    {
      stage_number: 4,
      stage_title: 'Chặng 4 (Ngày 12–14): Không gian Euclide, Dạng toàn phương & Tổng kết',
      stage_goal: isEcon
        ? 'Làm chủ trực giao hóa Gram–Schmidt, Lagrange và Tiêu chuẩn Sylvester xét dấu cực trị kinh tế; tổng ôn 1–3–7.'
        : 'Làm chủ tích vô hướng, Gram–Schmidt, hình chiếu trực giao, chéo hóa trực giao và dạng chính tắc; thi thử tổng kết.',
      completion_criteria: 'Hoàn thành chu kỳ ôn 1–3–7 toàn khóa và đạt mục tiêu tại Đánh giá Tổng kết Ngày 14.',
    },
  ];

  const dayPlan = [
    // Chặng 1: Ngày 1–3
    { day: 1, stage: 1, topicId: 'T1_LOGIC_MAP', chapterId: 'CH1', type: 'flashcard_gate', mins: 10, title: 'Cổng truy xuất Ngày 1: Mệnh đề & Ánh xạ', desc: 'Tự nhớ lại phủ định mệnh đề kéo theo và điều kiện song ánh trước khi mở bài học.', gate: 1 },
    { day: 1, stage: 1, topicId: 'T1_LOGIC_MAP', chapterId: 'CH1', type: 'micro_lesson', mins: 20, title: 'Bài học nhỏ: Tương đương Logic, Đơn ánh – Toàn ánh – Song ánh', desc: 'Đọc lý thuyết cô đọng, tờ công thức 1 trang và Checklist điều kiện tồn tại f^{-1}.', gate: 0 },
    { day: 2, stage: 1, topicId: 'T1_STRUCT_COMPLEX', chapterId: 'CH1', type: 'spaced_review', mins: 8, reviewOrigin: 1, title: 'Ôn giãn cách (+1 ngày): Truy xuất nhanh Song ánh & Nghịch ảnh', desc: 'Nhịp 1–3–7 cho kiến thức Ngày 1 (chống lỗi quên Lapse).', gate: 1 },
    {
      day: 2,
      stage: 1,
      topicId: 'T1_STRUCT_COMPLEX',
      chapterId: 'CH1',
      type: 'micro_lesson',
      mins: isLightCh1 ? 15 : 25,
      masteryTag: isLightCh1 ? 'compacted' : 'standard',
      title: isLightCh1 ? `Số phức & Công thức Moivre (Rút gọn Cấu trúc đại số theo ${course.code})` : 'Cấu trúc Nhóm – Vành – Trường & Số phức Moivre',
      desc: isLightCh1 ? `Đi thẳng vào dạng lượng giác và căn bậc n của số phức theo phân phối 3TC/ứng dụng của ${course.code}.` : 'Kiểm tra 3 tiên đề Nhóm (G, *) và giải phương trình bậc cao trên trường số phức C.',
      gate: 0,
    },
    { day: 3, stage: 1, topicId: 'T1_STRUCT_COMPLEX', chapterId: 'CH1', type: 'guided_practice', mins: 20, title: 'Luyện tập có Gợi ý bậc thang 3 cấp – Chương 1', desc: 'Tự thử sức trước; mở Gợi ý 1 → 2 → 3 nếu bí, chỉ mở đáp án sau khi xác nhận lượt tự giải.', gate: 0 },
    { day: 3, stage: 1, topicId: 'T1_LOGIC_MAP', chapterId: 'CH1', type: 'stage_test', mins: 15, title: 'Kiểm tra ngắn Cuối Chặng 1', desc: 'Đánh giá mức độ nắm vững Chương 1 trước khi bước sang Ma trận.', gate: 0 },

    // Chặng 2: Ngày 4–7
    { day: 4, stage: 2, topicId: 'T2_MATRIX_DET', chapterId: 'CH2', type: 'spaced_review', mins: 10, reviewOrigin: 1, title: 'Ôn giãn cách (+3 ngày): Củng cố Chương 1 & Khởi động Ma trận', desc: 'Nhịp ngày +3 của chu kỳ 1–3–7 cho Ngày 1; mở khóa kiến thức Chương 2.', gate: 1 },
    { day: 4, stage: 2, topicId: 'T2_MATRIX_DET', chapterId: 'CH2', type: 'micro_lesson', mins: 20, title: 'Phép nhân Ma trận, Định thức cấp n & Khai triển Laplace', desc: 'Nắm tính không giao hoán AB ≠ BA, det(kA) = k^n det(A) và phép biến đổi sơ cấp dòng.', gate: 0 },
    { day: 5, stage: 2, topicId: 'T2_MATRIX_DET', chapterId: 'CH2', type: 'guided_practice', mins: 20, title: 'Thực hành Ma trận nghịch đảo cùng Lưới dấu ma trận (Sign Grid)', desc: 'Dùng Lưới dấu (-1)^{i+j} để triệt tiêu lỗi sơ suất (Slip) khi tính phần bù đại số A_{ij}.', gate: 1 },
    {
      day: 6,
      stage: 2,
      topicId: 'T2_RANK_SYSTEMS',
      chapterId: 'CH2',
      type: 'micro_lesson',
      mins: 25,
      masteryTag: isEcon ? 'priority_applied' : 'standard',
      title: isEcon ? 'Hạng, Định lý Kronecker–Capelli & Mô hình Input–Output Leontief' : 'Hạng ma trận & Biện luận Hệ PTTT theo Kronecker–Capelli',
      desc: isEcon ? 'Trọng tâm MI1143: Biện luận r(A) vs r([A|B]) và lập hệ cân đối liên ngành (I - A)X = B.' : 'Khử Gauss tìm r(A), tách bạch rõ trường hợp vô nghiệm và vô số nghiệm khi det(A) = 0.',
      gate: 1,
    },
    { day: 7, stage: 2, topicId: 'T2_RANK_SYSTEMS', chapterId: 'CH2', type: 'spaced_review', mins: 10, reviewOrigin: 4, title: 'Ôn giãn cách (+3 ngày Ch.2 / +7 ngày Ch.1)', desc: 'Truy xuất công thức định thức, nghịch đảo và số phức theo lịch 1–3–7.', gate: 1 },
    { day: 7, stage: 2, topicId: 'T2_RANK_SYSTEMS', chapterId: 'CH2', type: 'stage_test', mins: 20, title: 'Kiểm tra Chặng 2 (Mô phỏng Mốc Giữa kỳ HUST)', desc: 'Tổng kiểm tra Chương 1 & Chương 2 (tương ứng 30% trọng số giữa kỳ HUST).', gate: 0 },

    // Chặng 3: Ngày 8–11
    { day: 8, stage: 3, topicId: 'T3_SUBSPACE_INDEP', chapterId: 'CH3', type: 'flashcard_gate', mins: 10, title: 'Cổng truy xuất Ngày 8: Không gian con & Độc lập tuyến tính', desc: 'Kiểm tra điều kiện θ ∈ W và dim P_n[x] = n + 1 trước khi học Chương 3.', gate: 1 },
    { day: 8, stage: 3, topicId: 'T3_SUBSPACE_INDEP', chapterId: 'CH3', type: 'micro_lesson', mins: 20, title: 'Không gian Véc-tơ con, Tổ hợp & Độc lập tuyến tính', desc: 'Áp dụng Checklist điều kiện không gian con và mẹo xét độc lập tuyến tính qua r(A).', gate: 0 },
    { day: 9, stage: 3, topicId: 'T3_BASIS_COORD', chapterId: 'CH3', type: 'micro_lesson', mins: 25, title: 'Cơ sở, Số chiều, Tọa độ [x]_B & Ma trận chuyển cơ sở P', desc: 'Nắm quy tắc xếp cột P_{B→B\'} và công thức đổi tọa độ [x]_B = P [x]_{B\'}.', gate: 1 },
    { day: 10, stage: 3, topicId: 'T4_LINMAP_KER_IM', chapterId: 'CH4', type: 'micro_lesson', mins: 25, title: 'Ánh xạ tuyến tính: Hạt nhân ker(f), Ảnh Im(f) & Định lý số chiều', desc: 'Liên kết ker(f) với hệ thuần nhất AX=0 và tránh bẫy nhầm dim V với dim W.', gate: 1 },
    { day: 11, stage: 3, topicId: 'T4_EIGEN_DIAG', chapterId: 'CH4', type: 'micro_lesson', mins: 25, title: 'Trị riêng, Véc-tơ riêng & Điều kiện Chéo hóa ma trận', desc: 'Kiểm tra vết tr(A), bội đại số vs bội hình học dim E(λ_i) = n - r(A - λ_i I).', gate: 1 },
    { day: 11, stage: 3, topicId: 'T4_EIGEN_DIAG', chapterId: 'CH4', type: 'stage_test', mins: 20, title: 'Kiểm tra Chặng 3 (KGVT & Ánh xạ tuyến tính)', desc: 'Đánh giá năng lực xử lý bài toán cơ sở, ker/Im và chéo hóa.', gate: 0 },

    // Chặng 4: Ngày 12–14
    { day: 12, stage: 4, topicId: 'T5_EUCLID_GRAM', chapterId: 'CH5', type: 'spaced_review', mins: 10, reviewOrigin: 5, title: 'Ôn giãn cách (+7 ngày Ch.2 & +3 ngày Ch.3)', desc: 'Truy xuất chủ động Ma trận chuyển cơ sở và Lưới dấu ma trận.', gate: 1 },
    { day: 12, stage: 4, topicId: 'T5_EUCLID_GRAM', chapterId: 'CH5', type: 'micro_lesson', mins: 25, title: 'Không gian Euclide, Trực giao hóa Gram–Schmidt & Hình chiếu', desc: 'Thực hành Checklist kiểm tra cơ sở trực giao trước khi dùng công thức proj_W(x).', gate: 0 },
    {
      day: 13,
      stage: 4,
      topicId: 'T5_QUAD_SYLVESTER',
      chapterId: 'CH5',
      type: 'micro_lesson',
      mins: 25,
      masteryTag: isEcon ? 'priority_applied' : 'standard',
      title: isEcon ? 'Dạng toàn phương, Lagrange & Tiêu chuẩn Sylvester (Trọng tâm Cực trị Kinh tế)' : 'Dạng toàn phương, Chéo hóa trực giao & Tiêu chuẩn Sylvester',
      desc: 'Chia đôi hệ số chéo khi lập ma trận đối xứng A, biến đổi Lagrange và xét dấu qua Δ_k.',
      gate: 1,
    },
    { day: 14, stage: 4, topicId: 'T5_QUAD_SYLVESTER', chapterId: 'CH5', type: 'spaced_review', mins: 15, reviewOrigin: 7, title: 'Tổng ôn Giãn cách 1–3–7 & Tờ công thức 1 trang toàn khóa', desc: 'Rà soát toàn bộ Flashcard chưa nhớ chắc và nhật ký lỗi James Reason trước giờ G.', gate: 1 },
    { day: 14, stage: 4, topicId: 'T4_EIGEN_DIAG', chapterId: 'CH4', type: 'stage_test', mins: 30, title: `Đánh giá Tổng kết 14 Ngày – Học phần ${course.code}`, desc: 'Bài kiểm tra tổng hợp 5 chương theo cấu trúc đề thi cuối kỳ Đại số ĐHBK Hà Nội.', gate: 0 },
  ];

  return insertRoadmapWithItems(db, {
    userId: user.id,
    courseCode: course.code,
    learnerGroup: 1,
    title,
    mode: 'structured_14d_4stages',
    totalDays: 14,
    strategySummary: strategy,
    diagnosticSummary: {},
    stages,
    dayPlan,
  });
}

function classifyChapterStatus(pct) {
  if (pct >= 80) return 'mastered';
  if (pct >= 45) return 'uncertain';
  return 'lost_foundation';
}

function buildGroup2Roadmap(db, user, course, mappings, topics, diagnosticBreakdown = null) {
  // NHÓM 2: Sinh viên học cải thiện / học lại – Ngày 1 Chẩn đoán bắt buộc -> Lộ trình khắc phục cá nhân hóa 14 ngày -> Đối chiếu Ngày 14
  // Nếu chưa làm bài chẩn đoán, khởi tạo trạng thái chờ Ngày 1 Diagnostic + khung dự kiến chờ cá nhân hóa tự động ngay khi nộp bài!
  const hasDiag = Boolean(diagnosticBreakdown && Object.keys(diagnosticBreakdown).length > 0);

  if (!hasDiag) {
    const stages = [
      {
        stage_number: 1,
        stage_title: 'Chặng 1 (Ngày 1 – BẮT BUỘC): Kiểm tra Chẩn đoán Lỗ hổng (Diagnostic Test)',
        stage_goal: 'Đo chính xác năng lực thực tế trên cả 5 chương và nhận diện dạng lỗi mất điểm (Lapse, Slip, Mistake).',
        completion_criteria: 'Hoàn thành 10 câu Chẩn đoán đầu vào để hệ thống tự động tái cấu trúc Ngày 2–14.',
      },
      {
        stage_number: 2,
        stage_title: 'Chặng 2 (Ngày 2–7): Khắc phục Chương Mất gốc (Sinh tự động sau Chẩn đoán)',
        stage_goal: 'Hệ thống không mặc định chương yếu — các nhiệm vụ này sẽ được tạo riêng ngay sau khi bạn nộp bài Ngày 1.',
        completion_criteria: 'Hoàn thành bài Chẩn đoán Ngày 1 để mở khóa lộ trình khắc phục cá nhân.',
      },
      {
        stage_number: 3,
        stage_title: 'Chặng 3 (Ngày 8–12): Củng cố Chương Chưa chắc chắn & Khử lỗi sai dấu',
        stage_goal: 'Luyện sửa lỗi theo mô hình James Reason và rút gọn toàn bộ chương đã nắm vững.',
        completion_criteria: 'Sửa sạch các lỗi trong Nhật ký lỗi sai và đạt ≥ 75% bài tập tương tự.',
      },
      {
        stage_number: 4,
        stage_title: 'Chặng 4 (Ngày 13–14): Tổng rà soát & Kiểm tra Đối chiếu Đầu–Cuối',
        stage_goal: 'So sánh trực tiếp mức tăng trưởng từng chương so với kết quả Chẩn đoán Ngày 1.',
        completion_criteria: 'Hoàn thành Bài kiểm tra Đối chiếu Ngày 14.',
      },
    ];

    const dayPlan = [
      {
        day: 1,
        stage: 1,
        topicId: 'T2_MATRIX_DET',
        chapterId: 'CH2',
        type: 'diagnostic_test',
        mins: 20,
        masteryTag: 'untested',
        title: `Bài Kiểm tra Chẩn đoán Đầu vào ${course.code} (Bắt buộc Ngày 1)`,
        desc: '10 câu phân hóa phủ 5 chương. Hệ thống sẽ tự động bỏ qua phần bạn đã vững và dồn lực vào đúng lỗ hổng của bạn.',
        gate: 0,
      },
    ];

    return insertRoadmapWithItems(db, {
      userId: user.id,
      courseCode: course.code,
      learnerGroup: 2,
      title: `Lộ trình Cải thiện Cá nhân hóa ${course.code} (Chờ kết quả Chẩn đoán Ngày 1)`,
      mode: 'diagnostic_remedial_14d',
      totalDays: 14,
      strategySummary:
        'Ngày 1 bắt buộc thực hiện Diagnostic Test. Hệ thống tuyệt đối không giả định trước chương yếu: ngay sau khi nộp bài, các chương Đã nắm vững (≥80%) sẽ được rút gọn tự động, nhường quỹ thời gian 14 ngày cho các chương Mất gốc và Chưa chắc chắn.',
      diagnosticSummary: { pending: true },
      stages,
      dayPlan,
    });
  }

  // ĐÃ CÓ KẾT QUẢ CHẨN ĐOÁN: Phân loại từng chương thành mastered / uncertain / lost_foundation
  const chOrder = ['CH1', 'CH2', 'CH3', 'CH4', 'CH5'];
  const classified = chOrder.map((chId) => {
    const info = diagnosticBreakdown[chId] || { correct: 0, total: 2, pct: 0 };
    const status = classifyChapterStatus(info.pct);
    // Ưu tiên đặc biệt CH3 (Không gian Véc-tơ) và CH2 (Thao tác Ma trận) nếu yếu theo đúng yêu cầu Mục 3 Nhóm 2
    const priorityBoost = (chId === 'CH3' || chId === 'CH2') && status !== 'mastered' ? 10 : 0;
    const urgency = (100 - info.pct) + priorityBoost;
    return { chId, ...info, status, urgency };
  });

  const lostList = classified.filter((c) => c.status === 'lost_foundation').sort((a, b) => b.urgency - a.urgency);
  const uncertainList = classified.filter((c) => c.status === 'uncertain').sort((a, b) => b.urgency - a.urgency);
  const masteredList = classified.filter((c) => c.status === 'mastered');

  const topicsByCh = {};
  for (const t of topics) {
    if (!topicsByCh[t.chapter_id]) topicsByCh[t.chapter_id] = [];
    topicsByCh[t.chapter_id].push(t);
  }

  const stages = [
    {
      stage_number: 1,
      stage_title: 'Chặng 1 (Ngày 1): Chẩn đoán Lỗ hổng & Phân tích Nguyên nhân mất điểm',
      stage_goal: `Đã phân tách: ${lostList.length} chương Mất gốc, ${uncertainList.length} chương Chưa chắc chắn, rút gọn ${masteredList.length} chương Đã nắm vững.`,
      completion_criteria: 'Hoàn thành phân tích lỗi sai đầu vào theo 4 nhóm James Reason.',
    },
    {
      stage_number: 2,
      stage_title: 'Chặng 2 (Ngày 2–8): Tái thiết Nền tảng các Chương Mất gốc (Ưu tiên số 1)',
      stage_goal:
        lostList.length > 0
          ? `Tập trung sâu khắc phục ${lostList.map((c) => c.chId).join(', ')} (đặc biệt xoáy vào Không gian Véc-tơ / Ma trận đang mất điểm).`
          : 'Không có chương mất gốc nặng — chuyển thẳng sang luyện sâu các bẫy điều kiện & sai dấu.',
      completion_criteria: 'Giải thích được nguyên nhân từng câu sai chẩn đoán và làm đúng bài tập tương tự.',
    },
    {
      stage_number: 3,
      stage_title: 'Chặng 3 (Ngày 9–12): Gia cố Chương Chưa chắc chắn & Lướt nhanh phần Đã vững',
      stage_goal: `Chuẩn hóa điều kiện áp dụng định lý ở ${uncertainList.map((c) => c.chId).join(', ') || 'các chủ đề trung gian'}; rút gọn ${masteredList.map((c) => c.chId).join(', ') || '0 chương'} chỉ còn thẻ Flashcard duy trì.`,
      completion_criteria: 'Không lặp lại lỗi Slip (sai dấu) và Lapse (quên điều kiện) trong phiên luyện lại.',
    },
    {
      stage_number: 4,
      stage_title: 'Chặng 4 (Ngày 13–14): Kiểm tra Đối chiếu (Post-Remediation Comparison)',
      stage_goal: 'Đo lường mức cải thiện điểm số từng chương đối chiếu trực tiếp với bài Chẩn đoán Ngày 1.',
      completion_criteria: 'Đạt ≥ 80% Bài kiểm tra Đối chiếu Ngày 14 và xử lý hết lỗi tồn đọng.',
    },
  ];

  const dayPlan = [
    {
      day: 1,
      stage: 1,
      topicId: 'T2_MATRIX_DET',
      chapterId: 'CH2',
      type: 'diagnostic_test',
      mins: 20,
      masteryTag: 'completed_diag',
      completed: 1,
      title: `Kết quả Chẩn đoán Ngày 1 (${course.code}) – Đã lập bản đồ lỗ hổng`,
      desc: `Đã tự động rút gọn: ${masteredList.map((m) => m.chId).join(', ') || 'Không có'}. Ưu tiên khắc phục ngay: ${[...lostList, ...uncertainList].map((x) => x.chId).join(', ') || 'Ôn nâng cao'}.`,
      gate: 0,
    },
  ];

  let dayCursor = 2;

  // Phân bổ ngày sâu (2 ngày / chương) cho các chương lost_foundation (ưu tiên CH3 & CH2 lên trước nếu yếu)
  const priorityQueue = [...lostList, ...uncertainList];
  for (const item of priorityQueue) {
    const chTopics = topicsByCh[item.chId] || [];
    const stageNum = item.status === 'lost_foundation' ? 2 : 3;

    for (const tp of chTopics) {
      if (dayCursor > 12) break;
      const isMatrixOrQuad = tp.id === 'T2_MATRIX_DET' || tp.id === 'T5_QUAD_SYLVESTER';
      dayPlan.push({
        day: dayCursor,
        stage: stageNum,
        topicId: tp.id,
        chapterId: item.chId,
        type: 'remedial_drill',
        mins: item.status === 'lost_foundation' ? 25 : 18,
        masteryTag: item.status,
        title:
          item.status === 'lost_foundation'
            ? `[Khắc phục Mất gốc ${item.chId}] Học lại bản chất & Sửa bẫy lỗi: ${tp.title}`
            : `[Gia cố Chưa chắc ${item.chId}] Rà Checklist điều kiện & Luyện bẫy: ${tp.title}`,
        desc: isMatrixOrQuad
          ? 'Bắt buộc bật Lưới dấu ma trận (Matrix Sign Grid) + đọc giải thích nguyên nhân lỗi sai và làm bài tương tự.'
          : 'Xem nguyên nhân lỗi thường gặp, kiểm tra Checklist điều kiện trước khi làm bài tập tương tự.',
        gate: 1,
      });

      if (item.status === 'lost_foundation' && dayCursor < 12) {
        dayPlan.push({
          day: Math.min(12, dayCursor + 1),
          stage: stageNum,
          topicId: tp.id,
          chapterId: item.chId,
          type: 'spaced_review',
          mins: 10,
          reviewOrigin: dayCursor,
          masteryTag: item.status,
          title: `Ôn giãn cách (+1/+3 ngày) khóa chặt lỗ hổng: ${tp.title}`,
          desc: 'Truy xuất chủ động lại công thức và điều kiện từng làm mất điểm ở bài Chẩn đoán.',
          gate: 1,
        });
      }
      dayCursor++;
    }
  }

  // Các chương ĐÃ NẮM VỮNG (mastered): Tự động rút gọn chỉ còn 1 nhiệm vụ lướt nhanh 8 phút (không bắt học lại lý thuyết dài!)
  if (masteredList.length > 0) {
    const compactDay = Math.min(12, Math.max(dayCursor, 11));
    for (const m of masteredList) {
      const firstTopic = (topicsByCh[m.chId] || [])[0];
      if (!firstTopic) continue;
      dayPlan.push({
        day: compactDay,
        stage: 3,
        topicId: firstTopic.id,
        chapterId: m.chId,
        type: 'flashcard_gate',
        mins: 8,
        masteryTag: 'mastered',
        title: `[Đã nắm vững ${m.chId} – Tự động rút gọn 80%] Lướt nhanh Tờ công thức 1 trang`,
        desc: `Bạn đạt ${m.pct}% ở ${m.chId} trong bài Chẩn đoán — hệ thống tự động bỏ qua bài giảng cơ bản, chỉ giữ 1 lượt kiểm tra Flashcard duy trì.`,
        gate: 0,
      });
    }
  }

  // Điền đầy hợp lý tới Ngày 13–14 nếu người học nắm vững nhiều chương
  while (dayCursor <= 12) {
    const targetCh = priorityQueue[0] ? priorityQueue[0].chId : 'CH3';
    const targetTp = (topicsByCh[targetCh] || topics)[0];
    dayPlan.push({
      day: dayCursor,
      stage: 3,
      topicId: targetTp.id,
      chapterId: targetCh,
      type: 'guided_practice',
      mins: 20,
      masteryTag: priorityQueue[0] ? priorityQueue[0].status : 'mastered',
      title: `Luyện đề cọ xát chống mất điểm oan (${course.code}) – Phiên Ngày ${dayCursor}`,
      desc: 'Giải bài tập phân loại theo 3 cấp gợi ý, rèn phản xạ kiểm tra điều kiện biên.',
      gate: 0,
    });
    dayCursor++;
  }

  dayPlan.push({
    day: 13,
    stage: 4,
    topicId: 'T3_BASIS_COORD',
    chapterId: 'CH3',
    type: 'spaced_review',
    mins: 15,
    reviewOrigin: 6,
    masteryTag: 'uncertain',
    title: 'Ngày 13: Rà soát Nhật ký lỗi sai James Reason & Chu kỳ ôn 1–3–7',
    desc: 'Kiểm tra lại toàn bộ các lỗi Lapse / Slip / Mistake đã ghi nhận từ Ngày 1 đến Ngày 12.',
    gate: 1,
  });

  dayPlan.push({
    day: 14,
    stage: 4,
    topicId: 'T4_EIGEN_DIAG',
    chapterId: 'CH4',
    type: 'stage_test',
    mins: 25,
    masteryTag: 'comparison_final',
    title: `Ngày 14: Bài Kiểm tra Đối chiếu Cải thiện (${course.code}) vs Chẩn đoán Ngày 1`,
    desc: 'Chấm điểm theo từng chương và xuất biểu đồ so sánh trực tiếp trước – sau 14 ngày khắc phục.',
    gate: 0,
  });

  const diagSummaryObj = {
    pending: false,
    chapters: classified,
    lostCount: lostList.length,
    uncertainCount: uncertainList.length,
    masteredCount: masteredList.length,
  };

  return insertRoadmapWithItems(db, {
    userId: user.id,
    courseCode: course.code,
    learnerGroup: 2,
    title: `Lộ trình Khắc phục Cá nhân 14 Ngày – ${course.code} (Tối ưu từ Chẩn đoán)`,
    mode: 'diagnostic_remedial_14d',
    totalDays: 14,
    strategySummary:
      `Sinh tự động từ kết quả Diagnostic Test của riêng bạn: Rút gọn ${masteredList.length} chương đã nắm vững (${masteredList.map((c) => c.chId).join(', ') || 'không có'}), ` +
      `dồn trọng tâm vào ${lostList.length} chương mất gốc (${lostList.map((c) => c.chId).join(', ') || 'không có'}) và ${uncertainList.length} chương chưa chắc chắn (${uncertainList.map((c) => c.chId).join(', ') || 'không có'}).`,
    diagnosticSummary: diagSummaryObj,
    stages,
    dayPlan,
  });
}

function buildGroup3Roadmap(db, user, course) {
  // NHÓM 3: Sinh viên đã PASS Đại số – Duy trì trí nhớ dài hạn (5–15p/phiên), Sơ đồ tư duy & Ứng dụng chuyên ngành
  // Tuyệt đối KHÔNG bắt làm lộ trình luyện thi hay bài tập tính toán tay nặng!
  const stages = [
    {
      stage_number: 1,
      stage_title: 'Trụ cột 1: Bản chất Biến đổi Ma trận & Hệ phương trình trong Mô hình hóa',
      stage_goal: 'Giữ vững trực giác nhân ma trận, hạng và điều kiện khả nghịch để đọc hiểu mô hình chuyên ngành.',
      completion_criteria: 'Ôn nhanh 10 phút Flashcard bản chất & khám phá liên kết Sơ đồ tư duy Chương 1–2.',
    },
    {
      stage_number: 2,
      stage_title: 'Trụ cột 2: Cấu trúc Không gian con, Cơ sở & Phép đổi Hệ quy chiếu',
      stage_goal: 'Kết nối không gian véc-tơ, số chiều và ma trận chuyển cơ sở với Không gian trạng thái & Đặc trưng dữ liệu.',
      completion_criteria: 'Hoàn thành phiên truy xuất 5–15 phút về cơ sở, tọa độ và định lý số chiều.',
    },
    {
      stage_number: 3,
      stage_title: 'Trụ cột 3: Phổ Trị riêng, Véc-tơ riêng & Phân rã Ma trận',
      stage_goal: 'Nắm chắc ý nghĩa vật lý/dữ liệu của Av = λv trong PCA (Học máy), Chuỗi Markov và Dao động hệ thống.',
      completion_criteria: 'Truy xuất thành công điều kiện chéo hóa và ý nghĩa trị riêng theo nhịp 1–3–7.',
    },
    {
      stage_number: 4,
      stage_title: 'Trụ cột 4: Hình chiếu Trực giao, Bình phương Tối thiểu & Dạng toàn phương',
      stage_goal: 'Vận dụng hình chiếu Euclide vào Hồi quy tuyến tính (OLS) và tiêu chuẩn Sylvester vào Tối ưu lồi.',
      completion_criteria: 'Duy trì chuỗi ôn giãn cách dài hạn 5–15 phút/phiên, tra cứu tức thì khi học chuyên ngành.',
    },
  ];

  const dayPlan = [
    { day: 1, stage: 1, topicId: 'T2_MATRIX_DET', chapterId: 'CH2', type: 'quick_maintenance', mins: 10, masteryTag: 'retention', title: 'Phiên 10 phút: Bản chất Phép nhân Ma trận, Nghịch đảo & Độ nhạy hệ Ax = b', desc: 'Ôn Flashcard bản chất (không tính tay nặng) + xem ứng dụng trong Phương pháp tính, Robot & Leontief.', gate: 0 },
    { day: 2, stage: 1, topicId: 'T2_RANK_SYSTEMS', chapterId: 'CH2', type: 'mindmap_connect', mins: 8, masteryTag: 'retention', title: 'Sơ đồ tư duy: Từ Khử Gauss r(A) đến Không gian cột & Hệ phương trình', desc: 'Khám phá mối quan hệ giữa Hạng ma trận (Ch.2), Chiều không gian con (Ch.3) và Ảnh ánh xạ (Ch.4).', gate: 0 },
    { day: 4, stage: 2, topicId: 'T3_BASIS_COORD', chapterId: 'CH3', type: 'quick_maintenance', mins: 12, reviewOrigin: 1, masteryTag: 'retention', title: 'Phiên 12 phút (Nhịp +3): Cơ sở, Tọa độ & Đổi hệ quy chiếu chuyên ngành', desc: 'Ôn giãn cách công thức P_{B→B\'} và cách biểu diễn tín hiệu/dữ liệu trong cơ sở mới.', gate: 0 },
    { day: 6, stage: 2, topicId: 'T4_LINMAP_KER_IM', chapterId: 'CH4', type: 'mindmap_connect', mins: 10, masteryTag: 'retention', title: 'Bản chất ker(f), Im(f) & Mất mát thông tin qua các tầng biến đổi tuyến tính', desc: 'Liên hệ trực tiếp với Mạng nơ-ron (IT3190), Mã hóa kênh truyền (ET3260) và Điều khiển (EE3280).', gate: 0 },
    { day: 8, stage: 3, topicId: 'T4_EIGEN_DIAG', chapterId: 'CH4', type: 'quick_maintenance', mins: 12, reviewOrigin: 1, masteryTag: 'retention', title: 'Phiên 12 phút (Nhịp +7): Trị riêng, Chéo hóa & Phân tích thành phần chính PCA', desc: 'Tại sao véc-tơ riêng của ma trận hiệp phương sai giữ lại nhiều thông tin nhất? Ôn nhanh không đặt bút tính bậc 3.', gate: 0 },
    { day: 11, stage: 4, topicId: 'T5_EUCLID_GRAM', chapterId: 'CH5', type: 'quick_maintenance', mins: 10, masteryTag: 'retention', title: 'Phiên 10 phút: Hình chiếu Trực giao & Bản chất Bình phương tối thiểu (Least Squares)', desc: 'Hiểu trọn vẹn công thức β = (X^T X)^{-1}X^T y bằng một hình vẽ chiếu vuông góc trong không gian Euclide.', gate: 0 },
    { day: 14, stage: 4, topicId: 'T5_QUAD_SYLVESTER', chapterId: 'CH5', type: 'mindmap_connect', mins: 10, reviewOrigin: 8, masteryTag: 'retention', title: 'Phiên 10 phút: Dạng toàn phương, Ma trận Hesse & Bài toán Tối ưu lồi', desc: 'Kết nối tiêu chuẩn Sylvester và trị riêng dương với cực trị Giải tích II/III, Tối ưu hóa & Kinh tế lượng.', gate: 0 },
  ];

  return insertRoadmapWithItems(db, {
    userId: user.id,
    courseCode: course.code,
    learnerGroup: 3,
    title: `Chế độ Duy trì Nền tảng & Liên môn Dài hạn (Đã PASS ${course.code})`,
    mode: 'long_term_retention_5_15m',
    totalDays: 14,
    strategySummary:
      'Không giao bài tập tính toán nặng hay áp lực luyện thi. Tập trung vào các phiên truy xuất ngắn 5–15 phút theo nhịp giãn cách 1–3–7, Sơ đồ tư duy kết nối 5 chương, Tra cứu nhanh công thức và bản đồ vận dụng Đại số vào các học phần chuyên ngành tiếp theo tại HUST.',
    diagnosticSummary: {},
    stages,
    dayPlan,
  });
}

function insertRoadmapWithItems(db, payload) {
  db.prepare('UPDATE roadmaps SET is_active = 0 WHERE user_id = ?').run(payload.userId);

  const res = db
    .prepare(
      `INSERT INTO roadmaps (user_id, course_code, learner_group, title, mode, total_days, strategy_summary, diagnostic_summary_json, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`
    )
    .run(
      payload.userId,
      payload.courseCode,
      payload.learnerGroup,
      payload.title,
      payload.mode,
      payload.totalDays,
      payload.strategySummary,
      JSON.stringify(payload.diagnosticSummary || {})
    );

  const roadmapId = Number(res.lastInsertRowid);
  const stageMap = Object.fromEntries(payload.stages.map((s) => [s.stage_number, s]));

  const insItem = db.prepare(
    `INSERT INTO roadmap_items (
      roadmap_id, stage_number, stage_title, stage_goal, completion_criteria,
      day_number, order_index, item_type, topic_id, chapter_id,
      title, description, estimated_minutes, mastery_tag, review_origin_day,
      requires_flashcard_gate, flashcard_gate_passed, completed
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  payload.dayPlan.forEach((item, idx) => {
    const st = stageMap[item.stage] || payload.stages[0];
    insItem.run(
      roadmapId,
      st.stage_number,
      st.stage_title,
      st.stage_goal,
      st.completion_criteria,
      item.day,
      idx + 1,
      item.type,
      item.topicId || null,
      item.chapterId || null,
      item.title,
      item.desc,
      item.mins || 15,
      item.masteryTag || 'standard',
      item.reviewOrigin || null,
      item.gate ? 1 : 0,
      item.completed ? 1 : 0,
      item.completed ? 1 : 0
    );
  });

  // Khởi tạo lịch Flashcard ban đầu cho user nếu chưa có
  const cards = db.prepare('SELECT id, for_groups_json FROM flashcards').all();
  const insReview = db.prepare(
    `INSERT OR IGNORE INTO flashcard_reviews (user_id, flashcard_id, memory_level, interval_step, next_review_day, next_review_date)
     VALUES (?, ?, 'new', 0, 1, date('now'))`
  );
  for (const c of cards) {
    const groups = JSON.parse(c.for_groups_json || '[1,2,3]');
    if (groups.includes(payload.learnerGroup)) {
      insReview.run(payload.userId, c.id);
    }
  }

  return roadmapId;
}

function generateRoadmapForUser(db, userId, diagnosticBreakdown = null) {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  if (!user) throw new Error('User not found');
  const course = db.prepare('SELECT * FROM courses WHERE code = ?').get(user.course_code);
  if (!course) throw new Error(`Course ${user.course_code} not found`);
  const mappings = db.prepare('SELECT * FROM course_chapter_mappings WHERE course_code = ?').all(course.code);
  const mapByCh = Object.fromEntries(mappings.map((m) => [m.chapter_id, m]));
  const allTopics = db.prepare('SELECT * FROM topics ORDER BY order_index ASC').all();
  const topics = filterTopicsForCourse(allTopics, course, mapByCh);

  if (user.learner_group === 1) {
    return buildGroup1Roadmap(db, user, course, mappings, topics);
  }
  if (user.learner_group === 2) {
    return buildGroup2Roadmap(db, user, course, mappings, topics, diagnosticBreakdown);
  }
  return buildGroup3Roadmap(db, user, course);
}

// Cập nhật lịch ôn tập giãn cách 1–3–7 dựa trên tự đánh giá truy xuất chủ động
function recordFlashcardReview(db, userId, flashcardId, memoryLevel, currentDay = 1) {
  if (!['forgot', 'partial', 'good'].includes(memoryLevel)) {
    throw new Error('Mức độ ghi nhớ không hợp lệ (forgot | partial | good)');
  }

  const existing = db
    .prepare('SELECT * FROM flashcard_reviews WHERE user_id = ? AND flashcard_id = ?')
    .get(userId, flashcardId);

  let step = existing ? existing.interval_step : 0;
  let successes = existing ? existing.successful_retrievals : 0;
  const total = (existing ? existing.total_reviews : 0) + 1;

  let deltaDays = 1;
  if (memoryLevel === 'forgot') {
    // Chưa nhớ -> đưa ngay trở lại lịch ôn ngày tiếp theo (+1 ngày), reset bậc 1–3–7
    step = 0;
    deltaDays = 1;
  } else if (memoryLevel === 'partial') {
    // Nhớ một phần -> giữ ở nhịp ngắn (1 hoặc 3 ngày)
    step = Math.min(1, step);
    deltaDays = SPACED_INTERVALS[step];
    successes += 1;
  } else {
    // Nhớ tốt -> tiến lên nhịp 1 -> 3 -> 7 -> 14 ngày
    deltaDays = SPACED_INTERVALS[Math.min(step, SPACED_INTERVALS.length - 1)];
    step = Math.min(step + 1, SPACED_INTERVALS.length - 1);
    successes += 1;
  }

  const nextDay = currentDay + deltaDays;
  db.prepare(
    `INSERT INTO flashcard_reviews (
      user_id, flashcard_id, memory_level, interval_step,
      successful_retrievals, total_reviews, next_review_day, next_review_date, last_reviewed_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, date('now', '+' || ? || ' days'), datetime('now'))
    ON CONFLICT(user_id, flashcard_id) DO UPDATE SET
      memory_level = excluded.memory_level,
      interval_step = excluded.interval_step,
      successful_retrievals = excluded.successful_retrievals,
      total_reviews = excluded.total_reviews,
      next_review_day = excluded.next_review_day,
      next_review_date = excluded.next_review_date,
      last_reviewed_at = excluded.last_reviewed_at`
  ).run(userId, flashcardId, memoryLevel, step, successes, total, nextDay, deltaDays);

  // Mở khóa cổng Flashcard (flashcard_gate_passed) cho nhiệm vụ cùng chương của người học
  const card = db.prepare('SELECT chapter_id FROM flashcards WHERE id = ?').get(flashcardId);
  if (card) {
    const activeRoadmap = db.prepare('SELECT id FROM roadmaps WHERE user_id = ? AND is_active = 1').get(userId);
    if (activeRoadmap) {
      db.prepare(
        `UPDATE roadmap_items
         SET flashcard_gate_passed = 1
         WHERE roadmap_id = ? AND chapter_id = ?`
      ).run(activeRoadmap.id, card.chapter_id);
    }
  }

  return {
    flashcardId,
    memoryLevel,
    intervalStep: step,
    nextIntervalDays: deltaDays,
    nextReviewDay: nextDay,
    successfulRetrievals: successes,
    totalReviews: total,
  };
}

// Phân loại lỗi theo mô hình James Reason (Lapse, Slip, Mistake, Violation)
function evaluateExerciseSubmission(db, userId, exercise, payload) {
  const { selectedAnswer = '', hintsUsed = 0, timeSpentSeconds = 0, forceRevealWithoutAttempt = false } = payload;

  // Nhận diện lỗi VIOLATION (Vi phạm quy trình học có chủ ý: đòi mở đáp án ngay khi chưa thử hoặc nộp bừa < 4 giây lặp lại)
  if (forceRevealWithoutAttempt) {
    const logRes = db
      .prepare(
        `INSERT INTO error_logs (user_id, exercise_id, chapter_id, topic_id, reason_type, error_label, cause_explanation, remediation_advice)
         VALUES (?, ?, ?, ?, 'violation', ?, ?, ?)`
      )
      .run(
        userId,
        exercise.id,
        exercise.chapter_id,
        exercise.topic_id,
        'Bỏ qua bước tự thử giải để yêu cầu xem đáp án ngay',
        'Theo mô hình James Reason, đây là lỗi Violation (vi phạm quy trình truy xuất chủ động), gây ảo giác hiểu bài nhưng quên trắng trong phòng thi.',
        'Thực hiện phiên tập trung 15 phút, mở lần lượt Gợi ý 1 (định hướng) → Gợi ý 2 (phương pháp) và tự chọn phương án thử trước khi đối chiếu lời giải.'
      );
    return {
      allowedSolution: false,
      violationDetected: true,
      errorLogId: Number(logRes.lastInsertRowid),
      reasonType: 'violation',
      message: 'Hệ thống từ chối mở lời giải ngay lập tức để bảo vệ trí nhớ dài hạn. Hãy chọn câu trả lời thử của bạn (hoặc xem Gợi ý bậc thang 1–2–3) trước!',
    };
  }

  const normalized = String(selectedAnswer).trim().toUpperCase();
  const isCorrect = normalized === exercise.correct_answer;
  const trapMap = JSON.parse(exercise.error_trap_map_json || '{}');

  let reasonInfo = null;
  if (!isCorrect) {
    if (timeSpentSeconds > 0 && timeSpentSeconds < 4 && hintsUsed === 0) {
      reasonInfo = {
        reason: 'violation',
        label: 'Khoanh vội dưới 4 giây không kiểm tra điều kiện',
        cause: 'Trả lời quá nhanh không qua bước đọc điều kiện biên hoặc nháp kiểm chứng.',
        remediation: 'Áp dụng quy tắc phiên học 15 phút: đọc Checklist điều kiện chương và sử dụng Gợi ý bậc 1 trước khi chốt đáp án.',
      };
    } else if (trapMap[normalized]) {
      reasonInfo = trapMap[normalized];
    } else {
      reasonInfo = {
        reason: 'mistake',
        label: 'Áp dụng chưa đúng phương pháp hoặc biến đổi trung gian',
        cause: 'Chưa khớp điều kiện định lý hoặc nhầm bước chuyển đổi đại số.',
        remediation: 'Xem lại Tờ công thức 1 trang và đối chiếu từng bước trong Gợi ý 3.',
      };
    }

    db.prepare(
      `INSERT INTO error_logs (user_id, exercise_id, chapter_id, topic_id, reason_type, error_label, cause_explanation, remediation_advice)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      userId,
      exercise.id,
      exercise.chapter_id,
      exercise.topic_id,
      reasonInfo.reason,
      reasonInfo.label,
      reasonInfo.cause,
      reasonInfo.remediation
    );
  }

  db.prepare(
    `INSERT INTO exercise_attempts (user_id, exercise_id, selected_answer, is_correct, hints_used, time_spent_seconds, solution_unlocked, reason_error_type)
     VALUES (?, ?, ?, ?, ?, ?, 1, ?)`
  ).run(
    userId,
    exercise.id,
    normalized,
    isCorrect ? 1 : 0,
    hintsUsed,
    timeSpentSeconds,
    reasonInfo ? reasonInfo.reason : null
  );

  return {
    isCorrect,
    correctAnswer: exercise.correct_answer,
    allowedSolution: true,
    fullSolutionMarkdown: exercise.full_solution_markdown,
    reasonAnalysis: reasonInfo,
  };
}

module.exports = {
  SPACED_INTERVALS,
  classifyChapterStatus,
  generateRoadmapForUser,
  recordFlashcardReview,
  evaluateExerciseSubmission,
};
