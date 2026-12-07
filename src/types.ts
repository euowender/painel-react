export type StatusProjeto = 'pendente' | 'em_andamento' | 'concluido';

export type Prioridade = 'baixa' | 'media' | 'alta';

export interface Projeto {
  id: number;
  titulo: string;
  descricao: string;
  status: StatusProjeto;
  categoria: string;
  responsavel: string;
  prioridade: Prioridade;
  /** Data ISO (yyyy-mm-dd) */
  prazo: string;
  /** 0 a 100 */
  progresso: number;
  tags: string[];
}

export type Ordenacao = 'titulo' | 'prazo' | 'prioridade' | 'progresso';

export const STATUS_LABEL: Record<StatusProjeto, string> = {
  pendente: 'Pendente',
  em_andamento: 'Em andamento',
  concluido: 'Concluído',
};

export const PRIORIDADE_LABEL: Record<Prioridade, string> = {
  baixa: 'Baixa',
  media: 'Média',
  alta: 'Alta',
};
