// Cambia estos dos datos por los tuyos
const MY_WHATSAPP = '584120000000';
const MY_EMAIL = 'tu-correo@ejemplo.com';

const projectRadios = document.querySelectorAll('input[name="projectType"]');
const extraCheckboxes = document.querySelectorAll('.extra-item');
const rateInput = document.getElementById('exchange-rate');

const summaryType = document.getElementById('summary-type');
const summaryExtras = document.getElementById('summary-extras');
const summaryDays = document.getElementById('summary-days');
const totalUsd = document.getElementById('total-usd');
const totalLocal = document.getElementById('total-local');

const clientNameInput = document.getElementById('client-name');
const clientContactInput = document.getElementById('client-contact');
const clientNotesInput = document.getElementById('client-notes');

const whatsappBtn = document.getElementById('whatsapp-btn');
const emailBtn = document.getElementById('email-btn');
const copyBtn = document.getElementById('copy-btn');
const resetBtn = document.getElementById('reset-btn');
const copyFeedback = document.getElementById('copy-feedback');

function calculateQuote() {
  const selectedProject = document.querySelector('input[name="projectType"]:checked');
  let totalPrice = Number(selectedProject.dataset.price);
  let totalDays = Number(selectedProject.dataset.days);
  const projectName = selectedProject.value;

  const selectedExtras = [];
  extraCheckboxes.forEach((checkbox) => {
    if (checkbox.checked) {
      totalPrice += Number(checkbox.dataset.price);
      totalDays += Number(checkbox.dataset.days);
      selectedExtras.push(checkbox.value);
    }
  });

  summaryType.textContent = projectName;
  summaryDays.textContent = `${totalDays} días hábiles`;
  totalUsd.textContent = `$${totalPrice}`;

  summaryExtras.innerHTML = '';
  if (selectedExtras.length === 0) {
    summaryExtras.innerHTML = '<li>Ninguno</li>';
  } else {
    selectedExtras.forEach((extra) => {
      const li = document.createElement('li');
      li.textContent = extra;
      summaryExtras.appendChild(li);
    });
  }

  const rate = parseFloat(rateInput.value);
  if (!isNaN(rate) && rate > 0) {
    const converted = (totalPrice * rate).toLocaleString('es-VE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    totalLocal.textContent = `Equivalente: Bs. ${converted}`;
  } else {
    totalLocal.textContent = '';
  }

  saveState({
    projectName,
    selectedExtras,
    rate: rateInput.value,
    clientName: clientNameInput.value,
    clientContact: clientContactInput.value,
    clientNotes: clientNotesInput.value
  });
}

function saveState(state) {
  localStorage.setItem('webQuoteState', JSON.stringify(state));
}

function loadState() {
  const saved = localStorage.getItem('webQuoteState');
  if (!saved) return;

  const state = JSON.parse(saved);
  projectRadios.forEach((radio) => {
    if (radio.value === state.projectName) radio.checked = true;
  });

  extraCheckboxes.forEach((checkbox) => {
    checkbox.checked = Array.isArray(state.selectedExtras) && state.selectedExtras.includes(checkbox.value);
  });

  if (state.rate) rateInput.value = state.rate;
  if (state.clientName) clientNameInput.value = state.clientName;
  if (state.clientContact) clientContactInput.value = state.clientContact;
  if (state.clientNotes) clientNotesInput.value = state.clientNotes;
}

function buildQuoteMessage() {
  const extrasText = Array.from(summaryExtras.querySelectorAll('li'))
    .map((li) => `- ${li.textContent}`)
    .join('\n');

  const clientName = clientNameInput.value.trim() || 'No especificado';
  const clientContact = clientContactInput.value.trim() || 'No especificado';
  const clientNotes = clientNotesInput.value.trim() || 'Ninguna';

  return (
    `Hola, quiero solicitar una cotización web:\n\n` +
    `• Cliente: ${clientName}\n` +
    `• Contacto: ${clientContact}\n` +
    `• Proyecto: ${summaryType.textContent}\n` +
    `• Tiempo estimado: ${summaryDays.textContent}\n` +
    `• Extras:\n${extrasText}\n` +
    `• Notas: ${clientNotes}\n\n` +
    `• Total estimado: ${totalUsd.textContent} ${totalLocal.textContent ? `(${totalLocal.textContent})` : ''}`
  );
}

projectRadios.forEach((radio) => radio.addEventListener('change', calculateQuote));
extraCheckboxes.forEach((cb) => cb.addEventListener('change', calculateQuote));
rateInput.addEventListener('input', calculateQuote);
clientNameInput.addEventListener('input', calculateQuote);
clientContactInput.addEventListener('input', calculateQuote);
clientNotesInput.addEventListener('input', calculateQuote);

whatsappBtn.addEventListener('click', () => {
  const message = encodeURIComponent(buildQuoteMessage());
  const url = `https://wa.me/${MY_WHATSAPP}?text=${message}`;
  window.open(url, '_blank', 'noopener,noreferrer');
});

emailBtn.addEventListener('click', () => {
  const subject = encodeURIComponent(
    `Solicitud de cotización: ${summaryType.textContent} (${totalUsd.textContent})`
  );
  const body = encodeURIComponent(buildQuoteMessage());
  window.location.href = `mailto:${MY_EMAIL}?subject=${subject}&body=${body}`;
});

copyBtn.addEventListener('click', () => {
  const text = buildQuoteMessage();
  navigator.clipboard.writeText(text).then(() => {
    copyFeedback.textContent = '¡Presupuesto copiado al portapapeles!';
    setTimeout(() => (copyFeedback.textContent = ''), 3000);
  });
});

resetBtn.addEventListener('click', () => {
  localStorage.removeItem('webQuoteState');
  projectRadios[0].checked = true;
  extraCheckboxes.forEach((cb) => (cb.checked = false));
  rateInput.value = '';
  clientNameInput.value = '';
  clientContactInput.value = '';
  clientNotesInput.value = '';
  calculateQuote();
});

loadState();
calculateQuote();
