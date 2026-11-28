export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderTexSegment(tex, displayMode) {
  if (window.katex && typeof window.katex.renderToString === 'function') {
    try {
      return window.katex.renderToString(tex.trim(), {
        displayMode,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return `<code>${escapeHtml(tex)}</code>`;
    }
  }
  return `<code>${escapeHtml(tex)}</code>`;
}

// Render Markdown nhẹ kết hợp KaTeX ($$...$$ và $...$) an toàn XSS
export function renderMathMarkdown(raw = '') {
  if (!raw) return '';
  const mathBlocks = [];

  // Tách toán học trước khi escape HTML để ký hiệu <, >, & trong ma trận LaTeX không bị hỏng
  let text = String(raw).replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) => {
    const idx = mathBlocks.push(renderTexSegment(tex, true)) - 1;
    return `@@MATH_BLOCK_${idx}@@`;
  });

  text = text.replace(/\$([^\$\n]+?)\$/g, (_, tex) => {
    const idx = mathBlocks.push(renderTexSegment(tex, false)) - 1;
    return `@@MATH_BLOCK_${idx}@@`;
  });

  let safe = escapeHtml(text);

  // Định dạng inline bold & code
  safe = safe
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code class="mono">$1</code>');

  // Chuyển dòng thành heading, list và đoạn văn
  const lines = safe.split(/\r?\n/);
  const out = [];
  let inList = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (inList) {
        out.push('</ul>');
        inList = false;
      }
      continue;
    }
    if (trimmed.startsWith('### ')) {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<h3>${trimmed.slice(4)}</h3>`);
    } else if (trimmed.startsWith('- ') || /^\d+\.\s+/.test(trimmed)) {
      if (!inList) {
        out.push('<ul>');
        inList = true;
      }
      const itemContent = trimmed.replace(/^(-|\d+\.)\s+/, '');
      out.push(`<li>${itemContent}</li>`);
    } else {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<p>${trimmed}</p>`);
    }
  }
  if (inList) out.push('</ul>');

  let html = out.join('\n');
  html = html.replace(/@@MATH_BLOCK_(\d+)@@/g, (_, idx) => mathBlocks[Number(idx)] || '');
  return `<div class="math-prose">${html}</div>`;
}

export function showToast(message) {
  const region = document.getElementById('toast-region');
  if (!region) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  region.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 3800);
}

export async function apiFetch(url, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body && typeof options.body === 'object') {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(options.body);
  }
  const res = await fetch(url, {
    credentials: 'same-origin',
    ...options,
    headers,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || data.message || `Lỗi kết nối (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const REASON_META = {
  lapse: {
    title: 'Lapse – Quên điều kiện / công thức',
    badge: 'tag--warn',
    fix: 'Dùng Checklist điều kiện trước khi giải & đưa vào lịch ôn giãn cách 1–3–7.',
  },
  slip: {
    title: 'Slip – Sơ suất dấu / nhầm bước ma trận',
    badge: 'tag--danger',
    fix: 'Bật Lưới dấu ma trận (-1)^{i+j} và kiểm tra vết / tích thử ngược từng bước.',
  },
  mistake: {
    title: 'Mistake – Hiểu sai bản chất / áp sai phương pháp',
    badge: 'tag--danger',
    fix: 'Đọc lại định nghĩa gốc, phản ví dụ bẫy và làm lại bài tập tương tự.',
  },
  violation: {
    title: 'Violation – Bỏ qua kiểm tra / đòi mở đáp án sớm',
    badge: 'tag--group-2',
    fix: 'Tuân thủ phiên tập trung 15 phút và mở lần lượt Gợi ý bậc thang 1 → 2 → 3.',
  },
};

export const GROUP_META = {
  1: {
    short: 'Nhóm 1 · Đang học Đại số',
    title: 'Sinh viên Năm nhất đang học Đại số',
    desc: 'Lộ trình 4 chặng / 14 ngày, mở khóa bằng Flashcard đầu phiên, nhịp ôn 1–3–7 và kiểm tra cuối mỗi chặng.',
    tagClass: 'tag--group-1',
  },
  2: {
    short: 'Nhóm 2 · Học cải thiện / Học lại',
    title: 'Sinh viên Học cải thiện hoặc Học lại',
    desc: 'Bắt buộc Chẩn đoán Ngày 1, tự động rút gọn phần đã vững, xoáy sâu lấp lỗ hổng và kiểm tra đối chiếu Ngày 14.',
    tagClass: 'tag--group-2',
  },
  3: {
    short: 'Nhóm 3 · Đã PASS Đại số',
    title: 'Sinh viên Đã PASS – Duy trì nền tảng dài hạn',
    desc: 'Phiên ngắn 5–15 phút không tính toán nặng: Flashcard bản chất, Sơ đồ tư duy 5 chương, Tra cứu nhanh & Liên kết chuyên ngành.',
    tagClass: 'tag--group-3',
  },
};
