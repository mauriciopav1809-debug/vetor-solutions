// Página de cafés: filtros e grade (a lógica vive no app.js).
document.addEventListener('DOMContentLoaded', () => {
  renderCatalogFilters();
  renderCatalogGrid();
});
document.addEventListener('produtos:atualizados', () => {
  if (state.catalogFilter !== 'Todos' && !PRODUTOS.some((c) => c.categoria === state.catalogFilter)) state.catalogFilter = 'Todos';
  renderCatalogFilters();
  renderCatalogGrid();
});
