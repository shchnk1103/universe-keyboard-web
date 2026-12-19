import type { ComponentPropsWithoutRef, ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

/**
 * T3.4: 隐私政策 / 更新日志的 Markdown 自带 `#` 标题，直接渲染会与页面已有的 <h1> 重复。
 * 这里把 Markdown 标题整体降一级（h1→h2、h2→h3、h3→h4），视觉样式由 `.prose-site` 对应层级承接。
 */
// Markdown 标题没有 h5/h6，所以这里映射完整；`node` 是 react-markdown 传入的 AST，
// 不能透传给 DOM，统一剥掉后再展开其余属性。
type HeadingProps = ComponentPropsWithoutRef<"h2"> & {
  node?: unknown;
  children?: ReactNode;
};

function stripNode({ node, ...rest }: HeadingProps) {
  void node;
  return rest;
}

const headingComponents: Components = {
  h1: (props) => <h2 {...stripNode(props as HeadingProps)} />,
  h2: (props) => <h3 {...stripNode(props as HeadingProps)} />,
  h3: (props) => <h4 {...stripNode(props as HeadingProps)} />,
  h4: (props) => <h5 {...stripNode(props as HeadingProps)} />,
};

export function MarkdownBody({ markdown }: { markdown: string }) {
  return (
    <div className="prose-site">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={headingComponents}>
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
