// Plantillas HTML de la presentación. Todo lo que escribe un usuario pasa por escapeHtml
// antes de entrar en innerHTML, para que se muestre como texto y nunca se ejecute (#19).

const ENTIDADES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export const escapeHtml = (valor) => String(valor ?? '').replace(/[&<>"']/g, (c) => ENTIDADES[c]);

export const renderResolveButton = (user, ticket) => {
  if (user?.role !== 'admin' || ticket.status !== 'abierto') return '';
  return `<button class="btn-success btn-sm" data-resolve="${escapeHtml(ticket.id)}">✓ Resolver</button>`;
};

export const renderTicketItem = (user, t) => `
      <li class="item-row">
        <div>
          <span class="badge badge-${escapeHtml(t.priority)}">${escapeHtml(t.priority)}</span>
          <span class="badge badge-${escapeHtml(t.status)}">${escapeHtml(t.status)}</span>
          <strong>#${escapeHtml(t.id)} ${escapeHtml(t.title)}</strong>
          <div style="color:var(--muted); font-size:0.88rem; margin-top:0.25rem;">
            ${t.description ? escapeHtml(t.description) : 'Sin descripción'} · <small>Autor ID: ${escapeHtml(t.user_id)}</small>
          </div>
        </div>
        <div class="item-actions">
          ${renderResolveButton(user, t)}
          <button class="btn-danger btn-sm" data-delete="${escapeHtml(t.id)}">🗑 Eliminar</button>
        </div>
      </li>
    `;

export const renderUserItem = (u) => `
      <li class="item-row">
        <div>
          <strong>#${escapeHtml(u.id)} — ${escapeHtml(u.email)}</strong> (${escapeHtml(u.name)})
          <span class="badge badge-${escapeHtml(u.role)}">${escapeHtml(u.role)}</span>
          <span class="badge ${u.confirmed ? 'badge-abierto' : 'badge-media'}">
            ${u.confirmed ? 'Confirmado' : 'Pendiente'}
          </span>
        </div>
        <div class="item-actions">
          <button class="btn-secondary btn-sm" data-check-active="${escapeHtml(u.id)}">¿Está activo?</button>
          <button class="btn-danger btn-sm" data-delete-user="${escapeHtml(u.id)}">Eliminar</button>
        </div>
      </li>
    `;
