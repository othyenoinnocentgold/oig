import { equalTo, get, limitToLast, orderByChild, query, ref } from 'firebase/database';
import { database, formatDate, getImages, getSiteRoot, isFirebaseConfigured } from './firebase.js';

export function setContentState(container, message, isError = false) {
  container.replaceChildren();
  const status = document.createElement('p');
  status.className = 'content-state';
  status.textContent = message;
  if (isError) status.dataset.state = 'error';
  container.append(status);
}

export async function fetchProjects(limit) {
  if (!isFirebaseConfigured || !database) {
    throw new Error('Portfolio content is not configured yet. Please check back soon.');
  }
  let projectsQuery = query(ref(database, 'public/projects'), orderByChild('createdAt'));
  if (limit) projectsQuery = query(projectsQuery, limitToLast(limit));
  const snapshot = await get(projectsQuery);
  return Object.values(snapshot.val() || {})
    .filter((project) => project && project.published === true)
    .sort((left, right) => (right.createdAt || 0) - (left.createdAt || 0));
}

export async function fetchUpdates(limit) {
  if (!isFirebaseConfigured || !database) {
    throw new Error('Updates are not configured yet. Please check back soon.');
  }
  let updatesQuery = query(ref(database, 'public/updates'), orderByChild('publishedAt'));
  if (limit) updatesQuery = query(updatesQuery, limitToLast(limit));
  const snapshot = await get(updatesQuery);
  return Object.values(snapshot.val() || {})
    .filter((update) => update && update.published === true)
    .sort((left, right) => (right.publishedAt || 0) - (left.publishedAt || 0));
}

export function createProjectCard(project) {
  const card = document.createElement('article');
  card.className = 'project-card';
  const imageArea = document.createElement('div');
  imageArea.className = 'project-card-image';
  const images = getImages(project);
  if (images.length) {
    const image = document.createElement('img');
    image.src = images[0].imageUrl;
    image.alt = project.title ? `Preview of ${project.title}` : 'Project preview';
    image.loading = 'lazy';
    imageArea.append(image);
  }
  if (project.category) {
    const category = document.createElement('span');
    category.className = 'category-tag';
    category.textContent = project.category;
    imageArea.append(category);
  }

  const body = document.createElement('div');
  body.className = 'project-card-body';
  const title = document.createElement('h3');
  title.textContent = project.title;
  const summary = document.createElement('p');
  summary.textContent = project.summary || 'A selected project by OTHYENO INNOCENT GOLD.';
  const link = document.createElement('a');
  link.className = 'card-link';
  link.href = `${getSiteRoot()}project.html?slug=${encodeURIComponent(project.slug)}`;
  link.textContent = 'View project';
  body.append(title, summary, link);

  if (project.projectUrl && isSafeExternalUrl(project.projectUrl)) {
    const external = document.createElement('a');
    external.className = 'project-external-link';
    external.href = project.projectUrl;
    external.target = '_blank';
    external.rel = 'noopener noreferrer';
    external.setAttribute('aria-label', `Open ${project.title} project website in a new tab`);
    external.textContent = '↗';
    imageArea.append(external);
  }

  card.append(imageArea, body);
  return card;
}

export function createUpdateRow(update) {
  const link = document.createElement('a');
  link.className = 'update-row';
  link.href = `${getSiteRoot()}update.html?slug=${encodeURIComponent(update.slug)}`;

  const imageArea = document.createElement('div');
  imageArea.className = 'update-row-image-area';
  const images = getImages(update);
  if (images.length) {
    const image = document.createElement('img');
    image.className = 'update-row-image';
    image.src = images[0].imageUrl;
    image.alt = update.title ? `Cover image for ${update.title}` : 'Update cover image';
    image.loading = 'lazy';
    imageArea.append(image);
    link.classList.add('has-image');
  }
  link.append(imageArea);

  const date = document.createElement('time');
  date.className = 'update-date';
  const dateValue = update.publishedAt || update.createdAt;
  date.dateTime = dateValue || '';
  date.textContent = formatDate(dateValue) || 'Latest';

  const text = document.createElement('div');
  text.className = 'update-row-text';
  const title = document.createElement('h3');
  title.textContent = update.title;
  const summary = document.createElement('p');
  summary.textContent = update.summary || 'Read the latest from the studio.';
  text.append(title, summary);

  const viewLink = document.createElement('span');
  viewLink.className = 'update-view';
  viewLink.textContent = 'View';
  if (images.length) {
    const content = document.createElement('div');
    content.className = 'update-row-content';
    content.append(date, text);
    link.append(content, viewLink);
  } else {
    link.append(date, text, viewLink);
  }
  return link;
}

export function isSafeExternalUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

export function renderDetail(container, record, kind) {
  container.replaceChildren();
  const article = document.createElement('div');
  article.className = 'detail-article';

  const label = document.createElement('p');
  label.className = 'eyebrow';
  label.textContent = kind === 'project' ? (record.category || 'Selected project') : 'Studio update';

  const title = document.createElement('h1');
  title.textContent = record.title;
  const dateValue = record.publishedAt || record.createdAt;
  const meta = document.createElement('p');
  meta.className = 'detail-meta';
  meta.textContent = formatDate(dateValue);
  article.append(label, title);
  if (meta.textContent) article.append(meta);
  if (record.summary) {
    const summary = document.createElement('p');
    summary.className = 'detail-summary';
    summary.textContent = record.summary;
    article.append(summary);
  }

  const images = getImages(record);
  if (images.length) {
    const gallery = document.createElement('div');
    gallery.className = 'detail-gallery';
    gallery.tabIndex = 0;
    gallery.setAttribute('role', 'region');
    gallery.setAttribute('aria-label', kind === 'project' ? 'Project image gallery' : 'Update image gallery');
    images.forEach((entry, index) => {
      const image = document.createElement('img');
      image.className = 'detail-image';
      image.src = entry.imageUrl;
      image.alt = record.title ? `${record.title} image ${index + 1} of ${images.length}` : `Image ${index + 1} of ${images.length}`;
      image.loading = index === 0 ? 'eager' : 'lazy';
      if (index === 0) image.fetchPriority = 'high';
      gallery.append(image);
    });
    article.append(gallery);
  }

  const copy = document.createElement('div');
  copy.className = 'detail-copy';
  copy.textContent = kind === 'project' ? record.description : record.content;
  article.append(copy);

  if (kind === 'project' && record.projectUrl && isSafeExternalUrl(record.projectUrl)) {
    const action = document.createElement('a');
    action.className = 'button button-dark detail-action';
    action.href = record.projectUrl;
    action.target = '_blank';
    action.rel = 'noopener noreferrer';
    action.append(document.createTextNode('Visit project'));
    article.append(action);
  }

  container.append(article);
}

export async function fetchPublishedDetail(table, slug) {
  if (!isFirebaseConfigured || !database) {
    throw new Error('Content is not configured yet. Please check back soon.');
  }
  if (table !== 'projects' && table !== 'updates') throw new Error('Unknown content type.');
  const snapshot = await get(query(ref(database, `public/${table}`), orderByChild('slug'), equalTo(slug)));
  return Object.values(snapshot.val() || {}).find((record) => record?.slug === slug && record.published === true) || null;
}
