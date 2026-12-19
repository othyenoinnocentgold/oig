import './site.js';
import { fetchPublishedDetail, renderDetail, setContentState } from './public-content.js';

const container = document.querySelector('#update-detail');
const slug = new URLSearchParams(window.location.search).get('slug');

if (!slug) {
  setContentState(container, 'This update link is missing its update slug.', true);
} else {
  try {
    const update = await fetchPublishedDetail('updates', slug);
    if (update) {
      document.title = `${update.title} — OTHYENO INNOCENT GOLD`;
      renderDetail(container, update, 'update');
    } else {
      setContentState(container, 'This update could not be found.', true);
    }
  } catch (error) {
    setContentState(container, error.message || 'This update could not be loaded.', true);
  }
}
