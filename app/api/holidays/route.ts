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
import { createHolidaySchema } from '@/lib/validations';

// GET /api/holidays - Get all holidays
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return unauthorizedResponse();
    }

    const { searchParams } = new URL(request.url);
    const year = searchParams.get('year');

    let query = supabase
      .from('holidays')
      .select('*')
      .order('date', { ascending: true });

    if (year) {
      const startDate = new Date(`${year}-01-01`);
      const endDate = new Date(`${year}-12-31`);

      query = query
        .gte('date', startDate.toISOString())
        .lte('date', endDate.toISOString());
    }

    const { data: holidays, error: fetchError } = await query;

    if (fetchError) {
      console.error('Error fetching holidays:', fetchError);
      return errorResponse('Failed to fetch holidays', 'FETCH_ERROR', 500);
    }

    return successResponse({ holidays: holidays || [] });
  } catch (error) {
    console.error('Error fetching holidays:', error);
    return errorResponse('Failed to fetch holidays', 'FETCH_ERROR', 500);
  }
}

// POST /api/holidays - Create holiday
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return unauthorizedResponse();
    }

    // Only Admin and HR can create holidays
    if (session.user.role !== 'ADMIN' && session.user.role !== 'HR') {
      return forbiddenResponse('Only Admin and HR can create holidays');
    }

    const body = await request.json();
    const validation = createHolidaySchema.safeParse(body);

    if (!validation.success) {
      return validationErrorResponse('Validation failed', validation.error.issues);
    }

    const { name, date, description, isOptional } = validation.data;

    const { data: holiday, error: createError } = await supabase
      .from('holidays')
      .insert({
        name,
        date: new Date(date).toISOString(),
        description,
        is_optional: isOptional || false,
      })
      .select()
      .single();

    if (createError) {
      console.error('Error creating holiday:', createError);
      return errorResponse('Failed to create holiday', 'CREATE_ERROR', 500);
    }

    return successResponse(holiday, 201);
  } catch (error) {
    console.error('Error creating holiday:', error);
    return errorResponse('Failed to create holiday', 'CREATE_ERROR', 500);
  }
}
