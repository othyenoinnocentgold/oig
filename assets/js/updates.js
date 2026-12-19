import './site.js';
import { createUpdateRow, fetchUpdates, setContentState } from './public-content.js';

const container = document.querySelector('#update-list');

try {
  const updates = await fetchUpdates();
  if (updates.length) {
    container.replaceChildren(...updates.map(createUpdateRow));
  } else {
    setContentState(container, 'No updates have been published yet. Please check back soon.');
  }
} catch (error) {
  setContentState(container, error.message || 'Updates could not be loaded.', true);
}
