/* ===== 大胜顶尖模型站 - 管理后台 ===== */

const API = '';
let token = localStorage.getItem('token');
let currentUser = null;
let currentPage = 'dashboard';

// ---------- Init ----------
async function init() {
  if (!token) { window.location.href = '/login'; return; }
  try {
    const res = await fetch(API + '/api/auth/me', { headers: { 'Authorization': 'Bearer ' + token } });
    const data = await res.json();
    if (!res.ok) throw new Error();
    currentUser = data.user;
    if (!currentUser.is_admin) { window.location.href = '/'; return; }
    switchPage('dashboard', document.querySelector('.admin-nav-item'));
  } catch {
    localStorage.removeItem('token');
    window.location.href = '/login';
  }
}

function switchPage(page, el) {
  currentPage = page;
  document.querySelectorAll('.admin-nav-item').forEach(n => n.classList.remove('active'));
  el.classList.add('active');
  if (page === 'dashboard') loadDashboard();
  else if (page === 'models') loadModels();
  else if (page === 'users') loadUsers();
  else if (page === 'codes') loadCodes();
  else if (page === 'conversations') loadConversations();
}

// ---------- Dashboard ----------
async function loadDashboard() {
  const content = document.getElementById('admin-content');
  content.innerHTML = `
    <div class="admin-page-header"><h1>仪表盘</h1><p>系统总览与统计数据</p></div>
    <div id="stats-grid"><div style="padding:40px;text-align:center"><div class="spinner" style="margin:0 auto"></div></div></div>`;
  try {
    const res = await fetch(API + '/api/admin/stats', { headers: { 'Authorization': 'Bearer ' + token } });
    const data = await res.json();
    const s = data.stats;
    document.getElementById('stats-grid').innerHTML = `
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon" style="background:#dbeafe"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg></div>
          <div class="stat-value">${s.total_users}</div><div class="stat-label">总用户数</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background:#d1fae5"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></div>
          <div class="stat-value">${s.activated_users}</div><div class="stat-label">已激活用户</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background:#fef3c7"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></div>
          <div class="stat-value">${s.total_sessions}</div><div class="stat-label">总会话数</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background:#e0e7ff"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6366f1" stroke-width="2"><path d="M4 4h16v16H4z"/><path d="M4 9h16M9 4v16"/></svg></div>
          <div class="stat-value">${s.total_messages}</div><div class="stat-label">总消息数</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background:#f3e8ff"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/></svg></div>
          <div class="stat-value">${s.active_models}</div><div class="stat-label">活跃模型</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background:#fce7f3"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ec4899" stroke-width="2"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3"/></svg></div>
          <div class="stat-value">${s.total_codes}</div><div class="stat-label">激活码总数</div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
        <div class="data-table" style="overflow:hidden">
          <div style="padding:16px;font-weight:600;border-bottom:1px solid var(--border)">激活码统计</div>
          <table><tbody>
            <tr><td>未使用</td><td><span class="badge badge-info">${s.unused_codes}</span></td></tr>
            <tr><td>已使用</td><td><span class="badge badge-success">${s.used_codes}</span></td></tr>
            <tr><td>已废除</td><td><span class="badge badge-danger">${s.revoked_codes}</span></td></tr>
          </tbody></table>
        </div>
        <div class="data-table" style="overflow:hidden">
          <div style="padding:16px;font-weight:600;border-bottom:1px solid var(--border)">最近注册用户</div>
          <table><tbody>
            ${s.recent_users.map(u => `<tr><td>${escapeHtml(u.username)}</td><td style="text-align:right;font-size:12px;color:var(--text-muted)">${new Date(u.created_at).toLocaleString('zh-CN')}</td></tr>`).join('') || '<tr><td style="text-align:center;color:var(--text-muted)">暂无</td></tr>'}
          </tbody></table>
        </div>
      </div>
      <div class="data-table" style="margin-top:16px;overflow:hidden">
        <div style="padding:16px;font-weight:600;border-bottom:1px solid var(--border)">最近消息活动</div>
        <table><thead><tr><th>用户</th><th>会话</th><th>角色</th><th>时间</th></tr></thead><tbody>
          ${s.recent_messages.map(m => `<tr><td>${escapeHtml(m.username)}</td><td>${escapeHtml(m.title)}</td><td><span class="badge ${m.role === 'user' ? 'badge-info' : 'badge-success'}">${m.role === 'user' ? '用户' : 'AI'}</span></td><td style="font-size:12px;color:var(--text-muted)">${new Date(m.created_at).toLocaleString('zh-CN')}</td></tr>`).join('') || '<tr><td colspan="4" style="text-align:center;color:var(--text-muted)">暂无消息</td></tr>'}
        </tbody></table>
      </div>`;
  } catch (e) {
    content.innerHTML = `<div style="padding:40px;text-align:center;color:var(--danger)">加载失败</div>`;
  }
}

