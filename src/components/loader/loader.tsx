import type { ReactElement } from 'react';
import './loader.module.css';

type LoaderProps = {
  label: string;
};

function Loader({ label }: LoaderProps): ReactElement {
  return (
    <div className="loader" role="status">
      <span className="loader__spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export default Loader;
