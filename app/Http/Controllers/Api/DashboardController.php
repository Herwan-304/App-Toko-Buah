<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Customer;
use App\Models\Product;
use App\Models\Transaction;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $period = $request->get('period', 'today');
        $now = Carbon::now();

        $dateRange = match ($period) {
            'today' => [$now->copy()->startOfDay(), $now->copy()->endOfDay()],
            'week' => [$now->copy()->startOfWeek(), $now->copy()->endOfWeek()],
            'month' => [$now->copy()->startOfMonth(), $now->copy()->endOfMonth()],
            'year' => [$now->copy()->startOfYear(), $now->copy()->endOfYear()],
            default => [$now->copy()->startOfDay(), $now->copy()->endOfDay()],
        };

        $totalRevenue = Transaction::where('status', 'completed')
            ->whereBetween('created_at', $dateRange)
            ->sum('total_amount');

        $totalTransactions = Transaction::where('status', 'completed')
            ->whereBetween('created_at', $dateRange)
            ->count();

        $totalProducts = Product::count();
        $totalCustomers = Customer::count();
        $totalCategories = Category::count();

        $recentTransactions = Transaction::with(['user', 'customer', 'details.product'])
            ->where('status', 'completed')
            ->latest()
            ->take(10)
            ->get();

        $topProducts = Product::withCount(['transactionDetails as total_sold' => function ($q) use ($dateRange) {
            $q->whereHas('transaction', function ($q) use ($dateRange) {
                $q->where('status', 'completed')
                    ->whereBetween('created_at', $dateRange);
            })->select(DB::raw('COALESCE(SUM(quantity), 0)'));
        }])->orderByDesc('total_sold')->take(5)->get();

        // Chart data - daily sales for last 7 days
        $chartData = collect();
        for ($i = 6; $i >= 0; $i--) {
            $day = $now->copy()->subDays($i);
            $dayRevenue = Transaction::where('status', 'completed')
                ->whereDate('created_at', $day)
                ->sum('total_amount');
            $chartData->push([
                'date' => $day->format('D'),
                'revenue' => (float) $dayRevenue,
            ]);
        }

        // Stock alerts
        $lowStockProducts = Product::where('stock', '<', 10)->where('stock', '>', 0)->count();
        $outOfStockProducts = Product::where('stock', '=', 0)->count();

        return response()->json([
            'total_revenue' => (float) $totalRevenue,
            'total_transactions' => $totalTransactions,
            'total_products' => $totalProducts,
            'total_customers' => $totalCustomers,
            'total_categories' => $totalCategories,
            'recent_transactions' => $recentTransactions,
            'top_products' => $topProducts,
            'chart_data' => $chartData,
            'low_stock' => $lowStockProducts,
            'out_of_stock' => $outOfStockProducts,
        ]);
    }
}
