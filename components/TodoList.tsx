import React, { useState } from 'react';
import { Plus, Check, X } from 'lucide-react';

interface Todo {
    id: string;
    text: string;
    completed: boolean;
}

export const TodoList: React.FC<{ initialTodos?: Todo[], onSave?: (todos: Todo[]) => void }> = ({ initialTodos = [], onSave }) => {
    const [todos, setTodos] = useState<Todo[]>(initialTodos);
    const [newTodo, setNewTodo] = useState('');

    const updateTodos = (newTodos: Todo[]) => {
        setTodos(newTodos);
        if (onSave) onSave(newTodos);
    };

    const addTodo = () => {
        if (!newTodo.trim()) return;
        const item: Todo = { id: Date.now().toString(), text: newTodo, completed: false };
        updateTodos([...todos, item]);
        setNewTodo('');
    };

    const toggleTodo = (id: string) => {
        updateTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    };

    const removeTodo = (id: string) => {
        updateTodos(todos.filter(t => t.id !== id));
    };

    return (
        <div className="h-full bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col min-h-[250px]">
            <h4 className="font-bold text-gray-900 dark:text-white mb-4 text-sm flex items-center gap-2">
                ✅ المهام
            </h4>

            <div className="flex gap-2 mb-4">
                <input
                    type="text"
                    value={newTodo}
                    onChange={(e) => setNewTodo(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addTodo()}
                    placeholder="مهمة جديدة..."
                    className="flex-1 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-violet-500"
                />
                <button onClick={addTodo} className="p-1.5 bg-violet-600 text-white rounded-lg hover:bg-violet-700">
                    <Plus size={16} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                {todos.map(todo => (
                    <div key={todo.id} className="flex items-center gap-2 text-sm group">
                        <button
                            onClick={() => toggleTodo(todo.id)}
                            className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${todo.completed ? 'bg-green-500 border-green-500 text-white' : 'border-gray-300 dark:border-gray-600 text-transparent hover:border-violet-500'}`}
                        >
                            <Check size={12} strokeWidth={3} />
                        </button>
                        <span className={`flex-1 truncate ${todo.completed ? 'text-gray-400 line-through' : 'text-gray-700 dark:text-gray-200'}`}>
                            {todo.text}
                        </span>
                        <button onClick={() => removeTodo(todo.id)} className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-opacity">
                            <X size={14} />
                        </button>
                    </div>
                ))}
                {todos.length === 0 && (
                    <div className="text-center text-gray-400 text-xs py-4">لا توجد مهام</div>
                )}
            </div>
        </div>
    );
};
