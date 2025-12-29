#!/bin/bash

# Fix app/api/holidays/[id]/route.ts
cat > /Users/alabera/Documents/claude-demo-project/demo-app/app/api/holidays/[id]/route.ts << 'EOF'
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
import { updateHolidaySchema } from '@/lib/validations';

// PUT /api/holidays/[id] - Update holiday
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session) {
      return unauthorizedResponse();
    }

    // Only Admin and HR can update holidays
    if (session.user.role !== 'ADMIN' && session.user.role !== 'HR') {
      return forbiddenResponse('Only Admin and HR can update holidays');
    }

    const { id } = await params;

    const body = await request.json();
    const validation = updateHolidaySchema.safeParse(body);

    if (!validation.success) {
      return validationErrorResponse('Validation failed', validation.error.errors);
    }

    const updateData: any = {};

    if (validation.data.name) updateData.name = validation.data.name;
    if (validation.data.date) updateData.date = new Date(validation.data.date).toISOString();
    if (validation.data.description !== undefined) updateData.description = validation.data.description;
    if (validation.data.isOptional !== undefined) updateData.is_optional = validation.data.isOptional;

    const { data: holiday, error: updateError } = await supabase
      .from('holidays')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (updateError) {
      console.error('Error updating holiday:', updateError);
      return errorResponse('Failed to update holiday', 'UPDATE_ERROR', 500);
    }

    return successResponse(holiday);
  } catch (error) {
    console.error('Error updating holiday:', error);
    return errorResponse('Failed to update holiday', 'UPDATE_ERROR', 500);
  }
}

// DELETE /api/holidays/[id] - Delete holiday
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session) {
      return unauthorizedResponse();
    }

    // Only Admin can delete holidays
    if (session.user.role !== 'ADMIN') {
      return forbiddenResponse('Only Admin can delete holidays');
    }

    const { id } = await params;

    const { error: deleteError } = await supabase
      .from('holidays')
      .delete()
      .eq('id', id);

    if (deleteError) {
      console.error('Error deleting holiday:', deleteError);
      return errorResponse('Failed to delete holiday', 'DELETE_ERROR', 500);
    }

    return successResponse({ message: 'Holiday deleted successfully' });
  } catch (error) {
    console.error('Error deleting holiday:', error);
    return errorResponse('Failed to delete holiday', 'DELETE_ERROR', 500);
  }
}
EOF

echo "Fixed app/api/holidays/[id]/route.ts"
