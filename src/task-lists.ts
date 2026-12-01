import type MarkdownIt from 'markdown-it';

type Token = MarkdownIt.Token;

const TASK_PATTERN = /^\[([ xX])\][ \t]/;

function isTaskItem(tokens: Token[], index: number): boolean {
  return (
    tokens[index].type === 'inline' &&
    tokens[index - 1]?.type === 'paragraph_open' &&
    tokens[index - 2]?.type === 'list_item_open' &&
    TASK_PATTERN.test(tokens[index].content)
  );
}

function convertTaskItem(state: MarkdownIt.StateCore, index: number): void {
  const inline = state.tokens[index];
  const firstText = inline.children?.[0];
  if (!firstText || firstText.type !== 'text') {
    return;
  }
  const match = TASK_PATTERN.exec(firstText.content);
  if (!match) {
    return;
  }
  const checked = match[1] !== ' ';

  firstText.content = firstText.content.slice(match[0].length - 1);

  const checkbox = new state.Token('html_inline', '', 0);
  checkbox.content = `<input class="task-list-item-checkbox" type="checkbox" disabled${
    checked ? ' checked' : ''
  }>`;
  inline.children?.unshift(checkbox);

  state.tokens[index - 2].attrJoin('class', 'task-list-item');
}

/**
 * GitHub-style task lists: `- [ ] todo` and `- [x] done`.
 * The checkbox is emitted by the renderer, so it also works when raw HTML
 * from the source is disabled.
 */
export function taskLists(md: MarkdownIt.MarkdownIt): void {
  md.core.ruler.push('task_lists', (state) => {
    for (let index = 2; index < state.tokens.length; index++) {
      if (isTaskItem(state.tokens, index)) {
        convertTaskItem(state, index);
      }
    }
  });
}
