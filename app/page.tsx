"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type ReactNode,
} from "react";
import { motion } from "framer-motion";
import {
  contacts,
  deliveryPrice,
  deliveryStops,
  plans,
  questionGroups,
  quickQuestions,
} from "./content";
import { Reply, exportReplyAsPdf } from "./reply";

interface AttachedImage {
  data: string;
  mimeType: string;
  preview: string;
}

interface Message {
  role: "user" | "bot";
  text: string;
  image?: string;
  failed?: boolean;
  isNew?: boolean;
}

function Icon({ children, size = 18 }: { children: ReactNode; size?: number }) {
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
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
const ImageIcon = () => (
  <Icon>
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <polyline points="21 15 16 10 5 21" />
  </Icon>
);
const CloseIcon = () => (
  <Icon size={14}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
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
const CopyIcon = () => (
  <Icon size={14}>
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </Icon>
);
const CheckIcon = () => (
  <Icon size={14}>
    <polyline points="20 6 9 17 4 12" />
  </Icon>
);
const PdfIcon = () => (
  <Icon size={14}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
  </Icon>
);

function MascotAvatar({ thinking = false }: { thinking?: boolean }) {
  return (
    <motion.div
      animate={
        thinking
          ? { rotate: [-10, 10, -10], scale: [1, 1.08, 1] }
          : { y: [0, -2, 0] }
      }
      transition={
        thinking
          ? { duration: 1.0, repeat: Infinity, ease: "easeInOut" }
          : { duration: 3, repeat: Infinity, ease: "easeInOut" }
      }
      className="relative flex size-9 shrink-0 items-center justify-center rounded-full border border-ochloo/40 bg-[#162447]/80 p-0.5 shadow-sm shadow-ochloo/20"
    >
      <img
        src="/usg-mascot.png"
        alt="USG Туслах"
        className="h-full w-full object-contain"
      />
    </motion.div>
  );
}

function BotMessage({ text, isNew = false }: { text: string; isNew?: boolean }) {
  const [displayed, setDisplayed] = useState(isNew ? "" : text);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isNew) {
      setDisplayed(text);
      return;
    }
    let i = 0;
    const chunk = Math.max(2, Math.ceil(text.length / 80));
    const timer = setInterval(() => {
      i += chunk;
      if (i >= text.length) {
        setDisplayed(text);
        clearInterval(timer);
      } else {
        setDisplayed(text.slice(0, i));
      }
    }, 18);
    return () => clearInterval(timer);
  }, [text, isNew]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard зөвшөөрөлгүй үед алгасна
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="flex items-start gap-3"
    >
      <MascotAvatar />
      <div className="min-w-0 flex-1">
        <Reply text={displayed} />
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1.5 rounded-md border border-line/70 bg-card/50 px-2 py-1 text-xs text-muted transition-colors hover:bg-raised hover:text-ink"
          >
            {copied ? (
              <>
                <CheckIcon />
                Хуулагдлаа
              </>
            ) : (
              <>
                <CopyIcon />
                Хуулах
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => exportReplyAsPdf(text)}
            className="flex items-center gap-1.5 rounded-md border border-line/70 bg-card/50 px-2 py-1 text-xs text-muted transition-colors hover:bg-raised hover:text-ink"
          >
            <PdfIcon />
            PDF үүсгэх
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function Wordmark() {
  return (
    <div className="flex items-center gap-2.5">
      <MascotAvatar />
      <div>
        <p className="text-base font-semibold leading-5">
          <span className="text-accent-ink">SISPro</span> &{" "}
          <span className="text-ochloo-ink">Ochloo</span>
        </p>
        <p className="text-[12px] leading-4 text-muted">AI туслах, 24/7</p>
      </div>
    </div>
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
    <aside className="hidden w-72 shrink-0 flex-col overflow-y-auto border-r border-line/80 bg-page/70 p-4 backdrop-blur-md lg:flex">
      <div className="px-1 pt-1">
        <Wordmark />
      </div>

      <button
        type="button"
        onClick={onReset}
        disabled={!canReset}
        className="mt-6 flex h-10 shrink-0 items-center gap-2 rounded-lg border border-line bg-card/80 px-3 text-sm font-medium transition-colors hover:bg-raised disabled:text-muted disabled:hover:bg-card/80"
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
    <div className="my-auto py-8 sm:py-12">
      <div className="flex flex-col items-center text-center">
        <div className="relative mb-6">
          <div
            aria-hidden
            className="absolute inset-0 -z-10 scale-150 rounded-full bg-gradient-to-tr from-accent/30 via-ochloo/25 to-transparent blur-3xl"
          />
          <motion.img
            src="/usg-mascot.png"
            alt="USG Ochloo Туслах"
            animate={{ y: [0, -10, 0], rotate: [-1.5, 1.5, -1.5] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="size-36 object-contain drop-shadow-[0_16px_32px_rgba(255,106,43,0.3)] sm:size-44"
          />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mb-3 inline-flex items-center gap-2 rounded-full border border-line/80 bg-card/70 px-3.5 py-1 text-xs font-medium text-secondary backdrop-blur-sm"
        >
          <span className="size-2 rounded-full bg-ochloo" />
          Албан ёсны AI туслах • 24/7
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-5xl sm:leading-[1.15]"
        >
          <span className="text-accent-ink">SISPro</span> &{" "}
          <span className="text-ochloo-ink">Ochloo</span>
          <span className="mt-1 block text-ink">танд тусална</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mt-4 max-w-xl text-base leading-6 text-pretty text-secondary sm:text-lg"
        >
          Системийн багц, автомат мессенжер холболт болон Улаанбаатар хотын хүргэлтийн талаар хүссэнээ асуугаарай.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.16 }}
          className="mt-6 flex flex-wrap items-center justify-center gap-3"
        >
          <button
            type="button"
            onClick={() => onAsk("SISPro багцуудын үнэ, боломжуудыг харьцуулж өгөөч?")}
            className="rounded-xl bg-accent px-5 py-2.5 text-sm font-medium text-white shadow-md shadow-accent/20 transition-all hover:-translate-y-0.5 hover:bg-accent-hover"
          >
            Багцын үнэ харах
          </button>
          <button
            type="button"
            onClick={() => onAsk("Хүргэлтийн үнэ ба хуваарь?")}
            className="rounded-xl border border-ochloo/50 bg-card/80 px-5 py-2.5 text-sm font-medium text-ochloo-ink backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:bg-raised"
          >
            Хүргэлт шалгах
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.22 }}
          className="mt-8 grid w-full max-w-xl grid-cols-3 gap-3 border-y border-line/60 py-4 text-center"
        >
          <div>
            <p className="text-lg font-semibold text-ink tabular-nums sm:text-xl">30+</p>
            <p className="text-xs text-muted">Гэрээт харилцагч</p>
          </div>
          <div>
            <p className="text-lg font-semibold text-ink tabular-nums sm:text-xl">100+</p>
            <p className="text-xs text-muted">Жолооч</p>
          </div>
          <div>
            <p className="text-lg font-semibold text-ink tabular-nums sm:text-xl">{deliveryPrice}</p>
            <p className="text-xs text-muted">Хот дотор хүргэлт</p>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.26 }}
        className="mt-8 grid gap-4 md:grid-cols-2"
      >
        <motion.section
          whileHover={{ y: -3 }}
          transition={{ type: "spring", stiffness: 300, damping: 24 }}
          className="flex flex-col rounded-2xl border border-line bg-card/75 p-2 backdrop-blur-sm transition-colors hover:border-accent/50"
        >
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
        </motion.section>

        <motion.button
          whileHover={{ y: -3 }}
          transition={{ type: "spring", stiffness: 300, damping: 24 }}
          type="button"
          onClick={() => onAsk("Хүргэлтийн үнэ ба хуваарь?")}
          className="rounded-2xl border border-line bg-card/75 p-5 text-left backdrop-blur-sm transition-colors hover:border-ochloo/60 hover:bg-raised/80"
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
        </motion.button>
      </motion.div>
    </div>
  );
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [image, setImage] = useState<AttachedImage | null>(null);
  const [loading, setLoading] = useState(false);
  const lastQuestionRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const conversation = useRef(0);

  const started = messages.length > 0;
  const lastQuestion = messages.findLastIndex((m) => m.role === "user");

  useEffect(() => {
    lastQuestionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [messages, loading]);

  const readImageFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    if (file.size > 5 * 1024 * 1024) {
      alert("Зургийн хэмжээ 5MB-аас бага байх ёстой.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result === "string") {
        const [, base64] = result.split(",");
        if (base64) {
          setImage({
            data: base64,
            mimeType: file.type,
            preview: result,
          });
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) readImageFile(file);
    e.target.value = "";
  };

  const handlePaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          readImageFile(file);
          break;
        }
      }
    }
  };

  const requestReply = async (
    text: string,
    prevMessages: Message[],
    attached?: AttachedImage | null
  ) => {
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
        body: JSON.stringify({
          message: text,
          history,
          image: attached
            ? { data: attached.data, mimeType: attached.mimeType }
            : null,
        }),
      });
      const data = await res.json();
      reply = data.reply
        ? { role: "bot", text: data.reply, isNew: true }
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

  const ask = (value: string, attached?: AttachedImage | null) => {
    const text = value.trim();
    if ((!text && !attached) || loading) return;
    const prevMessages = messages;
    setMessages((prev) => [
      ...prev,
      { role: "user", text, image: attached?.preview },
    ]);
    requestReply(text, prevMessages, attached);
  };

  const submit = () => {
    if ((!input.trim() && !image) || loading) return;
    const currentImage = image;
    setImage(null);
    ask(input, currentImage);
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
    setImage(null);
    setLoading(false);
    inputRef.current?.focus();
  };

  return (
    <div className="flex h-dvh">
      <Sidebar disabled={loading} canReset={started} onAsk={ask} onReset={reset} />

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-2 border-b border-line/80 bg-page/70 px-4 py-2 backdrop-blur-md lg:hidden">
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
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    ref={i === lastQuestion ? lastQuestionRef : undefined}
                    className="flex scroll-mt-6 flex-col items-end gap-2"
                  >
                    {m.image && (
                      <img
                        src={m.image}
                        alt="Илгээсэн зураг"
                        className="max-h-64 max-w-[75%] rounded-2xl border border-line/80 object-contain shadow-md"
                      />
                    )}
                    {m.text && (
                      <p className="max-w-[85%] rounded-2xl bg-accent-soft px-4 py-2.5 text-base leading-6 break-words whitespace-pre-wrap">
                        {m.text}
                      </p>
                    )}
                  </motion.div>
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
                  <BotMessage key={i} text={m.text} isNew={m.isNew} />
                )
              )}
              {loading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-3 text-base leading-7 text-muted"
                >
                  <MascotAvatar thinking />
                  <span aria-hidden className="thinking flex gap-1">
                    <span className="size-1.5 rounded-full bg-ochloo" />
                    <span className="size-1.5 rounded-full bg-ochloo" />
                    <span className="size-1.5 rounded-full bg-ochloo" />
                  </span>
                  Хариу бэлдэж байна
                </motion.div>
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
                  className="h-10 shrink-0 rounded-lg border border-line bg-card/75 px-3 text-sm text-secondary backdrop-blur-sm transition-colors hover:bg-raised disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {image && (
            <div className="mb-2 flex items-center gap-3">
              <div className="relative inline-block">
                <img
                  src={image.preview}
                  alt="Сонгосон зураг"
                  className="h-20 w-20 rounded-xl border border-line object-cover shadow-md"
                />
                <button
                  type="button"
                  onClick={() => setImage(null)}
                  aria-label="Зураг устгах"
                  className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full border border-line bg-card text-ink shadow hover:bg-raised"
                >
                  <CloseIcon />
                </button>
              </div>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
            className="flex items-end gap-2 rounded-2xl border border-line/80 bg-card/75 p-2 shadow-lg shadow-black/20 backdrop-blur-md transition-colors focus-within:border-ochloo/80"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={loading}
              onClick={() => fileInputRef.current?.click()}
              aria-label="Зураг хавсаргах"
              className="grid size-11 shrink-0 place-items-center rounded-lg text-secondary transition-colors hover:bg-raised hover:text-ink disabled:opacity-50"
            >
              <ImageIcon />
            </button>
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onPaste={handlePaste}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  submit();
                }
              }}
              aria-label="Асуулт"
              placeholder="Асуултаа бичнэ үү эсвэл зураг оруулна уу"
              className="field-sizing-content max-h-40 min-h-11 min-w-0 flex-1 resize-none bg-transparent px-3 py-2.5 text-base leading-6 outline-none placeholder:text-muted"
            />
            <button
              type="submit"
              disabled={loading || (!input.trim() && !image)}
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