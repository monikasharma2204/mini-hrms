import { Toaster } from 'react-hot-toast';
import AppRouter from './routes/AppRouter';
import { useMeQuery } from './services/authApi';

export default function App() {
  // Restores the session from the HTTP-only cookie on page load / refresh.
  useMeQuery();
  return (
    <>
      <AppRouter />
      <Toaster position="top-right" toastOptions={{ duration: 3500, style: { fontSize: '14px' } }} />
    </>
  );
}
