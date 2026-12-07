export interface EstadoVazioProps {
  onLimpar: () => void;
}

export function EstadoVazio({ onLimpar }: EstadoVazioProps) {
  return (
    <div className="estado-vazio" role="status">
      <h2>Nenhum projeto encontrado</h2>
      <p>Tente ajustar a busca ou limpar os filtros para ver todos os projetos.</p>
      <button type="button" className="botao-primario" onClick={onLimpar}>
        Limpar filtros
      </button>
    </div>
  );
}

export function Carregando() {
  return (
    <div className="carregando" role="status" aria-label="Carregando projetos">
      <p>Carregando projetos…</p>
      <div className="skeleton-grade" aria-hidden="true">
        <div className="skeleton" />
        <div className="skeleton" />
        <div className="skeleton" />
      </div>
    </div>
  );
}

export interface EstadoErroProps {
  mensagem: string;
  onTentarNovamente: () => void;
}

export function EstadoErro({ mensagem, onTentarNovamente }: EstadoErroProps) {
  return (
    <div className="estado-erro" role="alert">
      <h2>Não foi possível carregar os projetos</h2>
      <p>{mensagem}</p>
      <button type="button" className="botao-primario" onClick={onTentarNovamente}>
        Tentar novamente
      </button>
    </div>
  );
}
