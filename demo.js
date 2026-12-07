// The live demo: a cifarium build of all-MiniLM-L6-v2, run in the visitor's browser.
// The model loads on the first click, never when the page opens.
import { createCifarium } from './demo/cifarium.js';

const form = document.getElementById('demo-form');
const text = document.getElementById('demo-text');
const go = document.getElementById('demo-go');
const bar = document.getElementById('demo-bar');
const status = document.getElementById('demo-status');
const failure = document.getElementById('demo-error');
const result = document.getElementById('demo-result');
const best = document.getElementById('demo-label');
const scoresList = document.getElementById('demo-scores');
const infoLine = document.getElementById('demo-info');

let model = null;
let ready = false;

function megabytes(bytes) {
  return `${(bytes / 1e6).toFixed(1)} MB`;
}

// Every error of the runtime has a `code`; a program decides by it, a person reads the message.
function showError(error) {
  const message = error && error.code ? `${error.code}: ${error.message}` : String((error && error.message) || error);
  failure.textContent = error && error.code === 'network'
    ? `${message} Check the connection and try again.`
    : message;
  failure.hidden = false;
}

function setStatus(message) {
  status.textContent = message;
}

async function load() {
  go.disabled = true;
  text.disabled = true;
  failure.hidden = true;
  result.hidden = true;
  bar.hidden = false;
  bar.value = 0;

  try {
    const info = await model.load({
      onProgress(progress) {
        if (progress.phase === 'prepare') {
          // The bytes are all in: the model is being started.
          bar.removeAttribute('value');
          go.textContent = 'Starting';
          setStatus('Files are in. Starting the model...');
        } else {
          const percent = Math.floor(progress.percent);
          bar.value = progress.percent;
          go.textContent = `Downloading ${percent}%`;
          setStatus(`Downloading the model: ${percent}%`);
        }
      },
    });

    ready = true;
    text.disabled = false;
    go.textContent = 'Name the label';
    infoLine.textContent = `${info.model} / ${megabytes(info.bytes)} on a first visit / ${info.threads} thread${info.threads === 1 ? '' : 's'} on this page`;
    setStatus('The model is ready. Type a message and press the button.');
    text.focus();
  } catch (error) {
    showError(error);
    go.textContent = 'Try loading again';
    setStatus('');
    text.disabled = false;
  } finally {
    bar.hidden = true;
    bar.value = 0;
    go.disabled = false;
  }
}

async function classify() {
  go.disabled = true;
  failure.hidden = true;
  setStatus('Reading the message...');

  try {
    const { label, scores } = await model.run(text.value);
    best.textContent = label;

    const values = scores.map((item) => item.score);
    const min = Math.min(...values);
    const max = Math.max(...values);

    scoresList.replaceChildren(...scores.map((item) => {
      const row = document.createElement('li');
      row.className = 'score';
      if (item.label === label) row.classList.add('score--best');

      const name = document.createElement('span');
      name.className = 'score__name';
      name.textContent = item.label;

      const meter = document.createElement('span');
      meter.className = 'score__meter';
      meter.setAttribute('aria-hidden', 'true');
      const fill = document.createElement('span');
      const share = max === min ? 100 : ((item.score - min) / (max - min)) * 100;
      fill.style.width = `${Math.round(share)}%`;
      meter.append(fill);

      const value = document.createElement('span');
      value.className = 'score__value';
      value.textContent = item.score.toFixed(2);

      row.append(name, meter, value);
      return row;
    }));

    result.hidden = false;
    setStatus(`Best label: ${label}.`);
  } catch (error) {
    showError(error);
    setStatus('');
  } finally {
    go.disabled = false;
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (model === null) return;
  failure.hidden = true;

  if (!ready) {
    load();
  } else if (text.value.trim() === '') {
    setStatus('Type a message first.');
    text.focus();
  } else {
    classify();
  }
});

try {
  model = await createCifarium('./demo/cifarium.json');
  const info = model.info();
  go.disabled = false;
  go.textContent = 'Load the model';
  infoLine.textContent = `${info.labels.length} labels / ${info.model} / runs in your browser`;
} catch (error) {
  go.textContent = 'The model is unavailable';
  showError(error);
}