// ---------- Models ----------
let modelConnectionStatus = {}; // { modelId: { status: 'testing'|'connected'|'failed', latency, error } }

async function loadModels() {
  const content = document.getElementById('admin-content');
  content.innerHTML = `
    <div class="admin-page-header" style="display:flex;justify-content:space-between;align-items:center">
      <div><h1>模型管理</h1><p>配置 AI 模型，前台用户可选择启用的模型对话</p></div>
      <div style="display:flex;gap:8px">
        <button class="btn btn-outline" onclick="testAllModels()">测试所有连接</button>
        <button class="btn btn-primary" onclick="showModelForm()">+ 添加模型</button>
      </div>
    </div>
    <div id="models-table"><div style="padding:40px;text-align:center"><div class="spinner" style="margin:0 auto"></div></div></div>`;
  try {
    const res = await fetch(API + '/api/admin/models', { headers: { 'Authorization': 'Bearer ' + token } });
    const data = await res.json();
    const models = data.models || [];
    document.getElementById('models-table').innerHTML = models.length === 0
      ? '<div class="data-table" style="padding:40px;text-align:center;color:var(--text-muted)">暂无模型，点击「添加模型」开始配置</div>'
      : `<div class="data-table"><table>
        <thead><tr><th>图标</th><th>名称</th><th>供应商</th><th>模型ID</th><th>API地址</th><th>视觉</th><th>启用</th><th>连接状态</th><th>操作</th></tr></thead>
        <tbody>${models.map(m => `<tr id="model-row-${m.id}">
          <td><div style="width:28px;height:28px">${getModelIcon(m.provider, m.display_name, m.model_id)}</div></td>
          <td style="font-weight:500">${escapeHtml(m.display_name)}</td>
          <td>${escapeHtml(m.provider || '-')}</td>
          <td class="code-text">${escapeHtml(m.model_id)}</td>
          <td style="font-size:12px;color:var(--text-muted);max-width:200px;overflow:hidden;text-overflow:ellipsis">${escapeHtml(m.api_base)}</td>
          <td>${m.supports_vision ? '<span class="badge badge-success">支持</span>' : '<span class="badge badge-muted">不支持</span>'}</td>
          <td>${m.is_active ? '<span class="badge badge-success">启用</span>' : '<span class="badge badge-muted">禁用</span>'}</td>
          <td id="conn-status-${m.id}">${renderConnStatus(m.id)}</td>
          <td style="white-space:nowrap">
            <button class="btn btn-outline btn-sm" onclick="testModel(${m.id})">测试</button>
            <button class="btn btn-outline btn-sm" onclick="showModelForm(${m.id})">编辑</button>
            <button class="btn btn-danger btn-sm" onclick="deleteModel(${m.id})">删除</button>
          </td>
        </tr>`).join('')}</tbody></table></div>`;
  } catch {}
}

