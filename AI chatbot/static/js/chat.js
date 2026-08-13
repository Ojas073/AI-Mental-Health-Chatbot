(function () {
  const messagesEl = document.getElementById('chatMessages');
  const form = document.getElementById('chatForm');
  const input = document.getElementById('chatInput');
  const sendBtn = document.getElementById('sendBtn');
  const botTime = document.getElementById('botTime');

  const quotes = [
    'Small steps every day lead to big changes over time.',
    'Your feelings are valid. Take one breath at a time.',
    'Progress, not perfection, is what matters most.',
    'You have survived 100% of your bad days so far.',
    'Rest is not a reward — it is a requirement.'
  ];

  const moodMessages = {
    anxious: "I'm feeling anxious today and could use some support.",
    sad: "I've been feeling sad lately and it's hard to cope.",
    stressed: "I'm feeling really stressed and overwhelmed right now."
  };

  document.getElementById('dailyQuote').textContent =
    quotes[Math.floor(Math.random() * quotes.length)];

  if (botTime) botTime.textContent = formatTime(new Date());

  function formatTime(date) {
    const h = date.getHours();
    const m = String(date.getMinutes()).padStart(2, '0');
    const ampm = h >= 12 ? 'PM' : 'AM';
    const hr = h % 12 || 12;
    return `${hr}:${m} ${ampm}`;
  }

  function scrollToBottom() {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function appendMessage(type, text) {
    const isUser = type === 'user';
    const user = window.MindCare?.getUser?.();
    const initial = (user?.name || 'U').charAt(0).toUpperCase();
    const time = formatTime(new Date());

    const html = `
      <div class="message ${type}">
        <div class="message-avatar">${isUser ? initial : '🤖'}</div>
        <div>
          <div class="message-bubble">${escapeHtml(text)}</div>
          <div class="message-meta">
            <span>${time}</span>
            ${isUser ? '<span>✓✓</span>' : ''}
          </div>
        </div>
      </div>
    `;
    messagesEl.insertAdjacentHTML('beforeend', html);
    scrollToBottom();
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML.replace(/\n/g, '<br>');
  }

  function showTyping() {
    const el = document.createElement('div');
    el.className = 'message bot';
    el.id = 'typingIndicator';
    el.innerHTML = `
      <div class="message-avatar">🤖</div>
      <div class="message-bubble">
        <div class="typing-indicator"><span></span><span></span><span></span></div>
      </div>
    `;
    messagesEl.appendChild(el);
    scrollToBottom();
    return el;
  }

  function removeTyping() {
    document.getElementById('typingIndicator')?.remove();
  }

  function sendToBot(text) {
    sendBtn.disabled = true;
    showTyping();

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    fetch(`/get?msg=${encodeURIComponent(text)}`, {
      signal: controller.signal,
      credentials: 'same-origin'
    })
      .then((res) => {
        if (!res.ok) throw new Error('Request failed');
        return res.text();
      })
      .then((data) => {
        removeTyping();
        appendMessage('bot', data || "I'm here for you. Tell me more about how you're feeling.");
        const stats = window.MindCare?.getStats?.() || {};
        window.MindCare?.updateStats?.({
          conversations: (stats.conversations || 12) + 1
        });
      })
      .catch(() => {
        removeTyping();
        appendMessage(
          'bot',
          "I'm having trouble connecting right now, but I'm still here for you. Try sharing what's on your mind — sometimes writing it out helps."
        );
      })
      .finally(() => {
        clearTimeout(timeout);
        sendBtn.disabled = false;
        if (window.lucide) lucide.createIcons();
      });
  }

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    appendMessage('user', text);
    input.value = '';
    input.style.height = 'auto';
    sendToBot(text);
  });

  input?.addEventListener('input', () => {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 120) + 'px';
  });

  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      form.requestSubmit();
    }
  });

  document.querySelectorAll('.mood-card').forEach((card) => {
    card.addEventListener('click', () => {
      const mood = card.dataset.mood;
      const text = moodMessages[mood];
      if (!text) return;
      appendMessage('user', text);
      sendToBot(text);
      const stats = window.MindCare?.getStats?.() || {};
      window.MindCare?.updateStats?.({
        moodEntries: (stats.moodEntries || 4) + 1
      });
    });
  });

  const savedPrompt = sessionStorage.getItem('mindcare_chat_prompt');
  if (savedPrompt) {
    sessionStorage.removeItem('mindcare_chat_prompt');
    appendMessage('user', savedPrompt);
    sendToBot(savedPrompt);
  }
})();
