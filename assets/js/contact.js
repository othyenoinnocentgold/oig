import { push, ref, serverTimestamp, set } from 'firebase/database';
import './site.js';
import { database, isFirebaseConfigured } from './firebase.js';

const form = document.querySelector('#contact-form');
const status = document.querySelector('#contact-status');
const submitButton = document.querySelector('#contact-submit');

function showStatus(message, state) {
  status.textContent = message;
  status.dataset.state = state;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  if (!isFirebaseConfigured || !database) {
    showStatus('The contact form is not configured yet. Please email othyenoinnocentgold@gmail.com.', 'error');
    return;
  }

  const values = new FormData(form);
  const message = {
    name: String(values.get('name') || '').trim(),
    email: String(values.get('email') || '').trim(),
    phone: String(values.get('phone') || '').trim() || null,
    subject: String(values.get('subject') || '').trim(),
    message: String(values.get('message') || '').trim(),
    createdAt: serverTimestamp()
  };

  if (!message.name || !message.email || !message.subject || !message.message) {
    showStatus('Please complete each required field.', 'error');
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = 'Sending…';
  status.textContent = '';
  delete status.dataset.state;

  try {
    await set(push(ref(database, 'contactMessages')), message);
    form.reset();
    showStatus('Thanks — your message has been sent. I’ll be in touch soon.', 'success');
  } catch (error) {
    showStatus(error.message || 'Your message could not be sent. Please try again or email directly.', 'error');
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = 'Send message';
  }
});
