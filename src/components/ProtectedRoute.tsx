import { useEffect, useState, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';

interface ProtectedRouteProps {
  children: ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const [loading, setLoading] = useState(true);
  const [isAllowed, setIsAllowed] = useState(false);

  useEffect(() => {
    async function checkMembership() {
      // 1. Check if user is logged into Supabase Auth
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setIsAllowed(false);
        setLoading(false);
        return;
      }

      // 2. Query the is_active_member SQL function created in Supabase
      const { data: isActive, error } = await supabase.rpc('is_active_member');

      if (!error && isActive === true) {
        setIsAllowed(true);
      } else {
        setIsAllowed(false);
      }
      setLoading(false);
    }

    checkMembership();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-gray-600">Verifying membership status...</p>
      </div>
    );
  }

  // If user is not logged in or has not paid, redirect to WordPress directory sales page
  if (!isAllowed) {
    window.location.href = 'https://wataalam.com/directory/';
    return null;
  }
  return <>{children}</>;
}