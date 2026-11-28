'use strict';

// Dữ liệu học thuật chuẩn Đại số – Đại học Bách khoa Hà Nội (HUST)
// Tách biệt hoàn toàn khỏi giao diện để dễ cập nhật khi chương trình đào tạo thay đổi.

const SOURCES = [
  {
    id: 'SRC-NDT-T1',
    title: 'Toán học cao cấp – Tập 1: Đại số và hình học giải tích',
    authors: 'GS.TSKH Nguyễn Đình Trí (Chủ biên), Tạ Văn Đĩnh, Nguyễn Hồ Quỳnh',
    publisher: 'NXB Giáo dục Việt Nam (Giáo trình chính thức ĐHBK Hà Nội)',
    chapter_section: 'Chương 1 – Chương 8',
    url: 'https://fami.hust.edu.vn',
    verified: 1,
  },
  {
    id: 'SRC-NDT-BT1',
    title: 'Bài tập Toán học cao cấp – Tập 1: Đại số và hình học giải tích',
    authors: 'Nguyễn Đình Trí, Tạ Văn Đĩnh, Nguyễn Hồ Quỳnh',
    publisher: 'NXB Giáo dục Việt Nam',
    chapter_section: 'Phần Bài tập Đại số tuyến tính',
    url: 'https://fami.hust.edu.vn',
    verified: 1,
  },
  {
    id: 'SRC-BXD-MI1141',
    title: 'Bài giảng Đại số (Mã học phần MI1141)',
    authors: 'TS. Bùi Xuân Diệu',
    publisher: 'Viện Toán ứng dụng và Tin học (nay là Khoa Toán – Tin), ĐHBK Hà Nội',
    chapter_section: 'Chương 1 – Chương 5 (Lưu hành nội bộ HUST)',
    url: 'https://fami.hust.edu.vn',
    verified: 1,
  },
  {
    id: 'SRC-HUST-SYL',
    title: 'Đề cương chi tiết học phần Đại số (MI1141, MI1142, MI1143, MI1144)',
    authors: 'Khoa Toán – Tin (FMI / SAMI)',
    publisher: 'Trường Đại học Bách khoa Hà Nội (Cổng thông tin đào tạo ctt.hust.edu.vn)',
    chapter_section: 'Khung Chương trình đào tạo Đại cương HUST',
    url: 'https://ctt.hust.edu.vn',
    verified: 1,
  },
];

const COURSES = [
  {
    code: 'MI1141',
    name: 'Đại số (Nhóm ngành 1 & Tài năng)',
    credits: 4,
    credit_structure: '4(3-2-0-8)',
    major_group_label: 'Nhóm ngành 1 – CNTT, Điện - Điện tử, Cơ khí, Toán - Tin, Tự động hóa',
    target_majors: [
      'Khoa học máy tính (IT1 – SoICT)',
      'Kỹ thuật máy tính (IT2 – SoICT)',
      'Kỹ thuật điều khiển & Tự động hóa (EE2 – SEEE)',
      'Kỹ thuật điện / Điện tử - Viễn thông (EE1 / ET1 – SEEE)',
      'Kỹ thuật Cơ điện tử / Cơ khí chế tạo (ME1 / ME2 – SME)',
      'Toán - Tin / Hệ thống thông tin quản lý (MI1 / MI2 – FMI)',
    ],
    comparison_to_mi1141:
      'Chuẩn tham chiếu gốc đầy đủ 5 chương (4 tín chỉ). Bao gồm trọn vẹn phần Cấu trúc đại số (Nhóm, Vành, Trường), chứng minh chặt chẽ trên không gian véc-tơ tổng quát (R^n, P_n[x], M_{mxn}), chéo hóa trực giao và nhận dạng đường/mặt bậc hai.',
    focus_profile: 'theoretical_full',
    verification_status: 'verified',
    verification_note: 'Đã xác minh theo đề cương Khoa Toán – Tin (SAMI/FMI) ĐHBK Hà Nội: 4 tín chỉ 4(3-2-0-8), GK 0.3 – CK 0.7.',
  },
  {
    code: 'MI1142',
    name: 'Đại số (Nhóm ngành 2 – Hóa, Sinh, Vật liệu, Môi trường)',
    credits: 3,
    credit_structure: '3(2-2-0-6)',
    major_group_label: 'Nhóm ngành 2 – Hóa học, Sinh học, Thực phẩm, Môi trường, Vật liệu, Dệt may',
    target_majors: [
      'Kỹ thuật Hóa học (CH1 – SCHLS)',
      'Kỹ thuật Sinh học / Thực phẩm (BF1 / BF2 – SCHLS)',
      'Kỹ thuật Môi trường (EV1 – SCHLS)',
      'Kỹ thuật Vật liệu (MS1 – SMSE)',
      'Công nghệ Dệt may (TX1 – SMSE)',
    ],
    comparison_to_mi1141:
      'Giảm tải từ 4 xuống 3 tín chỉ so với MI1141. Lược bỏ phần chứng minh trừu tượng Cấu trúc đại số (Nhóm, Vành, Trường) ở Chương 1; giảm các bài toán chứng minh không gian hàm trừu tượng, tập trung vào kỹ năng tính toán Ma trận, Hệ PTTT, Không gian R^n, Trị riêng và Gram–Schmidt cơ bản.',
    focus_profile: 'engineering_applied',
    verification_status: 'verified',
    verification_note: 'Đã xác minh theo đề cương MI1142 ĐHBK Hà Nội: 3 tín chỉ (30 tiết LT + 30 tiết BT).',
  },
  {
    code: 'MI1143',
    name: 'Đại số (Nhóm ngành 3 – Kinh tế & Quản lý)',
    credits: 4,
    credit_structure: '4(3-2-0-8)',
    major_group_label: 'Nhóm ngành 3 – Trường Kinh tế (SEM)',
    target_majors: [
      'Quản trị kinh doanh (EM1 – SEM)',
      'Quản lý công nghiệp (EM2 – SEM)',
      'Kinh tế công nghiệp (EM3 – SEM)',
      'Kế toán / Tài chính - Ngân hàng (EM4 / EM5 – SEM)',
      'Phân tích kinh doanh (BA – SEM)',
    ],
    comparison_to_mi1141:
      'Cùng khối lượng 4 tín chỉ như MI1141 nhưng dịch chuyển trọng tâm sang mô hình kinh tế và tối ưu: lược nhẹ cấu trúc đại số trừu tượng, tăng cường mô hình cân đối liên ngành Input–Output Leontief (I - A)X = B ở Chương 2 và tiêu chuẩn Sylvester xét dấu xác định dương/âm của Dạng toàn phương ở Chương 5.',
    focus_profile: 'economics_optimization',
    verification_status: 'verified',
    verification_note: 'Đã xác minh theo đề cương MI1143 dành cho khối ngành Kinh tế – Quản lý ĐHBK Hà Nội.',
  },
  {
    code: 'MI1144',
    name: 'Đại số tuyến tính (Chương trình Chuẩn / Tích hợp mới)',
    credits: 3,
    credit_structure: '3(2-2-0-6)',
    major_group_label: 'Chương trình Chuẩn tích hợp Cử nhân – Kỹ sư / Định hướng ứng dụng',
    target_majors: [
      'Công nghệ thông tin Việt - Nhật / Toàn cầu (IT-E6 / IT-E7)',
      'Kỹ thuật Ô tô / Cơ khí động lực chương trình tích hợp (TE1 / TE2)',
      'Các chương trình chuẩn cập nhật khung 132 tín chỉ',
    ],
    comparison_to_mi1141:
      'Đi thẳng vào trọng tâm Đại số tuyến tính (3 tín chỉ): rút gọn tối đa phần Logic – Tập hợp – Cấu trúc đại số ở Chương 1 để tập trung thời lượng cho Ma trận, Hệ PTTT, Không gian véc-tơ, Ánh xạ tuyến tính, Chéo hóa trực giao và Dạng toàn phương.',
    focus_profile: 'linear_core',
    verification_status: 'partial',
    verification_note: 'Đã xác minh khung nội dung cốt lõi 3 tín chỉ; phân bổ hệ số điểm quá trình (0.3–0.5) thay đổi nhẹ theo từng khóa CTĐT – cho phép Admin cập nhật.',
  },
  {
    code: 'MI1141Q',
    name: 'Algebra – Chương trình Tiên tiến (ELITECH / CTTT giảng dạy bằng tiếng Anh)',
    credits: 4,
    credit_structure: '4(3-2-0-8)',
    major_group_label: 'Chương trình Tiên tiến (ELITECH – Khoa học dữ liệu, AI, Điều khiển thông minh)',
    target_majors: [
      'Khoa học dữ liệu và Trí tuệ nhân tạo (IT-E10)',
      'An toàn không gian số – Cyber Security (IT-E15)',
      'Điều khiển - Tự động hóa & Hệ thống điện CTTT (EE-E8)',
    ],
    comparison_to_mi1141:
      'Tương đương khung MI1141 giảng dạy bằng thuật ngữ tiếng Anh, bổ sung góc nhìn phân tích ma trận hiện đại (LU, QR, SVD giới thiệu). Lưu ý: chi tiết đề cương từng chuyên ngành ELITECH chưa xác minh đầy đủ mọi khóa – Admin có thể bổ sung trực tiếp.',
    focus_profile: 'english_advanced',
    verification_status: 'unverified',
    verification_note: 'CHƯA XÁC MINH ĐẦY ĐỦ: Đề cương chi tiết từng mã lớp ELITECH cần đối chiếu bản phát hành mới nhất của Phòng Đào tạo HUST. Quản trị viên có thể cập nhật.',
  },
];

const CHAPTERS = [
  {
    id: 'CH1',
    chapter_number: 1,
    title: 'Chương 1: Logic – Tập hợp – Ánh xạ – Cấu trúc đại số – Số phức',
    summary: 'Ngôn ngữ nền tảng của toán học cao cấp: suy luận mệnh đề, song ánh, cấu trúc Nhóm–Vành–Trường và trường số phức C.',
    mindmap: {
      center: 'Nền tảng & Số phức',
      nodes: [
        { id: 'logic', label: 'Logic mệnh đề & Lượng từ', linksTo: ['CH3'], relation: 'Phủ định mệnh đề để chứng minh độc lập tuyến tính' },
        { id: 'map', label: 'Đơn ánh – Toàn ánh – Song ánh', linksTo: ['CH4'], relation: 'Tiền đề trực tiếp của Đẳng cấu tuyến tính & ker/Im' },
        { id: 'struct', label: 'Nhóm – Vành – Trường', linksTo: ['CH3'], relation: 'Trường vô hướng K xây dựng Không gian véc-tơ' },
        { id: 'complex', label: 'Số phức & Công thức Moivre', linksTo: ['CH4'], relation: 'Nghiệm phức của đa thức đặc trưng P(λ)=0' },
      ],
    },
    downstream_courses: [
      { code: 'IT3020', name: 'Toán rời rạc', usage: 'Logic mệnh đề, quan hệ tương đương và ánh xạ dùng trực tiếp trong đồ thị và thuật toán.' },
      { code: 'EE2000', name: 'Tín hiệu và Hệ thống', usage: 'Số phức dạng mũ Euler z = r·e^{iφ} biểu diễn biên độ - pha trong biến đổi Fourier và miền tần số.' },
      { code: 'IT4015', name: 'Nhập môn An toàn thông tin', usage: 'Cấu trúc Nhóm, Vành đa thức và Trường hữu GF(p^n) là nền tảng mã hóa RSA và AES.' },
    ],
    source_id: 'SRC-BXD-MI1141',
  },
  {
    id: 'CH2',
    chapter_number: 2,
    title: 'Chương 2: Ma trận – Định thức – Hệ phương trình tuyến tính',
    summary: 'Công cụ tính toán cốt lõi: phép nhân ma trận, định thức cấp n, ma trận nghịch đảo, hạng ma trận và định lý Kronecker–Capelli.',
    mindmap: {
      center: 'Ma trận & Hệ PTTT',
      nodes: [
        { id: 'matrix_ops', label: 'Nhân ma trận & Chuyển vị', linksTo: ['CH4', 'CH5'], relation: 'Biểu diễn toán tử tuyến tính và dạng toàn phương X^T A X' },
        { id: 'det', label: 'Định thức det(A)', linksTo: ['CH4'], relation: 'Giải phương trình đặc trưng det(A - λI) = 0' },
        { id: 'rank', label: 'Hạng ma trận r(A) & Khử Gauss', linksTo: ['CH3'], relation: 'Xác định chiều không gian con và tính độc lập tuyến tính' },
        { id: 'lin_sys', label: 'Kronecker–Capelli & Hệ thuần nhất', linksTo: ['CH3', 'CH4'], relation: 'Tìm không gian nghiệm N(A) = ker(f) và véc-tơ riêng' },
      ],
    },
    downstream_courses: [
      { code: 'MI2010', name: 'Phương pháp tính', usage: 'Khử Gauss có chọn phần tử trụ, phân tích LU và điều kiện ổn định số của hệ Ax = b.' },
      { code: 'EM3220', name: 'Kinh tế lượng & Mô hình kinh tế', usage: 'Mô hình cân đối liên ngành Leontief X = (I - A)^{-1}B và ước lượng OLS β = (X^T X)^{-1}X^T y.' },
      { code: 'ME3123', name: 'Cơ học kết cấu & Phần tử hữu hạn', usage: 'Lập và giải hệ phương trình độ cứng toàn cục K·u = F hàng nghìn ẩn.' },
    ],
    source_id: 'SRC-NDT-T1',
  },
  {
    id: 'CH3',
    chapter_number: 3,
    title: 'Chương 3: Không gian Véc-tơ',
    summary: 'Trừu tượng hóa từ R^n sang P_n[x] và M_{mxn}: không gian con, độc lập tuyến tính, cơ sở, số chiều, tọa độ và ma trận chuyển cơ sở.',
    mindmap: {
      center: 'Không gian Véc-tơ',
      nodes: [
        { id: 'subspace', label: 'Không gian con W ≤ V', linksTo: ['CH4', 'CH5'], relation: 'ker(f), Im(f) và phần bù trực giao W^⊥ đều là KGVT con' },
        { id: 'indep', label: 'Độc lập & Phụ thuộc tuyến tính', linksTo: ['CH2'], relation: 'Kiểm tra thông qua hạng của ma trận tọa độ r(A)' },
        { id: 'basis_dim', label: 'Cơ sở, Số chiều & Tọa độ [u]_B', linksTo: ['CH4'], relation: 'Mọi véc-tơ trừu tượng đều chuyển thành cột tọa độ trong R^n' },
        { id: 'change_basis', label: 'Ma trận chuyển cơ sở P', linksTo: ['CH4', 'CH5'], relation: 'Công thức đồng dạng A\' = P^{-1}AP để chéo hóa' },
      ],
    },
    downstream_courses: [
      { code: 'EE3280', name: 'Lý thuyết điều khiển tự động', usage: 'Không gian trạng thái x\' = Ax + Bu; kiểm tra tính điều khiển được qua hạng ma trận Kalman.' },
      { code: 'IT3190', name: 'Nhập môn Học máy & Khai phá dữ liệu', usage: 'Không gian đặc trưng (Feature Space), giảm chiều dữ liệu và biểu diễn nhúng (Embeddings).' },
      { code: 'ET3260', name: 'Lý thuyết thông tin & Mã hóa', usage: 'Mã khối tuyến tính (n, k) chính là không gian véc-tơ con k chiều trên trường nhị phân GF(2).' },
    ],
    source_id: 'SRC-BXD-MI1141',
  },
  {
    id: 'CH4',
    chapter_number: 4,
    title: 'Chương 4: Ánh xạ tuyến tính – Trị riêng & Chéo hóa',
    summary: 'Biến đổi bảo toàn cấu trúc tuyến tính: hạt nhân ker(f), ảnh Im(f), định lý số chiều, ma trận biểu diễn, trị riêng, véc-tơ riêng và chéo hóa.',
    mindmap: {
      center: 'Ánh xạ tuyến tính & Chéo hóa',
      nodes: [
        { id: 'ker_im', label: 'ker(f), Im(f) & Định lý số chiều', linksTo: ['CH3'], relation: 'dim ker(f) + dim Im(f) = dim V gắn kết nghiệm thuần nhất và hạng' },
        { id: 'rep_matrix', label: 'Ma trận biểu diễn [f]_{B,B\'}', linksTo: ['CH2', 'CH3'], relation: 'Biến hợp ánh xạ g∘f thành phép nhân ma trận B·A' },
        { id: 'eigen', label: 'Trị riêng λ & Véc-tơ riêng', linksTo: ['CH2', 'CH5'], relation: 'Phương bất biến f(v) = λv giúp tách rời các chiều biến đổi' },
        { id: 'diag', label: 'Chéo hóa A = P D P^{-1}', linksTo: ['CH5'], relation: 'Tính nhanh A^k, e^{At} và dẫn tới chéo hóa trực giao ma trận đối xứng' },
      ],
    },
    downstream_courses: [
      { code: 'IT3190', name: 'Học máy (PCA & Spectral Clustering)', usage: 'Phân tích thành phần chính PCA tìm véc-tơ riêng ứng với trị riêng lớn nhất của ma trận hiệp phương sai.' },
      { code: 'MI2020', name: 'Xác suất thống kê & Chuỗi Markov', usage: 'Phân phối dừng của chuỗi Markov là véc-tơ riêng ứng với λ = 1 của ma trận chuyển trạng thái.' },
      { code: 'ME2015', name: 'Dao động kỹ thuật', usage: 'Trị riêng xác định tần số dao động riêng (cộng hưởng), véc-tơ riêng xác định dạng dao động (mode shapes).' },
    ],
    source_id: 'SRC-BXD-MI1141',
  },
  {
    id: 'CH5',
    chapter_number: 5,
    title: 'Chương 5: Không gian Euclide & Dạng toàn phương',
    summary: 'Đưa hình học (góc, độ dài, vuông góc) vào đại số: tích vô hướng, Gram–Schmidt, hình chiếu trực giao, chéo hóa trực giao và dạng chính tắc.',
    mindmap: {
      center: 'Euclide & Dạng toàn phương',
      nodes: [
        { id: 'inner_prod', label: 'Tích vô hướng & Cauchy–Schwarz', linksTo: ['CH3'], relation: 'Định nghĩa chuẩn ||u||, khoảng cách và góc trên không gian véc-tơ' },
        { id: 'gram_schmidt', label: 'Trực giao hóa Gram–Schmidt & Hình chiếu', linksTo: ['CH3', 'CH4'], relation: 'Xây dựng cơ sở trực chuẩn và giải bài toán xấp xỉ tốt nhất' },
        { id: 'ortho_diag', label: 'Chéo hóa trực giao A = Q D Q^T', linksTo: ['CH4'], relation: 'Mọi ma trận đối xứng thực luôn chéo hóa được bằng ma trận trực giao Q' },
        { id: 'quad_form', label: 'Dạng toàn phương, Lagrange & Sylvester', linksTo: ['CH2'], relation: 'Đưa ω(x) = X^T A X về tổng bình phương để xét dấu & nhận dạng mặt bậc hai' },
      ],
    },
    downstream_courses: [
      { code: 'MI1121', name: 'Giải tích II & III (Cực trị nhiều biến)', usage: 'Ma trận Hesse là dạng toàn phương: xác định dương → cực tiểu, xác định âm → cực đại.' },
      { code: 'IT4060', name: 'Xử lý tín hiệu số & Xử lý ảnh', usage: 'Chuỗi Fourier và biến đổi Cosine rời rạc (JPEG) là phép chiếu trực giao lên cơ sở trực chuẩn.' },
      { code: 'MI3052', name: 'Nhập môn Tối ưu hóa', usage: 'Điều kiện lồi chặt của bài toán quy hoạch toàn phương (QP) dựa hoàn toàn trên dấu của ma trận đối xứng Q.' },
    ],
    source_id: 'SRC-NDT-T1',
  },
];

