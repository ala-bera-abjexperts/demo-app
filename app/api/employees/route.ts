import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  forbiddenResponse,
  validationErrorResponse,
} from '@/lib/api-response';
import { createEmployeeSchema } from '@/lib/validations';
import * as bcrypt from 'bcryptjs';

// GET /api/employees - List all employees
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return unauthorizedResponse();
    }

    // Only Admin and HR can view all employees
    if (session.user.role !== 'ADMIN' && session.user.role !== 'HR') {
      return forbiddenResponse('Only Admin and HR can view all employees');
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const department = searchParams.get('department');
    const status = searchParams.get('status');
    const search = searchParams.get('search');

    const skip = (page - 1) * limit;

    let query = supabase
      .from('users')
      .select('id, email, name, employee_id, department, designation, role, joining_date, avatar, status, created_at', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(skip, skip + limit - 1);

    if (department) {
      query = query.eq('department', department);
    }

    if (status === 'active') {
      query = query.eq('status', 'ACTIVE');
    } else if (status === 'inactive') {
      query = query.neq('status', 'ACTIVE');
    }

    if (search) {
      query = query.or(`name.ilike.%${search}%,email.ilike.%${search}%,employee_id.ilike.%${search}%`);
    }

    const { data: employees, error: fetchError, count } = await query;

    if (fetchError) {
      console.error('Error fetching employees:', fetchError);
      return errorResponse('Failed to fetch employees', 'FETCH_ERROR', 500);
    }

    return successResponse({
      employees: employees || [],
      total: count || 0,
      page,
      totalPages: Math.ceil((count || 0) / limit),
    });
  } catch (error) {
    console.error('Error fetching employees:', error);
    return errorResponse('Failed to fetch employees', 'FETCH_ERROR', 500);
  }
}

// POST /api/employees - Create new employee
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return unauthorizedResponse();
    }

    // Only Admin and HR can create employees
    if (session.user.role !== 'ADMIN' && session.user.role !== 'HR') {
      return forbiddenResponse('Only Admin and HR can create employees');
    }

    const body = await request.json();
    const validation = createEmployeeSchema.safeParse(body);

    if (!validation.success) {
      return validationErrorResponse('Validation failed', validation.error.issues);
    }

    const { email, firstName, lastName, employeeId, password, department, designation, joiningDate, role } = validation.data;

    // Check if email already exists
    const { data: existingUser, error: checkError } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single();

    if (existingUser && !checkError) {
      return errorResponse('Email already exists', 'DUPLICATE_EMAIL', 409);
    }

    // Generate employee ID
    const { data: lastEmployee, error: lastEmpError } = await supabase
      .from('users')
      .select('employee_id')
      .order('employee_id', { ascending: false })
      .limit(1)
      .single();

    let newEmployeeId = 'EMP001';
    if (lastEmployee && !lastEmpError) {
      const lastId = parseInt(lastEmployee.employee_id.replace('EMP', ''));
      newEmployeeId = `EMP${String(lastId + 1).padStart(3, '0')}`;
    }

    // Generate temporary password
    const tempPassword = Math.random().toString(36).slice(-8);
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    // Create user
    const { data: user, error: createUserError } = await supabase
      .from('users')
      .insert({
        email,
        name,
        password: hashedPassword,
        employee_id: newEmployeeId,
        department,
        designation,
        joining_date: new Date(joiningDate).toISOString(),
        role: role || 'EMPLOYEE',
        status: 'ACTIVE',
      })
      .select('id, email, name, employee_id, department, designation, role, joining_date')
      .single();

    if (createUserError) {
      console.error('Error creating user:', createUserError);
      return errorResponse('Failed to create employee', 'CREATE_ERROR', 500);
    }

    // Create leave balance for current year
    const currentYear = new Date().getFullYear();
    const { error: balanceError } = await supabase
      .from('leave_balances')
      .insert({
        user_id: user.id,
        year: currentYear,
        paid_leaves: 12,
        sick_leaves: 10,
        casual_leaves: 8,
        used_paid_leaves: 0,
        used_sick_leaves: 0,
        used_casual_leaves: 0,
      });

    if (balanceError) {
      console.error('Error creating leave balance:', balanceError);
      // Not critical, continue anyway
    }

    return successResponse(
      {
        user,
        tempPassword,
        message: 'Employee created successfully. Temporary password has been generated.',
      },
      201
    );
  } catch (error) {
    console.error('Error creating employee:', error);
    return errorResponse('Failed to create employee', 'CREATE_ERROR', 500);
  }
}
