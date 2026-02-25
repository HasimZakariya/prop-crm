import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Paperclip, Smile, Bold, Italic, FileText, Lock } from 'lucide-react';
import { toastInfo } from '../ui/Toast';
import { useAppStore } from '../../store/useAppStore';
import type { Message, Template } from '../../types';

interface Props {
  convId: string;
  isClosed: boolean;
  replyTo?: Message | null;
  onClearReply?: () => void;
}

const EMOJIS = ['😊', '👍', '✅', '❤️', '🔥', '⭐', '😂', '🙏', '💯', '🎉', '⚠️', '📌', '⏰', '✨', '🚀', '💪', '🤝', '📊', '💰', '🔑'];

function applyTemplate(content: string, vars: Record<string, string>) {
  return content.replace(/\{\{(\w+)\}\}/g, (_, key) => vars[key] ?? `{{${key}}}`);
}

export default function MessageInput({ convId, isClosed, replyTo, onClearReply }: Props) {
  const { sendMessage, sendInternalNote, setDraft, drafts, templates, incrementTemplateUsage } = useAppStore();
  const [text, setText] = useState(drafts[convId] ?? '');
  const [showEmoji, setShowEmoji] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [templateSearch, setTemplateSearch] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const MAX_CHARS = 2000;

  // Restore draft when switching conversations
  useEffect(() => {
    setText(drafts[convId] ?? '');
  }, [convId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
  }, [text]);

  // Auto-save draft
  useEffect(() => {
    const t = setTimeout(() => setDraft(convId, text), 500);
    return () => clearTimeout(t);
  }, [text, convId, setDraft]);

  // Slash command for templates
  useEffect(() => {
    if (text === '/') { setShowTemplates(true); setTemplateSearch(''); }
    else if (text.startsWith('/') && !text.includes(' ')) {
      setTemplateSearch(text.slice(1));
      setShowTemplates(true);
    } else {
      setShowTemplates(false);
    }
  }, [text]);

  const handleSend = useCallback(() => {
    const t = text.trim();
    if (!t) {
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 400);
      return;
    }
    if (isInternal) sendInternalNote(convId, t);
    else sendMessage(convId, t);
    setText('');
    setDraft(convId, '');
    onClearReply?.();
  }, [text, isInternal, convId, sendMessage, sendInternalNote, setDraft, onClearReply]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const insertFormat = (before: string, after = before) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const sel = text.slice(start, end);
    const newText = text.slice(0, start) + before + sel + after + text.slice(end);
    setText(newText);
    setTimeout(() => { el.selectionStart = start + before.length; el.selectionEnd = end + before.length; el.focus(); }, 0);
  };

  const applyTemplateToInput = (tpl: Template) => {
    const vars: Record<string, string> = {};
    (tpl.variables ?? []).forEach(v => {
      if (v === 'агент') vars[v] = 'Алексей К.';
      else if (v === 'имя') vars[v] = 'клиент';
      else if (v === 'дата') vars[v] = new Date().toLocaleDateString('ru-RU');
    });
    setText(applyTemplate(tpl.content, vars));
    incrementTemplateUsage(tpl.id);
    setShowTemplates(false);
    textareaRef.current?.focus();
  };

  const filteredTemplates = templates.filter(t =>
    !templateSearch || t.name.toLowerCase().includes(templateSearch.toLowerCase()) || t.content.toLowerCase().includes(templateSearch.toLowerCase())
  );
  const sortedTemplates = [...filteredTemplates].sort((a, b) => b.usageCount - a.usageCount);
  const categoryGroups = ['greeting', 'general', 'financial', 'technical'] as const;
  const catLabels: Record<string, string> = { greeting: '👋 Приветствие', general: '💬 Общее', financial: '💰 Финансы', technical: '🔧 Технический' };

  if (isClosed) {
    return (
      <div className="border-t border-[var(--border)] px-4 py-3 text-center text-[var(--text-muted)] text-xs bg-[var(--bg-secondary)]">
        Диалог закрыт
      </div>
    );
  }

  return (
    <div className={`border-t border-[var(--border)] bg-[var(--bg-secondary)] flex-shrink-0 ${isShaking ? 'animate-shake' : ''}`}>
      {/* Reply preview */}
      {replyTo && (
        <div className="px-4 py-2 border-b border-[var(--border)] bg-[var(--bg-tertiary)]/50 flex items-center gap-2">
          <div className="w-0.5 h-8 bg-[var(--accent)] rounded flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-[10px] text-[var(--accent)]">Ответ на сообщение</p>
            <p className="text-xs text-[var(--text-muted)] truncate">{replyTo.content}</p>
          </div>
          <button onClick={onClearReply} className="text-[var(--text-muted)] hover:text-[var(--text-secondary)] p-0.5">✕</button>
        </div>
      )}

      {/* Templates dropdown */}
      {showTemplates && (
        <div className="px-3 py-2 border-b border-[var(--border)] max-h-52 overflow-y-auto animate-slide-up">
          <p className="text-[10px] text-[var(--text-muted)] mb-1.5">Шаблоны — введи /название для поиска</p>
          {categoryGroups.map(cat => {
            const catItems = sortedTemplates.filter(t => t.category === cat);
            if (!catItems.length) return null;
            return (
              <div key={cat} className="mb-2">
                <p className="text-[10px] text-[var(--text-muted)] mb-1">{catLabels[cat]}</p>
                {catItems.map(tpl => (
                  <button key={tpl.id} onClick={() => applyTemplateToInput(tpl)}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--bg-tertiary)] transition-colors group mb-0.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[var(--text-primary)]">{tpl.name}</span>
                      <span className="text-[10px] text-[var(--text-muted)]">×{tpl.usageCount}</span>
                    </div>
                    <p className="text-[10px] text-[var(--text-muted)] truncate mt-0.5">{tpl.content}</p>
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {/* Emoji picker */}
      {showEmoji && (
        <div className="px-3 py-2 border-b border-[var(--border)] animate-slide-up">
          <div className="flex flex-wrap gap-1.5">
            {EMOJIS.map(e => (
              <button key={e} onClick={() => { setText(t => t + e); setShowEmoji(false); }}
                className="text-xl hover:scale-125 transition-transform">{e}</button>
            ))}
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex items-center gap-1 px-3 pt-2">
        <button onClick={() => insertFormat('**')} data-tooltip="Жирный (Ctrl+B)"
          className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors rounded hover:bg-[var(--bg-tertiary)]">
          <Bold size={13} />
        </button>
        <button onClick={() => insertFormat('_')} data-tooltip="Курсив (Ctrl+I)"
          className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors rounded hover:bg-[var(--bg-tertiary)]">
          <Italic size={13} />
        </button>
        <div className="w-px h-4 bg-[var(--border)] mx-0.5" />
        <button onClick={() => setShowEmoji(!showEmoji)} data-tooltip="Эмодзи"
          className={`p-1.5 transition-colors rounded hover:bg-[var(--bg-tertiary)] ${showEmoji ? 'text-[var(--accent)]' : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'}`}>
          <Smile size={13} />
        </button>
        <button onClick={() => setShowTemplates(!showTemplates)} data-tooltip="Шаблоны (/)"
          className={`p-1.5 transition-colors rounded hover:bg-[var(--bg-tertiary)] ${showTemplates ? 'text-[var(--accent)]' : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'}`}>
          <FileText size={13} />
        </button>
        <button onClick={() => fileInputRef.current?.click()} data-tooltip="Прикрепить файл"
          className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors rounded hover:bg-[var(--bg-tertiary)]">
          <Paperclip size={13} />
        </button>
        <input ref={fileInputRef} type="file" className="hidden"
          onChange={e => { if (e.target.files?.[0]) { toastInfo('Файл выбран', e.target.files[0].name); e.target.value = ''; } }} />
        <button
          onClick={() => setIsInternal(!isInternal)}
          data-tooltip={isInternal ? 'Внутренняя заметка (только агенты)' : 'Обычное сообщение'}
          className={`p-1.5 transition-colors rounded hover:bg-[var(--bg-tertiary)] ${isInternal ? 'text-yellow-400' : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'}`}>
          <Lock size={13} />
        </button>
        <div className="flex-1" />
        {text.length > 0 && (
          <span className={`text-[10px] ${text.length > MAX_CHARS * 0.9 ? 'text-red-400' : 'text-[var(--text-muted)]'}`}>
            {text.length}/{MAX_CHARS}
          </span>
        )}
      </div>

      {/* Input row */}
      <div className="flex items-end gap-2 px-3 pb-3 pt-1">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={e => setText(e.target.value.slice(0, MAX_CHARS))}
          onKeyDown={handleKeyDown}
          placeholder={isInternal ? '🔒 Внутренняя заметка (видна только агентам)...' : 'Написать сообщение... (Enter — отправить, Shift+Enter — новая строка)'}
          rows={1}
          className={`flex-1 bg-[var(--bg-tertiary)] text-[var(--text-primary)] text-sm px-3 py-2 rounded-xl outline-none focus:ring-1 focus:ring-[var(--accent)] placeholder:text-[var(--text-muted)] resize-none border transition-all ${
            isInternal ? 'border-yellow-600/50 bg-yellow-900/10' : 'border-[var(--border)]'
          }`}
          style={{ minHeight: '38px', maxHeight: '120px' }}
        />
        <button
          onClick={handleSend}
          disabled={!text.trim()}
          className="flex-shrink-0 bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-30 disabled:cursor-not-allowed text-white p-2.5 rounded-xl transition-all hover:scale-105 active:scale-95"
        >
          <Send size={15} />
        </button>
      </div>

      {/* Keyboard hint */}
      <div className="flex items-center justify-between px-3 pb-2">
        <div className="flex gap-3 text-[10px] text-[var(--text-muted)]">
          <span><kbd className="border border-[var(--border)] rounded px-1">Enter</kbd> отправить</span>
          <span><kbd className="border border-[var(--border)] rounded px-1">Shift+Enter</kbd> новая строка</span>
          <span><kbd className="border border-[var(--border)] rounded px-1">/</kbd> шаблоны</span>
        </div>
        {isInternal && <span className="text-[10px] text-yellow-400">🔒 Заметка агента</span>}
      </div>
    </div>
  );
}
