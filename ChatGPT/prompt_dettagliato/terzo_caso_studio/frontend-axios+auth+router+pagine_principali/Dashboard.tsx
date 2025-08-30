import React from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchProducts } from "@/api/products";

const Dashboard: React.FC = () => {
  const { data } = useQuery({
    queryKey: ["products", { q:"", page:1, perPage:1000 }],
    queryFn: () => fetchProducts({ page: 1, perPage: 1000 }),
  });

  const items = data?.data ?? [];
  const count = items.length;
  const stockValue = items.reduce((sum: number, p: any) => sum + p.price * p.stock, 0);

  return (
    <main className="container">
      <h2>Dashboard</h2>
      <div className="kpi">
        <div className="card"><h3>Prodotti</h3><p>{count}</p></div>
        <div className="card"><h3>Valore stock</h3><p>€ {stockValue.toFixed(2)}</p></div>
      </div>
    </main>
  );
};
export default Dashboard;
