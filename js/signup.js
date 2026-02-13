import {
    auth,
    db,
    createUserWithEmailAndPassword,
    doc,
    setDoc
} from './firebase-config.js';

// DOM Elements
const signupForm = document.getElementById('signupForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const roleSelect = document.getElementById('role');
const messageDiv = document.getElementById('message');

// Toggle between login and signup
window.showLogin = function() {
    document.getElementById('signupForm').style.display = 'none';
    document.getElementById('loginForm').style.display = 'block';
    messageDiv.innerHTML = '';
};

window.showSignup = function() {
    document.getElementById('signupForm').style.display = 'block';
    document.getElementById('loginForm').style.display = 'none';
    messageDiv.innerHTML = '';
};

// Handle Signup
if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = emailInput.value.trim();
        const password = passwordInput.value.trim();
        const role = roleSelect.value;
        
        if (!email || !password || !role) {
            messageDiv.innerHTML = 'Please fill all fields';
            return;
        }
        
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;
            
            const userData = {
                uid: user.uid,
                email: email,
                role: role,
                isVerified: role === 'user' ? true : false,
                createdAt: new Date().toISOString()
            };
            
            await setDoc(doc(db, "users", user.uid), userData);
            
            if (role === 'vendor') {
                await setDoc(doc(db, "shops", user.uid), {
                    vendorId: user.uid,
                    shopName: '',
                    description: '',
                    categoryList: [],
                    isActive: false
                });
            }
            
            if (role === 'admin') {
                window.location.href = 'admin.html';
            } else {
                window.location.href = 'dashboard.html';
            }
            
        } catch (error) {
            console.error('Signup error:', error);
            messageDiv.innerHTML = error.message;
        }
    });
}

// Handle Login
window.handleLogin = async function() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const role = document.getElementById('loginRole').value;
    
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        const userDoc = await getDoc(doc(db, "users", user.uid));
        const userData = userDoc.data();
        
        if (userData.role !== role) {
            messageDiv.innerHTML = 'Role mismatch!';
            return;
        }
        
        if (role === 'admin') {
            window.location.href = 'admin.html';
        } else {
            window.location.href = 'dashboard.html';
        }
        
    } catch (error) {
        messageDiv.innerHTML = error.message;
    }
};