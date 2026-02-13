import { getCurrentUser } from './auth.js';

// Check if user is already logged in
const currentUser = await getCurrentUser();

if (currentUser) {
    const { userData } = currentUser;
    
    if (userData.role === 'admin') {
        window.location.href = '/admin.html';
    } else if (userData.role === 'vendor') {
        window.location.href = '/vendor.html';
    } else if (userData.role === 'user') {
        window.location.href = '/dashboard.html';
    }
}