import { useEffect, useState } from "react";

import Button from "../../../shared/components/ui/Button";

// A API fica em um plano gratuito que desliga sem acessos e demora para religar.
const SLOW_LOADING_DELAY = 5000;

function LoadingMessage() {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), SLOW_LOADING_DELAY);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div role="status" className="flex flex-col items-center py-12 text-center">
      <div className="w-10 h-10 mb-4 border-4 border-gray-200 border-t-orange-500 rounded-full animate-spin" />

      <p className="text-lg font-semibold text-gray-800">
        Carregando eventos...
      </p>

      {isSlow && (
        <p className="mt-2 max-w-md text-gray-500">
          O servidor está iniciando. Isso pode levar cerca de 2 minutos no
          primeiro acesso.
        </p>
      )}
    </div>
  );
}

function ErrorMessage({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center py-12 text-center">
      <p className="mb-4 text-lg font-semibold text-gray-800">
        Não foi possível carregar os eventos.
      </p>

      <Button type="button" onClick={onRetry}>
        Tentar de novo
      </Button>
    </div>
  );
}

interface EventsLoadStateProps {
  loading: boolean;
  onRetry: () => void;
}

export default function EventsLoadState({
  loading,
  onRetry,
}: EventsLoadStateProps) {
  return loading ? <LoadingMessage /> : <ErrorMessage onRetry={onRetry} />;
}
