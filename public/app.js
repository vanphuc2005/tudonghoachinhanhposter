/**
 * POSTER AI STUDIO - UI CONTROLLER
 * Điều phối upload ảnh, sự kiện form, gọi API AI và kết xuất kết quả poster
 */

const $ = id => document.getElementById(id);
const files = {};
const previewObjectUrls = {};
let cur = null;
const pick = $('pick');

function revokePreviewUrl(slotName) {
  if (previewObjectUrls[slotName] && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
    URL.revokeObjectURL(previewObjectUrls[slotName]);
    delete previewObjectUrls[slotName];
  }
}

document.querySelectorAll('.drop').forEach(d => {
  d.onclick = () => { cur = d; pick?.click(); };
  d.ondragover = e => { e.preventDefault(); d.classList.add('over'); };
  d.ondragleave = () => d.classList.remove('over');
  d.ondrop = e => {
    e.preventDefault();
    d.classList.remove('over');
    if (e.dataTransfer.files?.[0]) {
      setFile(d, e.dataTransfer.files[0]);
    }
  };
});

if (pick) {
  pick.onchange = () => {
    if (cur && pick.files?.[0]) {
      setFile(cur, pick.files[0], false);
    }
    pick.value = '';
  };
}

function setFile(d, f) {
  if (!d) return;
  if (!f || !f.type.startsWith('image/')) {
    showStatus('Vui lòng chọn đúng file hình ảnh!', 'err');
    return;
  }

  const name = d.dataset.name;
  files[name] = f;
  revokePreviewUrl(name);

  const img = new Image();
  const objUrl = URL.createObjectURL(f);
  previewObjectUrls[name] = objUrl;
  img.src = objUrl;

  d.innerHTML = '';
  d.appendChild(img);

  const info = document.createElement('div');
  info.className = 'file-info';
  info.textContent = f.name;
  d.appendChild(info);

  const removeBtn = document.createElement('button');
  removeBtn.type = 'button';
  removeBtn.className = 'btn-remove';
  removeBtn.innerHTML = '&times;';
  removeBtn.title = 'Xoá ảnh này';
  removeBtn.onclick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    delete files[name];
    revokePreviewUrl(name);
    if (pick) pick.value = '';
    resetDropContent(d, name);
  };
  d.appendChild(removeBtn);
}

