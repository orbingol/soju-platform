import { describe, expect, it } from 'vitest';

import { formatChatContent } from './format-chat-content';

describe('formatChatContent', () => {
  it('returns empty string for empty content', () => {
    expect(formatChatContent('')).toBe('');
  });

  it('escapes HTML', () => {
    expect(formatChatContent('<script>alert(1)</script>')).toBe('<p class="chat-bubble__p">&lt;script&gt;alert(1)&lt;/script&gt;</p>');
  });

  it('renders bold and italic', () => {
    expect(formatChatContent('Use **-(으)ㄹ 거예요** for plans.')).toContain('<strong>-(으)ㄹ 거예요</strong>');
    expect(formatChatContent('Say *annyeong*.')).toContain('<em>annyeong</em>');
  });

  it('renders bullet lists and rules', () => {
    const html = formatChatContent('Cases:\n* **읽다** to read\n* **마시다** to drink\n---\nDone.');
    expect(html).toContain('<ul class="chat-bubble__list">');
    expect(html).toContain('<li><strong>읽다</strong> to read</li>');
    expect(html).toContain('<hr class="chat-bubble__rule" />');
    expect(html).toContain('Done.');
  });

  it('turns LaTeX arrows into unicode', () => {
    expect(formatChatContent('읽다 $\\rightarrow$ 읽을 거예요')).toContain('→');
    expect(formatChatContent('가다 $ \\to $ 갈 거예요')).toContain('→');
  });

  it('renders ATX headings without the hash marks', () => {
    const html = formatChatContent('### 🇰🇷 Learning Phrase: How are things going? ###\n\n잘 지내요?');
    expect(html).toContain('<p class="chat-bubble__heading" role="heading" aria-level="3">🇰🇷 Learning Phrase: How are things going?</p>');
    expect(html).not.toContain('#');
    expect(html).toContain('<p class="chat-bubble__p">잘 지내요?</p>');
  });

  it('renders asterisk and underscore rules', () => {
    const html = formatChatContent('Before\n***\nAfter\n* * *\nEnd\n___');
    expect(html.match(/<hr class="chat-bubble__rule" \/>/g)).toHaveLength(3);
    expect(html).not.toContain('***');
    expect(html).not.toContain('___');
  });

  it('renders numbered lists and keeps them apart from bullets', () => {
    const html = formatChatContent("1. I'm doing well:\n네, 잘 지내요.\n\n2. It's okay:\n- 그냥 그래요.");
    expect(html).toContain('<ol class="chat-bubble__list"><li value="1">I\'m doing well:</li></ol>');
    expect(html).toContain('<p class="chat-bubble__p">네, 잘 지내요.</p>');
    expect(html).toContain('<ol class="chat-bubble__list"><li value="2">It\'s okay:</li></ol>');
    expect(html).toContain('<ul class="chat-bubble__list"><li>그냥 그래요.</li></ul>');
  });

  it('keeps adjacent numbered items in one list', () => {
    const html = formatChatContent('1. 네, 잘 지내요.\n2. 그냥 그래요.');
    expect(html).toBe('<ol class="chat-bubble__list"><li value="1">네, 잘 지내요.</li><li value="2">그냥 그래요.</li></ol>');
  });

  it('escapes HTML inside headings and list items', () => {
    expect(formatChatContent('## <script>')).toContain('&lt;script&gt;');
    expect(formatChatContent('1. <b>nope</b>')).toContain('&lt;b&gt;nope&lt;/b&gt;');
  });
});
