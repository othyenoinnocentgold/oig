import { signOut } from 'firebase/auth';
import { auth, database, getImageUrl, getSiteRoot, isFirebaseConfigured } from '../firebase.js';
import { adminEmail, cloudinaryConfig } from '../configuration.js';

export function setAdminStatus(message, state) {
  const status = document.querySelector('[data-admin-status]');
  if (!status) return;
  status.textContent = message;
  if (state) status.dataset.state = state;
  else delete status.dataset.state;
}

export async function requireAdmin() {
  if (!isFirebaseConfigured || !auth || !database) {
    setAdminStatus('Admin access is unavailable until Firebase is configured.');
    return false;
  }

  try {
    await auth.authStateReady();
    if (!auth.currentUser) {
      window.location.replace(`${getSiteRoot()}admin/index.html`);
      return false;
    }

    if (auth.currentUser.email !== adminEmail || !auth.currentUser.emailVerified) {
      setAdminStatus(`Only the verified ${adminEmail} account can manage the site.`, 'error');
      return false;
    }
  } catch (error) {
    setAdminStatus(`Administrator access could not be verified: ${error.message}`, 'error');
    return false;
  }

  const layout = document.querySelector('.admin-layout');
  if (layout) layout.hidden = false;
  document.body.dataset.authorized = 'true';
  document.querySelectorAll('[data-sign-out]').forEach((button) => {
    button.addEventListener('click', async () => {
      button.disabled = true;
      try {
        await signOut(auth);
        window.location.replace(`${getSiteRoot()}admin/index.html`);
      } catch (error) {
        button.disabled = false;
        setAdminStatus(error.message || 'Could not sign out.', 'error');
      }
    });
  });
  return true;
}

export function slugify(value) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120)
    .replace(/-+$/g, '');
}

export function validateImage(file) {
  const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
  if (!allowedTypes.has(file.type)) {
    throw new Error('Choose a JPEG, PNG, WebP, or AVIF image.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image files must be 5 MB or smaller.');
  }
}

export async function uploadImage(file) {
  validateImage(file);
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', cloudinaryConfig.uploadPreset);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudinaryConfig.cloudName)}/image/upload`, {
    method: 'POST',
    body: formData
  });
  let uploaded;
  try {
    uploaded = await response.json();
  } catch {
    throw new Error('Cloudinary returned an unreadable upload response.');
  }
  if (!response.ok) {
    throw new Error(uploaded.error?.message || 'Cloudinary could not upload the image.');
  }
  if (typeof uploaded.public_id !== 'string' || !getImageUrl(uploaded.secure_url)) {
    throw new Error('Cloudinary returned an unexpected image URL or identifier.');
  }
  return { imageUrl: uploaded.secure_url, imagePublicId: uploaded.public_id };
}
