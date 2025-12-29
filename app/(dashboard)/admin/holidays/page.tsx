import { redirect } from 'next/navigation';

// Redirect admin holidays to HR holidays page (same functionality)
export default function AdminHolidaysPage() {
  redirect('/hr/holidays');
}
