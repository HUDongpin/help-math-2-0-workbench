'use client';

import ReactMarkdown from 'react-markdown';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';

type MarkdownNode = {
  type: string;
  value?: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: MarkdownNode[];
};

const nodeText = (node: MarkdownNode): string =>
  node.value ?? (node.children ?? []).map(nodeText).join('');

const element = (tagName: string, children: MarkdownNode[], className?: string): MarkdownNode =>
  ({type: 'element', tagName, properties: className ? {className: [className]} : {}, children});

/**
 * Put the question that closes a reply in its own labelled box. Any sentence
 * before it stays in the reply, and a reply that asks nothing is unchanged.
 */
function rehypeYourTurn({label}: {label?: string} = {}) {
  return (tree: MarkdownNode) => {
    if (!label || !tree.children) return;
    const index = tree.children.findLastIndex((node) => node.type === 'element');
    const last = tree.children[index];
    if (last?.tagName !== 'p' || !last.children ||
      !/\?["'”’»)\s\p{Extended_Pictographic}\uFE0F]*$/u.test(nodeText(last))) return;

    const before: MarkdownNode[] = [];
    let question = last.children;
    for (let at = question.length - 1; at >= 0; at -= 1) {
      const {type, value} = question[at];
      const end = type === 'text' && value
        ? [...value.matchAll(/[.!…]["”’»)]*\s+(?=\S|$)/gu)].at(-1)
        : undefined;
      if (!end || value === undefined) continue;
      const cut = end.index + end[0].length;
      // Spaces after the question mark do not start another sentence.
      if (!question.slice(at + 1).length && !value.slice(cut).trim()) continue;
      before.push(...question.slice(0, at), {type, value: value.slice(0, cut).trimEnd()});
      question = [{type, value: value.slice(cut)}, ...question.slice(at + 1)];
      break;
    }
    tree.children.splice(index, 1,
      ...(before.length ? [element('p', before)] : []),
      element('div', [
        element('strong', [{type: 'text', value: label}]),
        element('p', question),
      ], 'lesson-shell2__nova-your-turn'));
  };
}

/**
 * Render provider-authored learning text without ever enabling provider HTML.
 * Links are left as readable text and images are discarded so a model reply
 * cannot create an external request or an unexpected navigation surface.
 */
export function NovaMarkdown({text, yourTurn}: {
  text: string;
  /** The label for the closing question. Without it, the reply has no box. */
  yourTurn?: string;
}) {
  // remark-math intentionally treats a one-line `$$formula$$` as inline math.
  // Luna sometimes returns that compact spelling even when it intends a
  // display equation, so normalize only whole-line pairs before parsing.
  const normalizedText = text.replace(
    /^(\s*)\$\$([^\n]+)\$\$\s*$/gmu,
    (_match, indentation: string, formula: string) =>
      `${indentation}$$\n${formula}\n${indentation}$$`,
  );

  return <div className="lesson-shell2__nova-markdown">
    <ReactMarkdown
      components={{
        a: ({children}) => <span>{children}</span>,
        img: () => null,
        // The chat hides list markers, and Safari then stops announcing a list.
        ol: ({children, start}) => <ol role="list" start={start}>{children}</ol>,
      }}
      rehypePlugins={[[rehypeYourTurn, {label: yourTurn}], [rehypeKatex, {
        strict: false,
        throwOnError: false,
        trust: false,
      }]]}
      remarkPlugins={[remarkMath]}
      skipHtml
    >
      {normalizedText}
    </ReactMarkdown>
  </div>;
}
