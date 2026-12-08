<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class EnsureRole
{
    public function handle(Request $request, Closure $next, string ...$roles)
    {
        $user = $request->user();
        $roleName = $user?->role?->role_name;

        if (!$user || $user->status !== 'active' || !in_array($roleName, $roles, true)) {
            return response()->json([
                'success' => false,
                'message' => 'Akses khusus Admin.',
            ], 403);
        }

        return $next($request);
    }
}
