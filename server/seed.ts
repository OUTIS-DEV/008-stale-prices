/** Deterministic catalogue. Base prices are in pence (GBP). */
export type StoredProduct = {
  id: string;
  name: string;
  origin: string;
  roast: 'Light' | 'Medium' | 'Dark';
  weightGrams: number;
  description: string;
  notes: string[];
  basePricePence: number;
  priceUpdatedAt: string;
};

const PRICED_AT = '2028-05-02T08:00:00.000Z';

export const SEED_PRODUCTS: StoredProduct[] = [
  {
    id: 'ethiopia-guji', name: 'Ethiopia Guji', origin: 'Guji, Ethiopia', roast: 'Light', weightGrams: 250,
    description: 'Washed heirloom lots from smallholders around Shakiso.', notes: ['bergamot', 'peach', 'jasmine'],
    basePricePence: 1200, priceUpdatedAt: PRICED_AT,
  },
  {
    id: 'colombia-huila', name: 'Colombia Huila', origin: 'Huila, Colombia', roast: 'Medium', weightGrams: 250,
    description: 'A co-operative blend from the slopes above Pitalito.', notes: ['red apple', 'caramel', 'cocoa'],
    basePricePence: 1050, priceUpdatedAt: PRICED_AT,
  },
  {
    id: 'sumatra-mandheling', name: 'Sumatra Mandheling', origin: 'North Sumatra, Indonesia', roast: 'Dark', weightGrams: 250,
    description: 'Wet-hulled, heavy and low in acidity.', notes: ['cedar', 'dark chocolate', 'molasses'],
    basePricePence: 1100, priceUpdatedAt: PRICED_AT,
  },
  {
    id: 'house-espresso', name: 'House Espresso', origin: 'Brazil and Colombia', roast: 'Medium', weightGrams: 250,
    description: 'Our everyday espresso, built for milk.', notes: ['hazelnut', 'toffee', 'milk chocolate'],
    basePricePence: 900, priceUpdatedAt: PRICED_AT,
  },
  {
    id: 'kenya-nyeri', name: 'Kenya Nyeri', origin: 'Nyeri, Kenya', roast: 'Light', weightGrams: 250,
    description: 'SL28 and SL34 from the Tekangu society.', notes: ['blackcurrant', 'grapefruit', 'brown sugar'],
    basePricePence: 1350, priceUpdatedAt: PRICED_AT,
  },
  {
    id: 'swiss-water-decaf', name: 'Swiss Water Decaf', origin: 'Cauca, Colombia', roast: 'Medium', weightGrams: 250,
    description: 'Decaffeinated with water only, no solvents.', notes: ['plum', 'biscuit', 'cocoa nib'],
    basePricePence: 1000, priceUpdatedAt: PRICED_AT,
  },
];
