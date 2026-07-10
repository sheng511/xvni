const express = require('express');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const { db, generateActivationCode, generateSessionId } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'dasheng-top-model-station-2026';

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'public', 'uploads')));
app.use(express.static(path.join(__dirname, 'public')));

// ---------- Multer ----------
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, 'public', 'uploads');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + '-' + Math.random().toString(36).substring(2, 8) + ext);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.txt', '.md', '.json', '.csv', '.pdf'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error('不支持的文件类型'));
  }
});

// ---------- Auth Middleware ----------
function auth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: '未登录' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: '登录已过期' });
  }
}

function adminAuth(req, res, next) {
  auth(req, res, () => {
    if (!req.user.isAdmin) return res.status(403).json({ error: '需要管理员权限' });
    next();
  });
}

function checkActivated(user) {
  if (user.is_admin) return true;
  if (!user.activated) return false;
  if (user.expires_at && new Date(user.expires_at) < new Date()) return false;
  return true;
}

// ================================================================
// AUTH ROUTES
// ================================================================
app.post('/api/auth/register', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: '用户名和密码不能为空' });
  if (username.length < 2 || username.length > 20) return res.status(400).json({ error: '用户名 2-20 个字符' });
  if (password.length < 4) return res.status(400).json({ error: '密码至少 4 位' });
  if (username.toLowerCase() === 'dasheng') return res.status(400).json({ error: '该用户名已被保留' });

  const exists = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (exists) return res.status(400).json({ error: '用户名已存在' });

  const hash = bcrypt.hashSync(password, 10);
  const result = db.prepare(`INSERT INTO users (username, password_hash, nickname) VALUES (?, ?, ?)`)
    .run(username, hash, username);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
  const token = jwt.sign({ id: user.id, username: user.username, isAdmin: !!user.is_admin }, JWT_SECRET, { expiresIn: '30d' });
  res.json({ token, user: sanitizeUser(user) });
});

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: '用户名和密码不能为空' });

  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!user) return res.status(400).json({ error: '用户名或密码错误' });
  if (!bcrypt.compareSync(password, user.password_hash)) return res.status(400).json({ error: '用户名或密码错误' });
  if (!user.is_active) return res.status(403).json({ error: '账号已被禁用，请联系管理员' });

  const token = jwt.sign({ id: user.id, username: user.username, isAdmin: !!user.is_admin }, JWT_SECRET, { expiresIn: '30d' });
  res.json({ token, user: sanitizeUser(user) });
});

app.get('/api/auth/me', auth, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(404).json({ error: '用户不存在' });
  res.json({ user: sanitizeUser(user) });
});

function sanitizeUser(u) {
  const { password_hash, ...rest } = u;
  return {
    ...rest,
    is_admin: !!rest.is_admin,
    is_active: !!rest.is_active,
    activated: !!rest.activated,
    activated_now: checkActivated(u)
  };
}

// ================================================================
// SESSION ROUTES
// ================================================================
app.get('/api/sessions', auth, (req, res) => {
  const sessions = db.prepare(`SELECT s.*, m.display_name as model_name
    FROM sessions s LEFT JOIN models m ON s.model_id = m.id
    WHERE s.user_id = ? ORDER BY s.updated_at DESC`).all(req.user.id);
  res.json({ sessions });
});

app.post('/api/sessions', auth, (req, res) => {
  const id = generateSessionId();
  const { title, model_id } = req.body;
  db.prepare('INSERT INTO sessions (id, user_id, title, model_id) VALUES (?, ?, ?, ?)')
    .run(id, req.user.id, title || '新对话', model_id || null);
  res.json({ id, title: title || '新对话', model_id: model_id || null });
});

