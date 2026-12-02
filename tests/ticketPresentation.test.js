import { describe, it, expect } from 'vitest';
import { renderResolveButton } from '../public/ticketPresentation.js';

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
