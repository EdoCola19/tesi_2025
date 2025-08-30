import React, { useEffect, useState } from 'react';
import { getProducts } from '../api';

export default function ProductList({ token }) {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    getProducts(token).then(res => setProducts(res.data));
  }, [token]);

  return (
    <ul>
      {products.map(p => <li key={p.id}>{p.name} - €{p.price}</li>)}
    </ul>
  );
}
