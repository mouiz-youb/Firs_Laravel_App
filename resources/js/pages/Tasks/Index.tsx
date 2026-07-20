import React, { useState } from 'react';
import { useForm, router } from '@inertiajs/react';

// 1. Define types matching your database schema
interface Task {
    id: number;
    title: string;
    description: string | null;
    created_at: string;
}

interface Props {
    tasks: Task[];
}

export default function Index({ tasks }: Props) {
    // State to track which task is currently being edited inline
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editTitle, setEditTitle] = useState('');
    const [editDescription, setEditDescription] = useState('');

    // Inertia form hook for handling NEW task creation
    const { data, setData, post, processing, errors, reset } = useForm({
        title: '',
        description: '',
    });

    // Handle submitting a NEW task (Triggers the store() method in PHP)
    const handleCreateSubmit = (e: React.ChangeEvent) => {
        e.preventDefault();
        post('/tasks', {
            onSuccess: () => reset(), // Clears the form fields when saved successfully
        });
    };

    // Handle updating an existing task (Triggers the update() method in PHP)
    const handleUpdateSubmit = (e: React.FormEvent, id: number) => {
        e.preventDefault();
        router.put(`/tasks/${id}`, {
            title: editTitle,
            description: editDescription,
        }, {
            onSuccess: () => setEditingId(null), // Close the edit inputs upon success
        });
    };

    // Handle deleting a task (Triggers the destroy() method in PHP)
    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this task?')) {
            router.delete(`/tasks/${id}`);
        }
    };

    // Helper to open the edit inputs for a specific task row
    const startEditing = (task: Task) => {
        setEditingId(task.id);
        setEditTitle(task.title);
        setEditDescription(task.description || '');
    };

    return (
        <div style={{ padding: '40px', fontFamily: 'sans-serif', maxWidth: '700px', margin: '0 auto', color: '#111827' }}>
            <h1 style={{ fontSize: '2rem', color: '#1e40af', marginBottom: '24px' }}>Task Dashboard 📋</h1>

            {/* --- CREATE NEW TASK FORM --- */}
            <form onSubmit={handleCreateSubmit} style={{ background: '#f3f4f6', padding: '20px', borderRadius: '8px', marginBottom: '32px' }}>
                <h3 style={{ marginTop: 0, marginBottom: '12px' }}>Add New Task</h3>
                
                <div style={{ marginBottom: '12px' }}>
                    <input
                        type="text"
                        placeholder="Task Title"
                        value={data.title}
                        onChange={(e) => setData('title', e.target.value)}
                        style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                    />
                    {errors.title && <p style={{ color: '#dc2626', fontSize: '0.85rem', marginTop: '4px' }}>{errors.title}</p>}
                </div>

                <div style={{ marginBottom: '12px' }}>
                    <textarea
                        placeholder="Task Description (Optional)"
                        value={data.description}
                        onChange={(e) => setData('description', e.target.value)}
                        style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', minHeight: '60px' }}
                    />
                    {errors.description && <p style={{ color: '#dc2626', fontSize: '0.85rem', marginTop: '4px' }}>{errors.description}</p>}
                </div>

                <button type="submit" disabled={processing} style={{ background: '#2563eb', color: 'white', padding: '10px 16px', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                    {processing ? 'Saving...' : 'Create Task'}
                </button>
            </form>

            {/* --- DISPLAY TASK LIST --- */}
            <h3 style={{ marginBottom: '12px' }}>All Active Tasks ({tasks.length})</h3>
            {tasks.length === 0 ? (
                <p style={{ color: '#6b7280', fontStyle: 'italic' }}>No tasks found. Create one above!</p>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {tasks.map((task) => (
                        <div key={task.id} style={{ border: '1px solid #e5e7eb', padding: '16px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', backgroundColor: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                            
                            {/* Conditional Rendering: Show input forms if editing, otherwise show pure text */}
                            {editingId === task.id ? (
                                <form onSubmit={(e) => handleUpdateSubmit(e, task.id)} style={{ flexGrow: 1, marginRight: '16px' }}>
                                    <input 
                                        type="text" 
                                        value={editTitle} 
                                        onChange={(e) => setEditTitle(e.target.value)} 
                                        style={{ width: '100%', padding: '6px', marginBottom: '8px', borderRadius: '4px', border: '1px solid #93c5fd' }}
                                        required
                                    />
                                    <textarea 
                                        value={editDescription} 
                                        onChange={(e) => setEditDescription(e.target.value)} 
                                        style={{ width: '100%', padding: '6px', marginBottom: '8px', borderRadius: '4px', border: '1px solid #93c5fd' }}
                                    />
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <button type="submit" style={{ background: '#10b981', color: 'white', padding: '4px 12px', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Save</button>
                                        <button type="button" onClick={() => setEditingId(null)} style={{ background: '#6b7280', color: 'white', padding: '4px 12px', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
                                    </div>
                                </form>
                            ) : (
                                <div style={{ flexGrow: 1, paddingRight: '16px' }}>
                                    <h4 style={{ margin: '0 0 4px 0', fontSize: '1.1rem', color: '#111827' }}>{task.title}</h4>
                                    <p style={{ margin: 0, color: '#4b5563', fontSize: '0.95rem' }}>{task.description || <span style={{ color: '#9ca3af', fontStyle: 'italic' }}>No description provided.</span>}</p>
                                </div>
                            )}

                            {/* --- ACTION BUTTONS --- */}
                            {editingId !== task.id && (
                                <div style={{ display: 'flex', gap: '8px', shrink: 0 }}>
                                    <button onClick={() => startEditing(task)} style={{ background: '#f59e0b', color: 'white', padding: '6px 12px', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                                        Edit
                                    </button>
                                    <button onClick={() => handleDelete(task.id)} style={{ background: '#ef4444', color: 'white', padding: '6px 12px', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                                        Delete
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}