/** Escape HTML so chat content can be safely rendered with {@html}. */
function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Normalize common LaTeX / markdown arrows models emit. */
function normalizeArrows(text: string): string {
  return text
    .replace(/\$\s*\\rightarrow\s*\$/gi, '→')
    .replace(/\$\s*\\Rightarrow\s*\$/gi, '⇒')
    .replace(/\$\s*\\to\s*\$/gi, '→')
    .replace(/\\rightarrow/gi, '→')
    .replace(/\\Rightarrow/gi, '⇒')
    .replace(/\\to\b/gi, '→');
}

/** Inline markdown: **bold** and *italic* (after HTML escape). */
function formatInline(text: string): string {
  let html = escapeHtml(text);
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/(?<!\*)\*(?!\*)([^*\n]+?)(?<!\*)\*(?!\*)/g, '<em>$1</em>');
  return html;
}

type ListKind = 'ul' | 'ol';

/** A line of ---, ***, or ___ (spaces allowed), with nothing else on it. */
function isThematicBreak(trimmed: string): boolean {
  return /^([-*_])(?:\s*\1){2,}$/.test(trimmed);
}

/** ATX heading (`#` … `######`), including an optional closing hash run. */
function matchHeading(trimmed: string): { level: number; text: string } | null {
  const match = trimmed.match(/^(#{1,6})\s+(.+?)(?:\s+#+\s*)?$/);
  if (!match) return null;
  const text = match[2].trim();
  if (!text) return null;
  return { level: match[1].length, text };
}

/**
 * Render assistant chat text as safe HTML.
 * Supports bold, italic, ATX headings, bullets, numbered lists, horizontal rules, and arrow symbols.
 */
export function formatChatContent(content: string): string {
  if (!content) return '';

  const lines = normalizeArrows(content).split('\n');
  const parts: string[] = [];
  let listKind: ListKind | null = null;
  let pendingBreaks = 0;

  const closeList = () => {
    if (!listKind) return;
    parts.push(listKind === 'ul' ? '</ul>' : '</ol>');
    listKind = null;
  };

  const flushBreaks = () => {
    while (pendingBreaks > 0) {
      parts.push('<div class="chat-bubble__break"></div>');
      pendingBreaks -= 1;
    }
  };

  const ensureList = (kind: ListKind) => {
    if (listKind === kind) {
      pendingBreaks = 0;
      return;
    }
    closeList();
    flushBreaks();
    const tag = kind === 'ul' ? 'ul' : 'ol';
    parts.push(`<${tag} class="chat-bubble__list">`);
    listKind = kind;
  };

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed === '') {
      if (listKind) pendingBreaks += 1;
      else parts.push('<div class="chat-bubble__break"></div>');
      continue;
    }

    if (isThematicBreak(trimmed)) {
      closeList();
      flushBreaks();
      parts.push('<hr class="chat-bubble__rule" />');
      continue;
    }

    const heading = matchHeading(trimmed);
    if (heading) {
      closeList();
      flushBreaks();
      parts.push(`<p class="chat-bubble__heading" role="heading" aria-level="${heading.level}">${formatInline(heading.text)}</p>`);
      continue;
    }

    const ordered = trimmed.match(/^(\d+)[.)]\s+(.+)$/);
    if (ordered) {
      ensureList('ol');
      parts.push(`<li value="${Number(ordered[1])}">${formatInline(ordered[2])}</li>`);
      continue;
    }

    const bullet = trimmed.match(/^[-*]\s+(.+)$/);
    if (bullet) {
      ensureList('ul');
      parts.push(`<li>${formatInline(bullet[1])}</li>`);
      continue;
    }

    closeList();
    flushBreaks();
    parts.push(`<p class="chat-bubble__p">${formatInline(line)}</p>`);
  }

  closeList();
  return parts.join('');
}
