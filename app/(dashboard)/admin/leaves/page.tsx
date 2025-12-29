import { redirect } from 'next/navigation';

// Redirect admin leaves to HR leaves page (same functionality)
export default function AdminLeavesPage() {
  redirect('/hr/leaves');
}
