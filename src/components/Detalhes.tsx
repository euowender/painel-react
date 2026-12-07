import { useEffect, useRef } from 'react';
import { PRIORIDADE_LABEL, STATUS_LABEL, type Projeto } from '../types';
import { formatarPrazo } from './ItemCard';

export interface DetalhesProps {
  projeto: Projeto;
  onFechar: () => void;
}

const SELETOR_FOCAVEL =
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export function Detalhes({ projeto, onFechar }: DetalhesProps) {
  const fecharRef = useRef<HTMLButtonElement>(null);
  const dialogoRef = useRef<HTMLDivElement>(null);
  const onFecharRef = useRef(onFechar);
  onFecharRef.current = onFechar;

  useEffect(() => {
    const elementoAnterior = document.activeElement as HTMLElement | null;
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    fecharRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onFecharRef.current();
        return;
      }
      if (event.key !== 'Tab' || !dialogoRef.current) return;

      // Prende o foco dentro do diálogo (focus trap): Tab/Shift+Tab ciclam
      // apenas pelos elementos focáveis do modal.
      const focaveis = Array.from(
        dialogoRef.current.querySelectorAll<HTMLElement>(SELETOR_FOCAVEL),
      ).filter((el) => !el.hasAttribute('disabled'));
      if (focaveis.length === 0) {
        event.preventDefault();
        return;
      }
      const primeiro = focaveis[0];
      const ultimo = focaveis[focaveis.length - 1];
      if (event.shiftKey && document.activeElement === primeiro) {
        event.preventDefault();
        ultimo.focus();
      } else if (!event.shiftKey && document.activeElement === ultimo) {
        event.preventDefault();
        primeiro.focus();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = overflowAnterior;
      // Devolve o foco a quem abriu o modal (ex.: botão "Ver detalhes").
      elementoAnterior?.focus?.();
    };
  }, []);

  return (
    <div className="modal-fundo" onClick={onFechar}>
      <div
        ref={dialogoRef}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="detalhes-titulo"
        aria-describedby="detalhes-descricao"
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

        <p id="detalhes-descricao">{projeto.descricao}</p>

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
