import { useSelector } from 'react-redux';
import { selectAuth } from '../features/auth/authSlice';

export const useAuth = () => useSelector(selectAuth);
