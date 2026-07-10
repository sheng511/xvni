/* ===== 大胜顶尖模型站 - AI 模型图标库 ===== */
/* 自动根据 provider / model 名称匹配 SVG 图标 */

const ModelIcons = {
  openai: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M22.28 9.82a5.96 5.96 0 0 0-.51-4.91 6.04 6.04 0 0 0-6.5-2.9A6.02 6.02 0 0 0 4.98 4.18a5.96 5.96 0 0 0-3.99 2.9 6.04 6.04 0 0 0 .74 7.08 5.96 5.96 0 0 0 .51 4.91 6.04 6.04 0 0 0 6.5 2.9A5.96 5.96 0 0 0 13.16 24a6.04 6.04 0 0 0 5.75-4.18 5.96 5.96 0 0 0 3.99-2.9 6.04 6.04 0 0 0-.74-7.08l.12-.02ZM13.16 22.42a4.47 4.47 0 0 1-2.87-1.04l.14-.08 4.77-2.76a.78.78 0 0 0 .39-.67v-6.73l2.02 1.17a.07.07 0 0 1 .04.06v5.58a4.49 4.49 0 0 1-4.49 4.47ZM3.86 18.58a4.47 4.47 0 0 1-.53-3l.14.08 4.78 2.76a.78.78 0 0 0 .78 0l5.83-3.37v2.33a.07.07 0 0 1-.03.06L9.93 20.25a4.49 4.49 0 0 1-6.07-1.67ZM2.53 7.86a4.47 4.47 0 0 1 2.34-1.97v5.68a.78.78 0 0 0 .39.67l5.8 3.35-2.02 1.17a.07.07 0 0 1-.07 0L4.2 13.98a4.49 4.49 0 0 1-1.67-6.12ZM18.96 9.75l-5.83-3.37 2.02-1.16a.07.07 0 0 1 .07 0l4.77 2.76a4.49 4.49 0 0 1-.68 8.11V10.4a.78.78 0 0 0-.35-.65Zm2.01-3.01-.14-.09-4.77-2.76a.78.78 0 0 0-.78 0L9.46 7.26V4.93a.07.07 0 0 1 .03-.06L14.26 2.1a4.49 4.49 0 0 1 6.7 4.64ZM8.33 13.22l-2.02-1.17a.07.07 0 0 1-.04-.06V6.42a4.49 4.49 0 0 1 7.37-3.45l-.14.08L8.73 5.8a.78.78 0 0 0-.39.67l-.01 6.75Zm1.1-2.36 2.6-1.5 2.6 1.5v3l-2.59 1.5-2.6-1.5v-3Z" fill="#10a37f"/></svg>`,

  deepseek: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2Z" fill="#4F6BF6"/><path d="M15.5 8.5c-.3-.3-.7-.3-1 0L10 13l-1.5-1.5c-.3-.3-.7-.3-1 0-.3.3-.3.7 0 1l2 2c.3.3.7.3 1 0l5-5c.3-.3.3-.7 0-1Z" fill="#fff"/><path d="M12 4c-1.2 0-2.3.3-3.3.8.5-.1 1-.2 1.5-.2 3.6 0 6.5 2.9 6.5 6.5 0 .5-.1 1-.2 1.5.5-1 .8-2.1.8-3.3C17.3 6.3 15 4 12 4Z" fill="#fff" opacity="0.3"/></svg>`,

  anthropic: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7.2 4 3 20h3.3l.7-3h4l.7 3h3.3L11.8 4H7.2Zm.6 10L9.5 8l1.7 6H7.8Z" fill="#D97757"/><path d="M16 4v16h2.5V11L21 20h2.5V4H21v9L18.5 4H16Z" fill="#D97757"/></svg>`,

  google: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2l2.4 7.6H22l-6 4.4 2.3 7.6L12 17.2 5.7 21.6 8 14 2 9.6h7.6L12 2Z" fill="#4285F4"/><path d="M23 12c0-.7-.1-1.4-.2-2H12v4h6.2c-.3 1.4-1.1 2.5-2.3 3.3l3.6 2.8c2.1-2 3.5-4.9 3.5-8.1Z" fill="#34A853" opacity="0"/><path d="M12 2C7.6 2 3.8 4.4 1.8 8l4.2 3.1C7 8.7 9.3 7 12 7c1.6 0 3 .6 4.1 1.5l3.3-3.3C17.4 3.1 14.9 2 12 2Z" fill="#EA4335" opacity="0"/><path d="M12 22c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.3 1.2-3.7 1.2-2.7 0-5-1.7-5.8-4.2l-4.2 3.1C3.8 19.6 7.6 22 12 22Z" fill="#34A853" opacity="0"/></svg>`,

  gemini: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 1.5c.3 4.5 2.1 8.3 8.5 10.5-6.4 2.2-8.2 6-8.5 10.5-.3-4.5-2.1-8.3-8.5-10.5C9.9 9.8 11.7 6 12 1.5Z" fill="#4285F4"/><path d="M19 2c.1 1.8.8 3.3 3.4 4.2-2.6.9-3.3 2.4-3.4 4.2-.1-1.8-.8-3.3-3.4-4.2C18.2 5.3 18.9 3.8 19 2Z" fill="#4285F4" opacity="0.5"/></svg>`,

  moonshot: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z" fill="#1E1E2E"/><path d="M15.5 7.2c-1.8 0-3.2 1.8-3.2 4s1.4 4 3.2 4 3.2-1.8 3.2-4-1.4-4-3.2-4Z" fill="#fff"/><path d="M7 10.5c0-1 .3-1.8.8-2.5C6.7 8.8 6 10 6 11.5c0 2 1.3 3.5 3 3.5.3 0 .5 0 .8-.1C8.3 14.2 7 12.5 7 10.5Z" fill="#fff"/></svg>`,

  zhipu: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="24" height="24" rx="6" fill="#3859FF"/><path d="M7 8h6.5c1.4 0 2.5 1 2.5 2.3 0 1-.5 1.7-1.4 2.1 1.2.3 1.9 1.2 1.9 2.5 0 1.5-1.2 2.6-2.9 2.6H7V8Zm2.2 3.6h3.6c.5 0 .8-.3.8-.8s-.3-.8-.8-.8H9.2v1.6Zm0 3.8h3.8c.5 0 .9-.3.9-.8s-.4-.8-.9-.8H9.2V15.4Z" fill="#fff"/></svg>`,

  qwen: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="24" height="24" rx="6" fill="#615CED"/><path d="M12 5.5l1.8 5.2h5.4l-4.4 3.2 1.7 5.2L12 16l-4.5 3.1 1.7-5.2-4.4-3.2h5.4L12 5.5Z" fill="#fff"/></svg>`,

  yi: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="24" height="24" rx="6" fill="#00D4AA"/><text x="12" y="16" text-anchor="middle" font-size="11" font-weight="700" fill="#fff" font-family="Arial">Yi</text></svg>`,

  baichuan: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="24" height="24" rx="6" fill="#F7941D"/><path d="M5 9.5l3.5 5L12 9.5l3.5 5L19 9.5" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M5 14.5l3.5 5L12 14.5l3.5 5L19 14.5" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="0.5"/></svg>`,

  minimax: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="24" height="24" rx="6" fill="#FF6B35"/><path d="M6 16V8l4 5 4-5v8M17 8v8" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`,

  mistral: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="4" width="3" height="3" fill="#FFD700"/><rect x="6" y="4" width="3" height="3" fill="#FF6B35"/><rect x="9" y="4" width="3" height="3" fill="#FFD700"/><rect x="12" y="4" width="3" height="3" fill="#FF6B35"/><rect x="15" y="4" width="3" height="3" fill="#FFD700"/><rect x="18" y="4" width="3" height="3" fill="#FF6B35"/><rect x="6" y="7" width="3" height="3" fill="#FF6B35"/><rect x="9" y="7" width="3" height="3" fill="#000"/><rect x="12" y="7" width="3" height="3" fill="#000"/><rect x="15" y="7" width="3" height="3" fill="#FF6B35"/><rect x="9" y="10" width="3" height="3" fill="#FFD700"/><rect x="12" y="10" width="3" height="3" fill="#FFD700"/><rect x="3" y="13" width="3" height="3" fill="#FF6B35"/><rect x="6" y="13" width="3" height="3" fill="#000"/><rect x="9" y="13" width="3" height="3" fill="#FFD700"/><rect x="12" y="13" width="3" height="3" fill="#FFD700"/><rect x="15" y="13" width="3" height="3" fill="#000"/><rect x="18" y="13" width="3" height="3" fill="#FF6B35"/><rect x="6" y="16" width="3" height="3" fill="#FF6B35"/><rect x="9" y="16" width="3" height="3" fill="#FFD700"/><rect x="12" y="16" width="3" height="3" fill="#FF6B35"/><rect x="15" y="16" width="3" height="3" fill="#FFD700"/></svg>`,

  cohere: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="24" height="24" rx="6" fill="#39594D"/><path d="M6 17V8.5c0-1.5 1-2.5 2.5-2.5S11 7 11 8.5c0-1.5 1-2.5 2.5-2.5S16 7 16 8.5V17M6 12.5h5M16 12.5h2" stroke="#fff" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>`,

  doubao: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="24" height="24" rx="6" fill="#00D4AA"/><circle cx="12" cy="12" r="5" fill="#fff" opacity="0.9"/><circle cx="10" cy="10" r="2" fill="#00D4AA"/></svg>`,

  hunyuan: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="24" height="24" rx="6" fill="#0054FF"/><path d="M12 5l2 5 5 .5-3.5 3.5 1 5L12 16l-4.5 3 1-5L5 10.5l5-.5L12 5Z" fill="#fff"/></svg>`,

  spark: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="24" height="24" rx="6" fill="#E84025"/><path d="M12 4l1.5 6.5L20 12l-6.5 1.5L12 20l-1.5-6.5L4 12l6.5-1.5L12 4Z" fill="#fff"/></svg>`,

  ollama: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 3c-3 0-5 2-5 5v3c-1 0-2 1-2 3s1 3 2 3v2c0 1 1 2 2 2h6c1 0 2-1 2-2v-2c1 0 2-1 2-3s-1-3-2-3V8c0-3-2-5-5-5Z" fill="#000"/><circle cx="9.5" cy="12" r="1.5" fill="#fff"/><circle cx="14.5" cy="12" r="1.5" fill="#fff"/></svg>`,

  custom: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="24" height="24" rx="6" fill="#6366f1"/><path d="M12 6l2 4 4 .5-3 2.8.8 4L12 15.5l-3.8 1.8.8-4-3-2.8 4-.5L12 6Z" fill="#fff"/></svg>`,

  default: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="24" height="24" rx="6" fill="#6366f1"/><path d="M8 10a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z" fill="#fff"/><path d="M16 10a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z" fill="#fff"/><path d="M12 20c-3 0-5.5-2-6-5 2.5 1.5 4 2 6 2s3.5-.5 6-2c-.5 3-3 5-6 5Z" fill="#fff"/><path d="M9 13h6v1.5H9V13Z" fill="#fff"/></svg>`
};

