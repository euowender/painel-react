import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { fetchProjetos } from './api';
import { mockProjetos } from './data/mockProjetos';

vi.mock('./api', () => ({
  fetchProjetos: vi.fn(),
}));

const fetchProjetosMock = vi.mocked(fetchProjetos);

describe('Painel de Projetos de TI', () => {
  beforeEach(() => {
    fetchProjetosMock.mockReset();
  });

  it('exibe o estado de carregamento enquanto busca os dados', () => {
    fetchProjetosMock.mockReturnValue(new Promise(() => {}));
    render(<App />);

    expect(screen.getByText(/carregando projetos/i)).toBeInTheDocument();
  });

  it('renderiza a lista de projetos após o carregamento', async () => {
    fetchProjetosMock.mockResolvedValue(mockProjetos);
    render(<App />);

    expect(
      await screen.findByText('Migração de estações para Windows 11'),
    ).toBeInTheDocument();
    expect(screen.getByText('Revisão de backup e restauração')).toBeInTheDocument();
    expect(screen.getByText(/12 projetos encontrados/i)).toBeInTheDocument();
  });

  it('filtra os projetos pela busca por texto', async () => {
    fetchProjetosMock.mockResolvedValue(mockProjetos);
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Migração de estações para Windows 11');

    await user.type(screen.getByLabelText(/buscar projetos/i), 'powershell');

    expect(
      screen.getByText('Automação de relatórios com PowerShell'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('Migração de estações para Windows 11'),
    ).not.toBeInTheDocument();
    expect(screen.getByText(/1 projeto encontrado/i)).toBeInTheDocument();
  });

  it('filtra os projetos por status', async () => {
    fetchProjetosMock.mockResolvedValue(mockProjetos);
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Migração de estações para Windows 11');

    await user.selectOptions(screen.getByLabelText(/^status$/i), 'concluido');

    expect(screen.getByText('Documentação de procedimentos de rede')).toBeInTheDocument();
    expect(screen.getByText('Melhoria do Wi-Fi corporativo')).toBeInTheDocument();
    expect(
      screen.queryByText('Migração de estações para Windows 11'),
    ).not.toBeInTheDocument();
  });

  it('exibe o estado vazio quando nenhum projeto corresponde aos filtros', async () => {
    fetchProjetosMock.mockResolvedValue(mockProjetos);
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Migração de estações para Windows 11');

    await user.type(
      screen.getByLabelText(/buscar projetos/i),
      'termo-que-nao-existe',
    );

    expect(screen.getByText(/nenhum projeto encontrado/i)).toBeInTheDocument();
    expect(screen.getByText(/0 projetos encontrados/i)).toBeInTheDocument();
  });

  it('abre os detalhes de um projeto e permite fechar', async () => {
    fetchProjetosMock.mockResolvedValue(mockProjetos);
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Migração de estações para Windows 11');

    await user.click(
      screen.getByRole('button', {
        name: /ver detalhes de migração de estações para windows 11/i,
      }),
    );

    const dialogo = screen.getByRole('dialog');
    expect(dialogo).toBeInTheDocument();
    expect(dialogo).toHaveTextContent('Equipe de Suporte');

    await user.click(screen.getByRole('button', { name: /fechar detalhes/i }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('modal prende o foco, fecha com Esc e devolve o foco a quem abriu', async () => {
    fetchProjetosMock.mockResolvedValue(mockProjetos);
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Migração de estações para Windows 11');

    const botaoDetalhes = screen.getByRole('button', {
      name: /ver detalhes de migração de estações para windows 11/i,
    });
    await user.click(botaoDetalhes);

    const botaoFechar = screen.getByRole('button', { name: /fechar detalhes/i });
    expect(botaoFechar).toHaveFocus();

    // Tab não escapa do diálogo (focus trap).
    await user.tab();
    expect(screen.getByRole('dialog')).toContainElement(
      document.activeElement as HTMLElement,
    );
    expect(document.activeElement).toBe(botaoFechar);

    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(botaoDetalhes).toHaveFocus();
  });

  it('base vazia (sem projetos) mostra estado próprio, sem falar de filtros', async () => {
    fetchProjetosMock.mockResolvedValue([]);
    render(<App />);

    expect(
      await screen.findByText(/nenhum projeto cadastrado/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/ajustar a busca/i)).not.toBeInTheDocument();
  });

  it('limpar filtros mantém a ordenação escolhida', async () => {
    fetchProjetosMock.mockResolvedValue(mockProjetos);
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Migração de estações para Windows 11');

    const ordenacao = screen.getByLabelText(/ordenar por/i);
    await user.selectOptions(ordenacao, 'prazo');
    await user.type(screen.getByLabelText(/buscar projetos/i), 'backup');

    await user.click(screen.getAllByRole('button', { name: /limpar filtros/i })[0]);

    expect(screen.getByLabelText(/buscar projetos/i)).toHaveValue('');
    expect(ordenacao).toHaveValue('prazo');
  });

  it('exibe erro com opção de tentar novamente', async () => {
    fetchProjetosMock
      .mockRejectedValueOnce(new Error('Falha de rede simulada.'))
      .mockResolvedValueOnce(mockProjetos);
    const user = userEvent.setup();
    render(<App />);

    expect(
      await screen.findByText(/não foi possível carregar os projetos/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/falha de rede simulada/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /tentar novamente/i }));

    expect(
      await screen.findByText('Migração de estações para Windows 11'),
    ).toBeInTheDocument();
  });
});
