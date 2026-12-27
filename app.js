const form = document.querySelector('#audit-form');
const fields = form.elements;
const byId = (id) => document.getElementById(id);
const numberFields = ['total', 'missed', 'sale', 'low', 'high'];
const statusLabels = { yes: 'Pass', no: 'Needs work', unknown: 'Unknown' };
let showingResults = false;
let sampleMode = false;

function readAnswers() {
  const answers = Object.fromEntries(new FormData(form));
  for (const name of numberFields) {
    answers[name] = fields[name].value === '' ? null : fields[name].valueAsNumber;
  }
  for (const name of ['hours', 'offering', 'contact']) {
    answers[name] = fields[name].value;
  }
  return answers;
}

function syncQuestions() {
  byId('offering-label').textContent = offerings[fields.business.value].label;
  const noPage = fields.website.value === 'none';
  for (const name of ['hours', 'offering', 'contact']) fields[name].disabled = noPage;
}

function validateAnswers({ total, missed, low, high, sale }) {
  fields.missed.setCustomValidity(total !== null && missed !== null && missed > total
    ? 'Missed inquiries can’t be greater than inquiries received.' : '');
  fields.high.setCustomValidity(low !== null && high !== null && high < low
    ? 'The high estimate must be at least as large as the low estimate.' : '');
  fields.sale.setCustomValidity([missed, high, sale].every(Number.isFinite) && !Number.isFinite(missed * (high / 100) * sale)
    ? 'These numbers are too large to calculate. Check the average sale value.' : '');
  return form.reportValidity();
}

function renderList(id, values, createItem) {
  const list = byId(id);
  list.replaceChildren(...values.map(createItem));
  list.hidden = !values.length;
}

function renderResults(answers) {
  const { checks, known, unknown, possible } = auditScore(answers);
  byId('score').textContent = unknown ? `${known}–${possible}` : known;
  byId('score-known').style.width = `${known}%`;
  byId('score-possible').style.width = `${possible}%`;
  byId('score-detail').textContent = unknown
    ? `${unknown} ${unknown === 1 ? 'check is' : 'checks are'} unknown. Each could add 25 points.`
    : 'Four checks, 25 points each.';
  renderList('checks', checks, ({ label, status }) => {
    const item = document.createElement('li');
    const badge = document.createElement('span');
    badge.className = `check-status ${status}`;
    badge.textContent = statusLabels[status];
    item.append(label, badge);
    return item;
  });

  const estimate = missedOpportunity(answers);
  const missed = answers.missed === null ? 'Missed inquiries weren’t entered.'
    : `${answers.missed} missed ${answers.missed === 1 ? 'inquiry' : 'inquiries'} in a typical week.`;
  byId('estimate-value').textContent = estimate
    ? estimate.lowValue === estimate.highValue ? dollars.format(estimate.lowValue) : `${dollars.format(estimate.lowValue)}–${dollars.format(estimate.highValue)}`
    : 'Not calculated';
  byId('estimate-detail').textContent = estimate ? missed : `${missed} Enter missed inquiries, average sale value, and both percentages for a dollar estimate.`;
  byId('formula').textContent = estimate?.formula ?? '';
  byId('formula').hidden = !estimate;
  byId('estimate-note').hidden = !estimate;

  const fixes = recommendations(answers);
  renderList('recommendations', fixes, (fix) => {
    const item = document.createElement('li');
    item.textContent = fix;
    return item;
  });
  byId('fixes-empty').hidden = !!fixes.length;
  byId('fixes-empty').textContent = 'No priority fixes came up from these answers.';
  byId('results-status').textContent = sampleMode ? 'Fictional example · typical week' : 'Based on the answers you entered.';
  showingResults = true;
}

function clearResults(message) {
  showingResults = false;
  byId('results-status').textContent = message;
  byId('score').textContent = '—';
  byId('score-known').style.width = '0';
  byId('score-possible').style.width = '0';
  byId('score-detail').textContent = 'Four checks, 25 points each.';
  byId('estimate-value').textContent = '—';
  byId('estimate-detail').textContent = 'Potential sales in a typical week.';
  byId('fixes-empty').hidden = false;
  byId('fixes-empty').textContent = 'Your priorities will appear here.';
  for (const id of ['checks', 'formula', 'estimate-note', 'recommendations']) byId(id).hidden = true;
}

function clearValidation() {
  for (const name of ['missed', 'high', 'sale']) fields[name].setCustomValidity('');
}

form.addEventListener('input', () => {
  clearValidation();
  syncQuestions();
  if (showingResults) clearResults('Answers changed. Run the audit to refresh your results.');
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const answers = readAnswers();
  if (!validateAnswers(answers)) return;
  renderResults(answers);
  byId('results-title').focus();
});

byId('sample').addEventListener('click', () => {
  clearValidation();
  for (const [name, value] of Object.entries(sample)) fields[name].value = value;
  sampleMode = true;
  syncQuestions();
  renderResults(readAnswers());
  byId('form-note').textContent = 'Fictional answers loaded. Clear them before entering your own.';
  byId('results-title').focus();
});

form.addEventListener('reset', () => {
  sampleMode = false;
  clearValidation();
  clearResults('Results appear when you run the audit.');
  byId('form-note').textContent = 'Your answers stay on this page.';
  queueMicrotask(syncQuestions);
});
