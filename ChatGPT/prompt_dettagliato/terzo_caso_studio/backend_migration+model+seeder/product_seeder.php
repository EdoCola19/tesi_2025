<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder {
    public function run(): void {
        $items = [
            ['name' => 'Laptop 14" Pro', 'sku' => 'LAP14PRO', 'price' => 1099.90, 'stock' => 25],
            ['name' => 'Mouse Wireless', 'sku' => 'MOUWLS01', 'price' => 24.99,  'stock' => 200],
            ['name' => 'Tastiera Meccanica', 'sku' => 'KEYMECH1','price' => 89.00,  'stock' => 80],
            ['name' => 'Monitor 27" IPS', 'sku' => 'MON27IPS','price' => 259.99, 'stock' => 40],
            ['name' => 'SSD NVMe 1TB', 'sku' => 'SSD1TB01', 'price' => 99.90,  'stock' => 150],
            ['name' => 'Hub USB-C 7in1', 'sku' => 'HUBC7IN1','price' => 39.90,  'stock' => 120],
            ['name' => 'Cuffie BT ANC', 'sku' => 'HEADANC1','price' => 149.00, 'stock' => 60],
            ['name' => 'Webcam 1080p', 'sku' => 'WEB1080P','price' => 49.90,  'stock' => 90],
            ['name' => 'Microfono USB', 'sku' => 'MICUSB01','price' => 59.00,  'stock' => 70],
            ['name' => 'Sedia Ergonomica', 'sku' => 'CHAIRER1','price' => 199.00, 'stock' => 15],
            ['name' => 'Dock Thunderbolt', 'sku' => 'DOCKTB01','price' => 229.00, 'stock' => 22],
            ['name' => 'Router Wi-Fi 6', 'sku' => 'RTWF6A01','price' => 129.00, 'stock' => 55],
            ['name' => 'Power Bank 20k', 'sku' => 'PWBK20K1','price' => 39.90,  'stock' => 180],
            ['name' => 'Cavo USB-C 2m', 'sku' => 'CABC2M01','price' => 12.90,  'stock' => 300],
            ['name' => 'Caricatore 65W', 'sku' => 'CHRG65W1','price' => 29.90,  'stock' => 160],
            ['name' => 'Tablet 11"', 'sku' => 'TAB11A01',  'price' => 349.00, 'stock' => 35],
            ['name' => 'Smartwatch', 'sku' => 'SMWTCH01',  'price' => 199.00, 'stock' => 45],
            ['name' => 'Case ITX', 'sku' => 'CASEITX1',   'price' => 79.00,  'stock' => 50],
            ['name' => 'Ventola 120mm', 'sku' => 'FAN120M1','price' => 9.90,   'stock' => 400],
            ['name' => 'GPU Mid-range', 'sku' => 'GPU5500X', 'price' => 299.00, 'stock' => 20],
            ['name' => 'CPU 8-core', 'sku' => 'CPU8C2025',  'price' => 249.00, 'stock' => 18],
            ['name' => 'RAM 32GB Kit', 'sku' => 'RAM32G01', 'price' => 109.00, 'stock' => 75],
            ['name' => 'HDD 4TB', 'sku' => 'HDD4TB01',      'price' => 79.00,  'stock' => 90],
            ['name' => 'Alimentatore 650W', 'sku' => 'PSU650W1','price' => 89.00,'stock' => 40],
            ['name' => 'Supporto Laptop', 'sku' => 'STNDLAP1','price' => 29.90, 'stock' => 110],
        ];
        foreach ($items as $i) { Product::create($i); }
    }
}
