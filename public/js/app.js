/* ===== 大胜顶尖模型站 - 聊天应用 ===== */

const API = '';
let token = localStorage.getItem('token');
let currentUser = null;
let sessions = [];
let currentSessionId = null;
let models = [];
let currentModel = null;
let attachments = [];
let isStreaming = false;

// ---------- Init ----------
marked.setOptions({ breaks: true, gfm: true });
if (window.hljs) hljs.configure({ ignoreUnescapedHTML: true });

async function init() {
  if (!token) { window.location.href = '/login'; return; }
  try {
    const res = await fetch(API + '/api/auth/me', { headers: { 'Authorization': 'Bearer ' + token } });
    const data = await res.json();
    if (!res.ok) throw new Error();
    currentUser = data.user;
    if (currentUser.is_admin) { window.location.href = '/admin'; return; }
    localStorage.setItem('user', JSON.stringify(currentUser));
    updateUserUI();
    await Promise.all([loadSessions(), loadModels()]);
    checkActivation();
  } catch {
    localStorage.removeItem('token');
    window.location.href = '/login';
  }
}

function checkActivation() {
  if (!currentUser.activated_now) {
    document.getElementById('activation-overlay').classList.add('show');
  } else {
    document.getElementById('activation-overlay').classList.remove('show');
  }
}

// ---------- User UI ----------
function updateUserUI() {
  const name = currentUser.nickname || currentUser.username;
  document.getElementById('user-name').textContent = name;
  document.getElementById('user-avatar').textContent = name.charAt(0).toUpperCase();
  const statusEl = document.getElementById('user-status');
  if (currentUser.is_admin) {
    statusEl.textContent = '管理员';
    statusEl.className = 'user-status active';
  } else if (currentUser.activated_now) {
    const expiry = currentUser.expires_at ? new Date(currentUser.expires_at).toLocaleDateString('zh-CN') : '';
    statusEl.textContent = `已激活 · ${expiry}到期`;
    statusEl.className = 'user-status active';
  } else {
    statusEl.textContent = '未激活';
    statusEl.className = 'user-status expired';
  }
}

// ---------- Sessions ----------
async function loadSessions() {
  try {
    const res = await fetch(API + '/api/sessions', { headers: { 'Authorization': 'Bearer ' + token } });
    const data = await res.json();
    sessions = data.sessions || [];
    renderSessions();
  } catch {}
}

function renderSessions() {
  const list = document.getElementById('session-list');
  if (sessions.length === 0) {
    list.innerHTML = '<div style="padding:20px;text-align:center;color:var(--text-muted);font-size:13px">暂无对话</div>';
    return;
  }
  list.innerHTML = sessions.map(s => `
    <div class="session-item ${s.id === currentSessionId ? 'active' : ''}" onclick="selectSession('${s.id}')">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="opacity:0.5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
      <span class="session-title">${escapeHtml(s.title)}</span>
      <span class="session-del" onclick="event.stopPropagation();deleteSession('${s.id}')">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg>
      </span>
    </div>
  `).join('');
}

async function newChat() {
  currentSessionId = null;
  document.getElementById('chat-messages-inner').innerHTML = `
    <div class="empty-state" id="empty-state">
      <svg class="logo-big" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#10a37f"/><path d="M32 14l6 18 18 2-14 12 4 18-14-10-14 10 4-18L8 34l18-2 6-18Z" fill="#fff"/></svg>
      <h2>大胜顶尖模型站</h2>
      <p>选择模型开始对话，支持 Markdown、代码高亮、图片/文件上传</p>
    </div>`;
  document.getElementById('export-btn').style.display = 'none';
  renderSessions();
  closeSidebarMobile();
}

async function selectSession(id) {
  currentSessionId = id;
  try {
    const res = await fetch(API + `/api/sessions/${id}/messages`, { headers: { 'Authorization': 'Bearer ' + token } });
    const data = await res.json();
    if (data.session.model_id) {
      const m = models.find(m => m.id === data.session.model_id);
      if (m) selectModel(m);
    }
    renderMessages(data.messages);
    renderSessions();
    document.getElementById('export-btn').style.display = 'flex';
  } catch {}
  closeSidebarMobile();
}

