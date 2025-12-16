import { View, ScrollView, Pressable } from 'react-native';
import { useFireStore } from '../src/store/fireStore';
import Task from './task';
import { Plus } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import CreateTask from './createtask';
import { useClock } from '../src/hooks/useClock';

export default function ScheduleTable() {
  const { task, updateExpiredTasks, period, completed } = useFireStore();
  const time = useClock();
  const [open, setOpen] = useState(false);
  const { theme, textTheme } = useFireStore();

  useEffect(() => {
    updateExpiredTasks();
    const interval = setInterval(() => {
      updateExpiredTasks();
    }, 60 * 1000);
    return () => clearInterval(interval);
  }, [updateExpiredTasks]);

  const taskList = () => {
    if (period === 'all') {
      if (completed) {
        return task.filter((e) => e.state != 'completed');
      }
      return task;
    }
    if (period === 'daily') {
      const taskList = task.filter((e) => e.frequency === 'daily');
      if (completed) {
        return taskList.filter((e) => e.state != 'completed');
      }
      return taskList;
    }
    if (period === 'special') {
      const taskList = task.filter((e) => e.frequency === 'special');
      if (completed) {
        return taskList.filter((e) => e.state != 'completed');
      }
      return taskList;
    }
    if (period === 'weekly') {
      const taskList = task.filter((e) => e.frequency === 'weekly');
      if (completed) {
        return taskList.filter((e) => e.state != 'completed');
      }
      return taskList;
    }
    if (period === 'monthly') {
      const taskList = task.filter((e) => e.frequency === 'monthly');
      if (completed) {
        return taskList.filter((e) => e.state != 'completed');
      }
      return taskList;
    }
  };

  const expiredMiddleTasks = () => {
    const now = time;

    return task
      .map((t) => {
        const start = t.startDate?.toDate?.() ?? new Date(t.startDate);
        const end = t.endDate?.toDate?.() ?? new Date(t.endDate);

        if (!start || !end) return null;

        const total = end.getTime() - start.getTime();
        const firstThird = start.getTime() + total / 3;

        return {
          ...t,
          isExpired: now > end,
          isMiddleExpired: now.getTime() > firstThird,
        };
      })
      .filter((t) => t && t.isMiddleExpired)
      .filter((t) => t.state !== 'completed')
      .sort((a, b) => {
        if (a.isExpired && !b.isExpired) return -1;
        if (!a.isExpired && b.isExpired) return 1;
        return 0;
      });
  };

  return (
    <>
      <ScrollView className="w-full flex-1 px-4">
        <View className="w-full">
          {/* Grid de tareas principales */}
          <View className="flex-row flex-wrap gap-4 p-4">
            {taskList() &&
              taskList().map((e, i) => (
                <View key={i} className="w-[30%]">
                  <Task task={e} />
                </View>
              ))}

            {/* Botón para agregar tarea */}
            <Pressable
              style={{
                borderWidth: 2,
                borderStyle: 'dashed',
                borderColor: textTheme,
                backgroundColor: theme,
              }}
              onPress={() => setOpen(true)}
              className="flex h-16 w-[30%] items-center justify-center rounded-xl p-4 opacity-80 active:opacity-100">
              <Plus color={textTheme} size={40} />
            </Pressable>
          </View>

          {/* Sección de tareas expiradas (solo tablet/desktop) */}
          <View className="mt-4 hidden w-full justify-center md:flex">
            <View className="w-full flex-row gap-4 p-4">
              <View className="flex-1" />

              <View className="flex-1 gap-4">
                {expiredMiddleTasks().map((e, i) => (
                  <View key={i} className="w-full">
                    <Task task={e} />
                  </View>
                ))}
              </View>

              <View className="flex-1" />
            </View>
          </View>
        </View>
      </ScrollView>

      <CreateTask open={open} setOpen={setOpen} />
    </>
  );
}
