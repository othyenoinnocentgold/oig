import './site.js';
import { createProjectCard, createUpdateRow, fetchProjects, fetchUpdates, setContentState } from './public-content.js';

const projectContainer = document.querySelector('#featured-projects');
const updateContainer = document.querySelector('#featured-updates');

try {
  const projects = await fetchProjects(3);
  if (projects.length) {
    projectContainer.replaceChildren(...projects.map(createProjectCard));
  } else {
    setContentState(projectContainer, 'New work is on the way. Get in touch to talk about your project.');
  }
} catch (error) {
  setContentState(projectContainer, error.message || 'Projects could not be loaded.', true);
}

try {
  const updates = await fetchUpdates(3);
  if (updates.length) {
    updateContainer.replaceChildren(...updates.map(createUpdateRow));
  } else {
    setContentState(updateContainer, 'No updates have been published yet.');
  }
} catch (error) {
  setContentState(updateContainer, error.message || 'Updates could not be loaded.', true);
}
