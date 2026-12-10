import { useCallback, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

/**
 * Normalizes a subtasks array into clean { id, title, completed } objects.
 */
function sanitizeSubtasks(subtasks) {
  if (!Array.isArray(subtasks)) return [];
  return subtasks
    .map((item, idx) => ({
      id: item?.id || `step-${Date.now()}-${idx}`,
      title: String(item?.title || '').trim().slice(0, 200),
      completed: Boolean(item?.completed),
    }))
    .filter((item) => item.title.length > 0);
}

/**
 * Manages CRUD operations, optimistic UI updates, subtasks/steps checklists,
 * and persistent drag-and-drop reordering for the authenticated user's private tasks.
 */
export function useTasks() {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTasks = useCallback(async () => {
    if (!userId || !isSupabaseConfigured) {
      setTasks([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const { data, error: fetchError } = await supabase
      .from('tasks')
      .select('id, user_id, title, description, due_date, priority, category, completed, position, subtasks, created_at')
      .eq('user_id', userId)
      .order('position', { ascending: true })
      .order('created_at', { ascending: false });

    if (fetchError) {
      setError('Could not load your tasks. Please check your connection and try again.');
      console.error('Error fetching tasks:', fetchError);
    } else {
      setTasks(
        (data ?? []).map((item) => ({
          ...item,
          subtasks: Array.isArray(item.subtasks) ? item.subtasks : [],
        }))
      );
    }

    setLoading(false);
  }, [userId]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  /**
   * Persists a full ordered list of task IDs to PostgreSQL.
   */
  const persistOrder = useCallback(
    async (orderedIds) => {
      if (!user || orderedIds.length === 0) return { error: null };

      // Preferred atomic RPC (respects RLS via SECURITY INVOKER)
      const { error: rpcError } = await supabase.rpc('reorder_tasks', {
        task_ids: orderedIds,
      });

      if (!rpcError) {
        return { error: null };
      }

      // Fallback to direct row updates if RPC is unavailable
      const results = await Promise.all(
        orderedIds.map((taskId, index) =>
          supabase
            .from('tasks')
            .update({ position: index })
            .eq('id', taskId)
            .eq('user_id', user.id)
        )
      );

      const firstError = results.find((r) => r.error)?.error ?? null;
      return { error: firstError };
    },
    [user]
  );

  const addTask = useCallback(
    async ({
      title,
      description = '',
      due_date = null,
      priority = 'medium',
      category = 'Personal',
      subtasks = [],
    }) => {
      if (!user) return { error: 'You must be logged in to add tasks.' };

      const payload = {
        user_id: user.id,
        title: title.trim(),
        description: description.trim(),
        due_date: due_date || null,
        priority,
        category: category.trim() || 'Personal',
        completed: false,
        position: 0,
        subtasks: sanitizeSubtasks(subtasks),
      };

      const { data, error: insertError } = await supabase
        .from('tasks')
        .insert(payload)
        .select()
        .single();

      if (insertError) {
        console.error('Error creating task:', insertError);
        return { error: 'Could not save task. Please try again.' };
      }

      let updatedIds = [];
      setTasks((prev) => {
        const next = [data, ...prev].map((item, idx) => ({ ...item, position: idx }));
        updatedIds = next.map((item) => item.id);
        return next;
      });

      if (updatedIds.length > 1) {
        await persistOrder(updatedIds);
      }

      return { data, error: null };
    },
    [user, persistOrder]
  );

  const updateTask = useCallback(
    async (taskId, updates) => {
      if (!user) return { error: 'You must be logged in to update tasks.' };

      const cleanUpdates = {
        ...(updates.title !== undefined ? { title: updates.title.trim() } : {}),
        ...(updates.description !== undefined ? { description: updates.description.trim() } : {}),
        ...(updates.due_date !== undefined ? { due_date: updates.due_date || null } : {}),
        ...(updates.priority !== undefined ? { priority: updates.priority } : {}),
        ...(updates.category !== undefined ? { category: updates.category.trim() || 'Personal' } : {}),
        ...(updates.completed !== undefined ? { completed: Boolean(updates.completed) } : {}),
        ...(updates.subtasks !== undefined ? { subtasks: sanitizeSubtasks(updates.subtasks) } : {}),
      };

      let snapshot = null;
      setTasks((prev) => {
        snapshot = prev;
        return prev.map((t) => (t.id === taskId ? { ...t, ...cleanUpdates } : t));
      });

      const { data, error: updateError } = await supabase
        .from('tasks')
        .update(cleanUpdates)
        .eq('id', taskId)
        .eq('user_id', user.id)
        .select()
        .single();

      if (updateError) {
        console.error('Error updating task:', updateError);
        if (snapshot) setTasks(snapshot);
        return { error: 'Could not update task. Please try again.' };
      }

      setTasks((prev) => prev.map((t) => (t.id === taskId ? data : t)));
      return { data, error: null };
    },
    [user]
  );

  const toggleTask = useCallback(
    async (taskId) => {
      const target = tasks.find((t) => t.id === taskId);
      if (!target) return { error: 'Task not found.' };
      return updateTask(taskId, { completed: !target.completed });
    },
    [tasks, updateTask]
  );

  const toggleSubtask = useCallback(
    async (taskId, subtaskId) => {
      const target = tasks.find((t) => t.id === taskId);
      if (!target) return { error: 'Task not found.' };

      const currentSteps = Array.isArray(target.subtasks) ? target.subtasks : [];
      const nextSteps = currentSteps.map((step) =>
        step.id === subtaskId ? { ...step, completed: !step.completed } : step
      );
      return updateTask(taskId, { subtasks: nextSteps });
    },
    [tasks, updateTask]
  );

  const addSubtask = useCallback(
    async (taskId, stepTitle) => {
      const trimmed = (stepTitle || '').trim();
      if (!trimmed) return { error: 'Please enter a step title.' };

      const target = tasks.find((t) => t.id === taskId);
      if (!target) return { error: 'Task not found.' };

      const currentSteps = Array.isArray(target.subtasks) ? target.subtasks : [];
      const newStep = {
        id:
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `step-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: trimmed.slice(0, 200),
        completed: false,
      };

      return updateTask(taskId, { subtasks: [...currentSteps, newStep] });
    },
    [tasks, updateTask]
  );

  const deleteTask = useCallback(
    async (taskId) => {
      if (!user) return { error: 'You must be logged in to delete tasks.' };

      let snapshot = null;
      let remainingIds = [];
      setTasks((prev) => {
        snapshot = prev;
        const next = prev
          .filter((t) => t.id !== taskId)
          .map((t, idx) => ({ ...t, position: idx }));
        remainingIds = next.map((t) => t.id);
        return next;
      });

      const { error: deleteError } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId)
        .eq('user_id', user.id);

      if (deleteError) {
        console.error('Error deleting task:', deleteError);
        if (snapshot) setTasks(snapshot);
        return { error: 'Could not delete task. Please try again.' };
      }

      if (remainingIds.length > 0) {
        await persistOrder(remainingIds);
      }

      return { error: null };
    },
    [user, persistOrder]
  );

  /**
   * Reorders tasks based on a new full ID sequence and persists positions.
   */
  const reorderTasks = useCallback(
    async (newOrderedTasks) => {
      const previous = tasks;
      const reindexed = newOrderedTasks.map((task, idx) => ({
        ...task,
        position: idx,
      }));
      setTasks(reindexed);

      const { error: reorderError } = await persistOrder(reindexed.map((t) => t.id));
      if (reorderError) {
        console.error('Error persisting order:', reorderError);
        setTasks(previous);
        return { error: 'Could not save the new task order.' };
      }

      return { error: null };
    },
    [tasks, persistOrder]
  );

  return {
    tasks,
    loading,
    error,
    fetchTasks,
    addTask,
    updateTask,
    toggleTask,
    toggleSubtask,
    addSubtask,
    deleteTask,
    reorderTasks,
  };
}