function renderConnStatus(modelId) {
  const s = modelConnectionStatus[modelId];
  if (!s) return '<span class="badge badge-muted">未测试</span>';
  if (s.status === 'testing') return '<span class="badge badge-info"><span class="conn-dot testing"></span> 测试中...</span>';
  if (s.status === 'connected') return `<span class="badge badge-success"><span class="conn-dot connected"></span> 已连接 · ${s.latency}</span>`;
  if (s.status === 'failed') return `<span class="badge badge-danger"><span class="conn-dot failed"></span> 失败</span>`;
  return '<span class="badge badge-muted">未测试</span>';
}

function updateConnStatus(modelId) {
  const el = document.getElementById(`conn-status-${modelId}`);
  if (el) el.innerHTML = renderConnStatus(modelId);
}

async function testModel(id) {
  modelConnectionStatus[id] = { status: 'testing' };
  updateConnStatus(id);
  try {
    const res = await fetch(API + `/api/admin/models/${id}/test`, {
      method: 'POST', headers: { 'Authorization': 'Bearer ' + token }
    });
    const data = await res.json();
    if (data.success) {
      modelConnectionStatus[id] = { status: 'connected', latency: data.latency, response: data.response };
      toast(`连接成功 · ${data.latency}`, 'success');
    } else {
      modelConnectionStatus[id] = { status: 'failed', latency: data.latency, error: data.error };
      toast(`连接失败: ${data.error}`, 'error');
    }
  } catch (e) {
    modelConnectionStatus[id] = { status: 'failed', error: e.message };
    toast(`测试失败: ${e.message}`, 'error');
  }
  updateConnStatus(id);
}

async function testAllModels() {
  try {
    const res = await fetch(API + '/api/admin/models', { headers: { 'Authorization': 'Bearer ' + token } });
    const data = await res.json();
    const models = data.models || [];
    if (models.length === 0) { toast('暂无模型可测试', 'info'); return; }
    toast(`正在测试 ${models.length} 个模型...`, 'info');
    for (const m of models) {
      await testModel(m.id);
    }
    toast('全部测试完成', 'success');
  } catch (e) {
    toast('测试失败', 'error');
  }
}

async function showModelForm(id) {
  let model = null;
  if (id) {
    const res = await fetch(API + '/api/admin/models', { headers: { 'Authorization': 'Bearer ' + token } });
    const data = await res.json();
    model = data.models.find(m => m.id === id);
  }
  const m = model || {};
  const iconPreview = getModelIcon(m.provider, m.display_name, m.model_id);
  document.getElementById('admin-modal-inner').innerHTML = `
    <div class="modal-header"><h3>${id ? '编辑模型' : '添加模型'}</h3><button class="modal-close" onclick="closeModal()">&times;</button></div>
    <div class="modal-body">
      <div class="form-group">
        <label>显示名称 *</label>
        <input type="text" id="m-display_name" value="${escapeAttr(m.display_name || '')}" placeholder="如: GPT-4o">
      </div>
      <div class="form-group">
        <label>供应商 (用于自动匹配图标)</label>
        <input type="text" id="m-provider" value="${escapeAttr(m.provider || '')}" placeholder="如: OpenAI, DeepSeek, Claude" oninput="updateIconPreview()">
      </div>
      <div class="form-group">
        <label>图标预览</label>
        <div style="display:flex;align-items:center;gap:12px">
          <div id="icon-preview" style="width:40px;height:40px">${iconPreview}</div>
          <span style="font-size:12px;color:var(--text-muted)">输入供应商名称后自动匹配图标</span>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>API 地址 *</label><input type="text" id="m-api_base" value="${escapeAttr(m.api_base || '')}" placeholder="如: https://api.openai.com/v1"></div>
        <div class="form-group"><label>API Key *</label><input type="password" id="m-api_key" value="${escapeAttr(m.api_key || '')}" placeholder="sk-..."></div>
      </div>
      <div class="form-group"><label>模型 ID *</label><input type="text" id="m-model_id" value="${escapeAttr(m.model_id || '')}" placeholder="如: gpt-4o"></div>
      <div class="form-row">
        <div class="form-group"><label>最大 Tokens</label><input type="number" id="m-max_tokens" value="${m.max_tokens || 4096}"></div>
        <div class="form-group"><label>温度</label><input type="number" step="0.1" id="m-temperature" value="${m.temperature || 0.7}"></div>
      </div>
      <div class="form-group"><label>描述</label><input type="text" id="m-description" value="${escapeAttr(m.description || '')}" placeholder="可选"></div>
      <div class="form-row">
        <div class="form-group">
          <label>支持视觉</label>
          <div class="checkbox-group"><input type="checkbox" id="m-supports_vision" ${m.supports_vision ? 'checked' : ''}> <span style="font-size:13px">支持图片上传分析</span></div>
        </div>
        <div class="form-group">
          <label>启用</label>
          <div class="checkbox-group"><input type="checkbox" id="m-is_active" ${m.is_active !== 0 ? 'checked' : ''}> <span style="font-size:13px">前台可见</span></div>
        </div>
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-outline" onclick="closeModal()">取消</button>
      <button class="btn btn-primary" onclick="saveModel(${id || ''})">保存</button>
    </div>`;
  document.getElementById('admin-modal').classList.add('show');
}

