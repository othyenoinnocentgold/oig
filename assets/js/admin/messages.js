import { get, orderByChild, query, ref } from 'firebase/database';
import { database, formatDate, isFirebaseConfigured } from '../firebase.js';
import { requireAdmin, setAdminStatus } from './common.js';

const container = document.querySelector('#admin-message-list');
const count = document.querySelector('#admin-message-count');

function addText(parent, tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = text;
  parent.append(element);
  return element;
}

async function loadMessages() {
  container.replaceChildren();
  const loading = document.createElement('p');
  loading.className = 'content-state';
  loading.textContent = 'Loading messages…';
  container.append(loading);

  let messages;
  try {
    const snapshot = await get(query(ref(database, 'contactMessages'), orderByChild('createdAt')));
    messages = Object.entries(snapshot.val() || {})
      .map(([id, message]) => ({ ...message, id }))
      .sort((left, right) => (right.createdAt || 0) - (left.createdAt || 0));
  } catch (error) {
    setAdminStatus(error.message || 'Messages could not be loaded.', 'error');
    const failure = document.createElement('p');
    failure.className = 'content-state';
    failure.textContent = 'Messages could not be loaded.';
    container.replaceChildren(failure);
    count.textContent = '';
    return;
  }

  count.textContent = `${messages.length} message${messages.length === 1 ? '' : 's'}`;
  if (!messages.length) {
    const empty = document.createElement('p');
    empty.className = 'content-state';
    empty.textContent = 'Your inbox is empty.';
    container.replaceChildren(empty);
    return;
  }

  const fragment = document.createDocumentFragment();
  for (const message of messages) {
    const card = document.createElement('article');
    card.className = 'message-card';
    addText(card, 'h3', '', message.subject);
    const metadata = document.createElement('p');
    metadata.className = 'message-meta';
    const email = document.createElement('a');
    email.href = `mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`;
    email.textContent = message.email;
    metadata.append(document.createTextNode(`${message.name} · `), email);
    if (message.phone) metadata.append(document.createTextNode(` · ${message.phone}`));
    metadata.append(document.createTextNode(` · ${formatDate(message.createdAt)}`));
    card.append(metadata);
    addText(card, 'p', 'message-content', message.message);
    fragment.append(card);
  }
  container.replaceChildren(fragment);
}

if (await requireAdmin() && isFirebaseConfigured && database) {
  await loadMessages();
}
