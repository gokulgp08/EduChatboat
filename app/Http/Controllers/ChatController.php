<?php

namespace App\Http\Controllers;

use App\AiAgents\EduHelperAgent;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ChatController extends Controller
{
    /**
     * Handle incoming chat messages.
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function chat(Request $request): JsonResponse
    {
        // Validate the incoming request
        $validated = $request->validate([
            'message' => 'required|string|max:1000',
            'session_id' => 'required|string|max:100',
        ]);

        try {
            // Use the EduHelperAgent with session-based chat history
            // The ::for() method creates a named chat history for persistence
            $response = EduHelperAgent::for($validated['session_id'])
                ->respond($validated['message']);

            return response()->json([
                'success' => true,
                'response' => $response,
                'session_id' => $validated['session_id'],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'error' => 'An error occurred while processing your message.',
                'message' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }
}
