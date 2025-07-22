import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router';

const UnprotectedRoute = () => {
    const isAuth = useSelector((state: { user: { isAuth: boolean } }) => state.user.isAuth);
    return (
        isAuth === false ? <Outlet /> : <Navigate to="/" />
    )
}

export default UnprotectedRoute;