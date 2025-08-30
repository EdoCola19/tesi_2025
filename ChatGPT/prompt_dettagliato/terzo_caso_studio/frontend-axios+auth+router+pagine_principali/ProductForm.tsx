import React, { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchProduct, createProduct, updateProduct } from "@/api/products";
import { useNavigate, useParams } from "react-router-dom";

const ProductForm: React.FC = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const nav = useNavigate();
  const qc = useQueryClient();

  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [error, setError] = useState<string | null>(null);

  const { data } = useQuery({
    queryKey: ["product", id],
    queryFn: () => fetchProduct(Number(id)),
    enabled: isEdit,
  });

  useEffect(()=> {
    if (data) {
      setName(data.name); setSku(data.sku);
      setPrice(String(data.price)); setStock(String(data.stock));
    }
  }, [data]);

  const mutateCreate = useMutation({
    mutationFn: () => createProduct({ name, sku, price: Number(price), stock: Number(stock) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["products"] }); nav("/products"); },
    onError: (err: any) => setError(err?.response?.data?.errors?.sku?.[0] ?? err?.response?.data?.message ?? "Errore"),
  });

  const mutateUpdate = useMutation({
    mutationFn: () => updateProduct(Number(id), { name, sku, price: Number(price), stock: Number(stock) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["products"] }); nav("/products"); },
    onError: (err: any) => setError(err?.response?.data?.errors?.sku?.[0] ?? err?.response?.data?.message ?? "Errore"),
  });

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault(); setError(null);
    isEdit ? mutateUpdate.mutate() : mutateCreate.mutate();
  };

  return (
    <main className="container">
      <h2>{isEdit ? "Modifica" : "Nuovo"} Prodotto</h2>
      {error && <div className="error">{error}</div>}
      <form onSubmit={onSubmit} className="form">
        <label>Nome<input value={name} onChange={e=>setName(e.target.value)} required maxLength={120} /></label>
        <label>SKU<input value={sku} onChange={e=>setSku(e.target.value)} required maxLength={32} /></label>
        <label>Prezzo<input type="number" min="0" step="0.01" value={price} onChange={e=>setPrice(e.target.value)} required /></label>
        <label>Stock<input type="number" min="0" step="1" value={stock} onChange={e=>setStock(e.target.value)} required /></label>
        <button type="submit" className="btn">{isEdit ? "Salva" : "Crea"}</button>
      </form>
    </main>
  );
};
export default ProductForm;
