'use strict';

window.academyNotion = {
  bridge() {
    const configured = document.querySelector('meta[name="academy-notion-worker"]')?.content;
    if (!configured) return null;
    try {
      const url = new URL(configured);
      const local = ['localhost', '127.0.0.1'].includes(location.hostname)
        && ['localhost', '127.0.0.1'].includes(url.hostname);
      if (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) return null;
      return new URL('/save', url.origin);
    } catch {
      return null;
    }
  },

  async save(bridge, payload) {
    const { url } = await exchangeWithWorker(bridge,
      { type: 'academy-notion-save', payload }, 'academy-notion-result');
    if (typeof url !== 'string' || !/^https:\/\/(?:app\.notion\.com|www\.notion\.so)\//.test(url)) {
      throw new Error('저장 결과를 확인하지 못했습니다. 다시 시도해 주세요.');
    }
    return url;
  },
};

window.connectAcademyGemini = async (bridge) => {
  const { token, expiresAt } = await exchangeWithWorker(bridge,
    { type: 'academy-gemini-connect' }, 'academy-gemini-session');
  if (typeof token !== 'string' || !Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
    throw new Error('Gemini 연결을 확인하지 못했습니다. 다시 시도해 주세요.');
  }
  return { token, expiresAt };
};

function exchangeWithWorker(bridge, message, responseType) {
  return new Promise((resolve, reject) => {
    const popup = window.open('about:blank', '_blank', 'popup,width=500,height=650');
    if (!popup) {
      reject(new Error('팝업을 허용하거나 브라우저에서 학습 페이지를 직접 열어 다시 시도해 주세요.'));
      return;
    }

    let sent = false;
    const timeout = setTimeout(() => {
      finish(new Error(sent ? '응답이 지연되었습니다. 잠시 뒤 다시 시도해 주세요.'
        : '로그인 창에서 인증을 마친 뒤 다시 시도해 주세요.'), false);
    }, 300_000);
    const closed = setInterval(() => {
      if (popup.closed) finish(new Error('로그인 창과의 연결이 끊겼습니다. 로그인 후 다시 시도해 주세요.'), false);
    }, 700);

    function finish(error, close = true, result) {
      clearTimeout(timeout);
      clearInterval(closed);
      window.removeEventListener('message', receive);
      if (close) popup.close();
      if (error) reject(error);
      else resolve(result);
    }

    function receive(event) {
      if (event.origin !== bridge.origin || event.source !== popup) return;
      if (event.data?.type === 'academy-notion-ready' && !sent) {
        if (responseType === 'academy-gemini-session' && !event.data.gemini) {
          finish(new Error('Gemini 질문 기능이 아직 배포되지 않았습니다. 잠시 뒤 다시 시도해 주세요.'));
          return;
        }
        if (responseType === 'academy-notion-result' && message.payload?.quizRevision && event.data.quizRevision !== message.payload.quizRevision) {
          finish(new Error('웹과 저장 서버의 퀴즈 버전이 다릅니다. 잘못된 채점을 막기 위해 저장을 중단했습니다. 결과 복사를 이용하세요.'));
          return;
        }
        sent = true;
        popup.postMessage(message, bridge.origin);
      } else if (sent && event.data?.type === responseType) {
        const error = typeof event.data.error === 'string' && event.data.error;
        finish(error ? new Error(error) : null, true, event.data);
      }
    }

    window.addEventListener('message', receive);
    try {
      popup.location.replace(bridge.href);
    } catch {
      finish(new Error('로그인 창을 열지 못했습니다. 다시 시도해 주세요.'));
    }
  });
}
