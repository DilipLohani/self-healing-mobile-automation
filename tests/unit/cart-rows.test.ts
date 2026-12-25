import { mergeRows, toRows } from '../../src/pages/cart-rows.js';

const name = (text: string) => ({ id: 'x:id/productName', text });
const price = (text: string) => ({ id: 'x:id/productPrice', text });

describe('cart rows', () => {
  it('pairs each name with the price that follows it', () => {
    expect(toRows([name('PG 3 '), price('$110.0'), name('Nike'), price('$55.0')])).toEqual([
      { name: 'PG 3', price: '$110.0' },
      { name: 'Nike', price: '$55.0' },
    ]);
  });

  it('leaves the price open when it is cut off below, and ignores a price whose name is cut off above', () => {
    expect(toRows([price('$1.0'), name('A'), name('B'), price('$2.0')])).toEqual([{ name: 'A' }, { name: 'B', price: '$2.0' }]);
  });

  it('fills in a price that scrolling brought on screen', () => {
    const first = [{ name: 'A', price: '$1.0' }, { name: 'B', price: '$2.0' }, { name: 'C' }];
    expect(mergeRows(first, [{ name: 'C', price: '$3.0' }])).toEqual([...first.slice(0, 2), { name: 'C', price: '$3.0' }]);
  });

  it('appends rows below the overlap and changes nothing when the screen did not move', () => {
    const a = [{ name: 'A', price: '$1.0' }, { name: 'B', price: '$2.0' }];
    expect(mergeRows(a, [{ name: 'B', price: '$2.0' }, { name: 'C', price: '$3.0' }])).toEqual([...a, { name: 'C', price: '$3.0' }]);
    expect(mergeRows(a, a)).toEqual(a);
  });

  it('keeps a product the app lists twice, so a duplicate still fails the test', () => {
    const twice = [{ name: 'A', price: '$1.0' }, { name: 'A', price: '$1.0' }];
    expect(mergeRows([], twice)).toEqual(twice);
    expect(mergeRows(twice, twice)).toEqual(twice);
  });
});
