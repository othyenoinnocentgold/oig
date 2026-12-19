import { startContentManager } from './content-manager.js';

startContentManager({
  table: 'updates',
  singular: 'Update',
  plural: 'Updates',
  formSelector: '#update-form',
  listSelector: '#admin-update-list',
  countSelector: '#admin-update-count',
  headingSelector: '#update-form-heading',
  resetSelector: '#update-reset',
  bodyField: 'content'
});
