import api from './api';

class AuthService {
    async login(email, password) {
        const response = await api.post('/auth/login', { email, password });
        if (response.data.token) {
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.user));
        }
        return response.data;
    }
    
    async register(userData) {
        const response = await api.post('/auth/register', userData);
        return response.data;
    }
    
    async getCurrentUser() {
        const response = await api.get('/auth/me');
        return response.data;
    }
    
    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    }
    
    getToken() {
        return localStorage.getItem('token');
    }
    
    isAuthenticated() {
        return !!this.getToken();
    }
}

// Экспортируем экземпляр класса
const authServiceInstance = new AuthService();
export default authServiceInstance;