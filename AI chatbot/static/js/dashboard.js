(function () {
  const stats = window.MindCare?.getStats?.() || {};

  document.getElementById('statConversations').textContent = stats.conversations ?? 12;
  document.getElementById('statDays').textContent = stats.daysActive ?? 8;
  document.getElementById('statMoods').textContent = stats.moodEntries ?? 4;
  document.getElementById('statResources').textContent = stats.resources ?? 5;
  document.getElementById('streakDays').textContent = `${stats.streak ?? 8} Days`;
  document.getElementById('streakProgress').style.width = `${Math.min((stats.streak ?? 8) * 10, 100)}%`;

  const ctx = document.getElementById('moodChart');
  if (ctx && typeof Chart !== 'undefined') {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const gridColor = isDark ? 'rgba(148,163,184,0.2)' : 'rgba(148,163,184,0.3)';
    const textColor = isDark ? '#94a3b8' : '#64748b';

    new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: 'Mood',
          data: [6, 5, 7, 4, 8, 7, 9],
          borderColor: '#6D5AE6',
          backgroundColor: 'rgba(109, 90, 230, 0.15)',
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#6D5AE6',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: {
            min: 0,
            max: 10,
            ticks: { color: textColor, stepSize: 2 },
            grid: { color: gridColor }
          },
          x: {
            ticks: { color: textColor },
            grid: { display: false }
          }
        }
      }
    });
  }

  document.querySelectorAll('.recommend-card').forEach((card) => {
    card.addEventListener('click', () => {
      const title = card.querySelector('h4')?.textContent || 'Resource';
      const prompt = card.dataset.prompt || `Tell me about ${title}`;

      window.MindCare?.updateStats?.({
        resources: (window.MindCare?.getStats?.()?.resources || 5) + 1
      });

      sessionStorage.setItem('mindcare_chat_prompt', prompt);
      window.location.href = '/chat';
    });
  });

  if (window.lucide) lucide.createIcons();
})();
