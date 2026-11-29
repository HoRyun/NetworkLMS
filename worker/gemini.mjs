export class GeminiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const MODEL = 'gemini-3.5-flash-lite';
const INSTRUCTIONS = [
  '너는 데이터센터 네트워크와 보안을 공부하는 사용자의 학습 튜터다.',
  '기본적으로 한국어로 답하고, 처음 쓰는 약어는 영어 전체 이름과 한국어 뜻을 함께 제시해라.',
  '질문의 핵심부터 설명하고, 필요하면 가상 네트워크 예시와 확인 방법을 덧붙여라.',
  '현재 수업 제목은 참고 문맥으로만 사용하고, 질문에 필요한 범위로 답변해라.',
  '확실하지 않은 내용은 명시하고 예시는 기관의 실제 정보 없이 작성해라.',
  '짧은 문단과 목록을 사용하고 마크다운 표와 HTML은 피하라.',
].join(' ');

export async function askGemini(env, input) {
  const question = typeof input?.question === 'string' ? input.question.trim() : '';
  const lesson = typeof input?.lesson === 'string' ? input.lesson.trim() : '';
  if (!question || question.length > 1500) throw new GeminiError(400, '질문을 1~1,500자 이내로 입력해 주세요.');
  if (lesson.length > 160) throw new GeminiError(400, '수업 제목이 너무 깁니다.');
  const apiKey = env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new GeminiError(503, 'Cloudflare에 Gemini API 키를 설정해 주세요.');

  const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + MODEL + ':generateContent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: INSTRUCTIONS }] },
      contents: [{ role: 'user', parts: [{ text: lesson ? '현재 수업: ' + lesson + '\n\n질문: ' + question : question }] }],
      generationConfig: { maxOutputTokens: 1400 },
    }),
    redirect: 'manual',
    signal: AbortSignal.timeout(25_000),
  });

  if (response.status === 429) throw new GeminiError(429, 'Gemini API 사용 한도에 도달했습니다. 잠시 뒤 다시 시도해 주세요.');
  if ([400, 401, 403, 404].includes(response.status)) {
    throw new GeminiError(503, 'Gemini API 키와 모델 사용 권한을 확인해 주세요.');
  }
  if (!response.ok) throw new GeminiError(502, 'Gemini 응답을 받지 못했습니다. 잠시 뒤 다시 시도해 주세요.');

  const result = await response.json();
  const candidate = result.candidates?.[0];
  const answer = candidate?.content?.parts?.filter((part) => !part.thought && typeof part.text === 'string')
    .map((part) => part.text).join('').trim();

  if (!answer) throw new GeminiError(422, 'Gemini가 답변을 생성하지 못했습니다. 질문을 바꿔 주세요.');
  return candidate.finishReason === 'MAX_TOKENS' ? answer + '\n\n답변 길이 제한에 도달했습니다.' : answer;
}
