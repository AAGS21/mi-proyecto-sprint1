export const renderResolveButton = (user, ticket) => {
  if (user?.role !== 'admin' || ticket.status !== 'abierto') return '';
  return `<button class="btn-success btn-sm" data-resolve="${ticket.id}">✓ Resolver</button>`;
};