async function deleteSession(id) {
  if (!confirm('确定删除这个对话？')) return;
  await fetch(API + `/api/sessions/${id}`, { method: 'DELETE', headers: { 'Authorization': 'Bearer ' + token } });
  if (currentSessionId === id) { currentSessionId = null; newChat(); }
  loadSessions();
}

// ---------- Models ----------
async function loadModels() {
  try {
    const res = await fetch(API + '/api/models', { headers: { 'Authorization': 'Bearer ' + token } });
    const data = await res.json();
    models = data.models || [];
    renderModelDropdown();
    if (models.length > 0 && !currentModel) selectModel(models[0]);
  } catch {}
}

function renderModelDropdown() {
  const menu = document.getElementById('model-dropdown-menu');
  if (models.length === 0) {
    menu.innerHTML = '<div style="padding:16px;text-align:center;color:var(--text-muted);font-size:13px">暂无可用模型<br>请联系管理员</div>';
    return;
  }
  menu.innerHTML = models.map(m => `
    <div class="model-option ${currentModel?.id === m.id ? 'selected' : ''}" onclick="selectModel(${JSON.stringify(m).replace(/"/g, '&quot;')})">
      <span class="model-icon">${getModelIcon(m.provider, m.display_name)}</span>
      <div class="model-info">
        <div class="model-name">${escapeHtml(m.display_name)}</div>
        ${m.description ? `<div class="model-desc">${escapeHtml(m.description)}</div>` : ''}
      </div>
    </div>
  `).join('');
}

function selectModel(m) {
  currentModel = m;
  document.getElementById('current-model-name').textContent = m.display_name;
  document.getElementById('current-model-icon').innerHTML = getModelIcon(m.provider, m.display_name);
  document.getElementById('model-dropdown-menu').classList.remove('show');
  renderModelDropdown();
}

function toggleModelDropdown() {
  document.getElementById('model-dropdown-menu').classList.toggle('show');
}

document.addEventListener('click', e => {
  if (!e.target.closest('.model-dropdown')) {
    document.getElementById('model-dropdown-menu').classList.remove('show');
  }
});

// ---------- Messages ----------
function renderMessages(messages) {
  const inner = document.getElementById('chat-messages-inner');
  if (!messages || messages.length === 0) {
    inner.innerHTML = '<div style="padding:40px;text-align:center;color:var(--text-muted)">开始新的对话</div>';
    return;
  }
  inner.innerHTML = messages.map(m => renderMessage(m)).join('');
  document.getElementById('chat-messages').scrollTop = document.getElementById('chat-messages').scrollHeight;
}

function renderMessage(m) {
  const isUser = m.role === 'user';
  let attachmentsHtml = '';
  if (m.attachments && m.attachments !== '[]') {
    try {
      const atts = JSON.parse(m.attachments);
      attachmentsHtml = atts.map(a => {
        if (a.type === 'image') return `<div class="message-attachment"><img src="${a.data}" onclick="window.open('${a.data}')"></div>`;
        return `<div class="message-attachment"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>${escapeHtml(a.name)}</div>`;
      }).join('');
    } catch {}
  }
  const avatar = isUser
    ? `<div class="message-avatar">${(currentUser.nickname || currentUser.username).charAt(0).toUpperCase()}</div>`
    : `<div class="message-avatar">${currentModel ? getModelIcon(currentModel.provider, currentModel.display_name) : '<svg viewBox="0 0 24 24" width="20" height="20"><rect width="24" height="24" rx="6" fill="#6366f1"/><path d="M8 10a2 2 0 1 1 0-4 2 2 0 0 1 0 4ZM16 10a2 2 0 1 1 0-4 2 2 0 0 1 0 4ZM12 20c-3 0-5.5-2-6-5 2.5 1.5 4 2 6 2s3.5-.5 6-2c-.5 3-3 5-6 5Z" fill="#fff"/></svg>'}</div>`;
  const content = isUser ? escapeHtml(m.content) : renderMarkdown(m.content);
  return `
    <div class="message ${m.role}">
      ${avatar}
      <div class="message-content">
        <div class="message-role">${isUser ? (currentUser.nickname || currentUser.username) : (currentModel?.display_name || 'AI')}</div>
        ${attachmentsHtml ? `<div class="message-attachments">${attachmentsHtml}</div>` : ''}
        <div class="message-body">${content}</div>
        ${!isUser ? `<div class="message-actions">
          <button class="message-action-btn" onclick="copyMessage(this)">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
            复制
          </button>
        </div>` : ''}
      </div>
    </div>`;
}

