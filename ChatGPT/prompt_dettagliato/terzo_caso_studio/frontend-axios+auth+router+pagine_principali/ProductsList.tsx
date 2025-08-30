import React, { useState } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { fetchProducts, deleteProduct, Product } from "@/api/products";
import { Link } from "react-router-dom";

const ProductsList: React.FC = () => {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const { data, isLoading, error } = useQuery({
    queryKey: ["products", { q, minPrice, maxPrice, page, perPage }],
    queryFn: () => fetchProducts({ q, minPrice, maxPrice, page, perPage }),
    keepPreviousData: true,
  });

  const remove = useMutation({
    mutationFn: (id: number) => deleteProduct(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });

  if (isLoading) return <p>Caricamento...</p>;
  if (error) return <p>Errore nel caricamento</p>;

  const items = data!.data as Product[];
  const meta = data!.meta;

  return (
    <main className="container">
      <h2>Prodotti</h2>

      <div className="filters">
        <input placeholder="Cerca (nome/sku)" value={q} onChange={(e)=>setQ(e.target.value)} />
        <input placeholder="Prezzo min" value={minPrice} onChange={(e)=>setMinPrice(e.target.value)} />
        <input placeholder="Prezzo max" value={maxPrice} onChange={(e)=>setMaxPrice(e.target.value)} />
        <select value={perPage} onChange={(e)=>{setPerPage(parseInt(e.target.value)); setPage(1);}}>
          <option value={5}>5</option><option value={10}>10</option><option value={20}>20</option>
        </select>
        <Link to="/products/new" className="btn">Nuovo</Link>
      </div>

      <table className="table">
        <thead><tr><th>ID</th><th>Nome</th><th>SKU</th><th>Prezzo</th><th>Stock</th><th></th></tr></thead>
        <tbody>
        {items.map(p=>(
          <tr key={p.id}>
            <td>{p.id}</td><td>{p.name}</td><td>{p.sku}</td><td>€ {p.price.toFixed(2)}</td><td>{p.stock}</td>
            <td>
              <Link to={`/products/${p.id}/edit`}>Modifica</Link>{" "}
              <button onClick={()=> remove.mutate(p.id)} disabled={remove.isPending}>Elimina</button>
            </td>
          </tr>
        ))}
        </tbody>
      </table>

      <div className="pagination">
        <button disabled={meta.currentPage<=1} onClick={()=>setPage(p=>p-1)}>« Prev</button>
        <span>Pagina {meta.currentPage} / {meta.lastPage}</span>
        <button disabled={meta.currentPage>=meta.lastPage} onClick={()=>setPage(p=>p+1)}>Next »</button>
      </div>
    </main>
  );
};
export default ProductsList;
