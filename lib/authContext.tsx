import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
    username: string;
}

interface AuthContextType {
    isAuthenticated: boolean;
    user: User | null;
    login: (username: string, password: string) => Promise<boolean>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = 'agent_config_auth';

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // 初始化时从 localStorage 读取登录状态
    useEffect(() => {
        const storedAuth = localStorage.getItem(AUTH_STORAGE_KEY);
        if (storedAuth) {
            try {
                const authData = JSON.parse(storedAuth);
                setIsAuthenticated(true);
                setUser({ username: authData.username });
            } catch (e) {
                localStorage.removeItem(AUTH_STORAGE_KEY);
            }
        }
        setIsLoading(false);
    }, []);

    const login = async (username: string, password: string): Promise<boolean> => {
        // 简单的登录验证（实际应用中应该调用后端 API）
        // 这里只做基本验证：用户名和密码都不能为空
        if (username.trim() && password.trim()) {
            const authData = { username, loginTime: new Date().toISOString() };
            localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
            setIsAuthenticated(true);
            setUser({ username });
            return true;
        }
        return false;
    };

    const logout = () => {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        setIsAuthenticated(false);
        setUser(null);
    };

    // 加载中时显示空白，避免闪烁
    if (isLoading) {
        return null;
    }

    return (
        <AuthContext.Provider value={{ isAuthenticated, user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
