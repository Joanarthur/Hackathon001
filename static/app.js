async function fetchCards() {
  const res = await fetch('/api/cards');
  const data = await res.json();
  renderCards(data.cards);
}

function renderCards(cards) {
  const container = document.getElementById('cards');
  container.innerHTML = '';
  cards.forEach(card => {
    const wrapper = document.createElement('div');
    wrapper.className = 'flip-card';
    wrapper.innerHTML = `
      <div class="flip-inner">
        <div class="flip-front p-4 rounded-lg shadow bg-slate-800">${card.question}</div>
        <div class="flip-back p-4 rounded-lg shadow bg-slate-700">${card.answer}</div>
      </div>
    `;
    wrapper.addEventListener('click', () => wrapper.classList.toggle('flipped'));
    container.appendChild(wrapper);
  });
}

document.getElementById('generate').addEventListener('click', async () => {
  const notes = document.getElementById('notes').value.trim();
  if (!notes) {
    document.getElementById('status').innerText = 'Please enter notes first.';
    return;
  }
  document.getElementById('status').innerText = 'Generating flashcards...';
  try {
    const res = await fetch('/generate', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({notes})
    });
    const data = await res.json();
    renderCards(data.qa);
    document.getElementById('status').innerText = `Generated ${data.qa.length} cards.`;
    window.generatedQA = data.qa;
  } catch (e) {
    document.getElementById('status').innerText = 'Error generating cards.';
  }
});

document.getElementById('save').addEventListener('click', async () => {
  if (!window.generatedQA || !window.generatedQA.length) {
    document.getElementById('status').innerText = 'No generated cards to save.';
    return;
  }
  try {
    const res = await fetch('/save', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({qa: window.generatedQA})
    });
    const data = await res.json();
    renderCards(data.saved);
    document.getElementById('status').innerText = `Saved ${data.saved.length} cards.`;
    window.generatedQA = [];
  } catch (e) {
    document.getElementById('status').innerText = 'Error saving cards.';
  }
});

document.getElementById('clear').addEventListener('click', () => {
  document.getElementById('notes').value = '';
  document.getElementById('status').innerText = '';
  document.getElementById('cards').innerHTML = '';
});

fetchCards();
