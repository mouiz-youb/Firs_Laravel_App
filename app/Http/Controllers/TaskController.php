<?php

namespace App\Http\Controllers;

use App\Models\Task;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TaskController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $allTasks = Task::latest('created_at')->get();
        return Inertia::render("Tasks/Index",[
            "tasks" =>$allTasks
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(Request $request)
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        // 1. Validate the incoming data from your React form
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            "description"=>"nullable|string"

        ]);

        // 2. Create the task using the validated data
        $task = Task::create($validated);

        // 3. Redirect back to the task list view
        // Inertia is smart! It will refresh the React props automatically without changing pages.
        // return response()->json([
        //     'success' => true,
        //     'message' => 'Task created successfully!',
        //     'data' => $task
        // ] , 201 );
        return redirect()->route('tasks.index');
    }

    /**
     * Display the specified resource.
     */
    public function show(Task $task)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit( Task $task)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Task $task)
    {
        $validated = $request->validate([
            'title'       => 'required|string|max:255',
            'description' => 'nullable|string',
        ]);
        $task->update($validated);
        return redirect()->route('tasks.index');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Task $task)
    {
        $task->delete("delete");
        return redirect()->route('tasks.index');
    }
}