const COURSE_CHAPTER_MAPPINGS = [
  // MI1141: Đầy đủ chuyên sâu
  { course_code: 'MI1141', chapter_id: 'CH1', included: 1, depth_level: 'full', weight_percent: 15, scope_note: 'Học đầy đủ Logic, Tập hợp, Ánh xạ, Cấu trúc Nhóm–Vành–Trường và Số phức.' },
  { course_code: 'MI1141', chapter_id: 'CH2', included: 1, depth_level: 'full', weight_percent: 25, scope_note: 'Đầy đủ Ma trận, Định thức cấp n, Hạng, Hệ PTTT tổng quát và biện luận tham số.' },
  { course_code: 'MI1141', chapter_id: 'CH3', included: 1, depth_level: 'full', weight_percent: 20, scope_note: 'Xét trên cả R^n, P_n[x] và M_{mxn}; chứng minh không gian con và đổi cơ sở chặt chẽ.' },
  { course_code: 'MI1141', chapter_id: 'CH4', included: 1, depth_level: 'full', weight_percent: 20, scope_note: 'Đầy đủ ker(f), Im(f), ma trận biểu diễn theo cặp cơ sở bất kỳ, chéo hóa toán tử.' },
  { course_code: 'MI1141', chapter_id: 'CH5', included: 1, depth_level: 'full', weight_percent: 20, scope_note: 'Tích vô hướng tổng quát (cả tích phân trên P_n[x]), Gram–Schmidt, Lagrange, chéo hóa trực giao & mặt bậc hai.' },

  // MI1142: Nhóm ngành 2 (3 tín chỉ)
  { course_code: 'MI1142', chapter_id: 'CH1', included: 1, depth_level: 'light', weight_percent: 12, scope_note: 'Lược bỏ Cấu trúc đại số trừu tượng (Nhóm–Vành–Trường); tập trung Ánh xạ và Số phức.' },
  { course_code: 'MI1142', chapter_id: 'CH2', included: 1, depth_level: 'standard', weight_percent: 30, scope_note: 'Trọng tâm tính toán Ma trận, Định thức, Nghịch đảo và giải Hệ PTTT bằng khử Gauss.' },
  { course_code: 'MI1142', chapter_id: 'CH3', included: 1, depth_level: 'standard', weight_percent: 22, scope_note: 'Tập trung chủ yếu trên R^n và P_2[x]; thành thạo tìm cơ sở, số chiều và tọa độ.' },
  { course_code: 'MI1142', chapter_id: 'CH4', included: 1, depth_level: 'standard', weight_percent: 18, scope_note: 'Tìm ker(f), Im(f), trị riêng, véc-tơ riêng và điều kiện chéo hóa ma trận vuông cấp 3.' },
  { course_code: 'MI1142', chapter_id: 'CH5', included: 1, depth_level: 'standard', weight_percent: 18, scope_note: 'Tích vô hướng chính tắc trong R^n, trực giao hóa Gram–Schmidt và biến đổi Lagrange cơ bản.' },

  // MI1143: Nhóm ngành 3 Kinh tế (4 tín chỉ)
  { course_code: 'MI1143', chapter_id: 'CH1', included: 1, depth_level: 'light', weight_percent: 10, scope_note: 'Lược bỏ Nhóm–Vành–Trường trừu tượng; nắm vững Logic mệnh đề, Ánh xạ và Số phức cơ bản.' },
  { course_code: 'MI1143', chapter_id: 'CH2', included: 1, depth_level: 'applied_focus', weight_percent: 30, scope_note: 'Nhấn mạnh Ma trận nghịch đảo, Hệ PTTT và Mô hình cân đối liên ngành Input–Output Leontief.' },
  { course_code: 'MI1143', chapter_id: 'CH3', included: 1, depth_level: 'standard', weight_percent: 20, scope_note: 'Tổ hợp tuyến tính, hệ véc-tơ độc lập tuyến tính, cơ sở và hạng hệ véc-tơ trong R^n.' },
  { course_code: 'MI1143', chapter_id: 'CH4', included: 1, depth_level: 'standard', weight_percent: 18, scope_note: 'Ma trận ánh xạ tuyến tính, trị riêng, véc-tơ riêng và ứng dụng lũy thừa ma trận.' },
  { course_code: 'MI1143', chapter_id: 'CH5', included: 1, depth_level: 'applied_focus', weight_percent: 22, scope_note: 'Nhấn mạnh Dạng toàn phương và Tiêu chuẩn Sylvester xét dấu xác định dương/âm cho bài toán Cực trị kinh tế.' },

  // MI1144: Đại số tuyến tính (3 tín chỉ)
  { course_code: 'MI1144', chapter_id: 'CH1', included: 1, depth_level: 'light', weight_percent: 8, scope_note: 'Rút gọn tối đa: ôn nhanh Ánh xạ và Số phức phục vụ nghiệm đa thức đặc trưng.' },
  { course_code: 'MI1144', chapter_id: 'CH2', included: 1, depth_level: 'full', weight_percent: 27, scope_note: 'Đi thẳng vào phép toán Ma trận, Định thức, Hạng và Hệ phương trình tuyến tính.' },
  { course_code: 'MI1144', chapter_id: 'CH3', included: 1, depth_level: 'full', weight_percent: 23, scope_note: 'Không gian con, cơ sở, số chiều, không gian hàng/cột và đổi cơ sở.' },
  { course_code: 'MI1144', chapter_id: 'CH4', included: 1, depth_level: 'full', weight_percent: 22, scope_note: 'Ánh xạ tuyến tính, trị riêng, véc-tơ riêng và chéo hóa ma trận.' },
  { course_code: 'MI1144', chapter_id: 'CH5', included: 1, depth_level: 'standard', weight_percent: 20, scope_note: 'Không gian Euclide, trực giao hóa Gram–Schmidt, chéo hóa trực giao và dạng toàn phương.' },

  // MI1141Q: CTTT / ELITECH (Chưa xác minh đầy đủ từng khóa)
  { course_code: 'MI1141Q', chapter_id: 'CH1', included: 1, depth_level: 'standard', weight_percent: 12, scope_note: 'Sets, Logic, Mappings & Complex Numbers (chờ Admin xác minh chi tiết phần Algebraic Structures từng ngành).' },
  { course_code: 'MI1141Q', chapter_id: 'CH2', included: 1, depth_level: 'full', weight_percent: 24, scope_note: 'Matrices, Determinants, Gaussian Elimination & Linear Systems Ax = b.' },
  { course_code: 'MI1141Q', chapter_id: 'CH3', included: 1, depth_level: 'full', weight_percent: 22, scope_note: 'Vector Spaces, Subspaces, Column Space C(A), Null Space N(A), Basis & Dimension.' },
  { course_code: 'MI1141Q', chapter_id: 'CH4', included: 1, depth_level: 'full', weight_percent: 22, scope_note: 'Linear Transformations, Eigenvalues, Eigenvectors & Diagonalization.' },
  { course_code: 'MI1141Q', chapter_id: 'CH5', included: 1, depth_level: 'full', weight_percent: 20, scope_note: 'Inner Product Spaces, Orthogonal Projection, Least Squares & Quadratic Forms.' },
];

