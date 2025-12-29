import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';

export default async function Home() {
  const session = await auth();

  if (!session) {
    redirect('/login');
  }

  // Redirect based on role
  const role = session.user.role;
  if (role === 'ADMIN') {
    redirect('/admin');
  } else if (role === 'HR') {
    redirect('/hr');
  } else {
    redirect('/employee');
  }
}
