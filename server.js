import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import fs from 'node:fs';
import { analyzeProductSpecs } from './aiSpecsEngine.js';

const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });
const fields = upload.fields([
  { name: 'product', maxCount: 1 },
  { name: 'template', maxCount: 1 },
  { name: 'logo', maxCount: 1 },
]);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public', {
  etag: false,
  maxAge: 0,
  setHeaders: (res, path) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
  }
}));

app.get('/api/template', (_req, res) => {
  try {
    res.type('text/plain').send(fs.readFileSync('prompt-template.txt', 'utf8'));
  } catch {
    res.type('text/plain').send('');
  }
});

app.get('/api/config', (_req, res) => {
  res.json({
    hasHfToken: Boolean(process.env.HF_TOKEN || process.env.HUGGINGFACE_API_KEY),
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY),
    defaultModel: 'quocviet-canvas',
  });
});

// API TỰ ĐỘNG PHÂN TÍCH & TẠO THÔNG SỐ SẢN PHẨM RIÊNG BIỆT BẰNG AI
app.post('/api/ai-specs', upload.single('product'), async (req, res) => {
  try {
    const text = req.body?.name || req.body?.text || '';
    const filename = req.body?.filename || req.file?.originalname || '';
    const geminiKey = (req.body?.apiKey || req.headers['x-gemini-key'] || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
    const imageBuffer = req.file?.buffer || null;
    const mimeType = req.file?.mimetype || 'image/jpeg';

    const result = await analyzeProductSpecs({ text, filename, imageBuffer, mimeType, geminiKey });
    res.json(result);
  } catch (err) {
    console.error('AI specs error:', err);
    res.status(500).json({ error: err.message });
  }
});

function getDimensionsFromSize(size) {
  if (size === '1536x1024') return { width: 1280, height: 854 };
  if (size === '1024x1536') return { width: 854, height: 1280 };
  return { width: 1024, height: 1024 };
}

app.post('/api/edit', fields, async (req, res) => {
  try {
    const body = req.body || {};
    const model = (body.model || 'quocviet-canvas').trim();
    const hfToken = (body.hfToken || body.apiKey || req.headers['x-hf-token'] || process.env.HF_TOKEN || process.env.HUGGINGFACE_API_KEY || '').trim();
    const geminiKey = (body.apiKey || req.headers['x-gemini-key'] || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();

    // 1. Chế độ Studio Canvas Quốc Việt (Xử lý trực tiếp hoặc trả cờ cho client)
    if (model.startsWith('quocviet') || model === 'quocviet-canvas') {
      return res.json({
        provider: 'Studio Canvas Quốc Việt',
        mode: 'canvas',
        message: 'Chế độ Canvas Studio sẵn sàng.'
      });
    }

    const f = req.files || {};
    if (!body.prompt && !f.product) {
      throw new Error('Vui lòng cung cấp ít nhất ảnh sản phẩm hoặc nội dung mô tả.');
    }
    if (!body.prompt) {
      throw new Error('Prompt đang trống.');
    }

    // 2. Chế độ Google Gemini / Imagen 3
    if (model.startsWith('google') || model.startsWith('gemini') || model.startsWith('imagen')) {
      if (!geminiKey) {
        throw new Error('Chưa có Google AI Studio API Key. Bạn có thể lấy key miễn phí tại https://aistudio.google.com/apikey hoặc chọn chế độ "🏆 Bộ Ghép Poster Chuẩn Quốc Việt" để tạo ảnh miễn phí ngay lập tức.');
      }

      if (model.includes('imagen')) {
        let aspectRatio = '1:1';
        if (body.size === '1536x1024') aspectRatio = '4:3';
        else if (body.size === '1024x1536') aspectRatio = '3:4';

        const sampleCount = Math.min(3, Math.max(1, parseInt(body.n || '1', 10) || 1));
        const url = `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${geminiKey}`;
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            instances: [{ prompt: body.prompt }],
            parameters: {
              sampleCount,
              aspectRatio,
              outputOptions: { mimeType: 'image/jpeg' }
            }
          }),
          signal: AbortSignal.timeout(3 * 60 * 1000)
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data?.error?.message || `Lỗi Google Imagen (${response.status})`);
        }
        const images = (data.predictions || []).map(p => `data:${p.mimeType || 'image/jpeg'};base64,${p.bytesBase64Encoded}`);
        return res.json({ images, provider: 'Google AI Studio (Imagen 3)' });
      }

      // Gemini 2.0 Flash Đa phương thức
      const parts = [{ text: body.prompt + '\n\nTạo duy nhất 1 ảnh poster quảng cáo sản phẩm hoàn chỉnh theo nhận diện thương hiệu.' }];
      if (f.product?.[0]) {
        parts.push({
          inline_data: {
            mime_type: f.product[0].mimetype || 'image/jpeg',
            data: f.product[0].buffer.toString('base64')
          }
        });
      }
      if (f.template?.[0]) {
        parts.push({
          inline_data: {
            mime_type: f.template[0].mimetype || 'image/jpeg',
            data: f.template[0].buffer.toString('base64')
          }
        });
      }

      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`;
      const geminiRes = await fetch(geminiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: { responseModalities: ['TEXT', 'IMAGE'] }
        }),
        signal: AbortSignal.timeout(4 * 60 * 1000)
      });
      const geminiData = await geminiRes.json();
      if (!geminiRes.ok) {
        throw new Error(geminiData?.error?.message || `Lỗi Google Gemini (${geminiRes.status})`);
      }
      const images = [];
      for (const p of geminiData.candidates?.[0]?.content?.parts || []) {
        const inline = p.inlineData || p.inline_data;
        if (inline?.data) {
          images.push(`data:${inline.mimeType || 'image/png'};base64,${inline.data}`);
        }
      }
      if (!images.length) {
        throw new Error('Google Gemini trả về phản hồi dạng chữ. Hãy chọn chế độ "🏆 Bộ Ghép Poster Chuẩn Quốc Việt" để xuất poster ảnh chuẩn.');
      }
      return res.json({ images, provider: 'Google Gemini 2.0' });
    }

    // 3. Chế độ Hugging Face
    if (!hfToken) {
      throw new Error('Chưa có Hugging Face Access Token. Vui lòng lấy token tại https://huggingface.co/settings/tokens hoặc chọn chế độ "🏆 Bộ Ghép Poster Chuẩn Quốc Việt" để tạo ngay không cần token.');
    }

    let promptText = body.prompt.trim();
    if (promptText.startsWith('Bạn là chuyên gia') || promptText.includes('NHIỆM VỤ:')) {
      const brand = (body.brand || '').trim();
      const name = (body.name || '').trim();
      const tag = (body.tag || '').trim();
      promptText = `Professional commercial advertising poster for "${name || 'computer hardware'}", brand "${brand || 'Gaming Technology'}". Slogan: "${tag || 'High Performance'}". Bold typography header, modern technology graphic design layout, dark sleek carbon background with Quoc Viet brand red and white glowing neon accents, sharp product showcase, studio lighting, photorealistic 8k commercial banner, hyper-detailed rendering.`;
    }

    const { width, height } = getDimensionsFromSize(body.size);

    const sampleCount = Math.min(3, Math.max(1, parseInt(body.n || '1', 10) || 1));
    const images = [];

    const callHF = async () => {
      const url = `https://router.huggingface.co/hf-inference/models/${model}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${hfToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: promptText,
          parameters: { width, height }
        }),
        signal: AbortSignal.timeout(3 * 60 * 1000)
      });

      if (!response.ok) {
        let errJson = {};
        let errText = '';
        try {
          errJson = await response.json();
          errText = errJson.error || JSON.stringify(errJson);
        } catch {
          errText = await response.text();
        }

        // Xử lý các lỗi chính sách mới của Hugging Face
        if (response.status === 410 || response.status === 402 || response.status === 400) {
          throw new Error(`Hugging Face Serverless đã ngưng miễn phí cho model "${model}" (${response.status}: ${errText}). Hãy chuyển sang chế độ "🏆 Bộ Ghép Poster Chuẩn Quốc Việt" ở Bước 4 để tạo poster sắc nét hoàn toàn miễn phí!`);
        }
        if (response.status === 401) {
          throw new Error('Hugging Face Token không hợp lệ. Vui lòng kiểm tra lại token tại https://huggingface.co/settings/tokens');
        }
        throw new Error(`Lỗi Hugging Face (${response.status}): ${errText}`);
      }

      const contentType = response.headers.get('content-type') || 'image/jpeg';
      const arrayBuffer = await response.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString('base64');
      return `data:${contentType};base64,${base64}`;
    };

    for (let i = 0; i < sampleCount; i++) {
      const img = await callHF();
      images.push(img);
    }

    const shortModelName = model.split('/').pop() || model;
    return res.json({ images, provider: `Hugging Face (${shortModelName})` });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Mở http://localhost:${port}`));

