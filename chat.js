// Vercel 서버리스 함수 — 브라우저 대신 이 서버가 Upstage에 요청합니다.
// 실제 API 키는 Vercel 환경변수 UPSTAGE_API_KEY 에 저장되어 클라이언트에 노출되지 않습니다.
export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "POST only" });
    return;
  }

  const key = process.env.UPSTAGE_API_KEY;
  if (!key) {
    res.status(500).json({ error: "UPSTAGE_API_KEY 환경변수가 설정되지 않았습니다." });
    return;
  }

  try {
    // Vercel Node 런타임은 application/json 본문을 자동 파싱해 req.body 에 넣어줍니다.
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const messages = body.messages;
    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: "messages 배열이 필요합니다." });
      return;
    }

    const upstage = await fetch("https://api.upstage.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + key
      },
      body: JSON.stringify({
        model: "solar-pro2", // Upstage 공식 문서 기준 모델명
        messages
      })
    });

    const data = await upstage.json();
    if (!upstage.ok) {
      res.status(upstage.status).json({ error: "Upstage 오류", detail: data });
      return;
    }

    const content = data?.choices?.[0]?.message?.content || "";
    res.status(200).json({ content });
  } catch (e) {
    res.status(500).json({ error: String(e && e.message ? e.message : e) });
  }
}
