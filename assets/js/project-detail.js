import './site.js';
import { fetchPublishedDetail, renderDetail, setContentState } from './public-content.js';

const container = document.querySelector('#project-detail');
const slug = new URLSearchParams(window.location.search).get('slug');

if (!slug) {
  setContentState(container, 'This project link is missing its project slug.', true);
} else {
  try {
    const project = await fetchPublishedDetail('projects', slug);
    if (project) {
      document.title = `${project.title} — OTHYENO INNOCENT GOLD`;
      renderDetail(container, project, 'project');
    } else {
      setContentState(container, 'This project could not be found.', true);
    }
  } catch (error) {
    setContentState(container, error.message || 'This project could not be loaded.', true);
  }
}