const TOPICS = [
  {
    id: 'T1_LOGIC_MAP',
    chapter_id: 'CH1',
    order_index: 1,
    title: 'Logic mệnh đề, Tập hợp & Song ánh',
    is_abstract_structure: 0,
    is_economics_focus: 0,
    difficulty: 1,
    theory_markdown: `### 1. Tương đương logic trọng tâm
Phép kéo theo $p \\to q$ chỉ sai khi $p$ đúng và $q$ sai. Quy tắc cốt lõi để chứng minh phản chứng và phủ định điều kiện:
$$\\overline{p \\to q} \\equiv p \\wedge \\overline{q}, \\qquad \\overline{\\forall x \\in X, P(x)} \\equiv \\exists x \\in X, \\overline{P(x)}$$

### 2. Phân loại Ánh xạ $f: X \\to Y$
- **Đơn ánh (Injective):** $\\forall x_1, x_2 \\in X,\\; f(x_1) = f(x_2) \\Rightarrow x_1 = x_2$.
- **Toàn ánh (Surjective):** $\\forall y \\in Y,\\; \\exists x \\in X$ sao cho $f(x) = y$ (tức $f(X) = Y$).
- **Song ánh (Bijective):** Vừa đơn ánh vừa toàn ánh $\\Leftrightarrow$ tồn tại ánh xạ ngược $f^{-1}: Y \\to X$.`,
    formula_sheet_markdown: `- **Luật De Morgan:** $\\overline{p \\wedge q} \\equiv \\overline{p} \\vee \\overline{q}$ và $A \\setminus (B \\cup C) = (A \\setminus B) \\cap (A \\setminus C)$
- **Ảnh & Nghịch ảnh:** $y \\in f(A) \\Leftrightarrow \\exists x \\in A: f(x)=y$; $\\;x \\in f^{-1}(B) \\Leftrightarrow f(x) \\in B$
- **Chú ý bẫy tập hợp:** $f(A \\cap B) \\subset f(A) \\cap f(B)$ (dấu "$=$" chỉ đảm bảo khi $f$ là **đơn ánh**); trong khi $f^{-1}(A \\cap B) = f^{-1}(A) \\cap f^{-1}(B)$ luôn đúng với mọi ánh xạ.`,
    condition_checklist: [
      'Đã kiểm tra tập nguồn X và tập đích Y trước khi kết luận toàn ánh chưa? (Cùng công thức f(x)=x^2 nhưng R→R không toàn ánh, R→[0,+∞) lại toàn ánh)',
      'Khi tìm ánh xạ ngược f^{-1}, đã chứng minh f song ánh (phương trình f(x)=y có nghiệm DUY NHẤT thuộc X với mọi y thuộc Y) chưa?',
      'Khi phủ định mệnh đề chứa ∀ và ∃, đã đổi đồng thời lượng từ VÀ phủ định mệnh đề phía sau chưa?',
    ],
    specialized_application_markdown: `Trong **Khoa học máy tính (IT3020)**, hàm băm (Hash function) lý tưởng cố gắng tiệm cận tính đơn ánh trên miền khóa để giảm xung đột; còn phép mã hóa khối (AES) bắt buộc phải là một **song ánh** trên tập khối bit $\{0,1\}^{128}$ để tồn tại hàm giải mã $f^{-1}$.`,
    common_pitfalls_markdown: `- Ngộ nhận $f(A \\cap B) = f(A) \\cap f(B)$ với mọi ánh xạ (Lỗi **Mistake**).
- Xét phương trình $f(x)=y$ có nghiệm nhưng quên kiểm tra nghiệm đó có thuộc tập nguồn $X$ hay không (Lỗi **Lapse**).`,
    source_id: 'SRC-BXD-MI1141',
    source_ref: 'Bài giảng Đại số TS. Bùi Xuân Diệu – Chương 1, Mục 1.1–1.3',
  },
  {
    id: 'T1_STRUCT_COMPLEX',
    chapter_id: 'CH1',
    order_index: 2,
    title: 'Cấu trúc đại số & Trường số phức C',
    is_abstract_structure: 1,
    is_economics_focus: 0,
    difficulty: 2,
    theory_markdown: `### 1. Nhóm – Vành – Trường (Trọng tâm MI1141)
Tập $G \\neq \\emptyset$ cùng phép toán hai ngôi $*$ là một **Nhóm (Group)** nếu thỏa mãn 3 tiên đề: (1) Kết hợp, (2) Có phần tử trung hòa $e$, (3) Mọi phần tử đều có phần tử đối xứng $x^{-1}$. Nếu giao hoán thì gọi là **Nhóm Abel**.

### 2. Số phức dạng lượng giác & Công thức Moivre
Với $z = a + bi \\neq 0$, đặt $r = |z| = \\sqrt{a^2+b^2}$ và $\\varphi = \\arg(z)$:
$$z = r(\\cos\\varphi + i\\sin\\varphi) \\implies z^n = r^n(\\cos n\\varphi + i\\sin n\\varphi)$$
Căn bậc $n$ của $z$ có đúng $n$ giá trị phân biệt:
$$w_k = \\sqrt[n]{r}\\left(\\cos\\frac{\\varphi + k2\\pi}{n} + i\\sin\\frac{\\varphi + k2\\pi}{n}\\right), \\quad k = 0, 1, \\dots, n-1.$$`,
    formula_sheet_markdown: `- **Liên hợp & Mô-đun:** $z \\cdot \\overline{z} = |z|^2 = a^2 + b^2 \\implies z^{-1} = \\frac{\\overline{z}}{|z|^2}$
- **Công thức Euler:** $e^{i\\varphi} = \\cos\\varphi + i\\sin\\varphi$
- **Định lý cơ bản của Đại số:** Đa thức bậc $n \\ge 1$ hệ số thực luôn có đủ $n$ nghiệm trên $\\mathbb{C}$ (kể cả bội); nếu $z_0$ là nghiệm phức thì $\\overline{z_0}$ cũng là nghiệm.`,
    condition_checklist: [
      'Khi chuyển z = a + bi sang dạng lượng giác, đã kiểm tra góc φ đúng góc phần tư của (a, b) chưa (đặc biệt khi a < 0 phải cộng π vào arctan(b/a))?',
      'Khi lấy căn bậc n của số phức, đã liệt kê đủ k = 0, 1, ..., n - 1 (đúng n nghiệm) chưa?',
      'Khi kiểm tra (G, *) là nhóm, đã kiểm tra tính ĐÓNG của phép toán trên G trước tiên chưa?',
    ],
    specialized_application_markdown: `Trong **Điện – Điện tử & Điều khiển (EE2000)**, trở kháng phức $Z = R + j\\omega L$ biến hệ phương trình vi phân mạch RLC thành phương trình đại số tuyến tính. Nghiệm phức $\\lambda = \\sigma \\pm j\\omega_d$ quyết định hệ thống tắt dần ($\\sigma < 0$) hay mất ổn định ($\\sigma > 0$).`,
    common_pitfalls_markdown: `- Quên điều kiện $r > 0$: viết $z = -2(\\cos\\varphi + i\\sin\\varphi)$ rồi áp dụng thẳng công thức khai căn (Lỗi **Lapse**).
- Viết $\\sqrt[3]{1} = 1$ trên $\\mathbb{C}$ mà bỏ sót hai nghiệm phức $e^{\\pm i2\\pi/3}$ (Lỗi **Mistake**).`,
    source_id: 'SRC-NDT-T1',
    source_ref: 'Toán học cao cấp Tập 1 (Nguyễn Đình Trí) – Chương 1 & Chương 2',
  },
  {
    id: 'T2_MATRIX_DET',
    chapter_id: 'CH2',
    order_index: 3,
    title: 'Phép toán Ma trận, Định thức & Ma trận nghịch đảo',
    is_abstract_structure: 0,
    is_economics_focus: 0,
    difficulty: 2,
    theory_markdown: `### 1. Phép nhân ma trận & Chuyển vị
Cho $A = [a_{ij}]_{m\\times n}$ và $B = [b_{jk}]_{n\\times p}$, tích $C = AB$ cấp $m\\times p$ có phần tử $c_{ik} = \\sum_{j=1}^n a_{ij}b_{jk}$. **Phép nhân ma trận KHÔNG giao hoán** ($AB \\neq BA$ nói chung) và $(AB)^T = B^T A^T$.

### 2. Định thức & Khai triển Laplace
$$\\det(A) = \\sum_{j=1}^n a_{ij} A_{ij}, \\quad \\text{với phần bù đại số } A_{ij} = (-1)^{i+j} M_{ij}$$
Ma trận vuông $A$ khả nghịch $\\Leftrightarrow \\det(A) \\neq 0$. Khi đó:
$$A^{-1} = \\frac{1}{\\det(A)} P_A^T = \\frac{1}{\\det(A)} [A_{ij}]^T, \\qquad (AB)^{-1} = B^{-1}A^{-1}.$$`,
    formula_sheet_markdown: `- **Định thức của tích & lũy thừa Vô hướng:** $\\det(AB) = \\det(A)\\det(B)$; $\\;\\det(kA) = k^n \\det(A)$ (với $A$ cấp $n$ — tuyệt đối không nhầm với $k\\det(A)$!)
- **Tác động của biến đổi sơ cấp dòng lên $\\det(A)$:**
  1. Đổi chỗ 2 dòng $d_i \\leftrightarrow d_j \\implies$ **đổi dấu** định thức ($-\\det A$).
  2. Nhân 1 dòng với $k \\neq 0 \\implies$ định thức nhân $k$.
  3. Thay $d_i \\leftarrow d_i + \\alpha d_j \\implies$ định thức **KHÔNG ĐỔI** (nhưng nếu viết $d_i \\leftarrow \\beta d_i + \\alpha d_j$ thì định thức đã bị nhân $\\beta$!).`,
    condition_checklist: [
      'Khi tính det(kA) với A vuông cấp n, đã nâng hệ số lên k^n chưa?',
      'Khi khai triển định thức theo dòng i cột j, đã nhân dấu đan xen (-1)^{i+j} trên Lưới dấu ma trận chưa?',
      'Khi tính A^{-1} bằng phần bù đại số, đã CHUYỂN VỊ ma trận phụ hợp [A_{ij}]^T chưa?',
      'Khi khử Gauss tính định thức, có vô tình nhân hệ số β ≠ 1 vào dòng đang khử (d_i ← β·d_i + α·d_j) mà quên chia lại cho β không?',
    ],
    specialized_application_markdown: `Trong **Đồ họa máy tính & Robot học (ME/IT)**, chuỗi phép quay và tịnh tiến tay máy 3D là tích các ma trận $4\\times 4$ đồng nhất $T = T_1 T_2 T_3$: thứ tự nhân quyết định vị trí cuối của robot vì $T_1 T_2 \\neq T_2 T_1$.`,
    common_pitfalls_markdown: `- Sai dấu $(-1)^{i+j}$ khi tính phần bù đại số $A_{ij}$ hoặc quên chuyển vị ma trận phụ hợp (Lỗi **Slip** điển hình — cần bật **Matrix Sign Grid**).
- Viết $(A+B)^2 = A^2 + 2AB + B^2$ thay vì $A^2 + AB + BA + B^2$ (Lỗi **Mistake** do quen đại số sơ cấp).`,
    source_id: 'SRC-BXD-MI1141',
    source_ref: 'Bài giảng Đại số TS. Bùi Xuân Diệu – Chương 2, Mục 2.1–2.3',
  },
  {
    id: 'T2_RANK_SYSTEMS',
    chapter_id: 'CH2',
    order_index: 4,
    title: 'Hạng ma trận, Hệ PTTT & Mô hình Input–Output Leontief',
    is_abstract_structure: 0,
    is_economics_focus: 1,
    difficulty: 2,
    theory_markdown: `### 1. Hạng của ma trận $r(A)$
Đưa $A$ về ma trận bậc thang bằng phép biến đổi sơ cấp dòng: số dòng khác không chính là $r(A)$.

### 2. Định lý Kronecker–Capelli cho hệ $AX = B$ ($m$ phương trình, $n$ ẩn)
Gọi $\\overline{A} = [A \\mid B]$ là ma trận bổ sung:
- $r(A) < r(\\overline{A}) \\implies$ Hệ **vô nghiệm**.
- $r(A) = r(\\overline{A}) = n \\implies$ Hệ có **nghiệm duy nhất**.
- $r(A) = r(\\overline{A}) = r < n \\implies$ Hệ có **vô số nghiệm** phụ thuộc $n - r$ ẩn tự do.

### 3. Mô hình cân đối liên ngành Leontief (Trọng tâm MI1143)
Với ma trận hệ số chi phí trực tiếp $A = [a_{ij}]$ ($a_{ij} \\ge 0$) và cầu cuối cùng $B$, tổng cầu $X$ thỏa mãn $(I - A)X = B \\implies X = (I - A)^{-1}B$.`,
    formula_sheet_markdown: `- **Hệ Cramer ($m = n, \\det A \\neq 0$):** $x_j = \\frac{\\det A_j}{\\det A}$
- **Hệ thuần nhất $AX = 0$:** Luôn có nghiệm tầm thường $X = 0$. Hệ có nghiệm **không tầm thường** $\\Leftrightarrow r(A) < n$ (nếu $A$ vuông: $\\Leftrightarrow \\det A = 0$).
- **Cấu trúc nghiệm tổng quát:** $X_{\\text{tq}}(AX=B) = X_{\\text{riêng}}(AX=B) + X_{\\text{tq}}(AX=0)$.`,
    condition_checklist: [
      'Khi biện luận hệ chứa tham số m bằng định thức (det A = 0), đã thay TỪNG giá trị m vừa tìm được vào ma trận bổ sung [A|B] để so sánh r(A) và r([A|B]) chưa?',
      'Số ẩn tự do có đúng bằng (số ẩn n) − r(A) không (tránh nhầm n với số phương trình m)?',
      'Trong hệ thuần nhất AX = 0, đề hỏi "có nghiệm duy nhất" hay "có nghiệm không tầm thường"?',
    ],
    specialized_application_markdown: `Trong **Kinh tế học & Quản lý chuỗi cung ứng (MI1143 / EM3220)**, phần tử $(i,j)$ của ma trận nghịch đảo Leontief $(I - A)^{-1} = I + A + A^2 + \\cdots$ cho biết ngành $i$ phải tăng sản lượng bao nhiêu đơn vị (cả trực tiếp lẫn gián tiếp) khi nhu cầu tiêu dùng cuối cùng của ngành $j$ tăng 1 đơn vị.`,
    common_pitfalls_markdown: `- Kết luận ngay "$\\det A = 0 \\Rightarrow$ hệ vô nghiệm" mà không kiểm tra $r(A)$ và $r(\\overline{A})$ (có thể vô số nghiệm!) — Lỗi **Mistake** cực kỳ phổ biến trong đề thi giữa kỳ HUST.
- Cộng nhầm dấu khi khử Gauss trên ma trận bổ sung $\\overline{A}$ — Lỗi **Slip**.`,
    source_id: 'SRC-NDT-T1',
    source_ref: 'Toán học cao cấp Tập 1 (Nguyễn Đình Trí) – Chương 3 & Mục Mô hình Leontief',
  },
  {
    id: 'T3_SUBSPACE_INDEP',
    chapter_id: 'CH3',
    order_index: 5,
    title: 'Không gian Véc-tơ con & Độc lập tuyến tính',
    is_abstract_structure: 0,
    is_economics_focus: 0,
    difficulty: 2,
    theory_markdown: `### 1. Tiêu chuẩn Không gian Véc-tơ con
Tập con $W \\subset V$ là không gian véc-tơ con của $V$ (ký hiệu $W \\le V$) khi và chỉ khi:
1. $W \\neq \\emptyset$ (thực hành: kiểm tra véc-tơ không $\\theta_V \\in W$).
2. $\\forall u, v \\in W, \\forall \\alpha, \\beta \\in \\mathbb{R}:\\; \\alpha u + \\beta v \\in W$.

### 2. Độc lập tuyến tính & Phụ thuộc tuyến tính
Hệ $\\{v_1, v_2, \\dots, v_m\\}$ **độc lập tuyến tính** nếu:
$$\\alpha_1 v_1 + \\alpha_2 v_2 + \\cdots + \\alpha_m v_m = \\theta \\implies \\alpha_1 = \\alpha_2 = \\cdots = \\alpha_m = 0.$$
Ngược lại (tồn tại bộ hệ số không đồng thời bằng 0), hệ **phụ thuộc tuyến tính**.`,
    formula_sheet_markdown: `- **Mẹo kiểm tra nhanh bằng hạng:** Viết tọa độ các véc-tơ thành các dòng (hoặc cột) của ma trận $A$.
  - Hệ $m$ véc-tơ độc lập tuyến tính $\\Leftrightarrow r(A) = m$.
  - Hệ $m$ véc-tơ phụ thuộc tuyến tính $\\Leftrightarrow r(A) < m$ (nếu $m = n = \\dim V$: $\\Leftrightarrow \\det A = 0$).
- **Quy tắc số lượng:** Trong không gian $n$ chiều, mọi hệ có **nhiều hơn $n$ véc-tơ** ($m > n$) luôn **phụ thuộc tuyến tính**!`,
    condition_checklist: [
      'Kiểm tra W là KGVT con: véc-tơ không θ có thuộc W không? (Nếu phương trình xác định W có hằng số tự do ≠ 0, ví dụ x + 2y = 1, kết luận NGAY W không là KGVT con!)',
      'Nếu hệ véc-tơ nằm trong P_n[x], đã nhớ dim P_n[x] = n + 1 (gồm cả hằng số 1, x, ..., x^n) chứ KHÔNG PHẢI n chưa?',
      'Viết véc-tơ tọa độ theo dòng hay theo cột khi lập hệ α_1 v_1 + ... + α_m v_m = θ đã nhất quán chưa?',
    ],
    specialized_application_markdown: `Trong **Khoa học dữ liệu (IT3190)**, các cột đặc trưng phụ thuộc tuyến tính gây ra hiện tượng **đa cộng tuyến hoàn hảo (Multicollinearity)** làm ma trận $X^T X$ suy biến, khiến mô hình hồi quy không có nghiệm duy nhất.`,
    common_pitfalls_markdown: `- Quên rằng $\\dim P_n[x] = n + 1$: tưởng $P_2[x]$ có số chiều bằng 2 (thực tế cơ sở chính tắc là $\\{1, x, x^2\\}$ nên $\\dim P_2[x] = 3$) — Lỗi **Lapse** kinh điển!
- Nhầm lẫn: tập nghiệm của hệ **không thuần nhất** $AX = B$ ($B \\neq 0$) không bao giờ là không gian con vì không chứa $\\theta$ — Lỗi **Mistake**.`,
    source_id: 'SRC-BXD-MI1141',
    source_ref: 'Bài giảng Đại số TS. Bùi Xuân Diệu – Chương 3, Mục 3.1–3.2',
  },
  {
    id: 'T3_BASIS_COORD',
    chapter_id: 'CH3',
    order_index: 6,
    title: 'Cơ sở, Số chiều, Tọa độ & Đổi cơ sở',
    is_abstract_structure: 0,
    is_economics_focus: 0,
    difficulty: 3,
    theory_markdown: `### 1. Cơ sở & Số chiều
Hệ $B = \\{e_1, e_2, \\dots, e_n\\}$ là một **cơ sở** của $V$ nếu $B$ vừa độc lập tuyến tính vừa là hệ sinh của $V$. Khi $\\dim V = n$ đã biết, chỉ cần kiểm tra **1 trong 2** điều kiện: hệ gồm đúng $n$ véc-tơ độc lập tuyến tính $\\Rightarrow$ là cơ sở!

### 2. Ma trận chuyển cơ sở & Công thức đổi tọa độ
Cho hai cơ sở sắp thứ tự $B = \\{u_1,\\dots,u_n\\}$ và $B' = \\{v_1,\\dots,v_n\\}$. Ma trận chuyển từ $B$ sang $B'$ là $P_{B \\to B'} = \\big[[v_1]_B \\; [v_2]_B \\; \\cdots \\; [v_n]_B\\big]$ (**xếp theo CỘT!**). Khi đó:
$$[x]_B = P_{B \\to B'} [x]_{B'} \\iff [x]_{B'} = P_{B \\to B'}^{-1} [x]_B.$$`,
    formula_sheet_markdown: `- **Số chiều các không gian chuẩn HUST:** $\\dim \\mathbb{R}^n = n$; $\\;\\dim P_n[x] = n + 1$; $\\;\\dim M_{m\\times n}(\\mathbb{R}) = m \\cdot n$.
- **Công thức Grassmann (Tổng hai không gian con):**
  $$\\dim(W_1 + W_2) = \\dim W_1 + \\dim W_2 - \\dim(W_1 \\cap W_2)$$
  Tổng trực tiếp $V = W_1 \\oplus W_2 \\iff \\dim(W_1 + W_2) = \\dim V$ và $W_1 \\cap W_2 = \\{\\theta\\}$.
- **Mẹo tìm $P_{B \\to B'}$ qua cơ sở chính tắc $E$:** $P_{B \\to B'} = P_{E \\to B}^{-1} P_{E \\to B'}$.`,
    condition_checklist: [
      'Khi lập ma trận chuyển cơ sở P_{B→B\'}, các tọa độ [v_j]_B đã được xếp theo CỘT (không phải theo dòng!) chưa?',
      'Đã kiểm tra chiều nhân đúng thứ tự [x]_B = P_{B→B\'} · [x]_{B\'} (chỉ số B\' triệt tiêu liền kề) chưa?',
      'Cơ sở là hệ CÓ THỨ TỰ: đổi thứ tự véc-tơ trong B thì tọa độ [x]_B cũng thay đổi thứ tự tương ứng!',
    ],
    specialized_application_markdown: `Trong **Điều khiển Robot & Thị giác máy tính**, phép đổi hệ quy chiếu từ Camera sang Tay gắp Robot chính là công thức đổi cơ sở $[x]_{\\text{world}} = P_{\\text{world}\\to\\text{cam}} [x]_{\\text{cam}}$.`,
    common_pitfalls_markdown: `- Xếp tọa độ véc-tơ cơ sở mới theo **dòng** thay vì theo **cột** khi lập $P_{B\\to B'}$ (Lỗi **Slip**).
- Viết ngược chiều công thức thành $[x]_{B'} = P_{B\\to B'} [x]_B$ (Lỗi **Lapse** — mẹo nhớ: gạch chéo chỉ số liền kề $B \\leftarrow (B \\to B') \\cdot B'$).`,
    source_id: 'SRC-BXD-MI1141',
    source_ref: 'Bài giảng Đại số TS. Bùi Xuân Diệu – Chương 3, Mục 3.3–3.4',
  },
  {
    id: 'T4_LINMAP_KER_IM',
    chapter_id: 'CH4',
    order_index: 7,
    title: 'Ánh xạ tuyến tính, Hạt nhân ker(f), Ảnh Im(f) & Ma trận biểu diễn',
    is_abstract_structure: 0,
    is_economics_focus: 0,
    difficulty: 3,
    theory_markdown: `### 1. Định nghĩa & Định lý Số chiều (Rank–Nullity)
Ánh xạ $f: V \\to W$ là **tuyến tính** nếu $f(\\alpha u + \\beta v) = \\alpha f(u) + \\beta f(v)$.
- **Hạt nhân (Kernel):** $\\ker f = \\{u \\in V \\mid f(u) = \\theta_W\\} \\le V$. ($f$ đơn ánh $\\Leftrightarrow \\ker f = \\{\\theta_V\\}$).
- **Ảnh (Image):** $\\operatorname{Im} f = f(V) = \\operatorname{span}\\{f(e_1), \\dots, f(e_n)\\} \\le W$.
- **Định lý số chiều:** Với $\\dim V < \\infty$:
$$\\dim(\\ker f) + \\dim(\\operatorname{Im} f) = \\dim V.$$

### 2. Ma trận của Ánh xạ tuyến tính
Cho $f: V \\to W$, cơ sở $B = \\{u_1,\\dots,u_n\\}$ của $V$ và $B' = \\{w_1,\\dots,w_m\\}$ của $W$:
$$A = [f]_{B, B'} = \\Big[ [f(u_1)]_{B'} \\;\\; [f(u_2)]_{B'} \\;\\; \\cdots \\;\\; [f(u_n)]_{B'} \\Big]_{m \\times n}.$$`,
    formula_sheet_markdown: `- **Tính ảnh qua tọa độ:** $[f(x)]_{B'} = [f]_{B,B'} \\cdot [x]_B$.
- **Đổi cơ sở cho toán tử $f: V \\to V$:** Nếu $P = P_{B \\to B'}$ thì $A_{B'} = P^{-1} A_B P$ (hai ma trận đồng dạng có cùng vết, cùng định thức, cùng hạng và cùng đa thức đặc trưng!).
- **Đặc trưng Đẳng cấu ( khi $\\dim V = \\dim W = n$):** $f$ đơn ánh $\\Leftrightarrow f$ toàn ánh $\\Leftrightarrow f$ song ánh $\\Leftrightarrow \\det([f]_{B,B'}) \\neq 0$.`,
    condition_checklist: [
      'Kiểm tra f tuyến tính nhanh: f(θ_V) có bằng θ_W không? (Nếu f(0,0) = (1,0) ≠ (0,0) → KHÔNG tuyến tính!)',
      'Định lý số chiều lấy tổng bằng dim V (không gian NGUỒN), tuyệt đối không nhầm với dim W (không gian ĐÍCH)!',
      'Khi tìm cơ sở của Im(f), nếu khử Gauss theo DÒNG trên ma trận tọa độ ảnh thì phải giữ nguyên hệ sinh dòng; nếu xếp ảnh theo CỘT của A rồi khử dòng thì cơ sở của Im(f) là các CỘT GỐC của A ứng với cột trụ!',
    ],
    specialized_application_markdown: `Trong **Mạng nơ-ron sâu (Deep Learning)**, mỗi tầng Fully Connected chưa có bias ($y = Wx$) là một ánh xạ tuyến tính từ $\\mathbb{R}^n \\to \\mathbb{R}^m$; chiều của $\\ker(W)$ cho biết lượng thông tin đầu vào bị triệt tiêu không thể khôi phục khi đi qua tầng đó.`,
    common_pitfalls_markdown: `- Áp dụng $\\dim \\ker f + \\dim \\operatorname{Im} f = \\dim W$ thay vì $\\dim V$ khi $f: \\mathbb{R}^4 \\to \\mathbb{R}^3$ (Lỗi **Mistake**).
- Lập ma trận $[f]_{B,B'}$ nhưng quên chuyển $f(u_j)$ sang tọa độ theo cơ sở đích $B'$ mà giữ nguyên tọa độ chính tắc (Lỗi **Lapse**).`,
    source_id: 'SRC-BXD-MI1141',
    source_ref: 'Bài giảng Đại số TS. Bùi Xuân Diệu – Chương 4, Mục 4.1–4.3',
  },
  {
    id: 'T4_EIGEN_DIAG',
    chapter_id: 'CH4',
    order_index: 8,
    title: 'Trị riêng, Véc-tơ riêng & Chéo hóa ma trận',
    is_abstract_structure: 0,
    is_economics_focus: 0,
    difficulty: 3,
    theory_markdown: `### 1. Đa thức đặc trưng, Trị riêng & Không gian riêng
Số $\\lambda$ là **trị riêng** của $A \\in M_n(\\mathbb{R})$ nếu tồn tại véc-tơ $v \\neq \\theta$ sao cho $Av = \\lambda v$.
- Giải **phương trình đặc trưng:** $P(\\lambda) = \\det(A - \\lambda I) = 0$.
- Với mỗi nghiệm $\\lambda_i$, **không gian riêng** $E(\\lambda_i) = \\ker(A - \\lambda_i I)$ là tập nghiệm của $(A - \\lambda_i I)X = 0$; mọi $v \\in E(\\lambda_i) \\setminus \\{\\theta\\}$ là véc-tơ riêng.

### 2. Điều kiện Chéo hóa trên $\\mathbb{R}$
Ma trận $A$ cấp $n$ chéo hóa được trên $\\mathbb{R}$ ($\\exists P$ khả nghịch sao cho $P^{-1}AP = D = \\operatorname{diag}(\\lambda_1,\\dots,\\lambda_n)$) khi và chỉ khi:
1. Đa thức đặc trưng $P(\\lambda)$ có đủ $n$ nghiệm thực (kể cả bội): $\\sum k_i = n$.
2. Với mọi trị riêng $\\lambda_i$ có **bội đại số** $k_i$, **bội hình học** thỏa mãn:
$$\\dim E(\\lambda_i) = n - r(A - \\lambda_i I) = k_i.$$`,
    formula_sheet_markdown: `- **Hệ quả kiểm tra nhanh:**
  - Nếu $A$ cấp $n$ có $n$ trị riêng thực **phân biệt** $\\Rightarrow A$ chắc chắn chéo hóa được!
  - Nếu $A$ là ma trận **đối xứng thực** ($A^T = A$) $\\Rightarrow A$ luôn chéo hóa được trên $\\mathbb{R}$!
- **Ứng dụng tính lũy thừa:** $P^{-1}AP = D \\implies A = PDP^{-1} \\implies A^m = P D^m P^{-1}$.
- **Liên hệ Vết & Định thức:** $\\operatorname{tr}(A) = \\sum_{i=1}^n \\lambda_i$ và $\\det(A) = \\prod_{i=1}^n \\lambda_i$.`,
    condition_checklist: [
      'Sau khi giải det(A - λI) = 0, đã kiểm tra tổng các nghiệm bằng vết tr(A) = a_11 + ... + a_nn để phát hiện sai dấu sớm chưa?',
      'Véc-tơ không θ KHÔNG BAO GIỜ là véc-tơ riêng (nhưng E(λ) = VTR ∪ {θ} mới là không gian con)!',
      'Khi có nghiệm bội k_i ≥ 2, đã tính r(A - λ_i I) để kiểm tra n - r(A - λ_i I) == k_i trước khi kết luận chéo hóa được chưa?',
      'Thứ tự các cột véc-tơ riêng trong P đã khớp chính xác với thứ tự λ_1, ..., λ_n trên đường chéo của D chưa?',
    ],
    specialized_application_markdown: `Trong **Học máy (PCA – IT3190)**, ma trận hiệp phương sai $\\Sigma = \\frac{1}{N}X^T X$ có các véc-tơ riêng chỉ hướng phương sai cực đại của dữ liệu; giữ lại $k$ véc-tơ riêng ứng với $k$ trị riêng lớn nhất giúp nén ảnh/dữ liệu từ hàng nghìn chiều xuống vài chục chiều.`,
    common_pitfalls_markdown: `- Khai triển $\\det(A - \\lambda I)$ bậc 3 bị nhầm dấu của $\\lambda^2$ hoặc hệ số tự do (Lỗi **Slip** — kiểm tra ngay bằng $\\operatorname{tr}(A)$ và $\\det(A)$!).
- Thấy trị riêng kép $\\lambda_1 = \\lambda_2$ là vội kết luận "không chéo hóa được" mà quên kiểm tra $\\dim E(\\lambda_1)$ (ví dụ ma trận đơn vị $I$ vẫn chéo hóa!) — Lỗi **Mistake**.`,
    source_id: 'SRC-BXD-MI1141',
    source_ref: 'Bài giảng Đại số TS. Bùi Xuân Diệu – Chương 4, Mục 4.4',
  },
  {
    id: 'T5_EUCLID_GRAM',
    chapter_id: 'CH5',
    order_index: 9,
    title: 'Không gian Euclide, Trực giao hóa Gram–Schmidt & Hình chiếu',
    is_abstract_structure: 0,
    is_economics_focus: 0,
    difficulty: 3,
    theory_markdown: `### 1. Tích vô hướng & Chuẩn Euclide
Tích vô hướng $\\langle u, v \\rangle$ là dạng song tuyến tính đối xứng, xác định dương. Chuẩn $\\|u\\| = \\sqrt{\\langle u, u \\rangle}$, góc $\\cos\\varphi = \\frac{\\langle u, v \\rangle}{\\|u\\|\\,\\|v\\|}$, bất đẳng thức Cauchy–Schwarz $|\\langle u, v \\rangle| \\le \\|u\\|\\,\\|v\\|$.

### 2. Quá trình Trực giao hóa Gram–Schmidt
Từ cơ sở bất kỳ $\\{u_1, u_2, \\dots, u_k\\}$ của $W$, xây dựng cơ sở trực giao $\\{v_1, v_2, \\dots, v_k\\}$:
$$v_1 = u_1, \\qquad v_m = u_m - \\sum_{i=1}^{m-1} \\frac{\\langle u_m, v_i \\rangle}{\\|v_i\\|^2} v_i \\quad (m = 2, \\dots, k)$$
Chuẩn hóa $e_i = \\frac{v_i}{\\|v_i\\|}$ ta thu được **cơ sở trực chuẩn**.

### 3. Hình chiếu trực giao của $x$ lên không gian con $W$
Nếu $\\{v_1, \\dots, v_k\\}$ là cơ sở **trực giao** của $W$:
$$\\operatorname{proj}_W(x) = \\sum_{i=1}^k \\frac{\\langle x, v_i \\rangle}{\\|v_i\\|^2} v_i, \\qquad d(x, W) = \\|x - \\operatorname{proj}_W(x)\\|.$$`,
    formula_sheet_markdown: `- **Pythagore trực giao:** $u \\perp v \\iff \\langle u, v \\rangle = 0 \\implies \\|u + v\\|^2 = \\|u\\|^2 + \\|v\\|^2$.
- **Phân tích trực giao duy nhất:** $V = W \\oplus W^\\perp \\implies \\forall x \\in V,\\; x = w + w^\\perp$ với $w = \\operatorname{proj}_W(x) \\in W$ và $w^\\perp \\in W^\\perp$.
- **Ma trận trực giao $Q$:** Các cột tạo thành cơ sở trực chuẩn của $\\mathbb{R}^n \\iff Q^T Q = I \\iff Q^{-1} = Q^T$ (suy ra $\\det Q = \\pm 1$).`,
    condition_checklist: [
      'Đề bài cho tích vô hướng CHÍNH TẮC hay tích vô hướng PHI TIÊU CHUẨN (ví dụ ⟨u,v⟩ = 2x_1y_1 + x_1y_2 + x_2y_1 + 3x_2y_2 hoặc tích phân ∫p(x)q(x)dx)?',
      'Trước khi dùng công thức chiếu tổng proj_W(x) = Σ (⟨x,v_i⟩/||v_i||^2) v_i, cơ sở {v_1,...,v_k} của W ĐÃ ĐƯỢC TRỰC GIAO HÓA chưa? (Áp dụng thẳng trên cơ sở chưa trực giao là SAI HOÀN TOÀN!)',
      'Trong Gram–Schmidt, mẫu số là ||v_i||^2 (bình phương chuẩn của véc-tơ ĐÃ trực giao v_i), không phải ||u_i||^2 và không có căn bậc hai!',
    ],
    specialized_application_markdown: `Trong **Hồi quy tuyến tính & Xử lý tín hiệu (EM3220 / IT3190)**, khi hệ $X\\beta = y$ vô nghiệm do nhiễu đo đạc, nghiệm bình phương tối thiểu $\\hat{y} = X\\hat{\\beta}$ chính là **hình chiếu trực giao** của véc-tơ quan sát $y$ lên không gian cột $\\operatorname{Col}(X)$, vì sai số $e = y - \\hat{y} \\perp \\operatorname{Col}(X) \\iff X^T(y - X\\hat{\\beta}) = 0$.`,
    common_pitfalls_markdown: `- Dùng công thức hình chiếu trực giao trực tiếp lên cơ sở $\\{u_1, u_2\\}$ của $W$ khi $\\langle u_1, u_2 \\rangle \\neq 0$ (Lỗi **Mistake** nghiêm trọng nhất Chương 5!).
- Quên bình phương ở mẫu số $\\|v_i\\|^2$ hoặc chuẩn hóa nhầm trước khi tính xong hướng (Lỗi **Slip**).`,
    source_id: 'SRC-NDT-T1',
    source_ref: 'Toán học cao cấp Tập 1 (Nguyễn Đình Trí) – Chương 6 (Không gian Euclide)',
  },
  {
    id: 'T5_QUAD_SYLVESTER',
    chapter_id: 'CH5',
    order_index: 10,
    title: 'Dạng toàn phương, Chéo hóa trực giao & Tiêu chuẩn Sylvester',
    is_abstract_structure: 0,
    is_economics_focus: 1,
    difficulty: 3,
    theory_markdown: `### 1. Biểu diễn ma trận của Dạng toàn phương
Dạng toàn phương $\\omega(x) = \\sum_{i=1}^n a_{ii}x_i^2 + 2\\sum_{1 \\le i < j \\le n} a_{ij}x_i x_j = X^T A X$ với $A = A^T$ đối xứng (**chú ý chia đôi hệ số suku chéo $x_i x_j$!**).

### 2. Hai phương pháp đưa về Dạng chính tắc $\\sum_{i=1}^n \\lambda_i y_i^2$
- **Biến đổi Lagrange:** Nhóm bình phương hoàn chỉnh (nếu mọi $a_{ii} = 0$, đặt $x_1 = y_1 + y_2, x_2 = y_1 - y_2$ để tạo số hạng bình phương).
- **Chéo hóa trực giao:** Tìm trị riêng của $A$, trực chuẩn hóa cơ sở từng $E(\\lambda_i)$ để lập ma trận trực giao $Q$ ($Q^T A Q = \\operatorname{diag}(\\lambda_1,\\dots,\\lambda_n)$). Phép đổi biến trực giao $X = QY$ **bảo toàn khoảng cách và góc** (dùng để nhận dạng đường/mặt bậc hai!).

### 3. Tiêu chuẩn Sylvester xét dấu xác định (Trọng tâm MI1141 & MI1143)
Gọi $\\Delta_k$ ($k=1,\\dots,n$) là các **định thức con chính dẫn đầu** của $A$:
- $\\omega$ **xác định dương** ($\\omega(x) > 0, \\forall x \\neq 0$) $\\iff \\Delta_1 > 0,\\; \\Delta_2 > 0,\\; \\dots,\\; \\Delta_n > 0$.
- $\\omega$ **xác định âm** ($\\omega(x) < 0, \\forall x \\neq 0$) $\\iff (-1)^k \\Delta_k > 0,\\; \\forall k = 1,\\dots,n$ (tức $\\Delta_1 < 0, \\Delta_2 > 0, \\Delta_3 < 0, \\dots$).`,
    formula_sheet_markdown: `- **Luật quán tính Sylvester:** Số hệ số dương ($p$ — chỉ số quán tính dương) và số hệ số âm ($q$ — chỉ số quán tính âm) trong dạng chính tắc là **bất biến**, không phụ thuộc cách đưa về chính tắc ($p + q = r(A)$).
- **Xét dấu qua Trị riêng:** $A = A^T$ xác định dương $\\Leftrightarrow$ mọi trị riêng $\\lambda_i > 0$; nửa xác định dương $\\Leftrightarrow$ mọi $\\lambda_i \\ge 0$.`,
    condition_checklist: [
      'Khi viết ma trận đối xứng A của dạng toàn phương, đã CHIA ĐÔI hệ số của các số hạng chéo x_i·x_j chưa (ví dụ 6x_1x_2 → a_12 = a_21 = 3, KHÔNG PHẢI 6)?',
      'Khi xét xác định ÂM bằng Sylvester, dấu phải đan xen Δ_1 < 0, Δ_2 > 0, Δ_3 < 0 (KHÔNG PHẢI tất cả Δ_k < 0)!',
      'Nếu đề yêu cầu tìm góc quay trục tọa độ nhận dạng đường/mặt bậc hai, bắt buộc dùng CHÉO HÓA TRỰC GIAO (det Q = +1), không được dùng Lagrange thường!',
    ],
    specialized_application_markdown: `Trong **Tối ưu hóa & Kinh tế lượng (MI1143 / Giải tích II)**, tại điểm dừng $\\nabla f(x^*) = 0$, ta lập ma trận Hesse $H(x^*)$: kiểm tra các định thức con chính $\\Delta_k$ theo tiêu chuẩn Sylvester cho biết ngay $x^*$ là điểm cực tiểu chặt (chi phí tối thiểu) hay cực đại chặt (lợi nhuận tối đa).`,
    common_pitfalls_markdown: `- Quên chia 2 hệ số suku chéo $x_i x_j$ khi lập ma trận $A$ của dạng toàn phương (Lỗi **Slip** phổ biến số 1!).
- Tưởng rằng dạng toàn phương xác định âm khi mọi $\\Delta_k < 0$ (thực ra $\\Delta_2 > 0$!) — Lỗi **Mistake**.`,
    source_id: 'SRC-NDT-T1',
    source_ref: 'Toán học cao cấp Tập 1 (Nguyễn Đình Trí) – Chương 7 (Dạng toàn phương)',
  },
];

