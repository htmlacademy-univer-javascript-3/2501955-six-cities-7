import { fireEvent, render, type RenderResult } from '@testing-library/react';
import type { FormEventHandler } from 'react';

export function submitForm(onSubmit: FormEventHandler<HTMLFormElement>): void {
  const form: RenderResult = render(<form onSubmit={onSubmit} data-testid="test-form" />);
  fireEvent.submit(form.getByTestId('test-form'));
  form.unmount();
}
