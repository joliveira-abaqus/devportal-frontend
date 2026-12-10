import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import RequestFilters from '@/components/RequestFilters';

describe('RequestFilters', () => {
  it('emite filtros atualizados ao alterar status e tipo', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<RequestFilters value={{ status: '', type: '' }} onChange={onChange} />);

    const statusSelect = screen.getByLabelText('Filtrar por status');
    await user.selectOptions(statusSelect, 'in_progress');
    expect(onChange).toHaveBeenCalledWith({ status: 'in_progress', type: '' });

    const typeSelect = screen.getByLabelText('Filtrar por tipo');
    await user.selectOptions(typeSelect, 'migration');
    expect(onChange).toHaveBeenCalledWith({ status: '', type: 'migration' });
  });
});