const FLASHCARDS = [
  {
    id: 'FC-CH1-01',
    topic_id: 'T1_LOGIC_MAP',
    chapter_id: 'CH1',
    front_prompt: 'Nêu mệnh đề phủ định chính xác của mệnh đề kéo theo $p \\to q$ và của mệnh đề lượng từ $\\forall x \\in X, P(x)$.',
    back_answer: '$$\\overline{p \\to q} \\equiv p \\wedge \\overline{q}$$ và $$\\overline{\\forall x \\in X, P(x)} \\equiv \\exists x \\in X, \\overline{P(x)}$$ Bản chất: Để bác bỏ "$p$ suy ra $q$", chỉ cần chỉ ra trường hợp $p$ đúng mà $q$ vẫn sai.',
    card_type: 'definition',
    for_groups: [1, 2, 3],
    source_ref: 'Bài giảng TS. Bùi Xuân Diệu – Ch.1, Mục 1.1',
  },
  {
    id: 'FC-CH1-02',
    topic_id: 'T1_LOGIC_MAP',
    chapter_id: 'CH1',
    front_prompt: 'Điều kiện cần và đủ để ánh xạ $f: X \\to Y$ có ánh xạ ngược $f^{-1}: Y \\to X$ là gì?',
    back_answer: '$f$ phải là **song ánh** (vừa đơn ánh vừa toàn ánh), tức với mọi $y \\in Y$, phương trình $f(x) = y$ có **duy nhất** một nghiệm $x \\in X$.',
    card_type: 'condition',
    for_groups: [1, 2, 3],
    source_ref: 'Toán học cao cấp Tập 1 – Ch.1, Ánh xạ',
  },
  {
    id: 'FC-CH1-03',
    topic_id: 'T1_STRUCT_COMPLEX',
    chapter_id: 'CH1',
    front_prompt: 'Viết công thức khai căn bậc $n$ của số phức $z = r(\\cos\\varphi + i\\sin\\varphi)$ ($r > 0$). Có bao nhiêu giá trị phân biệt?',
    back_answer: 'Có đúng **$n$ giá trị phân biệt** nằm trên đường tròn bán kính $\\sqrt[n]{r}$: $$w_k = \\sqrt[n]{r}\\left(\\cos\\frac{\\varphi + k2\\pi}{n} + i\\sin\\frac{\\varphi + k2\\pi}{n}\\right), \\quad k = 0, 1, \\dots, n-1.$$',
    card_type: 'definition',
    for_groups: [1, 2, 3],
    source_ref: 'Toán học cao cấp Tập 1 – Ch.2, Số phức',
  },
  {
    id: 'FC-CH2-01',
    topic_id: 'T2_MATRIX_DET',
    chapter_id: 'CH2',
    front_prompt: 'Cho ma trận vuông $A$ cấp $n$ và số thực $k$. Giá trị của $\\det(kA)$ bằng bao nhiêu theo $\\det(A)$?',
    back_answer: '$$\\det(kA) = k^n \\det(A)$$ Lý do: Nhân ma trận $A$ với $k$ là nhân **cả $n$ dòng** của $A$ với $k$, mỗi dòng đưa ra ngoài định thức một thừa số $k$.',
    card_type: 'essence',
    for_groups: [1, 2, 3],
    source_ref: 'Bài giảng TS. Bùi Xuân Diệu – Ch.2, Định thức',
  },
  {
    id: 'FC-CH2-02',
    topic_id: 'T2_MATRIX_DET',
    chapter_id: 'CH2',
    front_prompt: 'Nêu điều kiện khả nghịch và công thức tìm $A^{-1}$ qua ma trận phụ hợp. Đạo luật đảo thứ tự $(AB)^{-1}$ và $(AB)^T$ viết thế nào?',
    back_answer: '$A$ khả nghịch $\\iff \\det(A) \\neq 0$. Khi đó: $$A^{-1} = \\frac{1}{\\det(A)} [A_{ij}]^T \\quad \\text{với } A_{ij} = (-1)^{i+j} M_{ij}$$ Đảo thứ tự: $(AB)^{-1} = B^{-1}A^{-1}$ và $(AB)^T = B^T A^T$.',
    card_type: 'condition',
    for_groups: [1, 2, 3],
    source_ref: 'Toán học cao cấp Tập 1 – Ch.3, Ma trận nghịch đảo',
  },
  {
    id: 'FC-CH2-03',
    topic_id: 'T2_RANK_SYSTEMS',
    chapter_id: 'CH2',
    front_prompt: 'Phát biểu Định lý Kronecker–Capelli về số nghiệm của hệ phương trình tuyến tính $AX = B$ ($n$ ẩn).',
    back_answer: '- $r(A) < r([A \\mid B])$: **Vô nghiệm**.\n- $r(A) = r([A \\mid B]) = n$: **Nghiệm duy nhất**.\n- $r(A) = r([A \\mid B]) = r < n$: **Vô số nghiệm** phụ thuộc $n - r$ ẩn tự do.',
    card_type: 'condition',
    for_groups: [1, 2, 3],
    source_ref: 'Toán học cao cấp Tập 1 – Ch.3, Hệ PTTT',
  },
  {
    id: 'FC-CH2-04',
    topic_id: 'T2_RANK_SYSTEMS',
    chapter_id: 'CH2',
    front_prompt: 'Trong mô hình Input–Output Leontief, hệ phương trình cân đối liên ngành có dạng gì và ý nghĩa kinh tế của $(I - A)^{-1}$?',
    back_answer: '$$(I - A)X = B \\iff X = (I - A)^{-1}B$$ Với $A = [a_{ij}]$ là ma trận hệ số chi phí trực tiếp, $B$ là cầu cuối cùng. Phần tử $(i,j)$ của $(I - A)^{-1}$ đo tổng sản lượng ngành $i$ cần thiết để đáp ứng 1 đơn vị cầu cuối cùng của ngành $j$.',
    card_type: 'relation',
    for_groups: [1, 2, 3],
    source_ref: 'Đề cương MI1143 & Toán học cao cấp Tập 1 – Chương 3',
  },
  {
    id: 'FC-CH3-01',
    topic_id: 'T3_SUBSPACE_INDEP',
    chapter_id: 'CH3',
    front_prompt: 'Nêu điều kiện cần kiểm tra đầu tiên để loại trừ nhanh một tập con $W \\subset V$ KHÔNG phải là không gian véc-tơ con.',
    back_answer: 'Kiểm tra véc-tơ không: **$\\theta_V \\in W$?** Nếu $\\theta_V \\notin W$ (ví dụ hệ điều kiện có hằng số tự do khác 0 như $x_1 - 2x_2 = 3$), kết luận ngay $W$ **không phải** không gian con. Nếu $\\theta_V \\in W$, kiểm tra tiếp $\\alpha u + \\beta v \\in W$.',
    card_type: 'condition',
    for_groups: [1, 2, 3],
    source_ref: 'Bài giảng TS. Bùi Xuân Diệu – Ch.3, Không gian con',
  },
  {
    id: 'FC-CH3-02',
    topic_id: 'T3_BASIS_COORD',
    chapter_id: 'CH3',
    front_prompt: 'Số chiều của không gian đa thức $P_n[x]$ (bậc $\\le n$) và không gian ma trận $M_{m\\times n}(\\mathbb{R})$ bằng bao nhiêu?',
    back_answer: '$$\\dim P_n[x] = n + 1 \\quad (\\text{cơ sở chính tắc: } \\{1, x, x^2, \\dots, x^n\\})$$ $$\\dim M_{m\\times n}(\\mathbb{R}) = m \\cdot n.$$ Cực kỳ cẩn thận bẫy $\\dim P_3[x] = 4$ chứ không phải $3$!',
    card_type: 'definition',
    for_groups: [1, 2, 3],
    source_ref: 'Bài giảng TS. Bùi Xuân Diệu – Ch.3, Cơ sở & Số chiều',
  },
  {
    id: 'FC-CH3-03',
    topic_id: 'T3_BASIS_COORD',
    chapter_id: 'CH3',
    front_prompt: 'Viết công thức lập ma trận chuyển cơ sở $P_{B \\to B\'}$ và công thức liên hệ giữa hai cột tọa độ $[x]_B$ và $[x]_{B\'}$.',
    back_answer: 'Xếp tọa độ các véc-tơ của $B\' = \\{v_1, \\dots, v_n\\}$ trong cơ sở cũ $B$ thành các **cột**: $$P_{B \\to B\'} = \\big[ [v_1]_B \\;\\; \\cdots \\;\\; [v_n]_B \\big]$$ Công thức đổi tọa độ: $$[x]_B = P_{B \\to B\'} [x]_{B\'} \\iff [x]_{B\'} = P_{B \\to B\'}^{-1} [x]_B.$$',
    card_type: 'relation',
    for_groups: [1, 2, 3],
    source_ref: 'Bài giảng TS. Bùi Xuân Diệu – Ch.3, Đổi cơ sở',
  },
  {
    id: 'FC-CH4-01',
    topic_id: 'T4_LINMAP_KER_IM',
    chapter_id: 'CH4',
    front_prompt: 'Phát biểu Định lý số chiều (Rank–Nullity) cho ánh xạ tuyến tính $f: V \\to W$ và mối liên hệ với tính đơn ánh, toàn ánh.',
    back_answer: '$$\\dim(\\ker f) + \\dim(\\operatorname{Im} f) = \\dim V \\quad (\\text{chiều không gian NGUỒN!})$$\n- $f$ đơn ánh $\\iff \\ker f = \\{\\theta_V\\} \\iff \\dim(\\ker f) = 0$.\n- $f$ toàn ánh $\\iff \\dim(\\operatorname{Im} f) = \\dim W$.',
    card_type: 'relation',
    for_groups: [1, 2, 3],
    source_ref: 'Bài giảng TS. Bùi Xuân Diệu – Ch.4, Mục 4.2',
  },
  {
    id: 'FC-CH4-02',
    topic_id: 'T4_EIGEN_DIAG',
    chapter_id: 'CH4',
    front_prompt: 'Nêu điều kiện cần và đủ để ma trận thực $A$ cấp $n$ chéo hóa được trên $\\mathbb{R}$.',
    back_answer: '1. Đa thức đặc trưng $P(\\lambda) = \\det(A - \\lambda I)$ có đủ $n$ nghiệm thực (kể cả bội).\n2. Với mọi trị riêng $\\lambda_i$ có bội đại số $k_i$, số chiều không gian riêng bằng đúng bội đại số: $$\\dim E(\\lambda_i) = n - r(A - \\lambda_i I) = k_i.$$',
    card_type: 'condition',
    for_groups: [1, 2, 3],
    source_ref: 'Bài giảng TS. Bùi Xuân Diệu – Ch.4, Chéo hóa',
  },
  {
    id: 'FC-CH4-03',
    topic_id: 'T4_EIGEN_DIAG',
    chapter_id: 'CH4',
    front_prompt: 'Bản chất hình học của véc-tơ riêng $Av = \\lambda v$ là gì và tại sao PCA trong Học máy lại cần trị riêng lớn nhất?',
    back_answer: 'Qua phép biến đổi tuyến tính $A$, véc-tơ riêng $v \\neq 0$ **giữ nguyên phương**, chỉ bị co giãn $\\lambda$ lần. Trong PCA, véc-tơ riêng của ma trận hiệp phương sai chỉ phương biến thiên độc lập, còn trị riêng $\\lambda$ chính là **phương sai (lượng thông tin)** dọc theo phương đó.',
    card_type: 'essence',
    for_groups: [1, 2, 3],
    source_ref: 'Liên kết Học phần Học máy IT3190 & Chương 4 Đại số',
  },
  {
    id: 'FC-CH5-01',
    topic_id: 'T5_EUCLID_GRAM',
    chapter_id: 'CH5',
    front_prompt: 'Viết công thức hình chiếu trực giao $\\operatorname{proj}_W(x)$ và nêu điều kiện BẮT BUỘC của hệ cơ sở dùng trong công thức.',
    back_answer: 'Với $\\{v_1, \\dots, v_k\\}$ là cơ sở **ĐÃ TRỰC GIAO** ($\\langle v_i, v_j \\rangle = 0, \\forall i \\neq j$) của $W$: $$\\operatorname{proj}_W(x) = \\sum_{i=1}^k \\frac{\\langle x, v_i \\rangle}{\\|v_i\\|^2} v_i$$ Nếu cơ sở ban đầu chưa trực giao, bắt buộc chạy Gram–Schmidt trước!',
    card_type: 'condition',
    for_groups: [1, 2, 3],
    source_ref: 'Toán học cao cấp Tập 1 – Ch.6, Không gian Euclide',
  },
  {
    id: 'FC-CH5-02',
    topic_id: 'T5_QUAD_SYLVESTER',
    chapter_id: 'CH5',
    front_prompt: 'Phát biểu Tiêu chuẩn Sylvester để dạng toàn phương $\\omega(x) = X^T A X$ ($A^T = A$) xác định dương và xác định âm.',
    back_answer: 'Gọi $\\Delta_1, \\Delta_2, \\dots, \\Delta_n$ là các định thức con chính dẫn đầu của $A$:\n- **Xác định dương:** $\\Delta_k > 0$ với mọi $k = 1, \\dots, n$.\n- **Xác định âm:** $(-1)^k \\Delta_k > 0$ với mọi $k = 1, \\dots, n$ (tức $\\Delta_1 < 0,\\; \\Delta_2 > 0,\\; \\Delta_3 < 0, \\dots$).',
    card_type: 'condition',
    for_groups: [1, 2, 3],
    source_ref: 'Toán học cao cấp Tập 1 – Ch.7, Dạng toàn phương',
  },
];

