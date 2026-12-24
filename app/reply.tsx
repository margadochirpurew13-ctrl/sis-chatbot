import type { ReactNode } from "react";

// Загварын хариултад гардаг Markdown-ы хэсэг: **тод**, жагсаалт, гарчиг, холбоос, утас, имэйл.
const INLINE =
  /\*\*(.+?)\*\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s)*]+[^\s)*.,;:!?])|([\w.+-]+@[\w-]+(?:\.[\w-]+)+)|(\+976[ -]?\d{4}[ -]?\d{4})/g;

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    last = m.index + m[0].length;
    const [, bold, label, href, url, email, phone] = m;
    if (bold) {
      out.push(
        <strong key={m.index} className="font-semibold">
          {inline(bold)}
        </strong>
      );
      continue;
    }
    const target =
      href ?? url ?? (email ? `mailto:${email}` : `tel:${phone.replace(/[ -]/g, "")}`);
    const external = Boolean(href ?? url);
    out.push(
      <a
        key={m.index}
        href={target}
        {...(external && { target: "_blank", rel: "noopener noreferrer" })}
        className="text-accent-ink underline decoration-accent-ink/30 underline-offset-4 transition-colors hover:decoration-accent-ink"
      >
        {label ?? url ?? email ?? phone}
      </a>
    );
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function Reply({ text }: { text: string }) {
  return (
    <div className="text-base leading-7 tabular-nums break-words">
      {text.split("\n").map((raw, i) => {
        const line = raw.trim();
        if (!line) return <div key={i} className="h-3" />;

        const heading = line.match(/^#{1,6}\s+(.+)$/);
        if (heading) {
          return (
            <p key={i} className="font-semibold">
              {inline(heading[1])}
            </p>
          );
        }

        const item = line.match(/^([*\-•]|\d+[.)])\s+(.+)$/);
        if (item) {
          const nested = /^\s{2,}/.test(raw);
          const ordered = /\d/.test(item[1]);
          return (
            <div key={i} className={`flex gap-3 py-0.5 ${nested ? "pl-6" : ""}`}>
              <span aria-hidden={!ordered} className="shrink-0 text-muted">
                {ordered ? item[1] : "–"}
              </span>
              <span className="min-w-0">{inline(item[2])}</span>
            </div>
          );
        }

        return <p key={i}>{inline(line)}</p>;
      })}
    </div>
  );
}
