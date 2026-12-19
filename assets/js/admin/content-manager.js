import { get, ref, update } from 'firebase/database';
import { auth, database, formatDate, getImages, isFirebaseConfigured } from '../firebase.js';
import { requireAdmin, setAdminStatus, slugify, uploadImage } from './common.js';

function publicRecord(config, record) {
  const images = getImages(record).map(({ imageUrl }) => ({ imageUrl }));
  const imageUrl = images[0]?.imageUrl || null;
  if (config.table === 'projects') {
    return {
      id: record.id,
      title: record.title,
      slug: record.slug,
      summary: record.summary,
      description: record.description,
      imageUrl,
      images,
      projectUrl: record.projectUrl,
      category: record.category,
      published: true,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt
    };
  }
  return {
    id: record.id,
    title: record.title,
    slug: record.slug,
    summary: record.summary,
    content: record.content,
    imageUrl,
    images,
    published: true,
    publishedAt: record.publishedAt,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt
  };
}

export async function startContentManager(config) {
  if (!(await requireAdmin())) return;
  if (!isFirebaseConfigured || !database || !auth?.currentUser) return;

  const form = document.querySelector(config.formSelector);
  const list = document.querySelector(config.listSelector);
  const count = document.querySelector(config.countSelector);
  const heading = document.querySelector(config.headingSelector);
  const submitButton = form.querySelector('button[type="submit"]');
  const slugInput = form.elements.namedItem('slug');
  const titleInput = form.elements.namedItem('title');
  const imageInput = form.elements.namedItem('images');
  const imagePreview = form.querySelector('[data-image-preview]');
  const records = new Map();
  let editingImages = [];
  let previewObjectUrls = [];
  let slugWasEdited = false;

  function renderImagePreview(images, selectedFiles = false) {
    previewObjectUrls.forEach((url) => URL.revokeObjectURL(url));
    previewObjectUrls = [];
    imagePreview.replaceChildren();
    imagePreview.hidden = images.length === 0;

    images.forEach((image, index) => {
      const figure = document.createElement('figure');
      figure.className = 'image-preview-item';
      const preview = document.createElement('img');
      preview.src = selectedFiles ? URL.createObjectURL(image) : image.imageUrl;
      if (selectedFiles) previewObjectUrls.push(preview.src);
      preview.alt = selectedFiles ? `Preview of ${image.name}` : `Current image ${index + 1}`;
      const caption = document.createElement('figcaption');
      caption.textContent = selectedFiles ? image.name : `Current image ${index + 1}`;
      figure.append(preview, caption);
      imagePreview.append(figure);
    });
  }

  slugInput.addEventListener('input', () => {
    slugWasEdited = true;
  });
  titleInput.addEventListener('input', () => {
    if (!slugWasEdited) slugInput.value = slugify(titleInput.value);
  });

  function resetForm() {
    form.reset();
    form.elements.namedItem('id').value = '';
    editingImages = [];
    renderImagePreview(editingImages);
    heading.textContent = config.newHeading;
    submitButton.textContent = config.saveLabel;
    slugWasEdited = false;
  }

  imageInput.addEventListener('change', () => {
    const files = Array.from(imageInput.files || []);
    if (files.length > 3) {
      imageInput.value = '';
      renderImagePreview(editingImages);
      setAdminStatus('Choose no more than 3 images.', 'error');
      return;
    }

    renderImagePreview(files.length ? files : editingImages, files.length > 0);
    setAdminStatus('');
  });

  document.querySelector(config.resetSelector).addEventListener('click', resetForm);

  async function loadRecords() {
    list.replaceChildren();
    const loading = document.createElement('p');
    loading.className = 'content-state';
    loading.textContent = `Loading ${config.plural.toLowerCase()}…`;
    list.append(loading);

    try {
      const snapshot = await get(ref(database, config.table));
      const data = snapshot.val() || {};
      records.clear();
      for (const [id, record] of Object.entries(data)) {
        records.set(id, { ...record, id });
      }
    } catch (error) {
      setAdminStatus(error.message || `Could not load ${config.plural.toLowerCase()}.`, 'error');
      list.replaceChildren();
      const failure = document.createElement('p');
      failure.className = 'content-state';
      failure.textContent = 'Content could not be loaded.';
      list.append(failure);
      return;
    }

    count.textContent = `${records.size} ${records.size === 1 ? config.singular.toLowerCase() : config.plural.toLowerCase()}`;
    if (!records.size) {
      const empty = document.createElement('p');
      empty.className = 'content-state';
      empty.textContent = `No ${config.plural.toLowerCase()} yet. Add one using the form.`;
      list.replaceChildren(empty);
      return;
    }

    const orderedRecords = [...records.values()].sort((left, right) => (right.createdAt || 0) - (left.createdAt || 0));
    list.replaceChildren(...orderedRecords.map(createRecordRow));
  }

  function createRecordRow(record) {
    const item = document.createElement('article');
    item.className = 'admin-item';
    const information = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = record.title;
    const description = document.createElement('p');
    const date = formatDate(config.table === 'updates' ? record.publishedAt || record.createdAt : record.createdAt);
    description.textContent = `${record.published ? 'Published' : 'Draft'}${date ? ` · ${date}` : ''}`;
    information.append(title, description);

    const actions = document.createElement('div');
    actions.className = 'item-actions';
    actions.append(actionButton('Edit', 'edit', record.id));
    actions.append(actionButton('Delete', 'delete', record.id, true));
    item.append(information, actions);
    return item;
  }

  function actionButton(label, action, id, destructive = false) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.action = action;
    button.dataset.id = id;
    button.textContent = label;
    if (destructive) button.classList.add('delete-button');
    return button;
  }

  list.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const record = records.get(button.dataset.id);
    if (!record) return;

    if (button.dataset.action === 'edit') {
      form.elements.namedItem('id').value = record.id;
      form.elements.namedItem('title').value = record.title || '';
      form.elements.namedItem('slug').value = record.slug || '';
      form.elements.namedItem('summary').value = record.summary || '';
      form.elements.namedItem(config.bodyField).value = record[config.bodyField] || '';
      imageInput.value = '';
      editingImages = getImages(record);
      renderImagePreview(editingImages);
      form.elements.namedItem('published').checked = record.published === true;
      if (config.categoryField) form.elements.namedItem('category').value = record.category || '';
      if (config.urlField) form.elements.namedItem('project_url').value = record.projectUrl || '';
      heading.textContent = config.editHeading;
      submitButton.textContent = config.updateLabel;
      slugWasEdited = true;
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
      titleInput.focus();
      return;
    }

    if (button.dataset.action === 'delete' && window.confirm(`Delete “${record.title}”? This cannot be undone.`)) {
      button.disabled = true;
      setAdminStatus(`Deleting ${config.singular.toLowerCase()}…`);
      try {
        const changes = {
          [`${config.table}/${record.id}`]: null,
          [`public/${config.table}/${record.id}`]: null
        };
        await update(ref(database), changes);
      } catch (error) {
        button.disabled = false;
        setAdminStatus(error.message || `${config.singular} could not be deleted.`, 'error');
        return;
      }

      const cleanupMessage = getImages(record).some((image) => image.imagePublicId)
        ? ' Its Cloudinary images remain; remove them from the Cloudinary Media Library if no longer used.'
        : '';
      setAdminStatus(`${config.singular} deleted.${cleanupMessage}`, 'success');
      await loadRecords();
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const selectedFiles = Array.from(imageInput.files || []);
    if (selectedFiles.length > 3) {
      setAdminStatus('Choose no more than 3 images.', 'error');
      return;
    }
    if (!form.reportValidity()) return;

    const values = new FormData(form);
    const recordId = String(values.get('id') || crypto.randomUUID());
    const previousRecord = records.get(recordId);
    const slug = String(values.get('slug') || '').trim();
    const duplicate = [...records.values()].some((record) => record.slug === slug && record.id !== recordId);
    if (duplicate) {
      setAdminStatus('That URL slug is already in use. Choose a different one.', 'error');
      return;
    }

    const published = values.get('published') === 'on';
    const now = Date.now();
    const record = {
      id: recordId,
      title: String(values.get('title') || '').trim(),
      slug,
      summary: String(values.get('summary') || '').trim(),
      [config.bodyField]: String(values.get(config.bodyField) || '').trim(),
      images: previousRecord ? getImages(previousRecord) : [],
      imageUrl: null,
      imagePublicId: null,
      published,
      createdAt: previousRecord?.createdAt || now,
      updatedAt: now
    };
    if (config.categoryField) record.category = String(values.get('category') || '').trim() || null;
    if (config.urlField) record.projectUrl = String(values.get('project_url') || '').trim() || null;
    if (config.table === 'updates') {
      record.publishedAt = published ? (previousRecord?.publishedAt || now) : null;
    }
    record.imageUrl = record.images[0]?.imageUrl || null;
    record.imagePublicId = record.images[0]?.imagePublicId || null;

    if (!record.title || !record.slug) {
      setAdminStatus('A title and URL slug are required.', 'error');
      return;
    }

    submitButton.disabled = true;
    setAdminStatus('Saving…');
    const uploadedImages = [];
    const previousImages = previousRecord ? getImages(previousRecord) : [];

    try {
      if (selectedFiles.length) {
        record.images = [];
        for (const file of selectedFiles) {
          const uploadedImage = await uploadImage(file);
          uploadedImages.push(uploadedImage);
          record.images.push(uploadedImage);
        }
        record.imageUrl = record.images[0]?.imageUrl || null;
        record.imagePublicId = record.images[0]?.imagePublicId || null;
      }

      const changes = {
        [`${config.table}/${recordId}`]: record,
        [`public/${config.table}/${recordId}`]: published ? publicRecord(config, record) : null
      };
      await update(ref(database), changes);

      let successMessage = `${config.singular} saved.`;
      if (uploadedImages.length && previousImages.some((image) => image.imagePublicId)) {
        successMessage += ' The previous Cloudinary images remain; remove them from the Cloudinary Media Library if no longer used.';
      }
      setAdminStatus(successMessage, 'success');
      resetForm();
      await loadRecords();
    } catch (error) {
      const message = error.message || `${config.singular} could not be saved.`;
      const orphanMessage = uploadedImages.length
        ? ' Some images were uploaded to Cloudinary but not attached to this record; remove them from the Cloudinary Media Library if unused.'
        : '';
      setAdminStatus(`${message}${orphanMessage}`, 'error');
    } finally {
      submitButton.disabled = false;
    }
  });

  await loadRecords();
}
