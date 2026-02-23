import { useState, useEffect, useCallback, useRef } from "react";
import { getTasks, saveTask, updateTask, deleteTask } from "../utils/api";
import type { Task } from "../types";

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const loadTasks = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getTasks();
      if (mountedRef.current) {
        setTasks(response.tasks || []);
        setError(null);
      }
    } catch (err) {
      console.error("Failed to load tasks:", err);
      if (mountedRef.current) {
        setError(err instanceof Error ? err : new Error(String(err)));
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  const addTask = useCallback(async (task: Partial<Task>) => {
    const response = await saveTask(task);
    await loadTasks();
    return response;
  }, [loadTasks]);

  const modifyTask = useCallback(async (id: string, updates: Partial<Task>) => {
    await updateTask(id, updates);
    await loadTasks();
  }, [loadTasks]);

  const removeTask = useCallback(async (id: string) => {
    await deleteTask(id);
    await loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  return {
    tasks,
    loading,
    error,
    refresh: loadTasks,
    addTask,
    updateTask: modifyTask,
    deleteTask: removeTask,
  };
}
