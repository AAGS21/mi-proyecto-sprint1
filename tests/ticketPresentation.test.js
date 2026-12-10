import { describe, it, expect } from 'vitest';
import { renderResolveButton, escapeHtml, renderTicketItem, renderUserItem } from '../public/ticketPresentation.js';

describe('botón Resolver', () => {
  it('no se muestra a un usuario normal aunque el ticket esté abierto', () => {
    expect(renderResolveButton({ role: 'user' }, { id: 1, status: 'abierto' })).toBe('');
  });

  it('se muestra al administrador para un ticket abierto', () => {
    const html = renderResolveButton({ role: 'admin' }, { id: 42, status: 'abierto' });
    expect(html).toContain('data-resolve="42"');
    expect(html).toContain('Resolver</button>');
  });

  it('no se muestra al administrador para un ticket resuelto', () => {
    expect(renderResolveButton({ role: 'admin' }, { id: 1, status: 'resuelto' })).toBe('');
  });

  it('no se muestra sin un usuario autenticado', () => {
    expect(renderResolveButton(null, { id: 1, status: 'abierto' })).toBe('');
  });

  it('no se muestra para un estado distinto de abierto', () => {
    expect(renderResolveButton({ role: 'admin' }, { id: 1, status: 'desconocido' })).toBe('');
  });
});

describe('escape de lo que escribe el usuario (#19)', () => {
  const ataque = '<img src=x onerror="alert(1)">';

  it('escapeHtml convierte los caracteres especiales en entidades', () => {
    expect(escapeHtml(`<b>"Tom" & 'Jerry'</b>`)).toBe('&lt;b&gt;&quot;Tom&quot; &amp; &#39;Jerry&#39;&lt;/b&gt;');
    expect(escapeHtml(null)).toBe('');
    expect(escapeHtml(7)).toBe('7');
  });

  it('el título y la descripción de un ticket se pintan como texto, no como HTML', () => {
    const html = renderTicketItem({ role: 'admin' }, {
      id: 3, title: ataque, description: `${ataque}<script>robar()</script>`,
      priority: 'alta', status: 'abierto', user_id: 9,
    });
    expect(html).not.toContain('<img');
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
    expect(html).toContain('data-resolve="3"');
  });

  it('un ticket sin descripción sigue mostrando «Sin descripción»', () => {
    const html = renderTicketItem(null, { id: 1, title: 'Impresora', description: '', priority: 'baja', status: 'abierto', user_id: 1 });
    expect(html).toContain('Sin descripción');
    expect(html).not.toContain('data-resolve');
  });

  it('el nombre y el email de un usuario en el panel de admin se escapan', () => {
    const html = renderUserItem({ id: 5, email: 'eva@x.com', name: ataque, role: 'user', confirmed: true });
    expect(html).not.toContain('<img');
    expect(html).toContain('(&lt;img src=x onerror=&quot;alert(1)&quot;&gt;)');
    expect(html).toContain('data-delete-user="5"');
  });
});
