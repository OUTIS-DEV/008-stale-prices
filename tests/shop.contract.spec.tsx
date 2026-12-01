import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { ADMIN_TOKEN, routeFetchTo, startApi, type RunningApi } from './helpers';

let api: RunningApi;
let restoreFetch: () => void;
beforeEach(async () => {
  api = await startApi();
  restoreFetch = routeFetchTo(api.origin);
});
afterEach(async () => {
  restoreFetch();
  await api.close();
});

async function openProduct(name: string) {
  render(<App />);
  await userEvent.click(await screen.findByRole('button', { name: new RegExp(name) }));
  return screen.findByRole('article', { name: 'Product details' });
}

describe('the shop', () => {
  it('shows the catalogue and a product page in pounds', async () => {
    const page = await openProduct('Ethiopia Guji');
    expect(within(page).getByRole('heading', { name: 'Ethiopia Guji' })).toBeInTheDocument();
    expect(screen.getByTestId('product-price')).toHaveTextContent('£12.00');
    expect(screen.getByTestId('card-price-house-espresso')).toHaveTextContent('£9.00');
  });

  it('shows the open product in the currency the shopper picks', async () => {
    await openProduct('Ethiopia Guji');
    await screen.findByText('£12.00', { selector: '[data-testid="product-price"]' });

    await userEvent.selectOptions(screen.getByLabelText('Currency'), 'EUR');

    await waitFor(() => expect(screen.getByTestId('card-price-ethiopia-guji')).toHaveTextContent('€14.04'));
    await waitFor(() => expect(screen.getByTestId('product-price')).toHaveTextContent('€14.04'));
  });

  it('shows the new price on the product page after an admin changes it', async () => {
    await openProduct('Ethiopia Guji');
    await screen.findByText('£12.00', { selector: '[data-testid="product-price"]' });

    const admin = screen.getByRole('form', { name: 'Price admin' });
    await userEvent.selectOptions(within(admin).getByLabelText('Product'), 'ethiopia-guji');
    await userEvent.type(within(admin).getByLabelText('New price (£)'), '14.00');
    await userEvent.type(within(admin).getByLabelText('Admin token'), ADMIN_TOKEN);
    await userEvent.click(within(admin).getByRole('button', { name: 'Update price' }));

    expect(await within(admin).findByRole('status')).toHaveTextContent('Saved: ethiopia-guji now costs £14.00');
    expect(screen.getByTestId('card-price-ethiopia-guji')).toHaveTextContent('£14.00');
    expect(screen.getByTestId('product-price')).toHaveTextContent('£14.00');
  });
});