function renderMarkdown(text) {
  try {
    const raw = marked.parse(text);
    const clean = DOMPurify.sanitize(raw, { ADD_ATTR: ['target'] });
    return clean.replace(/<pre><code/g, '<pre><code class="hljs"');
  } catch {
    return escapeHtml(text);
  }
}

function copyMessage(btn) {
  const body = btn.closest('.message-content').querySelector('.message-body');
  const text = body.innerText;
  navigator.clipboard.writeText(text).then(() => toast('已复制', 'success'));
}

// ---------- Chat ----------
function autoResize(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 200) + 'px';
  document.getElementById('send-btn').disabled = !el.value.trim() && attachments.length === 0;
}

function handleKeyPress(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
}

function quickSend(text) {
  document.getElementById('chat-input').value = text;
  sendMessage();
}

async function sendMessage() {
  const input = document.getElementById('chat-input');
  const message = input.value.trim();
  if ((!message && attachments.length === 0) || isStreaming) return;
  if (!currentModel) { toast('请先选择模型', 'error'); return; }
  if (!currentUser.activated_now) { checkActivation(); return; }

  // Create session if needed
  if (!currentSessionId) {
    try {
      const res = await fetch(API + '/api/sessions', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
        body: JSON.stringify({ model_id: currentModel.id })
      });
      const data = await res.json();
      currentSessionId = data.id;
    } catch { toast('创建会话失败', 'error'); return; }
  }

  // Clear input
  const msgAttachments = [...attachments];
  input.value = '';
  input.style.height = 'auto';
  attachments = [];
  renderAttachments();
  document.getElementById('send-btn').disabled = true;
  document.getElementById('export-btn').style.display = 'flex';

  // Remove empty state
  const emptyState = document.getElementById('empty-state');
  if (emptyState) emptyState.remove();

  // Render user message
  const userMsg = { role: 'user', content: message, attachments: JSON.stringify(msgAttachments) };
  document.getElementById('chat-messages-inner').insertAdjacentHTML('beforeend', renderMessage(userMsg));

  // Render typing indicator
  const assistantId = 'msg-' + Date.now();
  const assistantHtml = `
    <div class="message assistant" id="${assistantId}">
      <div class="message-avatar">${currentModel ? getModelIcon(currentModel.provider, currentModel.display_name) : ''}</div>
      <div class="message-content">
        <div class="message-role">${currentModel.display_name}</div>
        <div class="message-body"><div class="typing-indicator"><span></span><span></span><span></span></div></div>
      </div>
    </div>`;
  document.getElementById('chat-messages-inner').insertAdjacentHTML('beforeend', assistantHtml);
  scrollToBottom();

  // Stream
  isStreaming = true;
  try {
    const res = await fetch(API + '/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify({ session_id: currentSessionId, model_id: currentModel.id, message, attachments: msgAttachments })
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || '请求失败');
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let fullText = '';
    let bodyEl = document.querySelector(`#${assistantId} .message-body`);

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data: ')) continue;
        const data = trimmed.slice(6);
        if (data === '[DONE]') continue;
        try {
          const json = JSON.parse(data);
          if (json.error) {
            fullText += `\n\n> **错误:** ${json.error}`;
          } else if (json.content) {
            fullText += json.content;
          }
          bodyEl.innerHTML = renderMarkdown(fullText);
          scrollToBottom();
        } catch {}
      }
    }

    // Final render
    if (!fullText) fullText = '(空回复)';
    bodyEl.innerHTML = renderMarkdown(fullText);
    // Re-render to apply code highlighting
    if (window.hljs) {
      bodyEl.querySelectorAll('pre code').forEach(block => hljs.highlightElement(block));
    }
    // Add action buttons
    const actionDiv = document.createElement('div');
    actionDiv.className = 'message-actions';
    actionDiv.innerHTML = `<button class="message-action-btn" onclick="copyMessage(this)"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg> 复制</button>`;
    document.querySelector(`#${assistantId} .message-content`).appendChild(actionDiv);

    loadSessions();
  } catch (e) {
    const bodyEl = document.querySelector(`#${assistantId} .message-body`);
    if (bodyEl) bodyEl.innerHTML = `<div style="color:var(--danger)">发送失败: ${escapeHtml(e.message)}</div>`;
    if (e.message.includes('未激活')) checkActivation();
  } finally {
    isStreaming = false;
    document.getElementById('send-btn').disabled = false;
    scrollToBottom();
  }
}

