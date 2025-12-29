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
import { updateSettingsSchema } from '@/lib/validations';

// GET /api/settings - Get company settings
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return unauthorizedResponse();
    }

    const { data: settings, error: fetchError } = await supabase
      .from('company_settings')
      .select('*')
      .eq('id', 'default')
      .single();

    if (fetchError || !settings) {
      console.error('Error fetching settings:', fetchError);
      return errorResponse('Company settings not found', 'NOT_FOUND', 404);
    }

    return successResponse(settings);
  } catch (error) {
    console.error('Error fetching settings:', error);
    return errorResponse('Failed to fetch settings', 'FETCH_ERROR', 500);
  }
}

// PUT /api/settings - Update company settings
export async function PUT(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return unauthorizedResponse();
    }

    // Only Admin can update settings
    if (session.user.role !== 'ADMIN') {
      return forbiddenResponse('Only Admin can update company settings');
    }

    const body = await request.json();
    const validation = updateSettingsSchema.safeParse(body);

    if (!validation.success) {
      return validationErrorResponse('Validation failed', validation.error.issues);
    }

    const { data: settings, error: updateError } = await supabase
      .from('company_settings')
      .update(validation.data)
      .eq('id', 'default')
      .select()
      .single();

    if (updateError) {
      console.error('Error updating settings:', updateError);
      return errorResponse('Failed to update settings', 'UPDATE_ERROR', 500);
    }

    return successResponse(settings);
  } catch (error) {
    console.error('Error updating settings:', error);
    return errorResponse('Failed to update settings', 'UPDATE_ERROR', 500);
  }
}
