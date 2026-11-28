import { escapeHtml } from './render-utils.js';

function detSmall(mat) {
  const n = mat.length;
  if (n === 1) return mat[0][0];
  if (n === 2) return mat[0][0] * mat[1][1] - mat[0][1] * mat[1][0];
  let sum = 0;
  for (let j = 0; j < n; j++) {
    const sub = mat.slice(1).map((row) => row.filter((_, cIdx) => cIdx !== j));
    sum += (j % 2 === 0 ? 1 : -1) * mat[0][j] * detSmall(sub);
  }
  return sum;
}

export function mountMatrixSignGrid(container) {
  if (!container) return;

  const state = {
    size: 3,
    activeRow: 1, // 0-indexed (hiển thị i = 2, j = 3 mặc định khớp bài tập mẫu!)
    activeCol: 2,
    values: [
      [1, 2, -1, 0],
      [3, 0, 2, 1],
      [-2, 1, 4, -1],
      [0, 2, -1, 3],
    ],
    rowOpsLog: [],
    detFactorNum: 1,
  };

  function render() {
    const n = state.size;
    const i1 = state.activeRow + 1;
    const j1 = state.activeCol + 1;
    const signVal = (i1 + j1) % 2 === 0 ? 1 : -1;
    const signChar = signVal > 0 ? '+' : '−';

    const subMat = [];
    for (let r = 0; r < n; r++) {
      if (r === state.activeRow) continue;
      const rowArr = [];
      for (let c = 0; c < n; c++) {
        if (c === state.activeCol) continue;
        rowArr.push(Number(state.values[r][c]) || 0);
      }
      subMat.push(rowArr);
    }
    const minorVal = detSmall(subMat);
    const cofactorVal = signVal * minorVal;

    let cellsHtml = '';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const cellSign = (r + c) % 2 === 0 ? '+' : '−';
        const isActive = r === state.activeRow && c === state.activeCol;
        const isElim = !isActive && (r === state.activeRow || c === state.activeCol);
        const cls = [
          'sign-cell',
          cellSign === '+' ? 'sign-cell--plus' : 'sign-cell--minus',
          isActive ? 'sign-cell--active' : '',
          isElim ? 'sign-cell--eliminated' : '',
        ]
          .filter(Boolean)
          .join(' ');

        cellsHtml += `
          <div class="${cls}" data-r="${r}" data-c="${c}" title="Chọn ô (${r + 1}, ${c + 1})">
            <span class="t-label" style="font-size:12px; color:${cellSign === '+' ? 'var(--ok)' : 'var(--danger)'}">(${cellSign})</span>
            <input type="number" step="any" value="${state.values[r][c]}" data-mat-input="1" data-r="${r}" data-c="${c}" aria-label="Phần tử dòng ${r + 1} cột ${c + 1}">
          </div>
        `;
      }
    }

    container.innerHTML = `
      <div class="card">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; margin-bottom:12px;">
          <div>
            <span class="tag tag--danger">Chống lỗi Slip (James Reason)</span>
            <h3 class="t-h3" style="margin-top:8px; margin-bottom:4px;">Lưới Dấu Ma Trận &amp; Kiểm Tra Phần Bù Đại Số</h3>
            <p class="t-label">Bấm vào ô bất kỳ để khóa dòng/cột xóa, kiểm tra dấu đan xen (−1)<sup>i+j</sup> và vị trí chuyển vị trong P<sub>A</sub><sup>T</sup>.</p>
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn--sm ${n === 3 ? 'btn--primary' : 'btn--secondary'}" data-size="3">Cấp 3×3</button>
            <button type="button" class="btn btn--sm ${n === 4 ? 'btn--primary' : 'btn--secondary'}" data-size="4">Cấp 4×4</button>
          </div>
        </div>

        <div class="grid-12" style="align-items:start;">
          <div class="col-6">
            <div class="sign-grid" style="grid-template-columns: repeat(${n}, auto);">
              ${cellsHtml}
            </div>
          </div>

          <div class="col-6">
            <div style="padding:16px; border-radius:var(--r-md); background:var(--g-alt); border:1px solid var(--line);">
              <p class="mono" style="margin-bottom:8px; font-weight:500;">
                Ô đang chọn: (i = ${i1}, j = ${j1}) → i + j = ${i1 + j1} (${(i1 + j1) % 2 === 0 ? 'Chẵn' : 'Lẻ'})
              </p>
              <div class="rows">
                <div class="row-item" style="padding:8px 0;">
                  <span>Dấu đan xen (−1)<sup>${i1}+${j1}</sup></span>
                  <strong class="mono" style="font-size:18px; color:${signVal > 0 ? 'var(--ok)' : 'var(--danger)'}">${signChar}1</strong>
                </div>
                <div class="row-item" style="padding:8px 0;">
                  <span>Định thức con M<sub>${i1}${j1}</sub> (xóa d${i1}, c${j1})</span>
                  <strong class="mono">${Number(minorVal.toFixed(4))}</strong>
                </div>
                <div class="row-item" style="padding:8px 0;">
                  <span>Phần bù đại số A<sub>${i1}${j1}</sub> = (${signChar}1)·M<sub>${i1}${j1}</sub></span>
                  <strong class="mono" style="font-size:18px;">${Number(cofactorVal.toFixed(4))}</strong>
                </div>
                <div class="row-item" style="padding:8px 0; border-bottom:0;">
                  <span>Vị trí đặt trong P<sub>A</sub><sup>T</sup> (khi tính A<sup>−1</sup>)</span>
                  <strong class="mono">Dòng ${j1}, Cột ${i1}</strong>
                </div>
              </div>
            </div>

            <div style="margin-top:14px; padding:14px; border-radius:var(--r-md); border:1px solid var(--line);">
              <p class="t-label" style="margin-bottom:8px;">Bộ gác dấu khi biến đổi sơ cấp dòng tính det(A):</p>
              <div class="btn-row" style="gap:8px; margin-bottom:10px;">
                <button type="button" class="btn btn--secondary btn--sm" data-row-op="swap">d<sub>i</sub> ↔ d<sub>j</sub> (Đổi dấu)</button>
                <button type="button" class="btn btn--secondary btn--sm" data-row-op="add">d<sub>i</sub> ← d<sub>i</sub> + α·d<sub>j</sub> (Giữ nguyên)</button>
                <button type="button" class="btn btn--secondary btn--sm" data-row-op="scale2">d<sub>i</sub> ← 2·d<sub>i</sub> + α·d<sub>j</sub> (Cảnh báo ×2!)</button>
                <button type="button" class="btn btn--secondary btn--sm" data-row-op="reset">Xoá nhật ký</button>
              </div>
              <p class="mono" style="font-size:13px; margin:0;">
                Hệ số điều chỉnh để trả về det(A) gốc:
                <strong style="color:${state.detFactorNum === 1 ? 'var(--ok)' : 'var(--warn)'}">
                  det(A<sub>gốc</sub>) = (${state.detFactorNum < 0 ? '−' : '+'}1 / ${Math.abs(state.detFactorNum)}) · det(A<sub>mới</sub>)
                </strong>
              </p>
              ${
                state.rowOpsLog.length > 0
                  ? `<ul style="margin:8px 0 0; padding-left:18px; font-size:13px; color:var(--muted);">
                      ${state.rowOpsLog.slice(-3).map((l) => `<li>${escapeHtml(l)}</li>`).join('')}
                     </ul>`
                  : ''
              }
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-size]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.size = Number(btn.dataset.size);
        if (state.activeRow >= state.size) state.activeRow = 0;
        if (state.activeCol >= state.size) state.activeCol = 0;
        render();
      });
    });

    container.querySelectorAll('.sign-cell').forEach((cell) => {
      cell.addEventListener('click', (e) => {
        if (e.target.tagName === 'INPUT') return;
        state.activeRow = Number(cell.dataset.r);
        state.activeCol = Number(cell.dataset.c);
        render();
      });
    });

    container.querySelectorAll('[data-mat-input]').forEach((inp) => {
      inp.addEventListener('focus', () => {
        state.activeRow = Number(inp.dataset.r);
        state.activeCol = Number(inp.dataset.c);
      });
      inp.addEventListener('change', () => {
        const r = Number(inp.dataset.r);
        const c = Number(inp.dataset.c);
        state.values[r][c] = Number(inp.value) || 0;
        render();
      });
    });

    container.querySelectorAll('[data-row-op]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const op = btn.dataset.rowOp;
        if (op === 'swap') {
          state.detFactorNum *= -1;
          state.rowOpsLog.push('Đổi chỗ 2 dòng: định thức bị đảo dấu (−1).');
        } else if (op === 'add') {
          state.rowOpsLog.push('Cộng bội dòng khác vào d_i (hệ số d_i = 1): định thức giữ nguyên.');
        } else if (op === 'scale2') {
          state.detFactorNum *= 2;
          state.rowOpsLog.push('Nhân 2 vào dòng đang khử d_i: định thức mới đã gấp 2 lần → nhớ chia 2 ở cuối!');
        } else if (op === 'reset') {
          state.detFactorNum = 1;
          state.rowOpsLog = [];
        }
        render();
      });
    });
  }

  render();
}
