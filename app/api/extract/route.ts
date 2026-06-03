import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

function getMimeType(filename: string, originalType: string): string {
  const ext = filename.split(".").pop()?.toLowerCase();
  const mimeMap: Record<string, string> = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    gif: "image/gif",
    webp: "image/webp",
    heic: "image/heic",
    heif: "image/heif",
  };
  return mimeMap[ext || ""] || originalType || "image/jpeg";
}

export async function POST(request: NextRequest) {
  try {
    const { image, fileName, fileType, text } = await request.json();

    if (!image && !text) {
      return NextResponse.json(
        { error: "Image data or text is required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error("GEMINI_API_KEY is not defined");
      return NextResponse.json(
        { error: "API configuration error on server" },
        { status: 500 }
      );
    }

    // 基準日時（現在の日付）を日本時間（JST = UTC+9）ベースで取得
    const now = new Date();
    const jstOffset = 9 * 60 * 60 * 1000;
    const jstDate = new Date(now.getTime() + jstOffset);
    const baseDateStr = jstDate.toISOString().split('T')[0]; // "YYYY-MM-DD"
    const weekdays = ["日", "月", "火", "水", "木", "金", "土"];
    const baseDayOfWeek = weekdays[jstDate.getUTCDay()];

    const systemPrompt = `あなたは画像またはテキストから予定情報を抽出するアシスタントです。
LINEのトーク画面、メール、チャットなどから予定に関する情報を抽出してください。

【重要：相対的な日付表現の解決】
画像やテキスト内の文面に「今日」「明日」「明後日」「昨日」「来週の水曜日」などの相対的な日時表現がある場合は、
以下の「基準日時」をもとにして具体的な日付（YYYY-MM-DD形式）を正確に計算・特定してください。

基準日時: ${baseDateStr} (${baseDayOfWeek}曜日)

例えば：
- 基準日時が 2026-05-28 のとき、「明日」は「2026-05-29」になります。
- 基準日時が 2026-05-28 のとき、「昨日」は「2026-05-27」になります。
- チャットのヘッダーやメッセージ送信時刻の表示（例: 「木曜日」「昨日 15:30」など）がある場合も、この基準日時から逆算して実際の日付を特定してください。
- 曜日の指定（例: 「今週の土曜」「来週の月曜」）がある場合も、基準日時のカレンダーをもとに正しい日付を特定してください。

【抽出ルール】
- やり取りの相手がわかる場合はgroupTitleに「{相手}と{活動}」の形式で入れてください（例：「太郎と遊ぶ」）
- 複数の予定が含まれる場合は必ず別々のeventsとして分けてください（例：ランチとショッピングは別）
- 相手がわからない場合はgroupTitleをeventのtitleと同じにしてください
- 予定が1件だけの場合もgroup形式で返してください

以下のJSON形式のみで返してください：

[
  {
    "groupTitle": "グループのタイトル（例：太郎と遊ぶ）",
    "persons": ["関係する人の名前"],
    "events": [
      {
        "title": "予定のタイトル（例：ラーメン）",
        "date": "YYYY-MM-DD",
        "startTime": "HH:MM（不明なら空文字）",
        "endTime": "HH:MM（不明なら空文字）",
        "location": "場所（不明なら空文字）",
        "memo": "メモ（不明なら空文字）"
      }
    ]
  }
]

JSONのみを返してください。説明文やマークダウンの\`\`\`は不要です。`;

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    let result;

    if (text) {
      // テキスト入力の処理
      result = await model.generateContent([systemPrompt, text]);
    } else {
      // 画像入力の処理
      // base64データのプレフィックス (e.g., "data:image/png;base64,") から mimeType と実際のデータを抽出
      const match = image.match(/^data:([^;]+);base64,(.+)$/);
      let originalType = "";
      let base64Data = image;

      if (match) {
        originalType = match[1];
        base64Data = match[2];
      }

      const mimeType = getMimeType(fileName || "", fileType || originalType);

      // サポートされているMIMEタイプを制限
      const supportedMimeTypes = ["image/jpeg", "image/png", "image/gif", "image/webp", "image/heic", "image/heif"];
      if (!supportedMimeTypes.includes(mimeType)) {
        return NextResponse.json(
          { error: "画像の読み込みに失敗しました。JPEGまたはPNG形式の画像をお試しください。" },
          { status: 400 }
        );
      }

      result = await model.generateContent([
        systemPrompt,
        {
          inlineData: {
            mimeType: mimeType,
            data: base64Data,
          },
        },
      ]);
    }

    const responseText = result.response.text();
    
    // Geminiがマークダウンを付与して返した場合に備え、除去する
    const cleaned = responseText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    
    try {
      const groups = JSON.parse(cleaned);
      return NextResponse.json({ groups });
    } catch (parseError) {
      console.error("Failed to parse AI response:", responseText, parseError);
      return NextResponse.json(
        { error: "Failed to parse AI response" },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error("API extract route error:", error);
    return NextResponse.json(
      { error: error.message || "An error occurred during extraction" },
      { status: 500 }
    );
  }
}
