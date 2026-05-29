import { create } from 'zustand';
import type { Task } from '@/types';

interface TaskState {
  tasks: Map<string, Task>;
  taskList: Task[];
  selectedTask: string | null;
  setTasks: (tasks: Task[]) => void;
  addTask: (task: Task) => void;
  updateTask: (task: Task) => void;
  selectTask: (id: string | null) => void;
}

function sortTasks(tasks: Map<string, Task>): Task[] {
  return Array.from(tasks.values()).sort((a, b) => b.createdAt - a.createdAt);
}

export const useTaskStore = create<TaskState>((set) => ({
  tasks: new Map(),
  taskList: [],
  selectedTask: null,
  
  setTasks: (tasks: Task[]) => {
    const taskMap = new Map<string, Task>();
    tasks.forEach(task => taskMap.set(task.id, task));
    set({ tasks: taskMap, taskList: sortTasks(taskMap) });
  },
  
  addTask: (task: Task) => {
    set(state => {
      const newTasks = new Map(state.tasks);
      newTasks.set(task.id, task);
      return { tasks: newTasks, taskList: sortTasks(newTasks) };
    });
  },
  
  updateTask: (task: Task) => {
    set(state => {
      const newTasks = new Map(state.tasks);
      newTasks.set(task.id, task);
      return { tasks: newTasks, taskList: sortTasks(newTasks) };
    });
  },
  
  selectTask: (id: string | null) => {
    set({ selectedTask: id });
  },
}));
