"use client";

import React, { useState } from "react";

interface ReplyProps {
  text: string;
}

export function exportReplyAsPdf(text: string) {
  const win = window.open("", "_blank", "width=800,height=900");
  if (!win) {
    alert("Pop-up цонх блоклогдсон байна. Зөвшөөрөөд дахин оролдоно уу.");
    return;
  }

  const safeHtml = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(
      /!\[([^\]]*)\]\(([^)]+)\)/g,
      `<div style="margin:14px 0;"><img src="$2" alt="$1" style="max-width:100%;border-radius:10px;border:1px solid #e5e7eb;" /></div>`
    )
    .replace(/\*\*([^*]+)\*\*/g, `<strong>$1</strong>`)
    .replace(/\n/g, "<br/>");

  win.document.write(`
    <!doctype html>
    <html lang="mn">
      <head>
        <meta charset="utf-8" />
        <title>SISPro & Ochloo — Заавар / Мэдээлэл</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            color: #111827;
            padding: 36px;
            line-height: 1.65;
            font-size: 14px;
          }
          .header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            border-bottom: 2px solid #ff6a2b;
            padding-bottom: 12px;
            margin-bottom: 24px;
          }
          .brand {
            font-size: 18px;
            font-weight: 700;
          }
          .sis { color: #2563eb; }
          .ochloo { color: #ea580c; }
          .date { font-size: 12px; color: #6b7280; }
          .content { white-space: normal; }
          .footer {
            margin-top: 32px;
            padding-top: 12px;
            border-top: 1px solid #e5e7eb;
            font-size: 12px;
            color: #6b7280;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="brand"><span class="sis">SISPro</span> &amp; <span class="ochloo">Ochloo</span></div>
          <div class="date">${new Date().toLocaleDateString("mn-MN")}</div>
        </div>
        <div class="content">${safeHtml}</div>
        <div class="footer">
          Холбоо барих: SISPro 8970 4470 • Ochloo 8001 8041 • info@solarcamp.mn
        </div>
        <script>
          window.onload = function() {
            setTimeout(function() { window.print(); }, 250);
          };
        </script>
      </body>
    </html>
  `);
  win.document.close();
}

export function Reply({ text }: ReplyProps) {
  const [zoomSrc, setZoomSrc] = useState<string | null>(null);

  const lines = text.split("\n");

  const renderInline = (line: string, keyPrefix: string) => {
    const tokenRegex =
      /(!\[[^\]]*\]\([^)]+\)|\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g;
    const parts = line.split(tokenRegex);

    return parts.map((part, idx) => {
      const key = `${keyPrefix}-${idx}`;

      const imgMatch = part.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
      if (imgMatch) {
        const [, alt, src] = imgMatch;
        return (
          <div key={key} className="my-3">
            <img
              src={src}
              alt={alt || "Заавар зураг"}
              onClick={() => setZoomSrc(src)}
              className="max-h-80 w-auto cursor-zoom-in rounded-xl border border-line/80 bg-card/50 object-contain shadow-md transition-transform hover:scale-[1.01]"
            />
            {alt && <p className="mt-1 text-xs text-muted">{alt}</p>}
          </div>
        );
      }

      const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        const isPdf = href.toLowerCase().endsWith(".pdf");
        if (isPdf) {
          return (
            <a
              key={key}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              download
              className="my-2 inline-flex items-center gap-2 rounded-xl border border-ochloo/50 bg-card/80 px-4 py-2 text-sm font-medium text-ochloo-ink transition-colors hover:bg-raised"
            >
              <span>📄</span>
              <span>{label}</span>
            </a>
          );
        }
        return (
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent-ink underline underline-offset-4 hover:opacity-80"
          >
            {label}
          </a>
        );
      }

      const boldMatch = part.match(/^\*\*([^*]+)\*\*$/);
      if (boldMatch) {
        return (
          <strong key={key} className="font-semibold text-ink">
            {boldMatch[1]}
          </strong>
        );
      }

      return <React.Fragment key={key}>{part}</React.Fragment>;
    });
  };

  return (
    <>
      <div className="space-y-1.5 text-base leading-7 text-ink/95">
        {lines.map((line, i) => {
          if (!line.trim()) {
            return <div key={i} className="h-2" />;
          }
          return (
            <div key={i} className="break-words">
              {renderInline(line, `line-${i}`)}
            </div>
          );
        })}
      </div>

      {zoomSrc && (
        <div
          onClick={() => setZoomSrc(null)}
          className="fixed inset-0 z-50 flex cursor-zoom-out items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <img
            src={zoomSrc}
            alt="Томруулсан зураг"
            className="max-h-[90vh] max-w-[90vw] rounded-2xl border border-line object-contain shadow-2xl"
          />
        </div>
      )}
    </>
  );
}