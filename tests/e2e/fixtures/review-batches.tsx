import { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { normalizeCatalog } from '../../../src/reviews/review-data';
import { ReviewsDialog } from '../../../src/reviews/ReviewsDialog';

const products = [
  { product_id: 'seventeen', name: 'Seventeen reviews', count: 17 },
  { product_id: 'thirteen', name: 'Thirteen reviews', count: 13 },
];
const reviewers = Array.from({ length: 17 }, (_, index) => ({
  user_id: `reviewer-${index + 1}`,
  name: `Reviewer ${index + 1}`,
}));
const testCatalog = normalizeCatalog({
  products,
  reviewers,
  reviews: products.flatMap(({ product_id, count }) => reviewers.slice(0, count).map(({ user_id }, index) => ({
    product_id,
    user_id,
    rating: 5,
    created_at: `2024-05-${30 - index}`,
  }))),
});

if (!testCatalog) throw new Error('Invalid review batch fixture');
const catalog = testCatalog;

function FixtureApp() {
  const [productId, setProductId] = useState('seventeen');
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);

  return (
    <main>
      <label htmlFor="fixture-product">Product</label>
      <select id="fixture-product" value={productId} onChange={(event) => setProductId(event.target.value)}>
        {products.map(({ product_id, name }) => <option value={product_id} key={product_id}>{name}</option>)}
      </select>
      <button type="button" ref={opener} onClick={() => setOpen(true)}>View reviews</button>
      <ReviewsDialog catalog={catalog} productId={productId} open={open} onClose={() => setOpen(false)} opener={opener} />
    </main>
  );
}

const root = document.getElementById('root');
if (!root) throw new Error('Missing fixture root');
createRoot(root).render(<FixtureApp />);
