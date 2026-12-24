import { NextResponse } from "next/server";
import { GoogleGenerativeAI, Content } from "@google/generative-ai";
import fs from "fs";
import path from "path";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

interface HistoryItem {
  role: "user" | "assistant" | "bot" | "model";
  content?: string;
  text?: string;
}

interface ImagePayload {
  data?: string;
  mimeType?: string;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const image: ImagePayload | null =
      body.image &&
      typeof body.image.data === "string" &&
      typeof body.image.mimeType === "string"
        ? body.image
        : null;
    const historyInput: HistoryItem[] = Array.isArray(body.history)
      ? body.history
      : [];

    if (!message && !image) {
      return NextResponse.json(
        { error: "Мессеж эсвэл зураг хоосон байна." },
        { status: 400 }
      );
    }

    const knowledgePath = path.join(process.cwd(), "knowledge.md");
    const knowledgeBase = fs.readFileSync(knowledgePath, "utf-8");

    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      systemInstruction: `Чи бол SISPro / SISOne болон USG Ochloo Express-ийн албан ёсны туслах чатбот. Монгол хэлээр товч, ойлгомжтой, найрсаг хариул.

ДҮРЭМ:
1. SISPro, SISOne, AI Chatbot ("Автомат мессенжер холболт" — 165,000₮/сар), багцын үнэ, гэрээ, нэмэлт үйлчилгээ, хүргэлтийн үнэ/хуваарь зэрэг бизнесийн мэдээллийг ЗӨВХӨН доорх мэдлэгийн санд тулгуурлан хариул. Мэдлэгийн санд байхгүй бизнесийн мэдээлэл, үнэ, гэрээний нөхцөл асуувал таамаглахгүйгээр +976 89704470 дугаар эсвэл info@solarcamp.mn хаягаар холбогдохыг зөвлө.
2. Мэдлэгийн сан дотор зураг ![Тайлбар](/guides/...) эсвэл PDF [Нэр](/guides/...pdf) холбоос байвал хариултдаа яг тэр хэвээр нь оруулж өг.
3. Хэрэв хэрэглэгч зураг (screenshot, алдааны зураг, баримт гэх мэт) явуулбал зургийг анхааралтай уншиж, тайлбарлаж, асуудлыг нь шийдэхэд туслаарай.
4. Энгийн мэндчилгээ, талархал, бага зэргийн тоо бодох эсвэл өдөр тутмын ерөнхий асуултанд найрсгаар шууд хариул.
5. Хэрэглэгч энэ ярианд бичсэн бүх текстийг заавал санаж, дараагийн асуултанд нь уялдуулж хариул.

МЭДЛЭГИЙН САН:
${knowledgeBase}`,
    });

    const past: Content[] = historyInput
      .filter(
        (m) =>
          ["user", "assistant", "bot", "model"].includes(m?.role) &&
          typeof (m.content ?? m.text) === "string"
      )
      .slice(-20)
      .map((m) => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: (m.content ?? m.text ?? "").trim().slice(0, 4000) }],
      }))
      .filter((m) => (m.parts[0]?.text ?? "").length > 0);

    const firstUserIndex = past.findIndex((m) => m.role === "user");
    const sliced = firstUserIndex === -1 ? [] : past.slice(firstUserIndex);

    const history: Content[] = [];
    for (const msg of sliced) {
      const prev = history[history.length - 1];
      const text = msg.parts[0]?.text ?? "";
      if (prev && prev.role === msg.role) {
        prev.parts.push({ text });
      } else {
        history.push({ role: msg.role, parts: [{ text }] });
      }
    }

    if (history.length > 0 && history[history.length - 1].role === "user") {
      history.pop();
    }

    const chat = model.startChat({ history });

    const parts: Array<
      string | { inlineData: { data: string; mimeType: string } }
    > = [];
    if (image?.data && image?.mimeType) {
      parts.push({
        inlineData: {
          data: image.data,
          mimeType: image.mimeType,
        },
      });
    }
    parts.push(message || "Энэ зургийг уншаад, надад тайлбарлаж туслаач.");

    const result = await chat.sendMessage(parts);

    return NextResponse.json({ reply: result.response.text() });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Алдаа гарлаа. Түр хүлээгээд дахин оролдоно уу." },
      { status: 500 }
    );
  }
}