import { startContentManager } from './content-manager.js';

startContentManager({
  table: 'projects',
  singular: 'Project',
  plural: 'Projects',
  formSelector: '#project-form',
  listSelector: '#admin-project-list',
  countSelector: '#admin-project-count',
  headingSelector: '#project-form-heading',
  resetSelector: '#project-reset',
  bodyField: 'description',
  categoryField: true,
  urlField: true,
});
