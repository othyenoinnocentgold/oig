import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAnalytics, isSupported as isAnalyticsSupported } from 'firebase/analytics';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';
import { firebaseConfig } from './configuration.js';

export const isFirebaseConfigured = [
  firebaseConfig.apiKey,
  firebaseConfig.authDomain,
  firebaseConfig.databaseURL,
  firebaseConfig.projectId,
  firebaseConfig.appId
].every(Boolean);
export const firebaseApp = isFirebaseConfigured
  ? (getApps().length ? getApp() : initializeApp(firebaseConfig))
  : null;
export const auth = firebaseApp ? getAuth(firebaseApp) : null;
export const database = firebaseApp ? getDatabase(firebaseApp) : null;
export const analytics = firebaseApp && firebaseConfig.measurementId && typeof window !== 'undefined'
  ? isAnalyticsSupported()
    .then((supported) => supported ? getAnalytics(firebaseApp) : null)
    .catch((error) => {
      console.error('Firebase Analytics could not be initialized.', error);
      return null;
    })
  : Promise.resolve(null);

export function getSiteRoot() {
  return document.body.dataset.siteRoot || './';
}

export function getImageUrl(imageUrl) {
  if (!imageUrl) return '';
  try {
    const url = new URL(imageUrl);
    if (url.protocol !== 'https:' || url.hostname !== 'res.cloudinary.com') return '';
    const uploadSegment = '/image/upload/';
    if (url.pathname.includes(uploadSegment) && !url.pathname.includes(`${uploadSegment}f_auto`)) {
      url.pathname = url.pathname.replace(uploadSegment, `${uploadSegment}f_auto,q_auto/`);
    }
    return url.href;
  } catch {
    return '';
  }
}

export function getImages(record) {
  if (!record || typeof record !== 'object') return [];
  const savedImages = Array.isArray(record.images)
    ? record.images
    : record.images && typeof record.images === 'object'
      ? Object.values(record.images)
      : [];
  const images = savedImages.length
    ? savedImages
    : record.imageUrl
      ? [{ imageUrl: record.imageUrl, imagePublicId: record.imagePublicId }]
      : [];
  return images.slice(0, 3)
    .map((image) => ({
      imageUrl: getImageUrl(typeof image === 'string' ? image : image?.imageUrl),
      imagePublicId: typeof image?.imagePublicId === 'string' ? image.imagePublicId : null
    }))
    .filter((image) => image.imageUrl);
}

export function formatDate(value) {
  if (value === null || value === undefined || value === '') return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(date);
}
