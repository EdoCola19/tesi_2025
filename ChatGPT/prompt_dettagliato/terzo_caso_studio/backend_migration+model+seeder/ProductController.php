<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProductStoreRequest;
use App\Http\Requests\ProductUpdateRequest;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller {
    public function index(Request $req) {
        $q        = trim((string)$req->query('q', ''));
        $minPrice = $req->query('minPrice');
        $maxPrice = $req->query('maxPrice');
        $perPage  = (int)($req->query('perPage', 10));

        $query = Product::query();

        if ($q !== '') {
            $query->where(function($s) use ($q) {
                $s->where('name','like',"%{$q}%")
                  ->orWhere('sku','like',"%{$q}%");
            });
        }
        if ($minPrice !== null && $minPrice !== '') {
            $query->where('price','>=',(float)$minPrice);
        }
        if ($maxPrice !== null && $maxPrice !== '') {
            $query->where('price','<=',(float)$maxPrice);
        }

        $products = $query->orderBy('id','desc')->paginate($perPage)->appends($req->query());

        return response()->json([
            'data' => $products->items(),
            'meta' => [
                'currentPage' => $products->currentPage(),
                'perPage'     => $products->perPage(),
                'total'       => $products->total(),
                'lastPage'    => $products->lastPage(),
            ],
        ]);
    }

    public function show(int $id) {
        $p = Product::findOrFail($id);
        return response()->json($p);
    }

    public function store(ProductStoreRequest $req) {
        $p = Product::create($req->validated());
        return response()->json($p, 201);
    }

    public function update(ProductUpdateRequest $req, int $id) {
        $p = Product::findOrFail($id);
        $p->fill($req->validated())->save();
        return response()->json($p);
    }

    public function destroy(int $id) {
        $p = Product::findOrFail($id);
        $p->delete();
        return response()->json(['message' => 'Deleted'], 200);
    }
}
