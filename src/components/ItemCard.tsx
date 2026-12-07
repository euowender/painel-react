import { PRIORIDADE_LABEL, STATUS_LABEL, type Projeto } from '../types';

export interface ItemCardProps {
  projeto: Projeto;
  onSelecionar: (projeto: Projeto) => void;
}

export function formatarPrazo(prazo: string): string {
  const [ano, mes, dia] = prazo.split('-').map(Number);
  if (!ano || !mes || !dia) return prazo;
  const data = new Date(ano, mes - 1, dia);
  // Rejeita datas inexistentes (ex.: 2026-02-30), que o Date "corrigiria"
  // silenciosamente para outro dia.
  if (
    data.getFullYear() !== ano ||
    data.getMonth() !== mes - 1 ||
    data.getDate() !== dia
  ) {
    return prazo;
  }
  return data.toLocaleDateString('pt-BR');
}

export function ItemCard({ projeto, onSelecionar }: ItemCardProps) {
  return (
    <article className="card">
      <header className="card-cabecalho">
        <h3>{projeto.titulo}</h3>
        <span className={`badge badge-status-${projeto.status}`}>
          {STATUS_LABEL[projeto.status]}
        </span>
      </header>

      <p className="card-descricao">{projeto.descricao}</p>

      <dl className="card-meta">
        <div>
          <dt>Categoria</dt>
          <dd>{projeto.categoria}</dd>
        </div>
        <div>
          <dt>Responsável</dt>
          <dd>{projeto.responsavel}</dd>
        </div>
        <div>
          <dt>Prioridade</dt>
          <dd>{PRIORIDADE_LABEL[projeto.prioridade]}</dd>
        </div>
        <div>
          <dt>Prazo</dt>
          <dd>{formatarPrazo(projeto.prazo)}</dd>
        </div>
      </dl>

      <div
        className="progresso"
        role="progressbar"
        aria-label={`Progresso de ${projeto.titulo}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.min(100, Math.max(0, projeto.progresso))}
      >
        <div className="progresso-trilho" aria-hidden="true">
          <div
            className="progresso-preenchimento"
            style={{ width: `${Math.min(100, Math.max(0, projeto.progresso))}%` }}
          />
        </div>
        <span aria-hidden="true">{projeto.progresso}%</span>
      </div>

      <button
        type="button"
        className="botao-primario"
        onClick={() => onSelecionar(projeto)}
        aria-label={`Ver detalhes de ${projeto.titulo}`}
      >
        Ver detalhes
      </button>
    </article>
  );
}