function updateIconPreview() {
  const provider = document.getElementById('m-provider').value;
  const name = document.getElementById('m-display_name').value;
  document.getElementById('icon-preview').innerHTML = getModelIcon(provider, name);
}

async function saveModel(id) {
  const body = {
    display_name: document.getElementById('m-display_name').value.trim(),
    provider: document.getElementById('m-provider').value.trim(),
    api_base: document.getElementById('m-api_base').value.trim(),
    api_key: document.getElementById('m-api_key').value.trim(),
    model_id: document.getElementById('m-model_id').value.trim(),
    max_tokens: parseInt(document.getElementById('m-max_tokens').value) || 4096,
    temperature: parseFloat(document.getElementById('m-temperature').value) || 0.7,
    description: document.getElementById('m-description').value.trim(),
    supports_vision: document.getElementById('m-supports_vision').checked,
    is_active: document.getElementById('m-is_active').checked
  };
  if (!body.display_name || !body.api_base || !body.api_key || !body.model_id) {
    toast('请填写必填字段', 'error'); return;
  }
  try {
    const url = id ? `/api/admin/models/${id}` : '/api/admin/models';
    const method = id ? 'PUT' : 'POST';
    const res = await fetch(API + url, { method, headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token }, body: JSON.stringify(body) });
    if (!res.ok) throw new Error('保存失败');
    toast('保存成功', 'success');
    closeModal();
    loadModels();
  } catch (e) { toast(e.message, 'error'); }
}

async function deleteModel(id) {
  if (!confirm('确定删除此模型？')) return;
  await fetch(API + `/api/admin/models/${id}`, { method: 'DELETE', headers: { 'Authorization': 'Bearer ' + token } });
  toast('已删除', 'success');
  loadModels();
}