function scrollToBottom() {
  const el = document.getElementById('chat-messages');
  el.scrollTop = el.scrollHeight;
}

// ---------- File Upload ----------
async function handleFileUpload(event) {
  const files = Array.from(event.target.files);
  if (files.length === 0) return;
  if (files.length > 5) { toast('最多上传5个文件', 'error'); return; }

  const formData = new FormData();
  files.forEach(f => formData.append('files', f));

  try {
    const res = await fetch(API + '/api/upload', {
      method: 'POST', headers: { 'Authorization': 'Bearer ' + token }, body: formData
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || '上传失败');
    attachments.push(...data.files);
    renderAttachments();
    document.getElementById('send-btn').disabled = false;
  } catch (e) {
    toast(e.message, 'error');
  }
  event.target.value = '';
}

function renderAttachments() {
  const el = document.getElementById('chat-input-attachments');
  el.innerHTML = attachments.map((a, i) => {
    if (a.type === 'image') {
      return `<div class="chat-input-attachment"><img src="${a.data}"><span>${escapeHtml(a.name)}</span><span class="remove" onclick="removeAttachment(${i})">&times;</span></div>`;
    }
    return `<div class="chat-input-attachment"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg><span>${escapeHtml(a.name)}</span><span class="remove" onclick="removeAttachment(${i})">&times;</span></div>`;
  }).join('');
}

function removeAttachment(i) {
  attachments.splice(i, 1);
  renderAttachments();
}

// ---------- Export ----------
function exportChat() {
  if (!currentSessionId) return;
  const session = sessions.find(s => s.id === currentSessionId);
  const title = session?.title || '对话';
  const messages = Array.from(document.querySelectorAll('.message'));
  let text = `# ${title}\n\n`;
  messages.forEach(m => {
    const role = m.classList.contains('user') ? '**我**' : `**${currentModel?.display_name || 'AI'}**`;
    const content = m.querySelector('.message-body')?.innerText || '';
    text += `${role}\n\n${content}\n\n---\n\n`;
  });
  const blob = new Blob([text], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title}.md`;
  a.click();
  URL.revokeObjectURL(url);
  toast('已导出', 'success');
}

// ---------- Settings ----------
function openSettings() {
  document.getElementById('settings-modal').classList.add('show');
  switchSettingsTab('profile', document.querySelector('.settings-tab'));
}

function closeSettings() {
  document.getElementById('settings-modal').classList.remove('show');
}

function switchSettingsTab(tab, el) {
  document.querySelectorAll('.settings-tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  const content = document.getElementById('settings-content');

  if (tab === 'profile') {
    content.innerHTML = `
      <div class="settings-section">
        <h4>头像</h4>
        <div style="display:flex;align-items:center;gap:12px">
          <div class="user-avatar" style="width:48px;height:48px;font-size:20px">${(currentUser.nickname || currentUser.username).charAt(0).toUpperCase()}</div>
          <button class="btn btn-outline btn-sm" onclick="cycleAvatarColor()">换颜色</button>
        </div>
      </div>
      <div class="settings-section">
        <h4>昵称</h4>
        <div class="form-group" style="margin-bottom:0">
          <input type="text" id="setting-nickname" value="${escapeHtml(currentUser.nickname || '')}" placeholder="输入昵称">
        </div>
      </div>
      <div class="settings-section">
        <h4>用户名</h4>
        <div style="font-size:14px;color:var(--text-secondary)">${escapeHtml(currentUser.username)}</div>
      </div>
      <div class="settings-section">
        <h4>修改密码</h4>
        <div class="form-group"><label>旧密码</label><input type="password" id="setting-old-pwd" placeholder="输入旧密码"></div>
        <div class="form-group"><label>新密码</label><input type="password" id="setting-new-pwd" placeholder="输入新密码"></div>
        <div class="form-group" style="margin-bottom:0"><label>确认新密码</label><input type="password" id="setting-new-pwd2" placeholder="再次输入新密码"></div>
      </div>
      <button class="btn btn-primary" onclick="saveProfile()">保存</button>`;
  } else if (tab === 'prompt') {
    content.innerHTML = `
      <div class="settings-section">
        <h4>系统提示词</h4>
        <p style="font-size:13px;color:var(--text-secondary);margin-bottom:12px">设置后，每条对话都会自动携带此提示词作为系统指令</p>
        <div class="form-group" style="margin-bottom:0">
          <textarea id="setting-system-prompt" rows="8" placeholder="例如：你是一个专业的程序员助手，请用简洁的代码回答问题...">${escapeHtml(currentUser.system_prompt || '')}</textarea>
        </div>
      </div>
      <button class="btn btn-primary" onclick="saveSystemPrompt()">保存</button>`;
  } else if (tab === 'data') {
    content.innerHTML = `
      <div class="settings-section">
        <h4>对话数据</h4>
        <div class="settings-row">
          <div><div style="font-size:14px;font-weight:500">清空所有对话</div><div style="font-size:12px;color:var(--text-muted)">删除你的所有会话和消息记录</div></div>
          <button class="btn btn-danger btn-sm" onclick="clearAllData()">清空</button>
        </div>
      </div>
      <div class="settings-section">
        <h4>账号信息</h4>
        <div class="settings-row"><div>注册时间</div><div style="font-size:13px">${currentUser.created_at ? new Date(currentUser.created_at).toLocaleString('zh-CN') : '-'}</div></div>
        <div class="settings-row"><div>激活状态</div><div>${currentUser.activated ? '<span class="badge badge-success">已激活</span>' : '<span class="badge badge-muted">未激活</span>'}</div></div>
        ${currentUser.expires_at ? `<div class="settings-row"><div>到期时间</div><div style="font-size:13px">${new Date(currentUser.expires_at).toLocaleDateString('zh-CN')}</div></div>` : ''}
      </div>
      <button class="btn btn-outline" onclick="logout()">退出登录</button>`;
  } else if (tab === 'about') {
    content.innerHTML = `
      <div style="text-align:center;padding:20px 0">
        <svg viewBox="0 0 64 64" width="56" height="56" style="margin-bottom:12px"><rect width="64" height="64" rx="16" fill="#10a37f"/><path d="M32 14l6 18 18 2-14 12 4 18-14-10-14 10 4-18L8 34l18-2 6-18Z" fill="#fff"/></svg>
        <h3 style="font-size:18px;margin-bottom:4px">大胜顶尖模型站</h3>
        <p style="font-size:13px;color:var(--text-muted);margin-bottom:16px">Version 1.0.0</p>
        <p style="font-size:13px;color:var(--text-secondary);max-width:320px;margin:0 auto;line-height:1.6">一站式 AI 聊天平台，支持多种模型、流式输出、文件上传、Markdown 渲染</p>
        <div style="margin-top:20px;padding:16px;background:var(--bg-sidebar);border-radius:8px">
          <div style="font-size:13px;margin-bottom:4px">购买/续费激活码：</div>
          <div style="font-size:18px;font-weight:700;color:var(--primary)">QQ: 3825645267</div>
          <div style="font-size:12px;color:var(--text-muted);margin-top:4px">2元/月 · 24元/年</div>
        </div>
      </div>`;
  }
}

const AVATAR_COLORS = ['#10a37f', '#6366f1', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899'];
let avatarColorIdx = 0;

async function cycleAvatarColor() {
  avatarColorIdx = (avatarColorIdx + 1) % AVATAR_COLORS.length;
  const color = AVATAR_COLORS[avatarColorIdx];
  document.querySelector('.user-avatar').style.background = color;
}

async function saveProfile() {
  const nickname = document.getElementById('setting-nickname').value.trim();
  const oldPwd = document.getElementById('setting-old-pwd')?.value;
  const newPwd = document.getElementById('setting-new-pwd')?.value;
  const newPwd2 = document.getElementById('setting-new-pwd2')?.value;

  try {
    if (nickname !== (currentUser.nickname || '')) {
      const res = await fetch(API + '/api/user/profile', {
        method: 'PUT', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
        body: JSON.stringify({ nickname })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      currentUser = data.user;
      updateUserUI();
    }
    if (oldPwd && newPwd) {
      if (newPwd !== newPwd2) { toast('两次新密码不一致', 'error'); return; }
      const res = await fetch(API + '/api/user/password', {
        method: 'PUT', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
        body: JSON.stringify({ old_password: oldPwd, new_password: newPwd })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
    }
    toast('保存成功', 'success');
    closeSettings();
  } catch (e) {
    toast(e.message, 'error');
  }
}

async function saveSystemPrompt() {
  const prompt = document.getElementById('setting-system-prompt').value;
  try {
    const res = await fetch(API + '/api/user/system-prompt', {
      method: 'PUT', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify({ system_prompt: prompt })
    });
    if (!res.ok) throw new Error('保存失败');
    currentUser.system_prompt = prompt;
    toast('保存成功', 'success');
  } catch (e) {
    toast(e.message, 'error');
  }
}

async function clearAllData() {
  if (!confirm('确定清空所有对话数据？此操作不可恢复！')) return;
  try {
    await fetch(API + '/api/user/data', { method: 'DELETE', headers: { 'Authorization': 'Bearer ' + token } });
    toast('已清空', 'success');
    currentSessionId = null;
    loadSessions();
    newChat();
    closeSettings();
  } catch (e) {
    toast('操作失败', 'error');
  }
}

// ---------- Activation ----------
async function doActivate() {
  const code = document.getElementById('activation-code-input').value.trim().toUpperCase();
  if (!code) { toast('请输入激活码', 'error'); return; }
  const statusEl = document.getElementById('activation-status');
  try {
    const res = await fetch(API + '/api/activate', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify({ code })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    currentUser = data.user;
    statusEl.className = 'activation-status success';
    statusEl.textContent = `激活成功！有效期至 ${new Date(data.expires_at).toLocaleDateString('zh-CN')}`;
    updateUserUI();
    setTimeout(() => { checkActivation(); }, 2000);
    toast('激活成功', 'success');
  } catch (e) {
    statusEl.className = 'activation-status error';
    statusEl.textContent = e.message;
  }
}

// ---------- Utils ----------
function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function toast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity 0.3s'; setTimeout(() => el.remove(), 300); }, 3000);
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/login';
}

function toggleSidebar() { document.getElementById('sidebar').classList.toggle('show'); }
function closeSidebarMobile() { document.getElementById('sidebar').classList.remove('show'); }

// ---------- Start ----------
init();
