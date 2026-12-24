"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  contacts,
  deliveryPrice,
  deliveryStops,
  plans,
  questionGroups,
  quickQuestions,
} from "./content";
import { Reply } from "./reply";

interface Message {
  role: "user" | "bot";
  text: string;
  failed?: boolean;
}

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      {children}
    </svg>
  );
}

const SendIcon = () => (
  <Icon>
    <path d="M12 19V5M5 12l7-7 7 7" />
  </Icon>
);
const NewChatIcon = () => (
  <Icon>
    <path d="M12 5v14M5 12h14" />
  </Icon>
);
const PhoneIcon = () => (
  <Icon>
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
  </Icon>
);

function Wordmark() {
  return (
    <>
      <p className="text-base font-semibold leading-6">
        <span className="text-accent-ink">SISPro</span> &{" "}
        <span className="text-ochloo-ink">Ochloo</span> Туслах
      </p>
      <p className="text-[13px] leading-5 text-muted">AI туслах, 24/7</p>
    </>
  );
}

function Sidebar({
  disabled,
  canReset,
  onAsk,
  onReset,
}: {
  disabled: boolean;
  canReset: boolean;
  onAsk: (q: string) => void;
  onReset: () => void;
}) {
  return (
    <aside className="hidden w-72 shrink-0 flex-col overflow-y-auto border-r border-line p-4 lg:flex">
      <div className="px-2 pt-1">
        <Wordmark />
      </div>

      <button
        type="button"
        onClick={onReset}
        disabled={!canReset}
        className="mt-6 flex h-10 shrink-0 items-center gap-2 rounded-lg border border-line bg-card px-3 text-sm font-medium transition-colors hover:bg-raised disabled:text-muted disabled:hover:bg-card"
      >
        <NewChatIcon />
        Шинэ яриа
      </button>

      <nav aria-label="Түгээмэл асуулт">
        {questionGroups.map((group) => (
          <section key={group.title} className="mt-6">
            <h2 className="flex items-center gap-2 px-2 pb-2 text-[13px] leading-5 text-muted">
              <span
                aria-hidden
                className={`size-2 rounded-full ${group.brand === "sis" ? "bg-accent" : "bg-ochloo"}`}
              />
              {group.title}
            </h2>
            <ul className="space-y-0.5">
              {group.questions.map((q) => (
                <li key={q}>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onAsk(q)}
                    className="w-full rounded-lg px-2 py-2 text-left text-sm leading-5 text-secondary transition-colors hover:bg-raised hover:text-ink disabled:opacity-50"
                  >
                    {q}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>

      <section className="mt-auto px-2 pt-8">
        <h2 className="pb-2 text-[13px] leading-5 text-muted">Хүнтэй ярих</h2>
        <ul className="space-y-2 text-sm leading-5">
          {contacts.map((c) => (
            <li key={c.name} className="flex items-baseline justify-between gap-3">
              <span className="text-secondary">
                {c.name}
                {c.note && <span className="block text-[13px] text-muted">{c.note}</span>}
              </span>
              <a href={c.href} className="font-medium tabular-nums hover:underline">
                {c.phone}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
}

function StartScreen({ onAsk }: { onAsk: (q: string) => void }) {
  return (
    <div className="my-auto py-8">
      <h1 className="text-[28px] font-medium leading-9 text-balance sm:text-[32px] sm:leading-10">
        Багц, хүргэлтийн талаар юу мэдмээр байна?
      </h1>
      <p className="mt-2 text-base leading-6 text-pretty text-secondary">
        Сайн байна уу. SISPro, SISOne болон USG Ochloo Express-ийн талаар асуугаарай.
      </p>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <section className="flex flex-col rounded-2xl border border-line bg-card p-2">
          <header className="flex h-10 items-center justify-between gap-3 px-3 pt-3">
            <h2 className="font-medium text-accent-ink">SISPro багц</h2>
            <p className="text-[13px] text-muted">сард, НӨАТ-гүй</p>
          </header>
          <ul className="flex flex-1 flex-col">
            {plans.map((p) => (
              <li key={p.name} className="flex flex-1">
                <button
                  type="button"
                  onClick={() => onAsk(`${p.name} багцын үнэ, боломжууд юу вэ?`)}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-3 text-left transition-colors hover:bg-raised"
                >
                  <span>
                    <span className="block font-medium leading-6">{p.name}</span>
                    <span className="block text-[13px] leading-5 text-muted">{p.audience}</span>
                  </span>
                  <span className="text-lg font-medium whitespace-nowrap tabular-nums">
                    {p.price}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <button
          type="button"
          onClick={() => onAsk("Хүргэлтийн үнэ ба хуваарь?")}
          className="rounded-2xl border border-line bg-card p-5 text-left transition-colors hover:bg-raised"
        >
          <span className="flex h-7 items-center justify-between gap-3">
            <span className="font-medium text-ochloo-ink">Ochloo хүргэлт</span>
            <span className="text-[13px] text-muted">
              УБ хотод{" "}
              <span className="text-lg font-medium text-ink tabular-nums">{deliveryPrice}</span>
            </span>
          </span>
          <span className="mt-4 block">
            {deliveryStops.map((stop, i) => {
              const last = i === deliveryStops.length - 1;
              return (
                <span key={stop.time} className="relative flex gap-4 pb-4 last:pb-0">
                  {!last && (
                    <span
                      aria-hidden
                      className="absolute top-3 -bottom-3 left-[5px] w-0.5 bg-ochloo"
                    />
                  )}
                  <span
                    aria-hidden
                    className={`relative mt-1 size-3 shrink-0 rounded-full border-2 border-ochloo ${last ? "bg-ochloo" : "bg-card"}`}
                  />
                  <span>
                    <span className="block text-[13px] leading-5 text-muted tabular-nums">
                      {i === 2 && "Маргааш "}
                      {stop.time}
                    </span>
                    <span className="block text-[15px] leading-5">{stop.label}</span>
                  </span>
                </span>
              );
            })}
          </span>
        </button>
      </div>
    </div>
  );
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const lastQuestionRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  // Яриаг шинээр эхлүүлэхэд өмнөх хүсэлтийн хариуг хаяна.
  const conversation = useRef(0);

  const started = messages.length > 0;
  const lastQuestion = messages.findLastIndex((m) => m.role === "user");

  useEffect(() => {
    lastQuestionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [messages, loading]);

  const requestReply = async (text: string, prevMessages: Message[]) => {
    const current = conversation.current;
    setLoading(true);

    const history = prevMessages
      .filter((m) => !m.failed)
      .slice(-20)
      .map((m) => ({
        role: m.role === "bot" ? "assistant" : "user",
        content: m.text,
      }));

    let reply: Message;
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history }),
      });
      const data = await res.json();
      reply = data.reply
        ? { role: "bot", text: data.reply }
        : { role: "bot", text: data.error || "Хариу авахад алдаа гарлаа.", failed: true };
    } catch {
      reply = {
        role: "bot",
        text: "Сүлжээний алдаа гарлаа. Холболтоо шалгаад дахин оролдоно уу.",
        failed: true,
      };
    }
    if (current !== conversation.current) return;
    setMessages((prev) => [...prev, reply]);
    setLoading(false);
  };

  const ask = (value: string) => {
    const text = value.trim();
    if (!text || loading) return;
    const prevMessages = messages;
    setMessages((prev) => [...prev, { role: "user", text }]);
    requestReply(text, prevMessages);
  };

  const submit = () => {
    if (!input.trim() || loading) return;
    ask(input);
    setInput("");
  };

  const retry = () => {
    if (loading || lastQuestion < 0) return;
    const { text } = messages[lastQuestion];
    const prevMessages = messages.slice(0, lastQuestion);
    setMessages((prev) => prev.slice(0, -1));
    requestReply(text, prevMessages);
  };

  const reset = () => {
    conversation.current += 1;
    setMessages([]);
    setInput("");
    setLoading(false);
    inputRef.current?.focus();
  };

  return (
    <div className="flex h-dvh">
      <Sidebar disabled={loading} canReset={started} onAsk={ask} onReset={reset} />

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-2 border-b border-line px-4 py-2 lg:hidden">
          <div className="min-w-0">
            <Wordmark />
          </div>
          <div className="flex">
            {started && (
              <button
                type="button"
                onClick={reset}
                aria-label="Шинэ яриа"
                className="grid size-11 place-items-center rounded-lg text-secondary transition-colors hover:bg-raised"
              >
                <NewChatIcon />
              </button>
            )}
            <a
              href={contacts[0].href}
              aria-label={`SISPro руу залгах, ${contacts[0].phone}`}
              className="grid size-11 place-items-center rounded-lg text-secondary transition-colors hover:bg-raised"
            >
              <PhoneIcon />
            </a>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col px-4 sm:px-6">
            {!started && <StartScreen onAsk={ask} />}

            <div role="log" aria-label="Яриа" className={started ? "space-y-6 py-6" : ""}>
              {messages.map((m, i) =>
                m.role === "user" ? (
                  <div
                    key={i}
                    ref={i === lastQuestion ? lastQuestionRef : undefined}
                    className="flex scroll-mt-6 justify-end"
                  >
                    <p className="max-w-[85%] rounded-2xl bg-accent-soft px-4 py-2.5 text-base leading-6 break-words whitespace-pre-wrap">
                      {m.text}
                    </p>
                  </div>
                ) : m.failed ? (
                  <div key={i} className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <p className="text-base leading-6 text-danger">{m.text}</p>
                    {i === messages.length - 1 && (
                      <button
                        type="button"
                        onClick={retry}
                        className="h-10 rounded-lg border border-line bg-card px-4 text-sm font-medium transition-colors hover:bg-raised"
                      >
                        Дахин оролдох
                      </button>
                    )}
                  </div>
                ) : (
                  <Reply key={i} text={m.text} />
                )
              )}
              {loading && (
                <p className="flex items-center gap-3 text-base leading-7 text-muted">
                  <span aria-hidden className="thinking flex gap-1">
                    <span className="size-1.5 rounded-full bg-current" />
                    <span className="size-1.5 rounded-full bg-current" />
                    <span className="size-1.5 rounded-full bg-current" />
                  </span>
                  Хариу бэлдэж байна
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-3xl px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
          {started && (
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:hidden">
              {quickQuestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={loading}
                  onClick={() => ask(q)}
                  className="h-10 shrink-0 rounded-lg border border-line bg-card px-3 text-sm text-secondary transition-colors hover:bg-raised disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
            className="flex items-end gap-2 rounded-2xl border border-line bg-card p-2 transition-colors focus-within:border-accent-ink"
          >
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  submit();
                }
              }}
              aria-label="Асуулт"
              placeholder="Асуултаа бичнэ үү"
              className="field-sizing-content max-h-40 min-h-11 min-w-0 flex-1 resize-none px-3 py-2.5 text-base leading-6 outline-none placeholder:text-muted"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Илгээх"
              className="grid size-11 shrink-0 place-items-center rounded-lg bg-accent text-white transition-colors hover:bg-accent-hover disabled:bg-raised disabled:text-muted"
            >
              <SendIcon />
            </button>
          </form>
          <p className="mt-2 text-center text-[13px] leading-5 text-balance text-muted">
            AI алдаж болно. Гэрээ, төлбөрөө{" "}
            <a href={contacts[0].href} className="whitespace-nowrap underline underline-offset-4">
              {contacts[0].phone}
            </a>{" "}
            дугаараас лавлаарай
          </p>
        </div>
      </main>
    </div>
  );
}
