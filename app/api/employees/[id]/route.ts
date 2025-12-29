import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  forbiddenResponse,
  notFoundResponse,
  validationErrorResponse,
} from '@/lib/api-response';
import { updateEmployeeSchema } from '@/lib/validations';

// GET /api/employees/[id] - Get employee details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session) {
      return unauthorizedResponse();
    }

    const { id } = await params;

    const { data: employee, error: fetchError } = await supabase
      .from('users')
      .select(`
        id,
        email,
        name,
        employee_id,
        department,
        designation,
        role,
        joining_date,
        avatar,
        status,
        created_at,
        leave_balances!leave_balances_user_id_fkey (
          *
        )
      `)
      .eq('id', id)
      .eq('leave_balances.year', new Date().getFullYear())
      .single();

    if (fetchError || !employee) {
      console.error('Error fetching employee:', fetchError);
      return notFoundResponse('Employee not found');
    }

    // Users can only view their own details unless they're Admin/HR
    if (
      session.user.id !== id &&
      session.user.role !== 'ADMIN' &&
      session.user.role !== 'HR'
    ) {
      return forbiddenResponse();
    }

    return successResponse(employee);
  } catch (error) {
    console.error('Error fetching employee:', error);
    return errorResponse('Failed to fetch employee', 'FETCH_ERROR', 500);
  }
}

// PUT /api/employees/[id] - Update employee
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session) {
      return unauthorizedResponse();
    }

    // Only Admin and HR can update employees
    if (session.user.role !== 'ADMIN' && session.user.role !== 'HR') {
      return forbiddenResponse('Only Admin and HR can update employees');
    }

    const { id } = await params;

    const body = await request.json();
    const validation = updateEmployeeSchema.safeParse(body);

    if (!validation.success) {
      return validationErrorResponse('Validation failed', validation.error.issues);
    }

    const { data: employee, error: updateError } = await supabase
      .from('users')
      .update(validation.data)
      .eq('id', id)
      .select('id, email, name, employee_id, department, designation, role, status')
      .single();

    if (updateError) {
      console.error('Error updating employee:', updateError);
      return errorResponse('Failed to update employee', 'UPDATE_ERROR', 500);
    }

    return successResponse(employee);
  } catch (error) {
    console.error('Error updating employee:', error);
    return errorResponse('Failed to update employee', 'UPDATE_ERROR', 500);
  }
}

// DELETE /api/employees/[id] - Deactivate employee
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session) {
      return unauthorizedResponse();
    }

    // Only Admin can deactivate employees
    if (session.user.role !== 'ADMIN') {
      return forbiddenResponse('Only Admin can deactivate employees');
    }

    const { id } = await params;

    const { error: updateError } = await supabase
      .from('users')
      .update({ status: 'INACTIVE' })
      .eq('id', id);

    if (updateError) {
      console.error('Error deactivating employee:', updateError);
      return errorResponse('Failed to deactivate employee', 'DELETE_ERROR', 500);
    }

    return successResponse({ message: 'Employee deactivated successfully' });
  } catch (error) {
    console.error('Error deactivating employee:', error);
    return errorResponse('Failed to deactivate employee', 'DELETE_ERROR', 500);
  }
}