const DROP_PLACEHOLDERS = {
  product: { icon: '<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>', text: 'Chọn hoặc thả ảnh sản phẩm' },
  template: { icon: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>', text: 'Dùng phôi sạch Quốc Việt (hoặc thả phôi riêng)' },
  logo: { icon: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>', text: 'File logo gốc (Intel, Asus...)' }
};

function resetDropContent(d, name) {
  const item = DROP_PLACEHOLDERS[name];
  if (!item) return;
  d.innerHTML = `
    <svg class="drop-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
      ${item.icon}
    </svg>
    <div class="drop-hint">${item.text}</div>
  `;
}

function buildPrompt() {
  if (!$('prompt')) return;
  const brand = $('brand')?.value || '';
  const name = $('name')?.value || '';
  const tag = $('tag')?.value || '';
  const rawSpecs = $('specs')?.value || '';

  $('prompt').value = `Professional commercial advertising poster for "${name || 'computer hardware'}", brand "${brand || 'Gaming Technology'}". Slogan: "${tag || 'High Performance'}".
Specs:
${rawSpecs || 'High-end gaming performance'}

Aesthetic: Quoc Viet Computer red and white theme, bold commercial typography header, dramatic studio rim lighting, photorealistic 8k product render, sharp focus, modern tech advertisement layout.`;
}

['brand', 'name', 'tag', 'specs'].forEach(id => {
  $(id)?.addEventListener('input', buildPrompt);
});
['specs', 'name'].forEach(id => {
  $(id)?.addEventListener('input', () => {
    window.currentAiFooterBadges = null;
  });
});

if ($('reset')) {
  $('reset').onclick = () => {
    buildPrompt();
    showStatus('Đã cập nhật lại prompt từ nội dung bước 2.', 'info');
  };
}

if ($('btn-ai-specs')) {
  $('btn-ai-specs').onclick = () => {
    if ($('specs')?.value.trim() && !confirm('Bạn đã nhập thông số kỹ thuật. Bạn có muốn AI tự động sinh lại và ghi đè không?')) {
      return;
    }
    autoGenerateProductSpecs(files.product, $('name')?.value || $('brand')?.value || '');
  };
}

function applyGeneratedSpecs(data) {
  if (!data) return;
  if ($('brand') && data.brand) $('brand').value = data.brand;
  if ($('name') && data.name) $('name').value = data.name;
  if ($('tag') && data.tag) $('tag').value = data.tag;
  if ($('specs') && data.specs) $('specs').value = data.specs.join('\n');
  window.currentAiFooterBadges = data.footerBadges || null;

  const combined = `${data.brand || ''} ${data.name || ''}`.toLowerCase();
  const isVgaDetected = ['vga', 'card', 'rx ', 'rtx', 'geforce', 'radeon', 'eagle'].some(k => combined.includes(k));
  if ($('model')) {
    if (isVgaDetected && $('model').value !== 'quocviet-vga') {
      $('model').value = 'quocviet-vga';
      updateModelUI('quocviet-vga');
    } else if (!isVgaDetected && $('model').value === 'quocviet-vga') {
      $('model').value = 'quocviet-white';
      updateModelUI('quocviet-white');
    }
  }

  buildPrompt();
  showStatus(`✨ AI đã tự động tạo thông số riêng cho: "${data.name}"!`, 'success');
}

async function autoGenerateProductSpecs(file = null, customText = '') {
  const prodFile = file || files.product || null;
  const currentName = customText || $('name')?.value || '';
  const currentBrand = $('brand')?.value || '';
  const userApiKey = ($('apiKey')?.value || '').trim();

  showStatus('🤖 AI đang nhận diện sản phẩm và tự động tạo thông số kỹ thuật riêng biệt...', 'loading');

  try {
    const fd = new FormData();
    if (prodFile) {
      fd.append('product', prodFile);
      fd.append('filename', prodFile.name);
    }
    if (currentName || currentBrand) {
      fd.append('name', `${currentBrand} ${currentName}`.trim());
    }
    if (userApiKey) {
      fd.append('apiKey', userApiKey);
    }

    const res = await fetch('/api/ai-specs', { method: 'POST', body: fd });
    if (res.ok) {
      const data = await res.json();
      if (data?.specs?.length > 0) {
        applyGeneratedSpecs(data);
        return data;
      }
    }
  } catch (err) {
    console.warn('AI specs request error:', err);
  }

  const clientData = generateClientSideHardwareSpecs(currentName || (prodFile ? prodFile.name : ''));
  applyGeneratedSpecs(clientData);
  return clientData;
}

const LOCAL_THEME_CONFIG = {
  'quocviet-white': { theme: 'white', label: 'Phôi Màn hình (Chuẩn Quốc Việt)' },
  'quocviet-vga': { theme: 'vga', label: 'Phôi VGA / Linh kiện (Tech Chuẩn)' },
  'quocviet-dark': { theme: 'dark', label: 'Phôi Đen Carbon Gaming' }
};

function updateModelUI(modelVal) {
  const badge = $('provider-badge');
  const tokenBox = $('token-box');
  const tokenLabel = $('token-label');
  const tokenHint = $('token-hint');
  const tokenInput = $('apiKey');
  const tokenHelpLink = $('token-help-link');

  if (LOCAL_THEME_CONFIG[modelVal]) {
    if (badge) badge.textContent = LOCAL_THEME_CONFIG[modelVal].label;
    if (tokenBox) tokenBox.style.display = 'none';
    return;
  }

  const isGemini = modelVal.startsWith('google') || modelVal.startsWith('gemini');
  if (tokenBox) tokenBox.style.display = 'block';

  if (isGemini) {
    if (badge) badge.textContent = 'Google Gemini 2.0 Flash';
    if (tokenLabel) tokenLabel.textContent = 'Google AI Studio API Key';
    if (tokenHelpLink) {
      tokenHelpLink.href = 'https://aistudio.google.com/apikey';
      tokenHelpLink.textContent = 'Lấy Key miễn phí tại Google AI Studio ↗';
    }
    if (tokenInput) {
      tokenInput.placeholder = 'Nhập Google API Key (AIzaSy...)';
      tokenInput.value = localStorage.getItem('gemini_api_key') || '';
    }
    if (tokenHint) tokenHint.textContent = 'Google AI Studio cung cấp API miễn phí vĩnh viễn (15 lượt/phút).';
  } else {
    if (badge) badge.textContent = 'Hugging Face (FLUX.1)';
    if (tokenLabel) tokenLabel.textContent = 'Hugging Face Access Token';
    if (tokenHelpLink) {
      tokenHelpLink.href = 'https://huggingface.co/settings/tokens';
      tokenHelpLink.textContent = 'Lấy Token Hugging Face ↗';
    }
    if (tokenInput) {
      tokenInput.placeholder = 'Nhập token hf_... (yêu cầu tài khoản có Credit)';
      tokenInput.value = localStorage.getItem('hf_token') || '';
    }
    if (tokenHint) tokenHint.textContent = 'Lưu ý: Hugging Face yêu cầu tài khoản đã nạp sẵn credit để chạy Serverless Text-to-Image.';
  }
}

const savedModel = localStorage.getItem('selected_ai_model');
if ($('model')) {
  $('model').value = savedModel || 'quocviet-white';
}

$('model')?.addEventListener('change', (e) => {
  localStorage.setItem('selected_ai_model', e.target.value);
  updateModelUI(e.target.value);
});

$('apiKey')?.addEventListener('input', (e) => {
  const val = e.target.value.trim();
  const currentModel = $('model')?.value || '';
  const storageKey = (currentModel.startsWith('google') || currentModel.startsWith('gemini')) ? 'gemini_api_key' : 'hf_token';
  localStorage.setItem(storageKey, val);
});

fetch('/api/config')
  .then(r => r.json())
  .then(cfg => {
    window.serverConfig = cfg;
    updateModelUI($('model')?.value || 'quocviet-white');
  })
  .catch(() => { });

buildPrompt();
updateModelUI($('model')?.value || 'quocviet-white');

function showStatus(msg, type = 'info') {
  const st = $('status');
  if (!st) return;
  if (type === 'loading') {
    st.innerHTML = `<span class="spinner-loader"></span> ${msg}`;
    st.className = 'show info';
  } else {
    st.className = `show ${type}`;
    st.textContent = msg;
  }
}

function hideStatus() {
  const st = $('status');
  if (!st) return;
  st.className = '';
  st.textContent = '';
}

async function renderLocalPoster(theme) {
  return renderCleanQuocVietPoster({
    productFile: files.product,
    templateFile: files.template,
    logoFile: files.logo,
    brand: $('brand')?.value || '',
    name: $('name')?.value || '',
    tag: $('tag')?.value || '',
    specs: $('specs')?.value || '',
    size: $('size')?.value || '1024x1024',
    theme
  });
}

if ($('go')) {
  $('go').onclick = async () => {
    hideStatus();
    if (!files.product) {
      showStatus('Vui lòng chọn hoặc thả Ảnh 1 (sản phẩm) để bắt đầu tạo poster!', 'err');
      return;
    }

    const currentModel = $('model')?.value || 'quocviet-white';
    $('go').disabled = true;

    try {
      const localCfg = LOCAL_THEME_CONFIG[currentModel];
      if (localCfg) {
        showStatus('Đang tạo poster chuẩn Quốc Việt sắc nét 100%...', 'loading');
        const posterDataUrl = await renderLocalPoster(localCfg.theme);
        renderResults([posterDataUrl], localCfg.label);
        showStatus('Đã tạo poster Quốc Việt thành công sắc nét 100%! Bấm vào ảnh để phóng to hoặc nhấn "Tải PNG".', 'success');
        return;
      }

      const fd = new FormData();
      for (const k in files) {
        if (files[k]) fd.append(k, files[k]);
      }
      ['brand', 'name', 'tag', 'prompt', 'size', 'quality', 'n', 'model'].forEach(k => {
        if ($(k)) fd.append(k, $(k).value);
      });

      const userApiKey = ($('apiKey')?.value || '').trim();
      if (userApiKey) {
        fd.append('apiKey', userApiKey);
        fd.append('hfToken', userApiKey);
      }

      const shortModel = currentModel.split('/').pop() || currentModel;
      showStatus(`Đang kết nối mô hình ${shortModel} để tạo poster, vui lòng đợi...`, 'loading');

      const res = await fetch('/api/edit', { method: 'POST', body: fd });
      const data = await res.json();

      if (!res.ok) {
        console.warn('AI Server Error:', data.error);
        showStatus(`AI Server báo lỗi: ${data.error}. Hệ thống đang tự động xuất poster bằng Phôi Sạch Quốc Việt...`, 'loading');
        const fallbackUrl = await renderLocalPoster('white');
        renderResults([fallbackUrl], 'Phôi Chuẩn Quốc Việt (Tự động chuyển đổi)');
        showStatus('Đã xuất poster thành công bằng Phôi Chuẩn Quốc Việt. Bạn có thể phóng to hoặc tải PNG!', 'success');
        return;
      }

      if (data.images?.length > 0) {
        renderResults(data.images, data.provider || 'AI Studio');
        showStatus(`Đã tạo poster thành công bằng ${data.provider}! Bạn có thể nhấn phóng to hoặc tải poster PNG.`, 'success');
      } else {
        throw new Error('AI không trả về ảnh nào.');
      }
    } catch (e) {
      showStatus('Lỗi: ' + e.message, 'err');
    } finally {
      $('go').disabled = false;
    }
  };
}

window.currentGeneratedImages = [];

function renderResults(images, provider) {
  window.currentGeneratedImages = images || [];
  const countEl = $('results-count');
  if (countEl) {
    countEl.textContent = `${window.currentGeneratedImages.length} poster đã tạo`;
  }

  $('results').innerHTML = window.currentGeneratedImages.map((src, i) => `
    <div class="poster-item">
      <div class="poster-preview-wrap" onclick="openModal(${i})">
        <span class="poster-badge">Bản ${i + 1} (${provider})</span>
        <img src="${src}" alt="Poster Quốc Việt ${i + 1}">
      </div>
      <div class="poster-footer">
        <button type="button" class="btn-preview-modal" onclick="openModal(${i})">🔍 Phóng to</button>
        <button type="button" class="btn-download" onclick="downloadPoster(${i})">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          Tải PNG
        </button>
      </div>
    </div>
  `).join('');
}

function openModal(item) {
  const src = typeof item === 'number' ? (window.currentGeneratedImages[item] || '') : (item || '');
  $('modal-img').src = src;
  $('modal').classList.add('open');
}

function closeModal() {
  $('modal').classList.remove('open');
  $('modal-img').src = '';
}

function downloadPoster(idx) {
  const src = typeof idx === 'number' ? window.currentGeneratedImages[idx] : idx;
  if (!src) return;
  const a = document.createElement('a');
  a.href = src;
  a.download = `poster-quocviet-${typeof idx === 'number' ? idx + 1 : 1}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

window.openModal = openModal;
window.closeModal = closeModal;
window.downloadPoster = downloadPoster;

$('modal')?.addEventListener('click', closeModal);
