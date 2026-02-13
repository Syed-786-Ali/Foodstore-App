import { requireAuth, logout } from './auth.js';
import {
    db,
    collection,
    query,
    where,
    getDocs,
    updateDoc,
    doc
} from './firebase-config.js';

// Check authentication - only admin allowed
const { user } = await requireAuth(['admin']);

// Display admin email
document.getElementById('adminEmail').textContent = user.email;

// Logout
document.getElementById('logoutBtn').addEventListener('click', logout);

// Load pending vendors
async function loadPendingVendors() {
    const vendorsQuery = query(
        collection(db, "users"),
        where("role", "==", "vendor"),
        where("isVerified", "==", false)
    );
    
    const snapshot = await getDocs(vendorsQuery);
    const vendorsDiv = document.getElementById('pendingVendors');
    
    if (snapshot.empty) {
        vendorsDiv.innerHTML = '<p>No pending vendors 🎉</p>';
        return;
    }
    
    vendorsDiv.innerHTML = snapshot.docs.map(doc => {
        const vendor = doc.data();
        return `
            <div class="card">
                <h3>${vendor.email}</h3>
                <p>Joined: ${new Date(vendor.createdAt).toLocaleDateString()}</p>
                <button onclick="verifyVendor('${doc.id}')" class="btn btn-primary">
                    ✓ Verify Vendor
                </button>
            </div>
        `;
    }).join('');
}

// Verify vendor
window.verifyVendor = async function(vendorId) {
    await updateDoc(doc(db, "users", vendorId), {
        isVerified: true
    });
    
    await updateDoc(doc(db, "shops", vendorId), {
        isActive: true
    });
    
    alert('Vendor verified! ✅');
    loadPendingVendors();
};

// Load data
loadPendingVendors();