import { CURRENCIES, type Currency } from '../../shared/types';

export function CurrencyPicker({ value, onChange }: { value: Currency; onChange: (currency: Currency) => void }) {
  return (
    <label className="currency-picker">
      Currency
      <select value={value} onChange={(event) => onChange(event.target.value as Currency)}>
        {CURRENCIES.map((currency) => <option key={currency} value={currency}>{currency}</option>)}
      </select>
    </label>
  );
}
