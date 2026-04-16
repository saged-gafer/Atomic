"use client";
import React, { useState } from 'react';
import { Task, useAppContext } from '@/context/AppContext';
import { Plus, CheckCircle, Circle, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { translations, Language } from '@/lib/i18n';

export default function TaskList({ subjectId, tasks, language }: { subjectId: string, tasks: Task[], language: Language }) {
  const { addTask: addTaskContext, toggleTask, deleteTask } = useAppContext();
  const [newTask, setNewTask] = useState('');
  const t = translations[language || 'en'];
  const handleAddTask = () => { if (newTask.trim()) { addTaskContext(subjectId, newTask.trim()); setNewTask(''); } };
  return (
    <div className="mt-4">
      <div className="space-y-2 mb-4">
        {tasks.map(task => (
          <div key={task.id} className="flex items-center justify-between group">
            <div className="flex items-center gap-2 text-card-foreground cursor-pointer flex-1" onClick={() => toggleTask(subjectId, task.id)}>
              {task.completed ? <CheckCircle className="text-emerald-500" size={18} /> : <Circle className="text-muted-foreground" size={18} />}
              <span className={task.completed ? 'line-through text-muted-foreground' : ''}>{task.title}</span>
            </div>
            <button onClick={() => deleteTask(subjectId, task.id)} className="text-muted-foreground hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={14} /></button>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <Input placeholder={t.new_task} value={newTask} onChange={(e) => setNewTask(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAddTask()} className="h-8 text-sm" />
        <Button onClick={handleAddTask} className="h-8 px-2"><Plus size={16} /></Button>
      </div>
    </div>
  );
}
