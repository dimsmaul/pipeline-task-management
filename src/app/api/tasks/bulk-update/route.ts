import { NextRequest, NextResponse } from 'next/server';

interface ErrorInfo {
  pipeline: string;
  job: string;
  run_url: string;
  message: string;
}

interface Task {
  id: string;
  title: string;
  status: 'todo' | 'in_progress' | 'testing' | 'staging' | 'done' | 'error';
  assignee: string;
  updated_at: string;
  error_info?: ErrorInfo;
}

// In-memory storage for mock data (shared across routes)
let mockTasks: Task[] = [
  {
    id: 'TASK-001',
    title: 'Setup auth module',
    status: 'done',
    assignee: 'Alice',
    updated_at: '2024-01-15T10:30:00Z',
  },
  {
    id: 'TASK-002',
    title: 'Build login page',
    status: 'done',
    assignee: 'Bob',
    updated_at: '2024-01-15T11:45:00Z',
  },
  {
    id: 'TASK-003',
    title: 'Register flow',
    status: 'testing',
    assignee: 'Alice',
    updated_at: '2024-01-16T09:20:00Z',
  },
  {
    id: 'TASK-004',
    title: 'Dashboard UI',
    status: 'in_progress',
    assignee: 'Charlie',
    updated_at: '2024-01-16T14:00:00Z',
  },
  {
    id: 'TASK-005',
    title: 'Docker build fix',
    status: 'error',
    assignee: 'Bob',
    updated_at: '2024-01-16T16:30:00Z',
    error_info: {
      pipeline: 'Feature → Dev Pipeline',
      job: 'build-docker',
      run_url: 'https://github.com/example/repo/actions/runs/123456',
      message: 'Docker build failed: missing ENV variable',
    },
  },
  {
    id: 'TASK-006',
    title: 'API integration',
    status: 'todo',
    assignee: 'Charlie',
    updated_at: '2024-01-17T08:15:00Z',
  },
];

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { task_ids, status, error_info } = body;

    // Validate input
    if (!task_ids || !Array.isArray(task_ids) || task_ids.length === 0) {
      return NextResponse.json(
        { error: 'task_ids is required and must be a non-empty array' },
        { status: 400 }
      );
    }

    if (!status) {
      return NextResponse.json(
        { error: 'status is required' },
        { status: 400 }
      );
    }

    const validStatuses = ['todo', 'in_progress', 'testing', 'staging', 'done', 'error'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status' },
        { status: 400 }
      );
    }

    // Update all matching tasks
    const updatedTasks: Task[] = [];
    const notFoundTasks: string[] = [];

    task_ids.forEach((taskId: string) => {
      const taskIndex = mockTasks.findIndex(t => t.id === taskId);
      if (taskIndex !== -1) {
        const updateData: Partial<Task> = {
          status: status as any,
          updated_at: new Date().toISOString(),
        };

        // Only include error_info if status is error
        if (status === 'error' && error_info) {
          updateData.error_info = error_info;
        } else if (status !== 'error') {
          updateData.error_info = undefined;
        }

        mockTasks[taskIndex] = {
          ...mockTasks[taskIndex],
          ...updateData,
        };
        updatedTasks.push(mockTasks[taskIndex]);
      } else {
        notFoundTasks.push(taskId);
      }
    });

    return NextResponse.json({
      message: `Updated ${updatedTasks.length} tasks successfully`,
      updated_count: updatedTasks.length,
      not_found: notFoundTasks,
      tasks: updatedTasks,
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400 }
    );
  }
}