// ---------- Users ----------
async function loadUsers() {
  const content = document.getElementById('admin-content');
  content.innerHTML = `
    <div class="admin-page-header"><h1>用户管理</h1><p>查看和管理所有注册用户</p></div>
    <div id="users-table"><div style="padding:40px;text-align:center"><div class="spinner" style="margin:0 auto"></div></div></div>`;
  try {
    const res = await fetch(API + '/api/admin/users', { headers: { 'Authorization': 'Bearer ' + token } });
    const data = await res.json();
    const users = data.users || [];
    document.getElementById('users-table').innerHTML = `<div class="data-table"><table>
      <thead><tr><th>用户名</th><th>昵称</th><th>激活状态</th><th>到期时间</th><th>会话数</th><th>消息数</th><th>账号状态</th><th>注册时间</th><th>操作</th></tr></thead>
      <tbody>${users.map(u => `<tr>
        <td style="font-weight:500">${escapeHtml(u.username)}${u.is_admin ? ' <span class="badge badge-warning">管理员</span>' : ''}</td>
        <td>${escapeHtml(u.nickname || '-')}</td>
        <td>${u.activated
          ? (u.expires_at && new Date(u.expires_at) > new Date() ? '<span class="badge badge-success">已激活</span>' : '<span class="badge badge-danger">已过期</span>')
          : '<span class="badge badge-muted">未激活</span>'}</td>
        <td style="font-size:12px">${u.expires_at ? new Date(u.expires_at).toLocaleDateString('zh-CN') : '-'}</td>
        <td>${u.session_count || 0}</td>
        <td>${u.message_count || 0}</td>
        <td>${u.is_active ? '<span class="badge badge-success">正常</span>' : '<span class="badge badge-danger">禁用</span>'}</td>
        <td style="font-size:12px;color:var(--text-muted)">${new Date(u.created_at).toLocaleString('zh-CN')}</td>
        <td style="white-space:nowrap">${u.is_admin ? '-' : `
          <button class="btn btn-outline btn-sm" onclick="toggleUser(${u.id})">${u.is_active ? '禁用' : '启用'}</button>
          ${u.activated ? `<button class="btn btn-danger btn-sm" onclick="deactivateUser(${u.id})">取消激活</button>` : ''}
        `}</td>
      </tr>`).join('')}</tbody></table></div>`;
  } catch {}
}

async function toggleUser(id) {
  await fetch(API + `/api/admin/users/${id}/toggle`, { method: 'PUT', headers: { 'Authorization': 'Bearer ' + token } });
  toast('操作成功', 'success');
  loadUsers();
}

async function deactivateUser(id) {
  if (!confirm('确定取消该用户的激活？这将同时废除其激活码。')) return;
  await fetch(API + `/api/admin/users/${id}/deactivate`, { method: 'PUT', headers: { 'Authorization': 'Bearer ' + token } });
  toast('已取消激活', 'success');
  loadUsers();
}

// ---------- Activation Codes ----------
async function loadCodes() {
  const content = document.getElementById('admin-content');
  content.innerHTML = `
    <div class="admin-page-header"><h1>激活码管理</h1><p>生成、管理、废除激活码</p></div>
    <div class="gen-codes-form">
      <div class="form-group"><label>生成数量</label><input type="number" id="gen-count" value="1" min="1" max="500"></div>
      <div class="form-group"><label>有效时长</label>
        <select id="gen-duration">
          <option value="30">30 天 (月卡)</option>
          <option value="90">90 天 (季卡)</option>
          <option value="180">180 天 (半年卡)</option>
          <option value="365">365 天 (年卡)</option>
        </select>
      </div>
      <button class="btn btn-primary" onclick="generateCodes()">生成激活码</button>
    </div>
    <div id="codes-table"><div style="padding:40px;text-align:center"><div class="spinner" style="margin:0 auto"></div></div></div>`;
  try {
    const res = await fetch(API + '/api/admin/codes', { headers: { 'Authorization': 'Bearer ' + token } });
    const data = await res.json();
    const codes = data.codes || [];
    document.getElementById('codes-table').innerHTML = codes.length === 0
      ? '<div class="data-table" style="padding:40px;text-align:center;color:var(--text-muted)">暂无激活码</div>'
      : `<div class="data-table"><table>
        <thead><tr><th>激活码</th><th>时长</th><th>状态</th><th>使用用户</th><th>生成时间</th><th>激活时间</th><th>到期时间</th><th>操作</th></tr></thead>
        <tbody>${codes.map(c => {
          const isRevoked = c.status === 'revoked';
          const isUsed = c.status === 'used';
          const isExpired = c.expires_at && new Date(c.expires_at) < new Date();
          return `<tr style="${isRevoked ? 'opacity:0.5' : ''}">
          <td class="code-text" style="font-weight:600">${escapeHtml(c.code)}</td>
          <td>${c.duration_days} 天</td>
          <td>${isRevoked ? '<span class="badge badge-danger">已废除</span>'
            : isUsed ? (isExpired ? '<span class="badge badge-warning">已过期</span>' : '<span class="badge badge-success">已使用</span>')
            : '<span class="badge badge-info">未使用</span>'}</td>
          <td>${escapeHtml(c.used_by_username || '-')}</td>
          <td style="font-size:12px;color:var(--text-muted)">${new Date(c.created_at).toLocaleString('zh-CN')}</td>
          <td style="font-size:12px;color:var(--text-muted)">${c.activated_at ? new Date(c.activated_at).toLocaleString('zh-CN') : '-'}</td>
          <td style="font-size:12px;color:var(--text-muted)">${c.expires_at ? new Date(c.expires_at).toLocaleDateString('zh-CN') : '-'}</td>
          <td style="white-space:nowrap">
            ${isRevoked ? `<button class="btn btn-outline btn-sm" onclick="deleteCode(${c.id})">删除</button>`
              : `<button class="btn btn-outline btn-sm" onclick="copyCode('${c.code}')">复制</button>
                 <button class="btn btn-danger btn-sm" onclick="revokeCode(${c.id})">废除</button>`}
          </td>
        </tr>`; }).join('')}</tbody></table></div>`;
  } catch {}
}

