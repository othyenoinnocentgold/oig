import './site.js';
import { createProjectCard, fetchProjects, setContentState } from './public-content.js';

const container = document.querySelector('#project-list');
const count = document.querySelector('#project-count');

try {
  const projects = await fetchProjects();
  count.textContent = projects.length ? `${projects.length} project${projects.length === 1 ? '' : 's'}` : '';
  if (projects.length) {
    container.replaceChildren(...projects.map(createProjectCard));
  } else {
    setContentState(container, 'No projects have been published yet. Please check back soon.');
  }
} catch (error) {
  count.textContent = '';
  setContentState(container, error.message || 'Projects could not be loaded.', true);
}
