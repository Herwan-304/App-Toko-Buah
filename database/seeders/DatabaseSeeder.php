<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Customer;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::create([
            'name' => 'Admin',
            'email' => 'admin@tokobuah.com',
            'password' => bcrypt('password'),
            'role' => 'admin',
            'phone' => '081234567890',
        ]);

        User::create([
            'name' => 'Pemilik',
            'email' => 'owner@tokobuah.com',
            'password' => bcrypt('password'),
            'role' => 'owner',
            'phone' => '081234567891',
        ]);

        User::create([
            'name' => 'Kasir',
            'email' => 'kasir@tokobuah.com',
            'password' => bcrypt('password'),
            'role' => 'cashier',
            'phone' => '081234567892',
        ]);

        $categories = [
            ['name' => 'Buah Lokal', 'description' => 'Buah-buahan dari petani lokal Indonesia'],
            ['name' => 'Buah Import', 'description' => 'Buah-buahan impor berkualitas tinggi'],
            ['name' => 'Buah Organik', 'description' => 'Buah-buahan organik tanpa pestisida'],
            ['name' => 'Buah Tropis', 'description' => 'Buah-buahan tropis khas Indonesia'],
            ['name' => 'Sayuran Segar', 'description' => 'Sayuran segar langsung dari kebun'],
        ];

        foreach ($categories as $cat) {
            Category::create($cat);
        }

        $products = [
            ['category_id' => 1, 'name' => 'Apel Malang', 'price' => 25000, 'stock' => 50, 'barcode' => 'BR-001'],
            ['category_id' => 1, 'name' => 'Jeruk Pontianak', 'price' => 18000, 'stock' => 40, 'barcode' => 'BR-002'],
            ['category_id' => 1, 'name' => 'Mangga Indramayu', 'price' => 22000, 'stock' => 30, 'barcode' => 'BR-003'],
            ['category_id' => 2, 'name' => 'Anggur Merah', 'price' => 45000, 'stock' => 25, 'barcode' => 'BR-004'],
            ['category_id' => 2, 'name' => 'Kiwi Hijau', 'price' => 35000, 'stock' => 20, 'barcode' => 'BR-005'],
            ['category_id' => 2, 'name' => 'Strawberry', 'price' => 30000, 'stock' => 35, 'barcode' => 'BR-006'],
            ['category_id' => 3, 'name' => 'Pisang Organik', 'price' => 15000, 'stock' => 45, 'barcode' => 'BR-007'],
            ['category_id' => 3, 'name' => 'Alpukat Organik', 'price' => 20000, 'stock' => 28, 'barcode' => 'BR-008'],
            ['category_id' => 4, 'name' => 'Nanas Madu', 'price' => 12000, 'stock' => 35, 'barcode' => 'BR-009'],
            ['category_id' => 4, 'name' => 'Pepaya California', 'price' => 10000, 'stock' => 40, 'barcode' => 'BR-010'],
            ['category_id' => 4, 'name' => 'Jambu Kristal', 'price' => 16000, 'stock' => 25, 'barcode' => 'BR-011'],
            ['category_id' => 5, 'name' => 'Bayam Hijau', 'price' => 5000, 'stock' => 30, 'barcode' => 'BR-012'],
            ['category_id' => 5, 'name' => 'Kangkung', 'price' => 4000, 'stock' => 35, 'barcode' => 'BR-013'],
            ['category_id' => 5, 'name' => 'Tomat Cherry', 'price' => 8000, 'stock' => 20, 'barcode' => 'BR-014'],
            ['category_id' => 5, 'name' => 'Brokoli', 'price' => 12000, 'stock' => 15, 'barcode' => 'BR-015'],
        ];

        foreach ($products as $prod) {
            Product::create($prod);
        }

        Customer::create(['name' => 'Budi Santoso', 'email' => 'budi@email.com', 'phone' => '081111111111', 'address' => 'Jl. Merdeka No. 1, Jakarta', 'points' => 150]);
        Customer::create(['name' => 'Siti Rahayu', 'email' => 'siti@email.com', 'phone' => '082222222222', 'address' => 'Jl. Sudirman No. 2, Bandung', 'points' => 85]);
        Customer::create(['name' => 'Ahmad Rizki', 'email' => 'ahmad@email.com', 'phone' => '083333333333', 'address' => 'Jl. Gatot Subroto No. 3, Surabaya', 'points' => 200]);
    }
}