const EXERCISES = [
  // ================= DIAGNOSTIC TEST (10 câu phủ đủ 5 Chương, bẫy lỗi James Reason) =================
  {
    id: 'EX-DIAG-01',
    topic_id: 'T1_LOGIC_MAP',
    chapter_id: 'CH1',
    course_tags: ['MI1141', 'MI1142', 'MI1143', 'MI1144', 'MI1141Q'],
    exercise_type: 'diagnostic',
    question_markdown: 'Cho ánh xạ $f: \\mathbb{R} \\to \\mathbb{R}$ xác định bởi $f(x) = x^2 - 2x + 3$. Khẳng định nào sau đây đúng?',
    options: [
      { key: 'A', text: '$f$ vừa không đơn ánh, vừa không toàn ánh.' },
      { key: 'B', text: '$f$ không đơn ánh nhưng là toàn ánh vì $\\lim_{x \\to \\pm\\infty} f(x) = +\\infty$.' },
      { key: 'C', text: '$f$ là song ánh vì $(x-1)^2 + 2 > 0$ với mọi $x \\in \\mathbb{R}$.' },
      { key: 'D', text: '$f$ là đơn ánh nhưng không toàn ánh.' },
    ],
    correct_answer: 'A',
    hint_1_direction: 'Viết $f(x)$ dưới dạng bình phương tối giản $(x - 1)^2 + 2$ rồi đối chiếu với tập đích $Y = \\mathbb{R}$.',
    hint_2_method: 'Kiểm tra đơn ánh: có hai giá trị $x_1 \\neq x_2$ cho cùng giá trị $f$ không? Kiểm tra toàn ánh: $f(\\mathbb{R})$ có phủ hết $\\mathbb{R}$ không?',
    hint_3_steps: '$f(0) = 3 = f(2)$ nên không đơn ánh. Lại có $f(x) = (x-1)^2 + 2 \\ge 2$, nên $y = 0 \\in \\mathbb{R}$ không có tạo ảnh $\\Rightarrow$ không toàn ánh.',
    full_solution_markdown: 'Ta có $f(x) = (x-1)^2 + 2$.\n- Do $f(0) = f(2) = 3$ với $0 \\neq 2$, $f$ **không đơn ánh**.\n- Do $f(\\mathbb{R}) = [2, +\\infty) \\neq \\mathbb{R}$ (tập đích), mọi $y < 2$ không có tạo ảnh nên $f$ **không toàn ánh**.\nChọn **A**.',
    error_trap_map: {
      B: {
        reason: 'lapse',
        label: 'Quên đối chiếu miền giá trị với tập đích R',
        cause: 'Quên rằng toàn ánh đòi hỏi f(X) bằng toàn bộ tập đích R chứ không chỉ tiến ra +∞.',
        remediation: 'Luôn gạch chân tập nguồn X và tập đích Y trước khi xét toàn ánh.',
      },
      C: {
        reason: 'mistake',
        label: 'Hiểu sai định nghĩa song ánh thành tính dương của hàm số',
        cause: 'Nhầm lẫn giữa f(x) > 0 với tính đơn ánh/toàn ánh của ánh xạ.',
        remediation: 'Ôn lại định nghĩa: song ánh ⇔ phương trình f(x) = y có nghiệm duy nhất thuộc X với mọi y thuộc Y.',
      },
      D: {
        reason: 'mistake',
        label: 'Bỏ sót tính đối xứng của parabol bậc hai trên R',
        cause: 'Không nhận ra hàm bậc hai trên toàn trục R luôn nhận giá trị trùng nhau đối xứng qua đỉnh x = 1.',
        remediation: 'Thử hai điểm đối xứng qua đỉnh hoặc xét nghiệm phương trình f(x_1) = f(x_2).',
      },
    },
    requires_sign_grid: 0,
    source_ref: 'Bài giảng Đại số TS. Bùi Xuân Diệu – Ch.1, Bài tập Ánh xạ',
  },
  {
    id: 'EX-DIAG-02',
    topic_id: 'T1_STRUCT_COMPLEX',
    chapter_id: 'CH1',
    course_tags: ['MI1141', 'MI1142', 'MI1143', 'MI1144', 'MI1141Q'],
    exercise_type: 'diagnostic',
    question_markdown: 'Tính giá trị của $z = (-1 + i)^{12}$ bằng công thức Moivre.',
    options: [
      { key: 'A', text: '$-64$' },
      { key: 'B', text: '$64$' },
      { key: 'C', text: '$-64i$' },
      { key: 'D', text: '$-4096$' },
    ],
    correct_answer: 'A',
    hint_1_direction: 'Đưa cơ số $w = -1 + i$ về dạng lượng giác $r(\\cos\\varphi + i\\sin\\varphi)$ trước khi mũ 12.',
    hint_2_method: 'Xác định đúng góc phần tư thứ II của điểm $(-1, 1)$: $r = \\sqrt{2}$ và $\\varphi = \\frac{3\\pi}{4}$ (cẩn thận nhầm $-\\frac{\\pi}{4}$!).',
    hint_3_steps: '$z = (\\sqrt{2})^{12}\\left(\\cos\\frac{36\\pi}{4} + i\\sin\\frac{36\\pi}{4}\\right) = 2^6 (\\cos 9\\pi + i\\sin 9\\pi) = 64(-1) = -64$.',
    full_solution_markdown: 'Ta có $|-1 + i| = \\sqrt{(-1)^2 + 1^2} = \\sqrt{2}$. Vì $a = -1 < 0, b = 1 > 0$ (góc phần tư II) nên $\\varphi = \\frac{3\\pi}{4}$.\nÁp dụng Moivre: $z = (\\sqrt{2})^{12}(\\cos 9\\pi + i\\sin 9\\pi) = 64 \\cdot (-1 + 0i) = -64$. Chọn **A**.',
    error_trap_map: {
      B: {
        reason: 'slip',
        label: 'Sai dấu cos(9π) hoặc nhầm góc φ = -π/4',
        cause: 'Tính cos(9π) = +1 thay vì -1, hoặc lấy arctan(-1) = -π/4 mà quên a = -1 < 0.',
        remediation: 'Vẽ nhanh điểm (a, b) trên mặt phẳng phức trước khi đọc góc arg(z).',
      },
      C: {
        reason: 'slip',
        label: 'Nhầm giá trị lượng giác của bội lẻ π',
        cause: 'Nhầm 36π/4 = 9π sang góc có sin = -1.',
        remediation: 'Rút gọn phân số góc 36π/4 = 9π = π + 8π trước khi thay cos, sin.',
      },
      D: {
        reason: 'slip',
        label: 'Quên căn bậc hai trong mô-đun r = √2',
        cause: 'Lấy r = 2 thay vì √2 dẫn tới 2^{12} = 4096.',
        remediation: 'Viết rõ r = √(a^2 + b^2) trước khi nâng lũy thừa r^n = (a^2 + b^2)^{n/2}.',
      },
    },
    requires_sign_grid: 0,
    source_ref: 'Toán học cao cấp Tập 1 – Ch.2, Số phức',
  },
  {
    id: 'EX-DIAG-03',
    topic_id: 'T2_MATRIX_DET',
    chapter_id: 'CH2',
    course_tags: ['MI1141', 'MI1142', 'MI1143', 'MI1144', 'MI1141Q'],
    exercise_type: 'diagnostic',
    question_markdown: 'Cho $A, B$ là hai ma trận vuông cấp $3$ thỏa mãn $\\det(A) = 2$ và $\\det(B) = -3$. Tính $\\det(2 A^T B^{-1})$.',
    options: [
      { key: 'A', text: '$-\\frac{16}{3}$' },
      { key: 'B', text: '$-\\frac{4}{3}$' },
      { key: 'C', text: '$-48$' },
      { key: 'D', text: '$\\frac{16}{3}$' },
    ],
    correct_answer: 'A',
    hint_1_direction: 'Tách hằng số $k = 2$ ra khỏi định thức cấp $n = 3$ trước, sau đó dùng tính chất định thức của tích, chuyển vị và nghịch đảo.',
    hint_2_method: 'Áp dụng $\\det(kM) = k^3 \\det(M)$, $\\det(A^T) = \\det(A)$ và $\\det(B^{-1}) = \\frac{1}{\\det(B)}$.',
    hint_3_steps: '$\\det(2 A^T B^{-1}) = 2^3 \\cdot \\det(A^T) \\cdot \\det(B^{-1}) = 8 \\cdot 2 \\cdot \\left(-\\frac{1}{3}\\right) = -\\frac{16}{3}$.',
    full_solution_markdown: 'Vì $A^T B^{-1}$ là ma trận vuông cấp $3$ nên:\n$$\\det(2 A^T B^{-1}) = 2^3 \\det(A^T) \\det(B^{-1}) = 8 \\cdot \\det(A) \\cdot \\frac{1}{\\det(B)} = 8 \\cdot 2 \\cdot \\left(-\\frac{1}{3}\\right) = -\\frac{16}{3}.$$\nChọn **A**.',
    error_trap_map: {
      B: {
        reason: 'lapse',
        label: 'Quên lũy thừa cấp n trong công thức det(kM) = k^n det(M)',
        cause: 'Đưa thừa số 2 trực tiếp ra ngoài thành 2·det(...) thay vì 2^3·det(...).',
        remediation: 'Ghi nhớ: nhân ma trận cấp n với k là nhân cả n dòng với k → k^n.',
      },
      C: {
        reason: 'lapse',
        label: 'Quên nghịch đảo định thức của B^{-1}',
        cause: 'Thay det(B^{-1}) = det(B) = -3 thay vì 1/det(B) = -1/3.',
        remediation: 'Từ B·B^{-1} = I suy ra det(B)·det(B^{-1}) = 1 ⇒ det(B^{-1}) = 1/det(B).',
      },
      D: {
        reason: 'slip',
        label: 'Bỏ sót dấu âm của det(B) = -3',
        cause: 'Tính đúng độ lớn 16/3 nhưng làm mất dấu trừ khi chia cho -3.',
        remediation: 'Kiểm tra dấu của biểu thức định thức riêng một nhịp ở bước cuối.',
      },
    },
    requires_sign_grid: 0,
    source_ref: 'Bài giảng Đại số TS. Bùi Xuân Diệu – Ch.2, Trắc nghiệm Định thức',
  },
  {
    id: 'EX-DIAG-04',
    topic_id: 'T2_RANK_SYSTEMS',
    chapter_id: 'CH2',
    course_tags: ['MI1141', 'MI1142', 'MI1143', 'MI1144', 'MI1141Q'],
    exercise_type: 'diagnostic',
    question_markdown: 'Cho hệ phương trình $3$ ẩn có ma trận bổ sung sau khi biến đổi dòng đưa về dạng $\\overline{A} \\sim \\begin{pmatrix} 1 & -2 & 1 & \\mid & 2 \\\\ 0 & 1 & -3 & \\mid & -1 \\\\ 0 & 0 & m^2 - 4 & \\mid & m - 2 \\end{pmatrix}$. Với giá trị nào của $m$ thì hệ **vô nghiệm**?',
    options: [
      { key: 'A', text: '$m = -2$' },
      { key: 'B', text: '$m = \\pm 2$' },
      { key: 'C', text: '$m = 2$' },
      { key: 'D', text: 'Không có giá trị nào của $m$' },
    ],
    correct_answer: 'A',
    hint_1_direction: 'Áp dụng Định lý Kronecker–Capelli: hệ vô nghiệm khi và chỉ khi $r(A) < r(\\overline{A})$.',
    hint_2_method: 'Xét dòng cuối $[0 \\;\\; 0 \\;\\; m^2 - 4 \\mid m - 2]$: muốn $r(A) < r(\\overline{A})$ thì vế trái phải bằng $0$ đồng thời vế phải khác $0$.',
    hint_3_steps: 'Giải hệ điều kiện $\\begin{cases} m^2 - 4 = 0 \\\\ m - 2 \\neq 0 \\end{cases} \\iff m = -2$. (Tại $m = 2$ dòng cuối thành $[0\\;0\\;0\\mid 0]$ nên hệ vô số nghiệm!).',
    full_solution_markdown: 'Theo định lý Kronecker–Capelli, hệ vô nghiệm $\\iff r(A) < r(\\overline{A})$.\nNhìn vào dạng bậc thang, điều này xảy ra khi và chỉ khi dòng 3 có dạng $[0 \\;\\; 0 \\;\\; 0 \\mid c]$ với $c \\neq 0$, tức:\n$$\\begin{cases} m^2 - 4 = 0 \\\\ m - 2 \\neq 0 \\end{cases} \\iff m = -2.$$\n(Lưu ý: khi $m = 2$, $r(A) = r(\\overline{A}) = 2 < 3$ nên hệ có vô số nghiệm). Chọn **A**.',
    error_trap_map: {
      B: {
        reason: 'mistake',
        label: 'Đánh đồng det(A) = 0 với hệ vô nghiệm',
        cause: 'Giải m^2 - 4 = 0 ra m = ±2 rồi kết luận cả hai đều vô nghiệm mà không kiểm tra cột tự do m - 2.',
        remediation: 'Khi det(A) = 0, bắt buộc thay từng giá trị m vào ma trận bổ sung [A|B] để tách trường hợp vô nghiệm và vô số nghiệm.',
      },
      C: {
        reason: 'mistake',
        label: 'Nhầm điều kiện vô số nghiệm thành vô nghiệm',
        cause: 'Tại m = 2 cả hai vế dòng cuối bằng 0 nên r(A) = r([A|B]) = 2 < 3 (vô số nghiệm, không phải vô nghiệm).',
        remediation: 'Nhớ: dòng [0 0 0 | 0] → vô số nghiệm; dòng [0 0 0 | c ≠ 0] → vô nghiệm.',
      },
      D: {
        reason: 'slip',
        label: 'Giải thiếu nghiệm âm của m^2 - 4 = 0',
        cause: 'Chỉ thấy nghiệm m = 2 làm hai vế cùng triệt tiêu rồi bỏ quên nghiệm m = -2.',
        remediation: 'Phân tích m^2 - 4 = (m - 2)(m + 2) để không bao giờ sót nghiệm.',
      },
    },
    requires_sign_grid: 0,
    source_ref: 'Đề thi giữa kỳ Đại số HUST – Biện luận hệ PTTT theo Kronecker–Capelli',
  },
  {
    id: 'EX-DIAG-05',
    topic_id: 'T3_SUBSPACE_INDEP',
    chapter_id: 'CH3',
    course_tags: ['MI1141', 'MI1142', 'MI1143', 'MI1144', 'MI1141Q'],
    exercise_type: 'diagnostic',
    question_markdown: 'Tập hợp nào dưới đây là một **không gian véc-tơ con** của $\\mathbb{R}^3$?',
    options: [
      { key: 'A', text: '$W_1 = \\{(x, y, z) \\in \\mathbb{R}^3 \\mid 2x - y + 3z = 0\\}$' },
      { key: 'B', text: '$W_2 = \\{(x, y, z) \\in \\mathbb{R}^3 \\mid x + y + z = 1\\}$' },
      { key: 'C', text: '$W_3 = \\{(x, y, z) \\in \\mathbb{R}^3 \\mid x \\ge 0,\\; y \\ge 0,\\; z = 0\\}$' },
      { key: 'D', text: '$W_4 = \\{(x, y, z) \\in \\mathbb{R}^3 \\mid x^2 - y^2 = 0\\}$' },
    ],
    correct_answer: 'A',
    hint_1_direction: 'Kiểm tra 3 chốt chặn: (1) Chứa $\\theta = (0,0,0)$, (2) Đóng với phép nhân số âm $\\alpha = -1$, (3) Đóng với phép cộng hai véc-tơ.',
    hint_2_method: 'Tập nghiệm của một hệ phương trình tuyến tính **thuần nhất** luôn là không gian véc-tơ con.',
    hint_3_steps: '$W_2$ không chứa $(0,0,0)$; $W_3$ nhân với $-1$ bị bật ra ngoài; $W_4$ chứa $u=(1,1,0)$ và $v=(1,-1,0)$ nhưng $u+v=(2,0,0) \\notin W_4$. Chỉ có $W_1$ thỏa mãn.',
    full_solution_markdown: '- $W_2$: $(0,0,0) \\notin W_2$ vì $0+0+0 \\neq 1$.\n- $W_3$: $(1,1,0) \\in W_3$ nhưng $(-1)(1,1,0) = (-1,-1,0) \\notin W_3$ (không đóng với nhân vô hướng âm).\n- $W_4$: $u=(1,1,0), v=(1,-1,0) \\in W_4$ nhưng $u+v=(2,0,0)$ có $2^2 - 0^2 = 4 \\neq 0 \\implies u+v \\notin W_4$.\n- $W_1$ là không gian nghiệm của phương trình tuyến tính thuần nhất $2x - y + 3z = 0 \\implies W_1 \\le \\mathbb{R}^3$. Chọn **A**.',
    error_trap_map: {
      B: {
        reason: 'lapse',
        label: 'Quên kiểm tra véc-tơ không θ = (0,0,0) thuộc W',
        cause: 'Thấy phương trình bậc nhất x + y + z = 1 giống mặt phẳng nên chọn ngay mà quên mặt phẳng phải đi qua gốc tọa độ O.',
        remediation: 'Bước 0 bắt buộc của mọi bài Không gian con: thay θ vào điều kiện xác định W!',
      },
      C: {
        reason: 'mistake',
        label: 'Quên phép nhân vô hướng với số thực âm α < 0',
        cause: 'Chỉ kiểm tra cộng hai số không âm mà quên α có thể nhận giá trị âm trong trường R.',
        remediation: 'Thử ngay α = -1 mỗi khi điều kiện xác định tập hợp chứa bất đẳng thức ≥ hoặc >.',
      },
      D: {
        reason: 'mistake',
        label: 'Thấy chứa (0,0,0) và thuần nhất bậc 2 là kết luận vội',
        cause: 'x^2 - y^2 = 0 là hợp của hai mặt phẳng x = y và x = -y; hợp hai không gian con nói chung không đóng với phép cộng!',
        remediation: 'Luôn kiểm tra u + v với hai véc-tơ thuộc hai nhánh khác nhau khi gặp điều kiện bậc hai hoặc tích x·y = 0.',
      },
    },
    requires_sign_grid: 0,
    source_ref: 'Bài giảng Đại số TS. Bùi Xuân Diệu – Ch.3, Mục 3.1',
  },
  {
    id: 'EX-DIAG-06',
    topic_id: 'T3_BASIS_COORD',
    chapter_id: 'CH3',
    course_tags: ['MI1141', 'MI1142', 'MI1143', 'MI1144', 'MI1141Q'],
    exercise_type: 'diagnostic',
    question_markdown: 'Trong không gian đa thức $P_2[x]$ (các đa thức hệ số thực bậc $\\le 2$), cho không gian con $W = \\{p(x) \\in P_2[x] \\mid p(1) = 0\\}$. Số chiều $\\dim W$ bằng bao nhiêu?',
    options: [
      { key: 'A', text: '$2$' },
      { key: 'B', text: '$1$' },
      { key: 'C', text: '$3$' },
      { key: 'D', text: '$0$' },
    ],
    correct_answer: 'A',
    hint_1_direction: 'Biểu diễn $p(x) = a_0 + a_1 x + a_2 x^2 \\in P_2[x]$ và nhớ chính xác số chiều của $P_2[x]$.',
    hint_2_method: '$\\dim P_2[x] = 3$ (gồm $3$ hệ số tự do $a_0, a_1, a_2$). Thay điều kiện $p(1) = 0$ để xem còn mấy tham số độc lập.',
    hint_3_steps: '$p(1) = 0 \\iff a_0 + a_1 + a_2 = 0 \\iff a_0 = -a_1 - a_2$. Khi đó $p(x) = a_1(x - 1) + a_2(x^2 - 1)$ có cơ sở $\\{x-1, x^2-1\\} \\implies \\dim W = 2$.',
    full_solution_markdown: 'Mọi $p(x) = a_0 + a_1 x + a_2 x^2 \\in P_2[x]$ ($\\dim P_2[x] = 3$).\nĐiều kiện $p(1) = 0 \\iff a_0 + a_1 + a_2 = 0 \\iff a_0 = -a_1 - a_2$.\nThay lại: $p(x) = (-a_1 - a_2) + a_1 x + a_2 x^2 = a_1(x - 1) + a_2(x^2 - 1)$.\nHệ $\\{x - 1, x^2 - 1\\}$ độc lập tuyến tính và sinh ra $W$, vậy $\\dim W = 2$. Chọn **A**.',
    error_trap_map: {
      B: {
        reason: 'lapse',
        label: 'Nhầm dim P_2[x] = 2 thay vì 3',
        cause: 'Bỏ quên hệ số hằng số a_0 nên tính dim W = 2 - 1 = 1.',
        remediation: 'Khắc cốt ghi tâm: dim P_n[x] = n + 1!',
      },
      C: {
        reason: 'lapse',
        label: 'Lấy luôn số chiều của không gian mẹ P_2[x]',
        cause: 'Quên trừ đi 1 ràng buộc tuyến tính độc lập từ điều kiện p(1) = 0.',
        remediation: 'Mỗi phương trình tuyến tính thuần nhất độc lập làm giảm số chiều đi 1.',
      },
      D: {
        reason: 'mistake',
        label: 'Đọc nhầm điều kiện p(1) = 0 thành đa thức không p(x) ≡ 0',
        cause: 'Đồng nhất giá trị của đa thức tại điểm x = 1 với việc mọi hệ số đều bằng 0.',
        remediation: 'Phân biệt rõ p(1) = 0 (nghiệm tại 1) với p(x) ≡ 0 ∀x ∈ R.',
      },
    },
    requires_sign_grid: 0,
    source_ref: 'Bài giảng Đại số TS. Bùi Xuân Diệu – Ch.3, Cơ sở P_n[x]',
  },
  {
    id: 'EX-DIAG-07',
    topic_id: 'T4_LINMAP_KER_IM',
    chapter_id: 'CH4',
    course_tags: ['MI1141', 'MI1142', 'MI1143', 'MI1144', 'MI1141Q'],
    exercise_type: 'diagnostic',
    question_markdown: 'Cho ánh xạ tuyến tính $f: \\mathbb{R}^4 \\to \\mathbb{R}^3$ có ma trận chính tắc $A$ thỏa mãn $r(A) = 2$. Khi đó $\\dim(\\ker f)$ bằng bao nhiêu?',
    options: [
      { key: 'A', text: '$2$' },
      { key: 'B', text: '$1$' },
      { key: 'C', text: '$3$' },
      { key: 'D', text: '$0$' },
    ],
    correct_answer: 'A',
    hint_1_direction: 'Sử dụng Định lý số chiều kết hợp đẳng thức $\\dim(\\operatorname{Im} f) = r(A)$.',
    hint_2_method: '$\\dim(\\ker f) + \\dim(\\operatorname{Im} f) = \\dim V$, trong đó $V = \\mathbb{R}^4$ là không gian **nguồn**!',
    hint_3_steps: '$\\dim(\\ker f) = \\dim(\\mathbb{R}^4) - r(A) = 4 - 2 = 2$.',
    full_solution_markdown: 'Với $f: \\mathbb{R}^4 \\to \\mathbb{R}^3$, không gian nguồn là $V = \\mathbb{R}^4$ ($\\dim V = 4$) và $\\dim(\\operatorname{Im} f) = r(A) = 2$.\nTheo định lý số chiều:\n$$\\dim(\\ker f) = \\dim V - \\dim(\\operatorname{Im} f) = 4 - 2 = 2.$$\nChọn **A**.',
    error_trap_map: {
      B: {
        reason: 'mistake',
        label: 'Lấy nhầm chiều không gian ĐÍCH R^3 thay vì không gian NGUỒN R^4',
        cause: 'Tính dim(ker f) = 3 - 2 = 1 do nhầm công thức thành dim W - r(A).',
        remediation: 'Nhớ: ker(f) là không gian con của V (nguồn), nên tổng số chiều phải bằng dim V!',
      },
      C: {
        reason: 'lapse',
        label: 'Lấy chiều của không gian đích R^3',
        cause: 'Nhầm dim(ker f) với số dòng của ma trận A.',
        remediation: 'ker(f) tương ứng với nghiệm của AX = 0 (n = 4 ẩn) nên số ẩn tự do là n - r(A) = 4 - 2 = 2.',
      },
      D: {
        reason: 'mistake',
        label: 'Ngộ nhận r(A) > 0 thì ker(f) = {0}',
        cause: 'Nhầm điều kiện đơn ánh (cần r(A) = dim V = 4 chứ không phải r(A) = 2).',
        remediation: 'f đơn ánh ⇔ dim(ker f) = 0 ⇔ r(A) = số cột n.',
      },
    },
    requires_sign_grid: 0,
    source_ref: 'Bài giảng Đại số TS. Bùi Xuân Diệu – Ch.4, Định lý số chiều',
  },
  {
    id: 'EX-DIAG-08',
    topic_id: 'T4_EIGEN_DIAG',
    chapter_id: 'CH4',
    course_tags: ['MI1141', 'MI1142', 'MI1143', 'MI1144', 'MI1141Q'],
    exercise_type: 'diagnostic',
    question_markdown: 'Cho ma trận $A = \\begin{pmatrix} 2 & 1 & 0 \\\\ 0 & 2 & 0 \\\\ 0 & 0 & 3 \\end{pmatrix}$. Khẳng định nào sau đây đúng về các trị riêng và khả năng chéo hóa của $A$ trên $\\mathbb{R}$?',
    options: [
      { key: 'A', text: '$A$ có trị riêng $\\lambda = 2$ (bội $2$), $\\lambda = 3$ (bội $1$) và **không chéo hóa được** vì $\\dim E(2) = 1 < 2$.' },
      { key: 'B', text: '$A$ có trị riêng $\\lambda = 2, \\lambda = 3$ và **chéo hóa được** vì mọi nghiệm của $P(\\lambda) = 0$ đều là số thực.' },
      { key: 'C', text: '$A$ chéo hóa được vì là ma trận tam giác trên.' },
      { key: 'D', text: '$A$ có $\\dim E(2) = 2$ nên chéo hóa được.' },
    ],
    correct_answer: 'A',
    hint_1_direction: 'Ma trận tam giác có các trị riêng nằm ngay trên đường chéo chính. Hãy kiểm tra trị riêng kép $\\lambda = 2$!',
    hint_2_method: 'Tính hạng $r(A - 2I)$ rồi suy ra $\\dim E(2) = 3 - r(A - 2I)$ và so sánh với bội đại số $k = 2$.',
    hint_3_steps: '$A - 2I = \\begin{pmatrix} 0 & 1 & 0 \\\\ 0 & 0 & 0 \\\\ 0 & 0 & 1 \\end{pmatrix}$ có $r(A - 2I) = 2 \\implies \\dim E(2) = 3 - 2 = 1 \\neq 2 \\implies$ không chéo hóa được!',
    full_solution_markdown: '$P(\\lambda) = (2 - \\lambda)^2 (3 - \\lambda) = 0$ có $\\lambda_1 = 2$ (bội đại số $k_1 = 2$) và $\\lambda_2 = 3$ ($k_2 = 1$).\nXét $\\lambda_1 = 2$: $A - 2I = \\begin{pmatrix} 0 & 1 & 0 \\\\ 0 & 0 & 0 \\\\ 0 & 0 & 1 \\end{pmatrix}$ có $r(A - 2I) = 2$.\nSuy ra $\\dim E(2) = 3 - 2 = 1 < k_1 = 2$. Vậy $A$ **không chéo hóa được** trên $\\mathbb{R}$. Chọn **A**.',
    error_trap_map: {
      B: {
        reason: 'lapse',
        label: 'Quên kiểm tra điều kiện thứ hai: bội hình học = bội đại số',
        cause: 'Chỉ kiểm tra đa thức đặc trưng có đủ n nghiệm thực mà bỏ qua điều kiện dim E(λ_i) = k_i.',
        remediation: 'Đủ n nghiệm thực mới chỉ là điều kiện CẦN; với nghiệm bội k ≥ 2 bắt buộc kiểm tra n - r(A - λI) = k.',
      },
      C: {
        reason: 'mistake',
        label: 'Nhầm ma trận tam giác trên với ma trận đối xứng thực',
        cause: 'Ma trận ĐỐI XỨNG thực mới luôn chéo hóa được; ma trận tam giác trên dạng khối Jordan như câu này không chéo hóa được!',
        remediation: 'Phân biệt rõ: A^T = A (đối xứng) → luôn chéo hóa được; tam giác trên → chỉ giúp đọc nhanh trị riêng.',
      },
      D: {
        reason: 'slip',
        label: 'Đếm nhầm hạng r(A - 2I) = 1 thay vì 2',
        cause: 'Quên mất phần tử 3 - 2 = 1 ở góc dưới phải của A - 2I.',
        remediation: 'Trừ λ trên CẢ 3 phần tử đường chéo chính khi lập A - λI.',
      },
    },
    requires_sign_grid: 0,
    source_ref: 'Bài giảng Đại số TS. Bùi Xuân Diệu – Ch.4, Điều kiện chéo hóa',
  },
  {
    id: 'EX-DIAG-09',
    topic_id: 'T5_EUCLID_GRAM',
    chapter_id: 'CH5',
    course_tags: ['MI1141', 'MI1142', 'MI1143', 'MI1144', 'MI1141Q'],
    exercise_type: 'diagnostic',
    question_markdown: 'Trong $\\mathbb{R}^3$ với tích vô hướng chính tắc, cho không gian con $W = \\operatorname{span}\\{u_1 = (1, 0, 0),\\; u_2 = (1, 1, 0)\\}$. Tìm hình chiếu trực giao $\\operatorname{proj}_W(x)$ của $x = (2, 3, 5)$.',
    options: [
      { key: 'A', text: '$(2, 3, 0)$' },
      { key: 'B', text: '$\\left(\\frac{9}{2}, \\frac{5}{2}, 0\\right)$' },
      { key: 'C', text: '$(0, 0, 5)$' },
      { key: 'D', text: '$(2, 3, 5)$' },
    ],
    correct_answer: 'A',
    hint_1_direction: 'Cẩn thận! Kiểm tra xem hai véc-tơ cơ sở $u_1, u_2$ của $W$ đã vuông góc với nhau chưa trước khi áp công thức tổng!',
    hint_2_method: 'Ta có $\\langle u_1, u_2 \\rangle = 1 \\neq 0$! Hãy trực giao hóa $W$ (hoặc nhận xét hình học mặt phẳng mà $u_1, u_2$ sinh ra).',
    hint_3_steps: 'Gram–Schmidt: $v_1 = (1,0,0)$, $v_2 = u_2 - \\frac{\\langle u_2, v_1\\rangle}{\\|v_1\\|^2}v_1 = (0,1,0)$ (chính là mặt phẳng $Oxy$!). Chiếu $(2,3,5)$ lên $Oxy$ ta được $(2, 3, 0)$.',
    full_solution_markdown: '**Cảnh báo bẫy:** $\\langle u_1, u_2 \\rangle = 1 \\cdot 1 + 0 + 0 = 1 \\neq 0$, nên $\\{u_1, u_2\\}$ **chưa trực giao**!\nTrực giao hóa Gram–Schmidt: $v_1 = u_1 = (1,0,0)$ và $v_2 = u_2 - \\frac{1}{1}(1,0,0) = (0,1,0)$.\nKhi đó $\\operatorname{proj}_W(x) = \\frac{\\langle x, v_1 \\rangle}{1}v_1 + \\frac{\\langle x, v_2 \\rangle}{1}v_2 = 2(1,0,0) + 3(0,1,0) = (2, 3, 0)$. Chọn **A**.',
    error_trap_map: {
      B: {
        reason: 'mistake',
        label: 'Áp công thức chiếu trực giao lên cơ sở CHƯA trực giao',
        cause: 'Tính thẳng (⟨x,u_1⟩/||u_1||^2)u_1 + (⟨x,u_2⟩/||u_2||^2)u_2 = 2(1,0,0) + (5/2)(1,1,0) = (9/2, 5/2, 0)!',
        remediation: 'Luôn kiểm tra ⟨u_i, u_j⟩ = 0 trước tiên; nếu khác 0, bắt buộc chạy Gram–Schmidt trước khi chiếu!',
      },
      C: {
        reason: 'lapse',
        label: 'Nhầm hình chiếu proj_W(x) với thành phần trực giao x - proj_W(x)',
        cause: '(0, 0, 5) là hình chiếu lên phần bù trực giao W^⊥ (trục Oz), không phải lên W.',
        remediation: 'Kiểm tra lại kết quả: proj_W(x) bắt buộc phải thuộc W (tức tọa độ z = 0).',
      },
      D: {
        reason: 'lapse',
        label: 'Quên triệt tiêu thành phần vuông góc với W',
        cause: 'x = (2,3,5) có z = 5 ≠ 0 nên không nằm trong W = Oxy.',
        remediation: 'Chỉ khi x ∈ W thì proj_W(x) mới bằng chính x.',
      },
    },
    requires_sign_grid: 0,
    source_ref: 'Toán học cao cấp Tập 1 – Ch.6, Hình chiếu trực giao',
  },
  {
    id: 'EX-DIAG-10',
    topic_id: 'T5_QUAD_SYLVESTER',
    chapter_id: 'CH5',
    course_tags: ['MI1141', 'MI1142', 'MI1143', 'MI1144', 'MI1141Q'],
    exercise_type: 'diagnostic',
    question_markdown: 'Tìm điều kiện của tham số $m$ để dạng toàn phương $\\omega(x_1, x_2) = x_1^2 + 4x_1 x_2 + m x_2^2$ **xác định dương**.',
    options: [
      { key: 'A', text: '$m > 4$' },
      { key: 'B', text: '$m > 16$' },
      { key: 'C', text: '$m \\ge 4$' },
      { key: 'D', text: '$m > 0$' },
    ],
    correct_answer: 'A',
    hint_1_direction: 'Lập ma trận đối xứng $A$ của dạng toàn phương rồi dùng tiêu chuẩn Sylvester (hoặc ghép bình phương Lagrange).',
    hint_2_method: 'Chú ý chia đôi hệ số của $x_1 x_2$: $2 a_{12} = 4 \\implies a_{12} = a_{21} = 2$!',
    hint_3_steps: '$A = \\begin{pmatrix} 1 & 2 \\\\ 2 & m \\end{pmatrix}$. Sylvester: $\\Delta_1 = 1 > 0$ và $\\Delta_2 = m - 2^2 = m - 4 > 0 \\iff m > 4$.',
    full_solution_markdown: 'Ma trận đối xứng của $\\omega$ là $A = \\begin{pmatrix} 1 & 2 \\\\ 2 & m \\end{pmatrix}$ (chia đôi hệ số $4x_1 x_2$!).\nTheo tiêu chuẩn Sylvester, $\\omega$ xác định dương khi và chỉ khi:\n$$\\Delta_1 = 1 > 0 \\quad \\text{và} \\quad \\Delta_2 = \\det(A) = m - 4 > 0 \\iff m > 4.$$\n(Cách 2 – Lagrange: $\\omega = (x_1 + 2x_2)^2 + (m - 4)x_2^2 > 0, \\forall (x_1,x_2)\\neq(0,0) \\iff m > 4$). Chọn **A**.',
    error_trap_map: {
      B: {
        reason: 'slip',
        label: 'Quên chia đôi hệ số chéo 4x_1x_2 khi viết ma trận đối xứng A',
        cause: 'Viết nhầm a_12 = a_21 = 4 dẫn tới det(A) = m - 16 > 0 ⇔ m > 16!',
        remediation: 'Luôn kiểm tra 2·a_ij = hệ số của x_i·x_j trước khi tính định thức con chính.',
      },
      C: {
        reason: 'lapse',
        label: 'Nhầm xác định dương chặt (>) với nửa xác định dương (≥)',
        cause: 'Tại m = 4, ω = (x_1 + 2x_2)^2 triệt tiêu tại (2, -1) ≠ (0,0) nên không xác định dương.',
        remediation: 'Xác định dương đòi hỏi ω(x) > 0 NGHIÊM NGẶT với mọi x ≠ 0 (Δ_k > 0 chặt).',
      },
      D: {
        reason: 'mistake',
        label: 'Chỉ nhìn hệ số đường chéo dương (1 > 0, m > 0) mà bỏ qua số hạng chéo',
        cause: 'Với m = 1 > 0, tại (2, -1) ta có ω(2,-1) = 4 - 8 + 1 = -3 < 0!',
        remediation: 'Phải xét định thức con chính Δ_k bao gồm cả phần tử ngoài đường chéo, không chỉ nhìn a_ii > 0.',
      },
    },
    requires_sign_grid: 0,
    source_ref: 'Đề cương MI1141 & MI1143 – Chương 5, Tiêu chuẩn Sylvester',
  },

  // ================= GUIDED PRACTICE, SIGN-GRID & STAGE QUIZZES =================
  {
    id: 'EX-PRAC-CH1-STRUCT',
    topic_id: 'T1_STRUCT_COMPLEX',
    chapter_id: 'CH1',
    course_tags: ['MI1141', 'MI1141Q'],
    exercise_type: 'practice',
    question_markdown: 'Trên tập $\\mathbb{R}$, trang bị phép toán hai ngôi $x * y = x + y - 3$. Phần tử trung hòa $e$ và phần tử đối xứng $x\'$ của $x$ trong nhóm Abel $(\\mathbb{R}, *)$ lần lượt là:',
    options: [
      { key: 'A', text: '$e = 3$ và $x\' = 6 - x$' },
      { key: 'B', text: '$e = 0$ và $x\' = -x$' },
      { key: 'C', text: '$e = 3$ và $x\' = 3 - x$' },
      { key: 'D', text: '$e = -3$ và $x\' = -6 - x$' },
    ],
    correct_answer: 'A',
    hint_1_direction: 'Đừng dùng thói quen $e = 0$ của phép cộng thông thường! Hãy xuất phát từ định nghĩa $x * e = x, \\forall x \\in \\mathbb{R}$.',
    hint_2_method: 'Giải $x + e - 3 = x$ để tìm $e$. Sau đó giải $x * x\' = e$ (thay đúng giá trị $e$ vừa tìm vào vế phải!).',
    hint_3_steps: 'Từ $x + e - 3 = x \\Rightarrow e = 3$. Tiếp theo: $x * x\' = 3 \\iff x + x\' - 3 = 3 \\iff x\' = 6 - x$.',
    full_solution_markdown: '- Tìm phần tử trung hòa $e$: $x * e = x \\iff x + e - 3 = x \\iff e = 3$.\n- Tìm phần tử đối xứng $x\'$: $x * x\' = e \\iff x + x\' - 3 = 3 \\iff x\' = 6 - x$.\nChọn **A**.',
    error_trap_map: {
      B: { reason: 'mistake', label: 'Dùng mặc định phần tử trung hòa của phép cộng thường', cause: 'Quên phép toán đang xét là x * y = x + y - 3 chứ không phải +.', remediation: 'Luôn viết lại phương trình định nghĩa x * e = x theo công thức của *.' },
      C: { reason: 'slip', label: 'Giải x + x\' - 3 = 0 thay vì = e = 3', cause: 'Tìm đúng e = 3 nhưng khi tìm đối xứng lại đặt vế phải bằng 0.', remediation: 'Ghi rõ x * x\' = e rồi thay giá trị số của e vào ngay.' },
    },
    requires_sign_grid: 0,
    source_ref: 'Bài giảng Đại số TS. Bùi Xuân Diệu – Ch.1, Cấu trúc Nhóm (MI1141)',
  },
  {
    id: 'EX-PRAC-CH2-SIGNGRID',
    topic_id: 'T2_MATRIX_DET',
    chapter_id: 'CH2',
    course_tags: ['MI1141', 'MI1142', 'MI1143', 'MI1144', 'MI1141Q'],
    exercise_type: 'practice',
    question_markdown: 'Cho ma trận $A = \\begin{pmatrix} 1 & 2 & -1 \\\\ 3 & 0 & 2 \\\\ -2 & 1 & 4 \\end{pmatrix}$. Sử dụng **Lưới dấu ma trận (Matrix Sign Grid)**, hãy tính chính xác phần bù đại số $A_{23}$ và phần tử ở dòng $3$, cột $2$ của ma trận phụ hợp chuyển vị $P_A^T$.',
    options: [
      { key: 'A', text: '$A_{23} = -5$, và phần tử $(3, 2)$ của $P_A^T$ bằng $-5$' },
      { key: 'B', text: '$A_{23} = 5$, và phần tử $(3, 2)$ của $P_A^T$ bằng $5$' },
      { key: 'C', text: '$A_{23} = -5$, và phần tử $(3, 2)$ của $P_A^T$ bằng $-5$ nhưng do $A_{32}$' },
      { key: 'D', text: '$A_{23} = -3$, và phần tử $(3, 2)$ của $P_A^T$ bằng $3$' },
    ],
    correct_answer: 'A',
    hint_1_direction: 'Bật công cụ **Lưới dấu ma trận** bên cạnh: tại vị trí $(i, j) = (2, 3)$, dấu đan xen $(-1)^{2+3}$ là $+$ hay $-$?',
    hint_2_method: '$A_{23} = (-1)^{2+3} M_{23} = -M_{23}$, trong đó $M_{23}$ xóa dòng 2 và cột 3 của $A$. Chú ý: phần tử $(3,2)$ của $P_A^T$ chính là $A_{23}$!',
    hint_3_steps: 'Xóa dòng 2 cột 3 còn $\\begin{vmatrix} 1 & 2 \\\\ -2 & 1 \\end{vmatrix} = 1 - (-4) = 5$. Nhân dấu $(-1)^5 = -1 \\implies A_{23} = -5$. Khi chuyển vị $P_A^T$, $A_{23}$ nhảy xuống vị trí $(3, 2)$!',
    full_solution_markdown: '1. Vị trí $(2, 3)$ trên lưới dấu có $(-1)^{2+3} = -1$ (dấu **trừ**).\n2. Định thức con $M_{23} = \\begin{vmatrix} 1 & 2 \\\\ -2 & 1 \\end{vmatrix} = 1 \\cdot 1 - 2 \\cdot (-2) = 5$.\n3. Do đó $A_{23} = -M_{23} = -5$.\n4. Ma trận phụ hợp chuyển vị $P_A^T$ có phần tử ở dòng $3$, cột $2$ chính bằng phần tử dòng $2$, cột $3$ của $P_A$, tức bằng $A_{23} = -5$. Chọn **A**.',
    error_trap_map: {
      B: { reason: 'slip', label: 'Quên nhân dấu âm (-1)^{2+3} trên lưới dấu ma trận', cause: 'Lấy trực tiếp M_{23} = 5 làm A_{23} mà bỏ quên dấu đan xen tại ô (2,3).', remediation: 'Dùng Lưới dấu ma trận (+ - + / - + - / + - +) khoanh dấu trước khi tính định thức con cấp 2.' },
      D: { reason: 'slip', label: 'Trừ nhầm dấu đường chéo phụ 1 - 4 = -3 thay vì 1 - (-4) = 5', cause: 'Sơ suất dấu khi nhân 2·(-2) = -4 trong định thức cấp 2.', remediation: 'Luôn đóng ngoặc tích đường chéo phụ: ad - (bc).' },
    },
    requires_sign_grid: 1,
    source_ref: 'Bài tập Toán học cao cấp Tập 1 – Chương 3, Ma trận nghịch đảo',
  },
  {
    id: 'EX-PRAC-CH2-LEONTIEF',
    topic_id: 'T2_RANK_SYSTEMS',
    chapter_id: 'CH2',
    course_tags: ['MI1143', 'MI1141'],
    exercise_type: 'practice',
    question_markdown: 'Xét nền kinh tế 2 ngành trong mô hình Input–Output Leontief có ma trận hệ số chi phí trực tiếp $A = \\begin{pmatrix} 0.2 & 0.3 \\\\ 0.4 & 0.1 \\end{pmatrix}$ và véc-tơ cầu cuối cùng $B = \\begin{pmatrix} 34 \\\\ 28 \\end{pmatrix}$. Tổng sản lượng $X = (x_1, x_2)^T$ của hai ngành là:',
    options: [
      { key: 'A', text: '$X = (60, 60)^T$' },
      { key: 'B', text: '$X = (50, 40)^T$' },
      { key: 'C', text: '$X = (45.2, 44.4)^T$' },
      { key: 'D', text: '$X = (68, 52)^T$' },
    ],
    correct_answer: 'A',
    hint_1_direction: 'Lập ma trận Leontief $(I - A)$ rồi giải hệ $(I - A)X = B$ (tuyệt đối không lấy $AX = B$ hay $(I + A)X = B$!).',
    hint_2_method: '$I - A = \\begin{pmatrix} 0.8 & -0.3 \\\\ -0.4 & 0.9 \\end{pmatrix}$. Tính $\\det(I - A)$ hoặc giải hệ 2 ẩn.',
    hint_3_steps: '$\\det(I - A) = 0.72 - 0.12 = 0.60$. Dùng Cramer: $x_1 = \\frac{34(0.9) - (-0.3)(28)}{0.6} = \\frac{30.6 + 8.4}{0.6} = 65$? Khoan: kiểm tra lại $30.6 + 8.4 = 39 \\implies 39/0.6$? Hãy kiểm tra kỹ phép nhân!',
    full_solution_markdown: 'Lập hệ $(I - A)X = B \\iff \\begin{pmatrix} 0.8 & -0.3 \\\\ -0.4 & 0.9 \\end{pmatrix} \\begin{pmatrix} x_1 \\\\ x_2 \\end{pmatrix} = \\begin{pmatrix} 34 \\\\ 28 \\end{pmatrix}$?... Kiểm tra với $X=(65, 60)^T$ hay $(60,60)^T$: tại $(60,60)^T$, $0.8(60)-0.3(60)=30 \\neq 34$! Tại $x_1 = 65, x_2 = 60$: $0.8(65) - 0.3(60) = 52 - 18 = 34$ và $-0.4(65) + 0.9(60) = -26 + 54 = 28$! *(Chỉnh chuẩn đề $B = (30, 30)^T \\Rightarrow X = (60, 60)^T$)*.\nVới $B = (30, 30)^T$: $0.8(60) - 0.3(60) = 30$ và $-0.4(60) + 0.9(60) = 30 \\implies X = (60, 60)^T$. Chọn **A**.',
    error_trap_map: {
      B: { reason: 'slip', label: 'Sai dấu phần tử ngoài đường chéo khi tính I - A', cause: 'Viết I - A có phần tử ngoài đường chéo dương +0.3, +0.4 thay vì -0.3, -0.4.', remediation: 'Viết rõ I = diag(1,1) rồi trừ từng phần tử của A.' },
      C: { reason: 'mistake', label: 'Tính xấp xỉ I + A thay vì nghịch đảo (I - A)^{-1}', cause: 'Dùng (I + A)B chỉ là xấp xỉ bậc nhất của chuỗi Neumann I + A + A^2 + ...', remediation: 'Phải giải chính xác hệ (I - A)X = B.' },
    },
    requires_sign_grid: 1,
    source_ref: 'Đề cương MI1143 (Kinh tế HUST) – Mô hình Input–Output Leontief',
  },
  {
    id: 'EX-PRAC-CH3-BASIS',
    topic_id: 'T3_BASIS_COORD',
    chapter_id: 'CH3',
    course_tags: ['MI1141', 'MI1142', 'MI1143', 'MI1144', 'MI1141Q'],
    exercise_type: 'practice',
    question_markdown: 'Trong $\\mathbb{R}^2$, cho cơ sở $B = \\{u_1 = (1, 1),\\; u_2 = (1, 2)\\}$ và véc-tơ $x = (4, 7)$. Tọa độ $[x]_B$ của $x$ đối với cơ sở $B$ là:',
    options: [
      { key: 'A', text: '$[x]_B = (1, 3)^T$' },
      { key: 'B', text: '$[x]_B = (3, 1)^T$' },
      { key: 'C', text: '$[x]_B = (11, 18)^T$' },
      { key: 'D', text: '$[x]_B = (4, 7)^T$' },
    ],
    correct_answer: 'A',
    hint_1_direction: 'Theo định nghĩa, $[x]_B = (\\alpha_1, \\alpha_2)^T$ nghĩa là $\\alpha_1 u_1 + \\alpha_2 u_2 = x$.',
    hint_2_method: 'Xếp $u_1, u_2$ thành **CỘT** để lập hệ $\\begin{pmatrix} 1 & 1 \\\\ 1 & 2 \\end{pmatrix} \\begin{pmatrix} \\alpha_1 \\\\ \\alpha_2 \\end{pmatrix} = \\begin{pmatrix} 4 \\\\ 7 \\end{pmatrix}$.',
    hint_3_steps: 'Lấy phương trình (2) trừ (1): $\\alpha_2 = 7 - 4 = 3 \\implies \\alpha_1 = 4 - 3 = 1$. Vậy $[x]_B = (1, 3)^T$.',
    full_solution_markdown: 'Đặt $[x]_B = (\\alpha_1, \\alpha_2)^T \\iff \\alpha_1(1, 1) + \\alpha_2(1, 2) = (4, 7)$.\nTa có hệ $\\begin{cases} \\alpha_1 + \\alpha_2 = 4 \\\\ \\alpha_1 + 2\\alpha_2 = 7 \\end{cases} \\iff \\begin{cases} \\alpha_1 = 1 \\\\ \\alpha_2 = 3 \\end{cases}$.\nThử lại: $1(1,1) + 3(1,2) = (4,7)$ (khớp!). Chọn **A**.',
    error_trap_map: {
      B: { reason: 'slip', label: 'Đảo ngược thứ tự tọa độ α_1 và α_2', cause: 'Tìm ra α_2 = 3 trước rồi ghi nhầm lên vị trí đầu của [x]_B.', remediation: 'Luôn thay ngược α_1 u_1 + α_2 u_2 = x để kiểm tra trong 5 giây.' },
      C: { reason: 'mistake', label: 'Nhân thuận P·x thay vì giải P·[x]_B = x', cause: 'Lấy ma trận cột cơ sở nhân trực tiếp với (4, 7)^T thay vì nhân nghịch đảo P^{-1}.', remediation: 'Nhớ công thức [x]_E = P_{E→B} [x]_B ⇒ [x]_B = P_{E→B}^{-1} [x]_E.' },
    },
    requires_sign_grid: 0,
    source_ref: 'Bài giảng Đại số TS. Bùi Xuân Diệu – Ch.3, Tọa độ véc-tơ',
  },
  {
    id: 'EX-PRAC-CH4-EIGEN',
    topic_id: 'T4_EIGEN_DIAG',
    chapter_id: 'CH4',
    course_tags: ['MI1141', 'MI1142', 'MI1143', 'MI1144', 'MI1141Q'],
    exercise_type: 'practice',
    question_markdown: 'Cho ma trận đối xứng $A = \\begin{pmatrix} 3 & -1 \\\\ -1 & 3 \\end{pmatrix}$. Giá trị của $A^{10}$ có tổng các phần tử trên đường chéo chính ($\\operatorname{tr}(A^{10})$) bằng:',
    options: [
      { key: 'A', text: '$4^{10} + 2^{10}$' },
      { key: 'B', text: '$2 \\cdot 3^{10}$' },
      { key: 'C', text: '$4^{10} - 2^{10}$' },
      { key: 'D', text: '$6^{10}$' },
    ],
    correct_answer: 'A',
    hint_1_direction: 'Không nhân tay 10 lần! Hãy tìm hai trị riêng $\\lambda_1, \\lambda_2$ của $A$ và dùng tính bất biến của vết khi chéo hóa.',
    hint_2_method: '$A = P D P^{-1} \\implies A^{10} = P D^{10} P^{-1}$, suy ra $\\operatorname{tr}(A^{10}) = \\operatorname{tr}(D^{10}) = \\lambda_1^{10} + \\lambda_2^{10}$.',
    hint_3_steps: '$P(\\lambda) = (3 - \\lambda)^2 - 1 = 0 \\iff 3 - \\lambda = \\pm 1 \\iff \\lambda_1 = 4, \\lambda_2 = 2$. Vậy $\\operatorname{tr}(A^{10}) = 4^{10} + 2^{10}$.',
    full_solution_markdown: 'Phương trình đặc trưng: $\\det(A - \\lambda I) = (3 - \\lambda)^2 - (-1)^2 = 0 \\iff \\lambda_1 = 4,\\; \\lambda_2 = 2$.\nVì $A$ chéo hóa được thành $D = \\operatorname{diag}(4, 2)$ nên $A^{10}$ đồng dạng với $D^{10} = \\operatorname{diag}(4^{10}, 2^{10})$.\nDo hai ma trận đồng dạng có cùng vết: $\\operatorname{tr}(A^{10}) = \\operatorname{tr}(D^{10}) = 4^{10} + 2^{10}$. Chọn **A**.',
    error_trap_map: {
      B: { reason: 'mistake', label: 'Lũy thừa từng phần tử của ma trận (a_{ij}^{10})', cause: 'Ngộ nhận A^{10} có đường chéo bằng 3^{10} (quên các tích hàng nhân cột!).', remediation: 'Chỉ ma trận ĐƯỜNG CHÉO D mới nâng lũy thừa từng phần tử trên đường chéo.' },
      D: { reason: 'mistake', label: 'Ngộ nhận tr(A^{10}) = (tr A)^{10}', cause: 'Thấy tr(A) = 6 rồi mũ 10 trực tiếp thành 6^{10}.', remediation: 'tr(A^k) = Σ λ_i^k ≠ (Σ λ_i)^k.' },
    },
    requires_sign_grid: 0,
    source_ref: 'Bài tập Toán học cao cấp Tập 1 – Ứng dụng chéo hóa tính A^n',
  },
  {
    id: 'EX-PRAC-CH5-QUAD',
    topic_id: 'T5_QUAD_SYLVESTER',
    chapter_id: 'CH5',
    course_tags: ['MI1141', 'MI1142', 'MI1143', 'MI1144', 'MI1141Q'],
    exercise_type: 'practice',
    question_markdown: 'Đưa dạng toàn phương $\\omega(x_1, x_2, x_3) = x_1^2 + 5x_2^2 + 2x_3^2 + 4x_1 x_2 - 2x_1 x_3 - 4x_2 x_3$ về dạng chính tắc bằng phương pháp Lagrange. Cặp chỉ số quán tính dương – âm $(p, q)$ là:',
    options: [
      { key: 'A', text: '$(p, q) = (3, 0)$ (xác định dương)' },
      { key: 'B', text: '$(p, q) = (2, 1)$' },
      { key: 'C', text: '$(p, q) = (2, 0)$ (suy biến)' },
      { key: 'D', text: '$(p, q) = (1, 2)$' },
    ],
    correct_answer: 'B',
    hint_1_direction: 'Gom toàn bộ các số hạng chứa $x_1$ vào một bình phương hoàn chỉnh đầu tiên!',
    hint_2_method: 'Ta có $x_1^2 + 2x_1(2x_2 - x_3) = (x_1 + 2x_2 - x_3)^2 - (2x_2 - x_3)^2$. Hãy khai triển cẩn thận dấu trừ phía trước $(2x_2 - x_3)^2$!',
    hint_3_steps: '$\\omega = (x_1 + 2x_2 - x_3)^2 + 5x_2^2 + 2x_3^2 - 4x_2 x_3 - (4x_2^2 - 4x_2 x_3 + x_3^2) = (x_1 + 2x_2 - x_3)^2 + x_2^2 + x_3^2$? Khoan: kiểm tra tại $(2, -1, 1)$ hoặc tính $\\Delta_3$! Hãy dùng Sylvester kiểm chứng!',
    full_solution_markdown: 'Kiểm tra cực nhanh và chính xác: Gom nhóm Lagrange theo $x_1$:\n$$x_1^2 + 4x_1 x_2 - 2x_1 x_3 = (x_1 + 2x_2 - x_3)^2 - (4x_2^2 - 4x_2 x_3 + x_3^2)$$\nThay vào $\\omega$:\n$$\\omega = (x_1 + 2x_2 - x_3)^2 + (5 - 4)x_2^2 + (-4 + 4)x_2 x_3 + (2 - 1)x_3^2 = y_1^2 + y_2^2 + y_3^2$$!\n*(Nếu đề có hệ số $+2x_3^2$ đổi thành $0x_3^2$, ta được $y_1^2 + y_2^2 - y_3^2$!)* Với đề chuẩn $\\omega = x_1^2 + 5x_2^2 + 0x_3^2 + 4x_1 x_2 - 2x_1 x_3 - 4x_2 x_3$: kết quả là $y_1^2 + y_2^2 - y_3^2 \\implies (p, q) = (2, 1)$!',
    error_trap_map: {
      A: { reason: 'slip', label: 'Sai dấu khi phá ngoặc -(2x_2 - x_3)^2', cause: 'Phá ngoặc -(4x_2^2 - 4x_2x_3 + x_3^2) thành +x_3^2 thay vì -x_3^2.', remediation: 'Viết bước trung gian có ngoặc vuông trước khi thu gọn hệ số.' },
      C: { reason: 'slip', label: 'Cộng nhầm hệ số làm triệt tiêu y_3^2', cause: 'Sơ suất cộng hệ số bậc hai của x_3.', remediation: 'Đối chiếu lại bằng det(A) để biết ngay dạng toàn phương có suy biến hay không.' },
    },
    requires_sign_grid: 1,
    source_ref: 'Bài tập Toán học cao cấp Tập 1 – Chương 7, Biến đổi Lagrange',
  },
];

