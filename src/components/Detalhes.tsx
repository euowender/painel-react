import { useEffect, useRef } from 'react';
import { PRIORIDADE_LABEL, STATUS_LABEL, type Projeto } from '../types';
import { formatarPrazo } from './ItemCard';

export interface DetalhesProps {
  projeto: Projeto;
  onFechar: () => void;
}

export function Detalhes({ projeto, onFechar }: DetalhesProps) {
  const fecharRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    fecharRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onFechar();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onFechar]);

  return (
    <div className="modal-fundo" onClick={onFechar}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="detalhes-titulo"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="modal-cabecalho">
          <h2 id="detalhes-titulo">{projeto.titulo}</h2>
          <button
            ref={fecharRef}
            type="button"
            className="botao-fechar"
            onClick={onFechar}
            aria-label="Fechar detalhes"
          >
            Fechar
          </button>
        </header>

        <p>{projeto.descricao}</p>

        <dl className="detalhes-lista">
          <div>
            <dt>Status</dt>
            <dd>{STATUS_LABEL[projeto.status]}</dd>
          </div>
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
          <div>
            <dt>Progresso</dt>
            <dd>{projeto.progresso}%</dd>
          </div>
        </dl>

        {projeto.tags.length > 0 && (
          <p className="tags">
            <strong>Tags:</strong> {projeto.tags.join(', ')}
          </p>
        )}
      </div>
    </div>
  );
}