// 匹配规则：provider 名称关键词 -> 图标 key
const MATCH_RULES = [
  { keys: ['openai', 'gpt', 'chatgpt', 'o1', 'o3', 'o4'], icon: 'openai' },
  { keys: ['deepseek', 'deep-seek', 'ds-'], icon: 'deepseek' },
  { keys: ['anthropic', 'claude'], icon: 'anthropic' },
  { keys: ['google', 'gemini', 'bard', 'palm'], icon: 'gemini' },
  { keys: ['moonshot', 'kimi'], icon: 'moonshot' },
  { keys: ['zhipu', 'glm', 'chatglm', '智谱'], icon: 'zhipu' },
  { keys: ['qwen', 'tongyi', '通义', 'alibaba', 'aliyun'], icon: 'qwen' },
  { keys: ['yi', '01ai', '零一', 'lingyi'], icon: 'yi' },
  { keys: ['baichuan', 'bc'], icon: 'baichuan' },
  { keys: ['minimax', 'abab'], icon: 'minimax' },
  { keys: ['mistral', 'mixtral'], icon: 'mistral' },
  { keys: ['cohere', 'command'], icon: 'cohere' },
  { keys: ['doubao', '豆包', 'bytedance'], icon: 'doubao' },
  { keys: ['hunyuan', '混元', 'tencent'], icon: 'hunyuan' },
  { keys: ['spark', '星火', 'iflytek', '讯飞'], icon: 'spark' },
  { keys: ['ollama', 'llama'], icon: 'ollama' },
];

function getModelIcon(provider, displayName, modelId) {
  const searchText = `${provider || ''} ${displayName || ''} ${modelId || ''}`.toLowerCase();
  for (const rule of MATCH_RULES) {
    for (const key of rule.keys) {
      if (searchText.includes(key)) return ModelIcons[rule.icon];
    }
  }
  return ModelIcons.default;
}

// 导出供使用
if (typeof window !== 'undefined') {
  window.ModelIcons = ModelIcons;
  window.getModelIcon = getModelIcon;
}
