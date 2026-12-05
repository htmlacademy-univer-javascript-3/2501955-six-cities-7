import type { ReactElement } from 'react';
import styles from './loader.module.css';

type LoaderProps = {
  label: string;
};

function Loader({ label }: LoaderProps): ReactElement {
  return (
    <div className={styles.loader} role="status">
      <span className={styles.loader__spinner} aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export default Loader;
