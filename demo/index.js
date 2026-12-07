// The script of the example page index.html: what a page of your site does with the model.
// It is a file of its own, not inline, so the page works under a strict Content-Security-Policy.
// Every build writes this file again, so copy it before you change it.
import { createCifarium } from './cifarium.js';

const text = document.getElementById('text');
const go = document.getElementById('go');
const bar = document.getElementById('bar');
const result = document.getElementById('result');
const failure = document.getElementById('error');
let model = null;

function setState(state) {
  document.body.dataset.state = state;
}

// Every error of the runtime has a `code`; a program decides by it, a person reads the message.
function showError(error) {
  const text = error?.code ? `${error.code}: ${error.message}` : String(error?.message ?? error);
  failure.textContent = error?.code === 'network'
    ? `${text} Check the connection and click the button again.`
    : text;
  failure.hidden = false;
}

function megabytes(bytes) {
  return `${(bytes / 1e6).toFixed(1)} MB`;
}

// What `score` means depends on the recipe of the build (the `Result` of cifarium.js has the words).
const SCALES = {
  'embed-centroid': 'closeness of the text to the examples of each label, from -1 to 1',
  'zero-shot': 'how well a sentence about each label fits the text, from 0 to 1, all labels together 1',
};

function describe(info) {
  const lines = [
    `model         ${info.model} (${info.license})`,
    `labels        ${info.labels.map((label) => label.name).join(', ')}`,
    `score         ${SCALES[info.recipe] ?? info.recipe}`,
    `device        ${info.device}, ${info.threads} thread${info.threads === 1 ? '' : 's'}`,
    `first visit   ${megabytes(info.bytes)}`,
    `built by      cifarium ${info.cifarium}, runtime ${info.runtime}`,
  ];
  if (info.fallback) {
    lines.push(`graphics card not used: ${info.fallback.message}`);
  }
  if (!info.crossOriginIsolated) {
    lines.push('', 'The page is not cross-origin isolated, so the model computes in one thread.',
      'The settings in hosting/ add the headers that fix it.');
  }
  return lines.join('\n');
}

function syncButton() {
  go.disabled = model === null || (document.body.dataset.state === 'ready' && text.value.trim() === '');
}

async function load() {
  setState('loading');
  go.disabled = true;
  bar.hidden = false;
  try {
    const info = await model.load({
      onProgress: (progress) => {
        // "download": bytes are coming. "prepare": all are in, the model is being started.
        if (progress.phase === 'prepare') {
          bar.removeAttribute('value');
          go.textContent = 'Starting the model';
        } else {
          bar.value = progress.percent;
          go.textContent = `Downloading ${Math.floor(progress.percent)}%`;
        }
      },
    });
    document.getElementById('info').textContent = describe(info);
    go.textContent = 'Name the label';
    setState('ready');
    text.focus();
  } catch (error) {
    showError(error);
    setState('failed');
    go.textContent = 'Load the model';
  } finally {
    bar.hidden = true;
    bar.value = 0;
    syncButton();
  }
}

async function classify() {
  go.disabled = true;
  try {
    // `scores` has every label, the best first: `label` and `score` are its first entry.
    const { label, score, scores } = await model.run(text.value);
    result.textContent = `${label} (${score.toFixed(2)})`;
    result.dataset.label = label;
    document.getElementById('scores').textContent =
      scores.map((item) => `${item.label} ${item.score.toFixed(2)}`).join(' · ');
    failure.hidden = true;
  } catch (error) {
    showError(error);
  } finally {
    syncButton();
  }
}

document.getElementById('form').addEventListener('submit', (event) => {
  event.preventDefault();
  if (model === null || go.disabled) return;
  failure.hidden = true;
  if (document.body.dataset.state === 'ready') classify();
  else if (document.body.dataset.state !== 'loading') load();
});
text.addEventListener('input', syncButton);

try {
  model = await createCifarium('./cifarium.json');
  const info = model.info();
  document.getElementById('about').textContent =
    `${info.model}, ${info.task} with ${info.recipe}. The first click downloads the model.`;
  syncButton();
} catch (error) {
  document.getElementById('about').textContent = 'The model is not available.';
  showError(error);
  setState('failed');
}
