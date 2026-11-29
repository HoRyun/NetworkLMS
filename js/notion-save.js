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

  save(bridge, payload) {
    return new Promise((resolve, reject) => {
      const popup = window.open('about:blank', '_blank', 'popup,width=500,height=650');
      if (!popup) {
        reject(new Error('팝업을 허용하거나 브라우저에서 학습 페이지를 직접 열어 다시 저장해 주세요.'));
        return;
      }

      let sent = false;
      const timeout = setTimeout(() => {
        if (!sent) {
          finish(new Error('로그인 창에서 인증을 마친 뒤 다시 저장해 주세요.'), false);
        } else {
          finish(new Error('저장 응답이 지연되었습니다. 잠시 뒤 다시 저장해 주세요.'), false);
        }
      }, 300_000);
      const closed = setInterval(() => {
        if (popup.closed) finish(new Error('저장 창과의 연결이 끊겼습니다. 로그인 후 다시 저장해 주세요.'), false);
      }, 700);

      function finish(error, close = true, url) {
        clearTimeout(timeout);
        clearInterval(closed);
        window.removeEventListener('message', receive);
        if (close) popup.close();
        if (error) reject(error);
        else resolve(url);
      }

      function receive(event) {
        if (event.origin !== bridge.origin || event.source !== popup) return;
        if (event.data?.type === 'academy-notion-ready' && !sent) {
          sent = true;
          popup.postMessage({ type: 'academy-notion-save', payload }, bridge.origin);
        } else if (sent && event.data?.type === 'academy-notion-result') {
          const url = event.data.url;
          if (typeof url === 'string' && /^https:\/\/(?:app\.notion\.com|www\.notion\.so)\//.test(url)) {
            finish(null, true, url);
          } else {
            finish(new Error(event.data.error || '저장 결과를 확인하지 못했습니다. 다시 시도해 주세요.'));
          }
        }
      }

      window.addEventListener('message', receive);
      try {
        popup.location.replace(bridge.href);
      } catch {
        finish(new Error('저장 창을 열지 못했습니다. 다시 시도해 주세요.'));
      }
    });
  },
};
