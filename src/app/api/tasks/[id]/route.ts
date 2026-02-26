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

// In-memory storage for mock data (shared with route.ts)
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

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { title, status, assignee, error_info } = body;

    // Find the task
    const taskIndex = mockTasks.findIndex(t => t.id === id);
    if (taskIndex === -1) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      );
    }

    // Prepare update data
    const updateData: Partial<Task> = {
      updated_at: new Date().toISOString(),
    };

    if (title !== undefined) {
      updateData.title = title;
    }

    if (status !== undefined) {
      const validStatuses = ['todo', 'in_progress', 'testing', 'staging', 'done', 'error'];
      if (!validStatuses.includes(status)) {
        return NextResponse.json(
          { error: 'Invalid status' },
          { status: 400 }
        );
      }
      updateData.status = status;

      // Only include error_info if status is error
      if (status === 'error') {
        updateData.error_info = error_info;
      } else {
        updateData.error_info = undefined;
      }
    }

    if (assignee !== undefined) {
      updateData.assignee = assignee;
    }

    // Update the task
    mockTasks[taskIndex] = {
      ...mockTasks[taskIndex],
      ...updateData,
    };

    return NextResponse.json({
      message: 'Task updated successfully',
      task: mockTasks[taskIndex],
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400 }
    );
  }
}
