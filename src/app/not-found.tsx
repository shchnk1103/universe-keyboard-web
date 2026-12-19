import Link from "next/link";

// 静态导出时该文件生成 404.html，直接由 Caddy 作为错误页返回，不经过 [locale] 布局。
// 所以这里自行输出 html/body、标题、双语文案和可见的键盘焦点样式。
export default function NotFound() {
  return (
    <html lang="zh-CN">
      <head>
        <title>404 · Universe Keyboard</title>
        <meta name="robots" content="noindex" />
        <style>{`
          html, body { margin: 0; }
          body {
            min-height: 100vh;
            display: grid;
            place-items: center;
            font-family: system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif;
            background: #08090a;
            color: #f7f8f8;
          }
          a { color: #7170ff; }
          a:focus-visible {
            outline: 2px solid #7170ff;
            outline-offset: 4px;
            border-radius: 4px;
          }
        `}</style>
      </head>
      <body>
        <main style={{ textAlign: "center", padding: "24px" }}>
          <p style={{ fontSize: 14, opacity: 0.6 }}>404</p>
          <h1 style={{ fontSize: 20, fontWeight: 500, marginTop: 8 }}>
            页面不存在 / Page not found
          </h1>
          <p style={{ marginTop: 16, display: "flex", gap: 16, justifyContent: "center" }}>
            <Link href="/zh/">返回中文首页</Link>
            <Link href="/en/" lang="en">
              English home
            </Link>
          </p>
        </main>
      </body>
    </html>
  );
}
