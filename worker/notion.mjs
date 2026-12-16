const RESULTS_LABEL = 'NetworkLMS 자동 채점 결과';

export class SaveError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const richText = (content) => ({ type: 'text', text: { content } });

async function requestNotion(token, path, method, body) {
  const response = await fetch('https://api.notion.com/v1' + path, {
    method,
    headers: {
      Authorization: 'Bearer ' + token,
      'Notion-Version': '2026-03-11',
      'Content-Type': 'application/json',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    redirect: 'manual',
    signal: AbortSignal.timeout(8000),
  });
  if (response.status === 429) throw new SaveError(503, 'Notion 요청이 많습니다. 잠시 뒤 다시 저장해 주세요.');
  if (response.status === 401 || response.status === 403 || response.status === 404) {
    throw new SaveError(503, 'Notion 연결 권한과 학습 기록 데이터베이스 설정을 확인해 주세요.');
  }
  if (!response.ok) throw new SaveError(502, 'Notion 저장을 완료하지 못했습니다. 다시 시도해 주세요.');
  return response.json();
}

function resultBlock(record) {
  const lines = record.rows.map((row) =>
    `${row.questionId} ${row.correct ? '정답' : '오답'} · 선택: ${row.answer}`);
  const heading = `\n${record.correctCount}/${record.rows.length} 정답 · ${record.score}%${record.quizRevision ? ` · Quiz Revision: ${record.quizRevision}` : ''}`;
  return {
    type: 'paragraph',
    paragraph: {
      rich_text: [
        { ...richText(RESULTS_LABEL), annotations: { bold: true } },
        richText(heading),
        ...lines.map((line) => richText('\n' + line)),
      ],
    },
  };
}

async function findResultBlock(notion, pageId) {
  let cursor;
  do {
    const params = new URLSearchParams({ page_size: '100' });
    if (cursor) params.set('start_cursor', cursor);
    const page = await notion(`/blocks/${pageId}/children?${params}`, 'GET');
    const block = page.results.find((entry) => {
      const first = entry.paragraph?.rich_text[0];
      return first?.annotations?.bold && first.text?.content === RESULTS_LABEL;
    });
    if (block) return block;
    cursor = page.next_cursor;
  } while (cursor);
  return null;
}

export async function saveToNotion(env, record) {
  const notion = (path, method, body) => requestNotion(env.NOTION_TOKEN, path, method, body);
  const properties = {
    'Session ID': { title: [richText(record.sessionId)] },
    Date: { date: { start: record.date } },
    Week: { rich_text: [richText(record.week)] },
    Topic: { rich_text: [richText(record.title)] },
    Session: { select: { name: record.session } },
    'Planned Minutes': { number: record.plannedMinutes },
    'Quiz Score': { number: record.score },
    'Weak Points': { rich_text: [richText(record.weak.join(', ') || '없음')] },
    'Lesson URL': { url: record.lessonUrl },
  };
  if (record.actualMinutes !== null) properties['Actual Minutes'] = { number: record.actualMinutes };
  if (record.understandingLevel !== null) properties['Understanding Level'] = { number: record.understandingLevel };
  if (record.note) properties.Questions = { rich_text: [richText(record.note)] };

  const source = env.NOTION_DATA_SOURCE_ID;
  const existing = await notion(`/data_sources/${source}/query`, 'POST', {
    page_size: 2,
    filter: { property: 'Session ID', title: { equals: record.sessionId } },
  });
  if (existing.results.length > 1 || existing.has_more) {
    throw new SaveError(409, '같은 회차의 Notion 기록이 여러 개 있습니다. 중복 기록을 확인해 주세요.');
  }

  const block = resultBlock(record);
  const page = existing.results[0];
  // A quiz submission is evidence of partial completion, not the whole lesson.
  // Preserve any manually assigned completion/test status on later submissions.
  if (!page?.properties?.Status?.select?.name) properties.Status = { select: { name: '일부 완료' } };
  if (!page) {
    const created = await notion('/pages', 'POST', {
      parent: { type: 'data_source_id', data_source_id: source },
      properties,
      children: [block],
    });
    return created.url;
  }

  const current = await findResultBlock(notion, page.id);
  if (current) {
    await notion(`/blocks/${current.id}`, 'PATCH', block);
  } else {
    await notion(`/blocks/${page.id}/children`, 'PATCH', { children: [block] });
  }
  const updated = await notion(`/pages/${page.id}`, 'PATCH', { properties });
  return updated.url;
}
