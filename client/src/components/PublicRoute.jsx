import { Navigate } from 'react-router-dom';

function PublicRoute({ children }) {
  const user = localStorage.getItem('user');
  return user ? <Navigate to="/dashboard" replace /> : children;
}
export default PublicRoute;