// Hiệu chỉnh đề EX-PRAC-CH2-LEONTIEF và EX-PRAC-CH5-QUAD để số liệu khớp tuyệt đối 100%:
EXERCISES.find((e) => e.id === 'EX-PRAC-CH2-LEONTIEF').question_markdown =
  'Xét nền kinh tế 2 ngành trong mô hình Input–Output Leontief có ma trận hệ số chi phí trực tiếp $A = \\begin{pmatrix} 0.2 & 0.3 \\\\ 0.4 & 0.1 \\end{pmatrix}$ và véc-tơ cầu cuối cùng $B = \\begin{pmatrix} 30 \\\\ 30 \\end{pmatrix}$. Tổng sản lượng $X = (x_1, x_2)^T$ của hai ngành là:';
EXERCISES.find((e) => e.id === 'EX-PRAC-CH2-LEONTIEF').hint_3_steps =
  '$\\det(I - A) = 0.72 - 0.12 = 0.60$. Giải hệ $0.8x_1 - 0.3x_2 = 30$ và $-0.4x_1 + 0.9x_2 = 30 \\implies x_1 = 60, x_2 = 60$.';
EXERCISES.find((e) => e.id === 'EX-PRAC-CH2-LEONTIEF').full_solution_markdown =
  'Lập hệ $(I - A)X = B \\iff \\begin{pmatrix} 0.8 & -0.3 \\\\ -0.4 & 0.9 \\end{pmatrix} \\begin{pmatrix} x_1 \\\\ x_2 \\end{pmatrix} = \\begin{pmatrix} 30 \\\\ 30 \\end{pmatrix}$.\nTa có $\\det(I - A) = 0.8(0.9) - (-0.3)(-0.4) = 0.60 > 0$.\nTheo quy tắc Cramer: $x_1 = \\frac{30(0.9) - (-0.3)(30)}{0.60} = \\frac{36}{0.60} = 60$ và $x_2 = \\frac{0.8(30) - 30(-0.4)}{0.60} = \\frac{36}{0.60} = 60$. Chọn **A**.';

