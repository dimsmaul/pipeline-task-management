'use client';

import { useState, useEffect, useRef } from 'react';
import { AlertTriangle, LogOut, Plus, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { toast } from '@/hooks/use-toast';

interface Task {
  id: string;
  name: string;
  status: 'Todo' | 'In Progress' | 'Testing' | 'Staging' | 'Done' | 'Error';
  assignee: string;
  date: string;
  errorMessage?: string;
}

const mockTasks: Task[] = [
  {
    id: 'TASK-001',
    name: 'Setup auth module',
    status: 'Done',
    assignee: 'Alice',
    date: 'Feb 10, 2026',
  },
  {
    id: 'TASK-002',
    name: 'Build login page',
    status: 'Done',
    assignee: 'Bob',
    date: 'Feb 12, 2026',
  },
  {
    id: 'TASK-003',
    name: 'Register flow',
    status: 'Testing',
    assignee: 'Alice',
    date: 'Feb 18, 2026',
  },
  {
    id: 'TASK-004',
    name: 'Dashboard UI',
    status: 'In Progress',
    assignee: 'Charlie',
    date: 'Feb 20, 2026',
  },
  {
    id: 'TASK-005',
    name: 'Docker config',
    status: 'Error',
    assignee: 'Bob',
    date: 'Feb 22, 2026',
    errorMessage: 'Build failed: missing ENV variable',
  },
  {
    id: 'TASK-006',
    name: 'API integration',
    status: 'Todo',
    assignee: 'Charlie',
    date: 'Feb 25, 2026',
  },
];

const statusConfig: Record<string, { bg: string; text: string }> = {
  Todo: { bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-gray-700 dark:text-gray-300' },
  'In Progress': { bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-700 dark:text-yellow-300' },
  Testing: { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-700 dark:text-blue-300' },
  Staging: { bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-700 dark:text-purple-300' },
  Done: { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-300' },
  Error: { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-300' },
};

export default function TaskManagement() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set());
  const [isAddPanelOpen, setIsAddPanelOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [bulkUpdateStatus, setBulkUpdateStatus] = useState<string>('');
  const [bulkErrorMessage, setBulkErrorMessage] = useState('');

  // New task form state
  const [taskName, setTaskName] = useState('');
  const [assignee, setAssignee] = useState('');
  const [taskStatus, setTaskStatus] = useState<Task['status']>('Todo');
  const [taskErrorMessage, setTaskErrorMessage] = useState('');
  const isInitialized = useRef(false);

  useEffect(() => {
    if (isInitialized.current) return;
    isInitialized.current = true;

    // Check session storage for authentication
    const auth = sessionStorage.getItem('isAuthenticated');
    if (auth === 'true') {
      // Use setTimeout to avoid synchronous setState in effect
      setTimeout(() => {
        setIsAuthenticated(true);
        setTasks(mockTasks);
      }, 0);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'admin' && password === 'admin123') {
      setIsAuthenticated(true);
      sessionStorage.setItem('isAuthenticated', 'true');
      setTasks(mockTasks);
      toast({
        title: 'Welcome back!',
        description: 'You have successfully logged in.',
      });
    } else {
      toast({
        title: 'Login failed',
        description: 'Invalid username or password.',
        variant: 'destructive',
      });
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('isAuthenticated');
    setUsername('');
    setPassword('');
    setSelectedTasks(new Set());
    toast({
      title: 'Logged out',
      description: 'You have been logged out successfully.',
    });
  };

  const toggleTaskSelection = (taskId: string) => {
    const newSelection = new Set(selectedTasks);
    if (newSelection.has(taskId)) {
      newSelection.delete(taskId);
    } else {
      newSelection.add(taskId);
    }
    setSelectedTasks(newSelection);
  };

  const selectAllTasks = () => {
    if (selectedTasks.size === tasks.length) {
      setSelectedTasks(new Set());
    } else {
      setSelectedTasks(new Set(tasks.map(t => t.id)));
    }
  };

  const openAddPanel = () => {
    setTaskName('');
    setAssignee('');
    setTaskStatus('Todo');
    setTaskErrorMessage('');
    setEditingTask(null);
    setIsAddPanelOpen(true);
  };

  const openEditPanel = (task: Task) => {
    setEditingTask(task);
    setTaskName(task.name);
    setAssignee(task.assignee);
    setTaskStatus(task.status);
    setTaskErrorMessage(task.errorMessage || '');
    setIsAddPanelOpen(true);
  };

  const handleSaveTask = () => {
    if (!taskName.trim() || !assignee.trim()) {
      toast({
        title: 'Validation error',
        description: 'Please fill in all required fields.',
        variant: 'destructive',
      });
      return;
    }

    if (editingTask) {
      // Update existing task
      setTasks(tasks.map(task => 
        task.id === editingTask.id 
          ? {
              ...task,
              name: taskName,
              assignee: assignee,
              status: taskStatus,
              errorMessage: taskStatus === 'Error' ? taskErrorMessage : undefined,
            }
          : task
      ));
      toast({
        title: 'Task updated',
        description: `Task ${editingTask.id} has been updated successfully.`,
      });
    } else {
      // Add new task
      const newTask: Task = {
        id: `TASK-${String(tasks.length + 1).padStart(3, '0')}`,
        name: taskName,
        status: taskStatus,
        assignee: assignee,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        errorMessage: taskStatus === 'Error' ? taskErrorMessage : undefined,
      };
      setTasks([...tasks, newTask]);
      toast({
        title: 'Task created',
        description: `Task ${newTask.id} has been created successfully.`,
      });
    }

    setIsAddPanelOpen(false);
    setTaskName('');
    setAssignee('');
    setTaskStatus('Todo');
    setTaskErrorMessage('');
    setEditingTask(null);
  };

  const handleBulkUpdate = () => {
    if (!bulkUpdateStatus || selectedTasks.size === 0) {
      toast({
        title: 'Validation error',
        description: 'Please select tasks and a status.',
        variant: 'destructive',
      });
      return;
    }

    setTasks(tasks.map(task => 
      selectedTasks.has(task.id)
        ? {
            ...task,
            status: bulkUpdateStatus as Task['status'],
            errorMessage: bulkUpdateStatus === 'Error' ? bulkErrorMessage : undefined,
          }
        : task
    ));

    toast({
      title: 'Bulk update complete',
      description: `Updated ${selectedTasks.size} tasks to ${bulkUpdateStatus}.`,
    });

    setSelectedTasks(new Set());
    setBulkUpdateStatus('');
    setBulkErrorMessage('');
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
        <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-xl shadow-lg border p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 mb-2">
              Task Manager
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              Sign in to manage your tasks
            </p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                Username
              </label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                required
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                Password
              </label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
            </div>
            <Button type="submit" className="w-full">
              Sign In
            </Button>
          </form>
          <div className="mt-6 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
              Demo credentials:
            </p>
            <p className="text-sm text-slate-700 dark:text-slate-300">
              Username: <span className="font-mono bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded">admin</span>
            </p>
            <p className="text-sm text-slate-700 dark:text-slate-300">
              Password: <span className="font-mono bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded">admin123</span>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
        {/* Header */}
        <header className="border-b bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm sticky top-0 z-10">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
                Task Manager
              </h1>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="gap-2"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 container mx-auto px-4 py-8">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border overflow-hidden">
            <div className="p-6 border-b flex items-center justify-between">
              <h2 className="text-lg font-semibold">Tasks</h2>
              <Button onClick={openAddPanel} size="sm" className="gap-2">
                <Plus className="h-4 w-4" />
                Add Task
              </Button>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <input
                        type="checkbox"
                        checked={selectedTasks.size === tasks.length && tasks.length > 0}
                        onChange={selectAllTasks}
                        className="w-4 h-4 rounded border-slate-300"
                      />
                    </TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead></TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tasks.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-12 text-slate-500">
                        No tasks found
                      </TableCell>
                    </TableRow>
                  ) : (
                    tasks.map((task) => (
                      <TableRow
                        key={task.id}
                        onClick={() => openEditPanel(task)}
                        className={`cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-800 ${
                          task.status === 'Error' ? 'bg-red-50/50 dark:bg-red-950/20' : ''
                        }`}
                      >
                        <TableCell>
                          <input
                            type="checkbox"
                            checked={selectedTasks.has(task.id)}
                            onChange={(e) => {
                              e.stopPropagation();
                              toggleTaskSelection(task.id);
                            }}
                            className="w-4 h-4 rounded border-slate-300"
                          />
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{task.name}</div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                            {task.id}
                          </div>
                        </TableCell>
                        <TableCell>
                          {task.status === 'Error' && task.errorMessage ? (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="inline-flex items-center gap-1.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 px-2.5 py-1 rounded-full text-xs font-medium max-w-[200px]">
                                  <AlertTriangle className="h-3 w-3 flex-shrink-0" />
                                  <span className="truncate">{task.errorMessage}</span>
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>{task.errorMessage}</p>
                              </TooltipContent>
                            </Tooltip>
                          ) : null}
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={`${statusConfig[task.status].bg} ${statusConfig[task.status].text}`}
                          >
                            {task.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-slate-600 dark:text-slate-400">
                          {task.date}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </main>

        {/* Floating Bulk Update Bar */}
        {selectedTasks.size > 0 && (
          <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t shadow-lg p-4 z-20">
            <div className="container mx-auto flex flex-wrap items-center justify-between gap-4">
              <span className="font-medium">
                {selectedTasks.size} task{selectedTasks.size > 1 ? 's' : ''} selected
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <Select value={bulkUpdateStatus} onValueChange={setBulkUpdateStatus}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Todo">Todo</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Testing">Testing</SelectItem>
                    <SelectItem value="Staging">Staging</SelectItem>
                    <SelectItem value="Done">Done</SelectItem>
                    <SelectItem value="Error">Error</SelectItem>
                  </SelectContent>
                </Select>
                {bulkUpdateStatus === 'Error' && (
                  <Input
                    placeholder="Error message"
                    value={bulkErrorMessage}
                    onChange={(e) => setBulkErrorMessage(e.target.value)}
                    className="w-64"
                  />
                )}
                <Button onClick={handleBulkUpdate} disabled={!bulkUpdateStatus}>
                  Update
                </Button>
                <Button variant="ghost" onClick={() => setSelectedTasks(new Set())}>
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Add/Edit Task Side Panel */}
        <Sheet open={isAddPanelOpen} onOpenChange={setIsAddPanelOpen}>
          <SheetContent className="w-[400px] sm:w-[500px]">
            <SheetHeader>
              <SheetTitle>{editingTask ? 'Edit Task' : 'Add New Task'}</SheetTitle>
            </SheetHeader>
            <div className="mt-6 space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                  Task Name
                </label>
                <Input
                  value={taskName}
                  onChange={(e) => setTaskName(e.target.value)}
                  placeholder="Enter task name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                  Assignee
                </label>
                <Input
                  value={assignee}
                  onChange={(e) => setAssignee(e.target.value)}
                  placeholder="Enter assignee name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                  Status
                </label>
                <Select value={taskStatus} onValueChange={(v: Task['status']) => setTaskStatus(v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Todo">Todo</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Testing">Testing</SelectItem>
                    <SelectItem value="Staging">Staging</SelectItem>
                    <SelectItem value="Done">Done</SelectItem>
                    <SelectItem value="Error">Error</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {taskStatus === 'Error' && (
                <div>
                  <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                    Error Message
                  </label>
                  <Input
                    value={taskErrorMessage}
                    onChange={(e) => setTaskErrorMessage(e.target.value)}
                    placeholder="Enter error message"
                  />
                </div>
              )}
              <div className="flex gap-3 pt-4">
                <Button onClick={handleSaveTask} className="flex-1">
                  {editingTask ? 'Save Changes' : 'Add Task'}
                </Button>
                <Button variant="outline" onClick={() => setIsAddPanelOpen(false)} className="flex-1">
                  Cancel
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>

        {/* Footer */}
        <footer className="border-t bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm mt-auto">
          <div className="container mx-auto px-4 py-4">
            <p className="text-center text-sm text-slate-500 dark:text-slate-400">
              Task Manager • Simple and Efficient
            </p>
          </div>
        </footer>
      </div>
    </TooltipProvider>
  );
}
