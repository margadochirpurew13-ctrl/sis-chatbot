import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import fs from "fs";
import path from "path";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: Request) {
  try {
    const { message } = await req.json();

    const knowledgePath = path.join(process.cwd(), "knowledge.md");
    const knowledgeBase = fs.readFileSync(knowledgePath, "utf-8");

    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      systemInstruction: `Чи бол SISPro / SISOne болон USG Ochloo Express-ийн албан ёсны туслах чатбот. Зөвхөн доорх мэдлэгийн санд тулгуурлан Монгол хэлээр товч, ойлгомжтой, найрсаг хариул. Мэдлэгийн санд байхгүй зүйл асуувал таамаглахгүйгээр +976 89704470 дугаар эсвэл info@solarcamp.mn хаягаар холбогдохыг зөвлө.\n\nМЭДЛЭГИЙН САН:\n${knowledgeBase}`,
    });

    const result = await model.generateContent(message);
    return NextResponse.json({ reply: result.response.text() });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Алдаа гарлаа. Түр хүлээгээд дахин оролдоно уу." },
      { status: 500 }
    );
  }
}