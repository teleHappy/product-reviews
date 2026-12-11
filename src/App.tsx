import { useRef, useState } from 'react';
import { catalog } from './reviews/review-data';
import { ReviewsDialog } from './reviews/ReviewsDialog';

const defaultProductId = 'voyager-hoodie';

export function App() {
  const [productId, setProductId] = useState(defaultProductId);
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const selector = useRef<HTMLSelectElement>(null);

  return (
    <main className="review-host">
      <h1>Product reviews</h1>
      {catalog?.products.has(productId) ? (
        <>
          <div className="review-host__controls">
            <label className="review-host__product">
              Product
              <select ref={selector} value={productId} onChange={(event) => setProductId(event.target.value)}>
                {[...catalog.products.values()].map((product) => (
                  <option value={product.id} key={product.id}>{product.name}</option>
                ))}
              </select>
            </label>
            <button className="review-button review-button--primary" type="button" ref={opener} onClick={() => setOpen(true)}>
              View reviews
            </button>
          </div>
          <ReviewsDialog
            catalog={catalog}
            productId={productId}
            open={open}
            onClose={() => setOpen(false)}
            opener={opener}
            fallbackFocus={selector}
          />
        </>
      ) : <p role="status">Reviews are unavailable</p>}
    </main>
  );
}
