import React from 'react';
import { Navigate } from 'react-router-dom';

const withAuth = (WrappedComponent) => {
    return function ProtectedComponent(props) {
        const token = localStorage.getItem("token");

        if (!token) {
            return <Navigate to="/auth" />;
        }

        return <WrappedComponent {...props} />;
    };
};

export default withAuth;