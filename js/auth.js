import {
    auth,
    db,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    doc,
    getDoc
} from './firebase-config.js';

// ===== LOGIN FUNCTION =====
export async function login(email, password, role) {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        const userDoc = await getDoc(doc(db, "users", user.uid));
        
        if (!userDoc.exists()) {
            throw new Error('User profile not found');
        }
        
        const userData = userDoc.data();
        
        if (userData.role !== role) {
            throw new Error(`Invalid role. You are registered as ${userData.role}`);
        }
        
        return { success: true, user, userData };
        
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// ===== LOGOUT FUNCTION =====
export async function logout() {
    try {
        await signOut(auth);
        window.location.href = '/';
    } catch (error) {
        console.error('Logout error:', error);
    }
}

// ===== ROUTE GUARD =====
export async function requireAuth(allowedRoles = []) {
    return new Promise((resolve) => {
        onAuthStateChanged(auth, async (user) => {
            if (!user) {
                window.location.href = '/';
                return;
            }
            
            const userDoc = await getDoc(doc(db, "users", user.uid));
            
            if (!userDoc.exists()) {
                window.location.href = '/';
                return;
            }
            
            const userData = userDoc.data();
            
            if (allowedRoles.length > 0 && !allowedRoles.includes(userData.role)) {
                window.location.href = '/403.html';
                return;
            }
            
            resolve({ user, userData });
        });
    });
}

// ===== GET CURRENT USER =====
export async function getCurrentUser() {
    return new Promise((resolve) => {
        onAuthStateChanged(auth, async (user) => {
            if (!user) {
                resolve(null);
                return;
            }
            
            const userDoc = await getDoc(doc(db, "users", user.uid));
            resolve({
                user,
                userData: userDoc.data()
            });
        });
    });
}