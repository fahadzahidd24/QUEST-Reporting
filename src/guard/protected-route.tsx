import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router';

const ProtectedRoute = () => {
    const isAuth = useSelector((state: { user: { isAuth: boolean } }) => state.user.isAuth);
    console.log("protected", isAuth);
    return (
        isAuth ? <Outlet /> : <Navigate to="/login" />
    )
}

export default ProtectedRoute;