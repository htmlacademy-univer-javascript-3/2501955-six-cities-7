import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Loader from './loader';

describe('Loader', () => {
  it('should announce the supplied loading message', () => {
    render(<Loader label="Loading offers..." />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading offers...');
  });
});