async function generateCodes() {
  const count = parseInt(document.getElementById('gen-count').value) || 1;
  const duration = parseInt(document.getElementById('gen-duration').value);
  try {
    const res = await fetch(API + '/api/admin/codes/generate', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify({ count, duration_days: duration })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    toast(`成功生成 ${data.count} 个激活码`, 'success');
    // Show generated codes
    const codesText = data.codes.map(c => c.code).join('\n');
    document.getElementById('admin-modal-inner').innerHTML = `
      <div class="modal-header"><h3>生成的激活码</h3><button class="modal-close" onclick="closeModal()">&times;</button></div>
      <div class="modal-body">
        <textarea style="width:100%;height:300px;font-family:var(--mono);font-size:14px;padding:12px;border:1px solid var(--border);border-radius:8px" readonly>${codesText}</textarea>
      </div>
      <div class="modal-footer">
        <button class="btn btn-outline" onclick="closeModal()">关闭</button>
        <button class="btn btn-primary" onclick="copyText('${codesText.replace(/\n/g, '\\n')}')">复制全部</button>
      </div>`;
    document.getElementById('admin-modal').classList.add('show');
    loadCodes();
  } catch (e) { toast(e.message, 'error'); }
}

async function revokeCode(id) {
  if (!confirm('确定废除此激活码？废除后不可恢复，已激活用户将失去权限。')) return;
  await fetch(API + `/api/admin/codes/${id}/revoke`, { method: 'PUT', headers: { 'Authorization': 'Bearer ' + token } });
  toast('已废除', 'success');
  loadCodes();
}

async function deleteCode(id) {
  if (!confirm('确定彻底删除此激活码记录？')) return;
  await fetch(API + `/api/admin/codes/${id}`, { method: 'DELETE', headers: { 'Authorization': 'Bearer ' + token } });
  toast('已删除', 'success');
  loadCodes();
}

function copyCode(code) { navigator.clipboard.writeText(code).then(() => toast('已复制', 'success')); }
function copyText(text) { navigator.clipboard.writeText(text.replace(/\\n/g, '\n')).then(() => toast('已复制全部', 'success')); }

// ---------- Conversations ----------
async function loadConversations() {
  const content = document.getElementById('admin-content');
  content.innerHTML = `
    <div class="admin-page-header"><h1>对话监控</h1><p>查看所有用户的对话记录</p></div>
    <div id="conv-table"><div style="padding:40px;text-align:center"><div class="spinner" style="margin:0 auto"></div></div></div>`;
  try {
    const res = await fetch(API + '/api/admin/sessions', { headers: { 'Authorization': 'Bearer ' + token } });
    const data = await res.json();
    const sessions = data.sessions || [];
    document.getElementById('conv-table').innerHTML = sessions.length === 0
      ? '<div class="data-table" style="padding:40px;text-align:center;color:var(--text-muted)">暂无对话</div>'
      : `<div class="data-table"><table>
        <thead><tr><th>用户</th><th>会话标题</th><th>模型</th><th>消息数</th><th>创建时间</th><th>最后更新</th><th>操作</th></tr></thead>
        <tbody>${sessions.map(s => `<tr>
          <td style="font-weight:500">${escapeHtml(s.username)}</td>
          <td>${escapeHtml(s.title)}</td>
          <td>${escapeHtml(s.model_name || '-')}</td>
          <td>${s.message_count || 0}</td>
          <td style="font-size:12px;color:var(--text-muted)">${new Date(s.created_at).toLocaleString('zh-CN')}</td>
          <td style="font-size:12px;color:var(--text-muted)">${new Date(s.updated_at).toLocaleString('zh-CN')}</td>
          <td style="white-space:nowrap">
            <button class="btn btn-outline btn-sm" onclick="viewConversation('${s.id}')">查看</button>
            <button class="btn btn-danger btn-sm" onclick="deleteConversation('${s.id}')">删除</button>
          </td>
        </tr>`).join('')}</tbody></table></div>`;
  } catch {}
}

async function viewConversation(sessionId) {
  try {
    const res = await fetch(API + `/api/admin/sessions/${sessionId}/messages`, { headers: { 'Authorization': 'Bearer ' + token } });
    const data = await res.json();
    const msgs = data.messages || [];
    document.getElementById('admin-modal-inner').innerHTML = `
      <div class="modal-header"><h3>对话详情 - ${escapeHtml(data.session.username)}</h3><button class="modal-close" onclick="closeModal()">&times;</button></div>
      <div class="modal-body" style="max-height:60vh;overflow-y:auto">
        ${msgs.map(m => `<div class="message ${m.role}" style="margin-bottom:16px">
          <div class="message-avatar" style="width:28px;height:28px;font-size:12px">${m.role === 'user' ? 'U' : 'AI'}</div>
          <div class="message-content">
            <div class="message-role">${m.role === 'user' ? data.session.username : 'AI'}</div>
            <div class="message-body">${escapeHtml(m.content).replace(/\n/g, '<br>')}</div>
          </div>
        </div>`).join('') || '<div style="text-align:center;color:var(--text-muted);padding:20px">暂无消息</div>'}
      </div>
      <div class="modal-footer"><button class="btn btn-outline" onclick="closeModal()">关闭</button></div>`;
    document.getElementById('admin-modal').classList.add('show');
  } catch {}
}

async function deleteConversation(id) {
  if (!confirm('确定删除此对话？')) return;
  await fetch(API + `/api/admin/sessions/${id}`, { method: 'DELETE', headers: { 'Authorization': 'Bearer ' + token } });
  toast('已删除', 'success');
  loadConversations();
}

// ---------- Utils ----------
function closeModal() { document.getElementById('admin-modal').classList.remove('show'); }
document.getElementById('admin-modal').addEventListener('click', e => { if (e.target.id === 'admin-modal') closeModal(); });

function escapeHtml(str) { if (!str) return ''; return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]); }
function escapeAttr(str) { if (!str) return ''; return String(str).replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }

function toast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity 0.3s'; setTimeout(() => el.remove(), 300); }, 3000);
}

// ---------- Start ----------
init();
