import type { Projeto } from '../types';
import { ItemCard } from './ItemCard';

export interface ListaItensProps {
  projetos: Projeto[];
  onSelecionar: (projeto: Projeto) => void;
}

export function ListaItens({ projetos, onSelecionar }: ListaItensProps) {
  return (
    <div className="grade" role="list" aria-label="Lista de projetos">
      {projetos.map((projeto) => (
        <div key={projeto.id} role="listitem">
          <ItemCard projeto={projeto} onSelecionar={onSelecionar} />
        </div>
      ))}
    </div>
  );
}
