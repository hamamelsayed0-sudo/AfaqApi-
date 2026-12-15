// AfaqApi — نسخة مفتوحة المصدر للاستضافة الذاتية (MIT)
// Node.js بدون أي مكتبات خارجية. التشغيل: node server.js
const http = require('http');
const fs = require('fs');
const path = require('path');

// --- قراءة .env ببساطة (بدون مكتبات) ---
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

const PORT = process.env.PORT || 8080;
const DATA_FILE = path.join(__dirname, 'data', 'chats.json');
const PASSWORD = process.env.AFAQ_PASSWORD || ''; // اختياري: حماية بكلمة مرور

const ENGINES = {
  groq: {
    name: 'Groq (الأسرع)', key: () => process.env.GROQ_API_KEY,
    url: 'https://api.groq.com/openai/v1/chat/completions',
    model: () => process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
  },
  gemini: {
    name: 'Google Gemini', key: () => process.env.GEMINI_API_KEY,
    url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    model: () => process.env.GEMINI_MODEL || 'gemini-3.6-flash',
  },
  openrouter: {
    name: 'OpenRouter (نماذج مجانية)', key: () => process.env.OPENROUTER_API_KEY,
    url: 'https://openrouter.ai/api/v1/chat/completions',
    model: () => process.env.OPENROUTER_MODEL || 'openrouter/free',
  },
  ollama: {
    name: 'نموذج محلي مفتوح (Ollama)', key: () => 'local',
    url: () => (process.env.OLLAMA_URL || 'http://localhost:11434') + '/v1/chat/completions',
    model: () => process.env.OLLAMA_MODEL || 'qwen3:8b',
  },
};

function loadChats() {
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); } catch { return []; }
}
function saveChats(chats) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(chats.slice(-500), null, 2));
}

async function askEngine(engineId, messages) {
  const e = ENGINES[engineId];
  if (!e) throw new Error('محرك غير معروف');
  const key = e.key();
  if (!key) throw new Error('لا يوجد مفتاح لهذا المحرك في ملف .env');
  const url = typeof e.url === 'function' ? e.url() : e.url;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model: e.model(), messages }),
    signal: AbortSignal.timeout(120000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.message || `خطأ من المحرك (${res.status})`);
  return data?.choices?.[0]?.message?.content || '(رد فارغ)';
}

// بحث ويب اختياري عبر DuckDuckGo HTML (بدون مفتاح) — نتائج مختصرة تُحقن في السياق
async function webSearch(q) {
  try {
    const res = await fetch('https://html.duckduckgo.com/html/?q=' + encodeURIComponent(q), {
      headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(15000),
    });
    const html = await res.text();
    const results = [];
    const re = /<a[^>]+class="result__a"[^>]+href="([^"]+)"[^>]*>(.*?)<\/a>[\s\S]*?<a[^>]+class="result__snippet"[^>]*>(.*?)<\/a>/g;
    let m;
    while ((m = re.exec(html)) && results.length < 5) {
      const clean = s => s.replace(/<[^>]+>/g, '').trim();
      results.push({ title: clean(m[2]), snippet: clean(m[3]) });
    }
    return results;
  } catch { return []; }
}

function send(res, code, body, type = 'application/json; charset=utf-8') {
  res.writeHead(code, { 'Content-Type': type });
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    if (url.pathname === '/' || url.pathname === '/index.html') {
      return send(res, 200, fs.readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8'), 'text/html; charset=utf-8');
    }
    if (url.pathname === '/api/engines') {
      return send(res, 200, Object.entries(ENGINES).map(([id, e]) => ({
        id, name: e.name, model: e.model(), ready: !!e.key(),
      })));
    }
    if (url.pathname === '/api/chats' && req.method === 'GET') {
      return send(res, 200, loadChats());
    }
    if (url.pathname === '/api/ask' && req.method === 'POST') {
      let body = '';
      for await (const chunk of req) body += chunk;
      const { engine = 'groq', message = '', search = false, password = '' } = JSON.parse(body || '{}');
      if (PASSWORD && password !== PASSWORD) return send(res, 401, { error: 'كلمة المرور غير صحيحة' });
      if (!message.trim()) return send(res, 400, { error: 'اكتب سؤالًا أولًا' });

      const started = Date.now();
      let context = '';
      let sources = [];
      if (search) {
        sources = await webSearch(message);
        if (sources.length) {
          context = '\n\nنتائج بحث ويب حديثة، استخدمها واذكر أرقامها:\n' +
            sources.map((s, i) => `[${i + 1}] ${s.title}: ${s.snippet}`).join('\n');
        }
      }
      const messages = [
        { role: 'system', content: 'أنت AfaqApi، مساعد ذكي عربي. أجب بالعربية بوضوح واختصار مفيد، واذكر المصادر عند استخدام نتائج البحث.' },
        { role: 'user', content: message + context },
      ];
      // ترتيب الاحتياط: المحرك المطلوب ثم الباقي الجاهز
      const order = [engine, ...Object.keys(ENGINES).filter(k => k !== engine && ENGINES[k].key())];
      let answer, usedEngine, lastErr;
      for (const id of order) {
        try { answer = await askEngine(id, messages); usedEngine = id; break; }
        catch (err) { lastErr = err; }
      }
      if (!answer) return send(res, 502, { error: 'كل المحركات فشلت: ' + (lastErr?.message || '') });

      const record = { at: new Date().toISOString(), engine: usedEngine, question: message, answer, ms: Date.now() - started };
      const chats = loadChats(); chats.push(record); saveChats(chats);
      return send(res, 200, { answer, engine: usedEngine, ms: record.ms, sources });
    }
    send(res, 404, { error: 'غير موجود' });
  } catch (err) {
    send(res, 500, { error: String(err.message || err) });
  }
});

server.listen(PORT, () => console.log(`AfaqApi يعمل على http://localhost:${PORT}`));