app.put('/api/sessions/:id', auth, (req, res) => {
  const { title, model_id } = req.body;
  const session = db.prepare('SELECT * FROM sessions WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!session) return res.status(404).json({ error: '会话不存在' });
  db.prepare('UPDATE sessions SET title = ?, model_id = ?, updated_at = datetime(\'now\') WHERE id = ?')
    .run(title ?? session.title, model_id ?? session.model_id, req.params.id);
  res.json({ success: true });
});

app.delete('/api/sessions/:id', auth, (req, res) => {
  db.prepare('DELETE FROM sessions WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  res.json({ success: true });
});

app.get('/api/sessions/:id/messages', auth, (req, res) => {
  const session = db.prepare('SELECT * FROM sessions WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!session) return res.status(404).json({ error: '会话不存在' });
  const messages = db.prepare('SELECT * FROM messages WHERE session_id = ? ORDER BY id ASC').all(req.params.id);
  res.json({ session, messages });
});

app.delete('/api/sessions/:id/messages', auth, (req, res) => {
  const session = db.prepare('SELECT * FROM sessions WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!session) return res.status(404).json({ error: '会话不存在' });
  db.prepare('DELETE FROM messages WHERE session_id = ?').run(req.params.id);
  res.json({ success: true });
});

// ================================================================
// CHAT ROUTE (SSE Streaming)
// ================================================================
app.post('/api/chat', auth, async (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(404).json({ error: '用户不存在' });
  if (!checkActivated(user)) return res.status(403).json({ error: '未激活或已过期，请先激活' });

  const { session_id, model_id, message, attachments } = req.body;
  if (!message || !message.trim()) return res.status(400).json({ error: '消息不能为空' });

  const model = db.prepare('SELECT * FROM models WHERE id = ? AND is_active = 1').get(model_id);
  if (!model) return res.status(400).json({ error: '模型不存在或未启用' });

  // Save user message
  db.prepare('INSERT INTO messages (session_id, role, content, attachments) VALUES (?, ?, ?, ?)')
    .run(session_id, 'user', message, JSON.stringify(attachments || []));

  // Update session title if first message
  const msgCount = db.prepare('SELECT COUNT(*) as c FROM messages WHERE session_id = ?').get(session_id);
  if (msgCount.c <= 1) {
    const title = message.substring(0, 30) + (message.length > 30 ? '...' : '');
    db.prepare('UPDATE sessions SET title = ?, model_id = ?, updated_at = datetime(\'now\') WHERE id = ?')
      .run(title, model_id, session_id);
  } else {
    db.prepare('UPDATE sessions SET model_id = ?, updated_at = datetime(\'now\') WHERE id = ?')
      .run(model_id, session_id);
  }

  // Build conversation history
  const history = db.prepare('SELECT role, content, attachments FROM messages WHERE session_id = ? ORDER BY id ASC')
    .all(session_id);

  const messages = [];
  if (user.system_prompt) {
    messages.push({ role: 'system', content: user.system_prompt });
  }

  for (const h of history) {
    const atts = JSON.parse(h.attachments || '[]');
    if (atts.length > 0 && h.role === 'user') {
      const content = [{ type: 'text', text: h.content }];
      for (const a of atts) {
        if (a.type === 'image') {
          content.push({ type: 'image_url', image_url: { url: a.data } });
        } else if (a.type === 'text') {
          content[0].text += `\n\n[文件: ${a.name}]\n${a.data}`;
        }
      }
      messages.push({ role: h.role, content });
    } else {
      messages.push({ role: h.role, content: h.content });
    }
  }

  // SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');

  let fullResponse = '';

  try {
    const fetch = globalThis.fetch;
    const response = await fetch(model.api_base.replace(/\/$/, '') + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${model.api_key}`
      },
      body: JSON.stringify({
        model: model.model_id,
        messages,
        stream: true,
        max_tokens: model.max_tokens || 4096,
        temperature: model.temperature || 0.7
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      res.write(`data: ${JSON.stringify({ error: `API错误 (${response.status}): ${errText.substring(0, 200)}` })}\n\n`);
      res.write('data: [DONE]\n\n');
      res.end();
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith('data: ')) continue;
        const data = trimmed.slice(6);
        if (data === '[DONE]') continue;

        try {
          const json = JSON.parse(data);
          const delta = json.choices?.[0]?.delta?.content;
          if (delta) {
            fullResponse += delta;
            res.write(`data: ${JSON.stringify({ content: delta })}\n\n`);
          }
        } catch { /* skip malformed */ }
      }
    }

    // Save assistant message
    db.prepare('INSERT INTO messages (session_id, role, content) VALUES (?, ?, ?)')
      .run(session_id, 'assistant', fullResponse);

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (err) {
    res.write(`data: ${JSON.stringify({ error: `请求失败: ${err.message}` })}\n\n`);
    res.write('data: [DONE]\n\n');
    res.end();
  }
});

// ================================================================
// MODEL ROUTES
// ================================================================
app.get('/api/models', auth, (req, res) => {
  const models = db.prepare('SELECT id, display_name, provider, supports_vision, description, sort_order FROM models WHERE is_active = 1 ORDER BY sort_order ASC, id ASC').all();
  res.json({ models });
});

app.get('/api/admin/models', adminAuth, (req, res) => {
  const models = db.prepare('SELECT * FROM models ORDER BY sort_order ASC, id ASC').all();
  res.json({ models });
});

app.post('/api/admin/models', adminAuth, (req, res) => {
  const { display_name, provider, api_base, api_key, model_id, supports_vision, max_tokens, temperature, description } = req.body;
  if (!display_name || !api_base || !api_key || !model_id) return res.status(400).json({ error: '缺少必填字段' });
  const result = db.prepare(`INSERT INTO models (display_name, provider, api_base, api_key, model_id, supports_vision, max_tokens, temperature, description)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(display_name, provider || '', api_base, api_key, model_id,
      supports_vision ? 1 : 0, max_tokens || 4096, temperature || 0.7, description || '');
  res.json({ id: result.lastInsertRowid, success: true });
});

app.put('/api/admin/models/:id', adminAuth, (req, res) => {
  const { display_name, provider, api_base, api_key, model_id, supports_vision, max_tokens, temperature, description, is_active, sort_order } = req.body;
  const model = db.prepare('SELECT * FROM models WHERE id = ?').get(req.params.id);
  if (!model) return res.status(404).json({ error: '模型不存在' });
  db.prepare(`UPDATE models SET
    display_name = ?, provider = ?, api_base = ?, api_key = ?, model_id = ?,
    supports_vision = ?, max_tokens = ?, temperature = ?, description = ?,
    is_active = ?, sort_order = ? WHERE id = ?`).run(
      display_name ?? model.display_name, provider ?? model.provider,
      api_base ?? model.api_base, api_key ?? model.api_key, model_id ?? model.model_id,
      supports_vision !== undefined ? (supports_vision ? 1 : 0) : model.supports_vision,
      max_tokens ?? model.max_tokens, temperature ?? model.temperature,
      description ?? model.description, is_active !== undefined ? (is_active ? 1 : 0) : model.is_active,
      sort_order ?? model.sort_order, req.params.id);
  res.json({ success: true });
});

// ---------- Model Connection Test ----------
app.post('/api/admin/models/:id/test', adminAuth, async (req, res) => {
  const model = db.prepare('SELECT * FROM models WHERE id = ?').get(req.params.id);
  if (!model) return res.status(404).json({ error: '模型不存在' });

  const startTime = Date.now();
  try {
    const fetch = globalThis.fetch;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    const response = await fetch(model.api_base.replace(/\/$/, '') + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${model.api_key}`
      },
      body: JSON.stringify({
        model: model.model_id,
        messages: [{ role: 'user', content: 'Hi' }],
        max_tokens: 5,
        stream: false
      }),
      signal: controller.signal
    });
    clearTimeout(timeout);

    const latency = Date.now() - startTime;

    if (response.ok) {
      let modelResponse = '';
      try {
        const data = await response.json();
        modelResponse = data.choices?.[0]?.message?.content || '(空回复)';
      } catch {}
      res.json({
        success: true,
        latency: `${latency}ms`,
        status: response.status,
        response: modelResponse.substring(0, 200)
      });
    } else {
      const errText = await response.text().catch(() => '');
      res.json({
        success: false,
        latency: `${latency}ms`,
        status: response.status,
        error: `HTTP ${response.status}: ${errText.substring(0, 300)}`
      });
    }
  } catch (err) {
    const latency = Date.now() - startTime;
    const errorMsg = err.name === 'AbortError' ? '请求超时（15秒）' : err.message;
    res.json({
      success: false,
      latency: `${latency}ms`,
      status: 0,
      error: errorMsg
    });
  }
});

app.delete('/api/admin/models/:id', adminAuth, (req, res) => {
  db.prepare('DELETE FROM models WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// ================================================================
// USER SETTINGS ROUTES
// ================================================================
app.put('/api/user/profile', auth, (req, res) => {
  const { nickname, avatar } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  db.prepare('UPDATE users SET nickname = ?, avatar = ? WHERE id = ?')
    .run(nickname ?? user.nickname, avatar ?? user.avatar, req.user.id);
  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  res.json({ user: sanitizeUser(updated) });
});

app.put('/api/user/password', auth, (req, res) => {
  const { old_password, new_password } = req.body;
  if (!new_password || new_password.length < 4) return res.status(400).json({ error: '新密码至少 4 位' });
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!bcrypt.compareSync(old_password, user.password_hash)) return res.status(400).json({ error: '旧密码错误' });
  const hash = bcrypt.hashSync(new_password, 10);
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hash, req.user.id);
  res.json({ success: true });
});

app.put('/api/user/system-prompt', auth, (req, res) => {
  db.prepare('UPDATE users SET system_prompt = ? WHERE id = ?').run(req.body.system_prompt || '', req.user.id);
  res.json({ success: true });
});

app.delete('/api/user/data', auth, (req, res) => {
  db.prepare('DELETE FROM sessions WHERE user_id = ?').run(req.user.id);
  res.json({ success: true });
});

// ================================================================
// ACTIVATION ROUTES
// ================================================================
app.post('/api/activate', auth, (req, res) => {
  const { code } = req.body;
  if (!code) return res.status(400).json({ error: '请输入激活码' });

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (user.is_admin) return res.json({ success: true, message: '管理员无需激活' });
  if (user.activated && user.expires_at && new Date(user.expires_at) > new Date()) {
    return res.status(400).json({ error: '当前激活仍然有效', expires_at: user.expires_at });
  }

  const record = db.prepare('SELECT * FROM activation_codes WHERE code = ?').get(code.trim().toUpperCase());
  if (!record) return res.status(400).json({ error: '激活码不存在' });
  if (record.status === 'revoked') return res.status(400).json({ error: '该激活码已被废除' });
  if (record.status === 'used') return res.status(400).json({ error: '该激活码已被使用' });

  const now = new Date();
  const expires = new Date(now.getTime() + record.duration_days * 24 * 60 * 60 * 1000);

  const tx = db.transaction(() => {
    db.prepare(`UPDATE activation_codes SET status = 'used', activated_at = ?, expires_at = ?, used_by_user_id = ? WHERE id = ?`)
      .run(now.toISOString(), expires.toISOString(), user.id, record.id);
    db.prepare(`UPDATE users SET activated = 1, activation_code = ?, activated_at = ?, expires_at = ? WHERE id = ?`)
      .run(record.code, now.toISOString(), expires.toISOString(), user.id);
  });
  tx();

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
  res.json({ success: true, user: sanitizeUser(updated), expires_at: expires.toISOString() });
});

app.get('/api/activation/status', auth, (req, res) => {
  const user = db.prepare('SELECT activated, activated_at, expires_at, activation_code FROM users WHERE id = ?').get(req.user.id);
  res.json({
    ...user,
    activated: !!user.activated,
    is_valid: checkActivated(db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id))
  });
});

// ================================================================
// ADMIN: ACTIVATION CODES
// ================================================================
app.get('/api/admin/codes', adminAuth, (req, res) => {
  const codes = db.prepare(`
    SELECT c.*, u.username as used_by_username
    FROM activation_codes c
    LEFT JOIN users u ON c.used_by_user_id = u.id
    ORDER BY c.created_at DESC
  `).all();
  res.json({ codes });
});

app.post('/api/admin/codes/generate', adminAuth, (req, res) => {
  const { count, duration_days } = req.body;
  const n = Math.min(Math.max(parseInt(count) || 1, 1), 500);
  const days = parseInt(duration_days) || 30;
  const validDays = [30, 90, 180, 365].includes(days) ? days : 30;

  const codes = [];
  const insert = db.prepare('INSERT INTO activation_codes (code, duration_days) VALUES (?, ?)');
  const tx = db.transaction(() => {
    for (let i = 0; i < n; i++) {
      let code;
      do {
        code = generateActivationCode();
      } while (db.prepare('SELECT id FROM activation_codes WHERE code = ?').get(code));
      insert.run(code, validDays);
      codes.push({ code, duration_days: validDays });
    }
  });
  tx();
  res.json({ codes, count: codes.length });
});

app.put('/api/admin/codes/:id/revoke', adminAuth, (req, res) => {
  const record = db.prepare('SELECT * FROM activation_codes WHERE id = ?').get(req.params.id);
  if (!record) return res.status(404).json({ error: '激活码不存在' });
  if (record.status === 'revoked') return res.status(400).json({ error: '该激活码已被废除' });

  const tx = db.transaction(() => {
    db.prepare('UPDATE activation_codes SET status = ? WHERE id = ?').run('revoked', req.params.id);
    if (record.used_by_user_id) {
      db.prepare('UPDATE users SET activated = 0 WHERE id = ?').run(record.used_by_user_id);
    }
  });
  tx();
  res.json({ success: true });
});

app.delete('/api/admin/codes/:id', adminAuth, (req, res) => {
  db.prepare('DELETE FROM activation_codes WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// ================================================================
// ADMIN: USERS
// ================================================================
app.get('/api/admin/users', adminAuth, (req, res) => {
  const users = db.prepare(`
    SELECT u.*,
      (SELECT COUNT(*) FROM sessions s WHERE s.user_id = u.id) as session_count,
      (SELECT COUNT(*) FROM messages m JOIN sessions s ON m.session_id = s.id WHERE s.user_id = u.id) as message_count
    FROM users u ORDER BY u.created_at DESC
  `).all();
  res.json({ users: users.map(sanitizeUser) });
});

app.put('/api/admin/users/:id/toggle', adminAuth, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: '用户不存在' });
  if (user.is_admin) return res.status(400).json({ error: '不能禁用管理员' });
  db.prepare('UPDATE users SET is_active = ? WHERE id = ?').run(user.is_active ? 0 : 1, req.params.id);
  res.json({ success: true });
});

app.put('/api/admin/users/:id/deactivate', adminAuth, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: '用户不存在' });
  if (user.is_admin) return res.status(400).json({ error: '不能操作管理员' });
  db.prepare('UPDATE users SET activated = 0, activation_code = NULL, activated_at = NULL, expires_at = NULL WHERE id = ?').run(req.params.id);
  if (user.activation_code) {
    db.prepare('UPDATE activation_codes SET status = ? WHERE code = ?').run('revoked', user.activation_code);
  }
  res.json({ success: true });
});

// ================================================================
// ADMIN: STATISTICS
// ================================================================
app.get('/api/admin/stats', adminAuth, (req, res) => {
  const stats = {
    total_users: db.prepare('SELECT COUNT(*) as c FROM users WHERE is_admin = 0').get().c,
    active_users: db.prepare('SELECT COUNT(*) as c FROM users WHERE is_active = 1 AND is_admin = 0').get().c,
    activated_users: db.prepare('SELECT COUNT(*) as c FROM users WHERE activated = 1 AND is_admin = 0').get().c,
    total_sessions: db.prepare('SELECT COUNT(*) as c FROM sessions').get().c,
    total_messages: db.prepare('SELECT COUNT(*) as c FROM messages').get().c,
    total_models: db.prepare('SELECT COUNT(*) as c FROM models').get().c,
    active_models: db.prepare('SELECT COUNT(*) as c FROM models WHERE is_active = 1').get().c,
    total_codes: db.prepare('SELECT COUNT(*) as c FROM activation_codes').get().c,
    used_codes: db.prepare("SELECT COUNT(*) as c FROM activation_codes WHERE status = 'used'").get().c,
    unused_codes: db.prepare("SELECT COUNT(*) as c FROM activation_codes WHERE status = 'unused'").get().c,
    revoked_codes: db.prepare("SELECT COUNT(*) as c FROM activation_codes WHERE status = 'revoked'").get().c,
    recent_users: db.prepare(`SELECT username, created_at FROM users WHERE is_admin = 0 ORDER BY created_at DESC LIMIT 5`).all(),
    recent_messages: db.prepare(`
      SELECT m.role, m.created_at, s.title, u.username
      FROM messages m JOIN sessions s ON m.session_id = s.id JOIN users u ON s.user_id = u.id
      ORDER BY m.created_at DESC LIMIT 10
    `).all()
  };
  res.json({ stats });
});

// ================================================================
// ADMIN: CONVERSATION MONITOR
// ================================================================
app.get('/api/admin/sessions', adminAuth, (req, res) => {
  const sessions = db.prepare(`
    SELECT s.*, u.username, m.display_name as model_name,
      (SELECT COUNT(*) FROM messages WHERE session_id = s.id) as message_count
    FROM sessions s
    LEFT JOIN users u ON s.user_id = u.id
    LEFT JOIN models m ON s.model_id = m.id
    ORDER BY s.updated_at DESC
    LIMIT 200
  `).all();
  res.json({ sessions });
});

app.get('/api/admin/sessions/:id/messages', adminAuth, (req, res) => {
  const messages = db.prepare('SELECT * FROM messages WHERE session_id = ? ORDER BY id ASC').all(req.params.id);
  const session = db.prepare(`
    SELECT s.*, u.username FROM sessions s LEFT JOIN users u ON s.user_id = u.id WHERE s.id = ?
  `).get(req.params.id);
  res.json({ session, messages });
});

app.delete('/api/admin/sessions/:id', adminAuth, (req, res) => {
  db.prepare('DELETE FROM sessions WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// ================================================================
// FILE UPLOAD
// ================================================================
app.post('/api/upload', auth, upload.array('files', 5), (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!checkActivated(user)) return res.status(403).json({ error: '未激活或已过期' });

  const results = [];
  for (const file of req.files) {
    const ext = path.extname(file.originalname).toLowerCase();
    const isImage = ['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext);

    if (isImage) {
      const buffer = fs.readFileSync(file.path);
      const base64 = `data:${file.mimetype};base64,${buffer.toString('base64')}`;
      results.push({ type: 'image', name: file.originalname, data: base64, size: file.size });
      fs.unlinkSync(file.path);
    } else {
      const content = fs.readFileSync(file.path, 'utf-8');
      results.push({ type: 'text', name: file.originalname, data: content.substring(0, 50000), size: file.size });
      fs.unlinkSync(file.path);
    }
  }
  res.json({ files: results });
});

// ================================================================
// PAGE ROUTES
// ================================================================
app.get('/login', (req, res) => res.sendFile(path.join(__dirname, 'public', 'login.html')));
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'public', 'admin.html')));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

app.listen(PORT, '0.0.0.0', () => {
  console.log(`大胜顶尖模型站 running on port ${PORT}`);
});