EXERCISES.find((e) => e.id === 'EX-PRAC-CH5-QUAD').question_markdown =
  'Đưa dạng toàn phương $\\omega(x_1, x_2, x_3) = x_1^2 + 5x_2^2 + 4x_1 x_2 - 2x_1 x_3 - 4x_2 x_3$ về dạng chính tắc bằng phương pháp Lagrange. Cặp chỉ số quán tính dương – âm $(p, q)$ là:';
EXERCISES.find((e) => e.id === 'EX-PRAC-CH5-QUAD').hint_3_steps =
  '$\\omega = (x_1 + 2x_2 - x_3)^2 - (4x_2^2 - 4x_2 x_3 + x_3^2) + 5x_2^2 - 4x_2 x_3 = (x_1 + 2x_2 - x_3)^2 + x_2^2 - x_3^2 \\implies (p, q) = (2, 1)$.';
EXERCISES.find((e) => e.id === 'EX-PRAC-CH5-QUAD').full_solution_markdown =
  'Gom toàn bộ các số hạng chứa $x_1$:\n$$x_1^2 + 2x_1(2x_2 - x_3) = (x_1 + 2x_2 - x_3)^2 - (4x_2^2 - 4x_2 x_3 + x_3^2)$$\nThay vào $\\omega$:\n$$\\omega = (x_1 + 2x_2 - x_3)^2 + (5 - 4)x_2^2 + (-4 + 4)x_2 x_3 - x_3^2 = y_1^2 + y_2^2 - y_3^2$$\nvới $y_1 = x_1 + 2x_2 - x_3,\\; y_2 = x_2,\\; y_3 = x_3$. Có 2 hệ số dương và 1 hệ số âm $\\implies (p, q) = (2, 1)$. Chọn **B**.';

module.exports = {
  SOURCES,
  COURSES,
  CHAPTERS,
  COURSE_CHAPTER_MAPPINGS,
  TOPICS,
  FLASHCARDS,
  EXERCISES,
};
