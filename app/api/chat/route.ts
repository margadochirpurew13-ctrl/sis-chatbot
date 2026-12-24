import { NextResponse } from "next/server";
import { GoogleGenerativeAI, Content } from "@google/generative-ai";
import fs from "fs";
import path from "path";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

interface IncomingMessage {
  role: "user" | "bot" | "assistant" | "model";
  text?: string;
  content?: string;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const incomingMessages: IncomingMessage[] = Array.isArray(body.messages)
      ? body.messages
      : [];
    const singleMessage =
      typeof body.message === "string" ? body.message.trim() : "";

    const knowledgePath = path.join(process.cwd(), "knowledge.md");
    const knowledgeBase = fs.readFileSync(knowledgePath, "utf-8");

    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      systemInstruction: `Чи бол SISPro / SISOne болон USG Ochloo Express-ийн албан ёсны туслах чатбот. Монгол хэлээр товч, ойлгомжтой, найрсаг хариул.

ДҮРЭМ:
1. SISPro, SISOne, AI Chatbot, багцын үнэ, гэрээ, нэмэлт үйлчилгээ, хүргэлтийн үнэ/хуваарь зэрэг бизнесийн мэдээллийг ЗӨВХӨН доорх мэдлэгийн санд тулгуурлан хариул. Мэдлэгийн санд байхгүй бизнесийн мэдээлэл, үнэ, гэрээний нөхцөл асуувал таамаглахгүйгээр +976 89704470 дугаар эсвэл info@solarcamp.mn хаягаар холбогдохыг зөвлө.
2. Энгийн мэндчилгээ, талархал, бага зэргийн тоо бодох (жишээ нь үнэ тооцоолох, 1+23 гэх мэт) эсвэл өдөр тутмын ерөнхий асуултанд найрсгаар шууд хариул.
3. Хэрэглэгч энэ ярианд өөрийн нэр эсвэл өөр хувийн мэдээлэл хэлсэн бол түүнийг нь заавал санаж, асуухад нь зөв хариул.

МЭДЛЭГИЙН САН:
${knowledgeBase}`,
    });

    // Бүтэн ярианы түүх ирээгүй бол хуучин шигээ ганц мессежээр хариулна
    if (incomingMessages.length === 0) {
      if (!singleMessage) {
        return NextResponse.json(
          { error: "Мессеж хоосон байна." },
          { status: 400 }
        );
      }
      const result = await model.generateContent(singleMessage);
      return NextResponse.json({ reply: result.response.text() });
    }

    // Хамгийн сүүлийн хэрэглэгчийн мессежийг салгаж аваад, үлдсэнийг нь history болгоно
    const lastMessage = incomingMessages[incomingMessages.length - 1];
    const latestText = (lastMessage.text ?? lastMessage.content ?? "").trim();

    if (!latestText) {
      return NextResponse.json(
        { error: "Мессеж хоосон байна." },
        { status: 400 }
      );
    }

    const mapped: Content[] = incomingMessages
      .slice(0, -1)
      .map((m) => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: (m.text ?? m.content ?? "").trim() }],
      }))
      .filter((m) => m.parts[0].text.length > 0);

    // Gemini API нь history заавал "user" ролоор эхлэхийг шаарддаг тул эхний bot мэндчилгээг алгасна
    const firstUserIndex = mapped.findIndex((m) => m.role === "user");
    const sliced = firstUserIndex === -1 ? [] : mapped.slice(firstUserIndex);

    // Дараалсан ижил ролуудыг нэгтгэж Gemini-ийн алдаанаас сэргийлнэ
    const history: Content[] = [];
    for (const msg of sliced) {
      const prev = history[history.length - 1];
      if (prev && prev.role === msg.role) {
        prev.parts.push({ text: msg.parts[0].text });
      } else {
        history.push(msg);
      }
    }

    // Сүүлийн history мессеж "user" бол хасна (latestText бас "user" тул давхцахаас сэргийлнэ)
    if (history.length > 0 && history[history.length - 1].role === "user") {
      history.pop();
    }

    const chat = model.startChat({ history });
    const result = await chat.sendMessage(latestText);

    return NextResponse.json({ reply: result.response.text() });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Алдаа гарлаа. Түр хүлээгээд дахин оролдоно уу." },
      { status: 500 }
    );
  }
}
