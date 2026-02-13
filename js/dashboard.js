import { requireAuth, logout } from './auth.js';
import {
    db,
    doc,
    getDoc,
    setDoc,
    collection,
    addDoc,
    query,
    where,
    getDocs
} from './firebase-config.js';

// Check authentication
const { user, userData } = await requireAuth(['user', 'vendor']);

// DOM Elements
const userEmail = document.getElementById('userEmail');
const userInfo = document.getElementById('userInfo');
const logoutBtn = document.getElementById('logoutBtn');
const verificationAlert = document.getElementById('verificationAlert');
const userPanel = document.getElementById('userPanel');
const vendorPanel = document.getElementById('vendorPanel');

// Display user info
userEmail.textContent = user.email;

// Show appropriate panel based on role
if (userData.role === 'user') {
    userPanel.style.display = 'block';
    loadMarketplace();
} else if (userData.role === 'vendor') {
    vendorPanel.style.display = 'block';
    if (!userData.isVerified) {
        verificationAlert.style.display = 'block';
    }
    loadVendorData();
    loadVendorItems();
}

// Logout
logoutBtn.addEventListener('click', logout);

// ===== VENDOR FUNCTIONS =====
async function loadVendorData() {
    const shopDoc = await getDoc(doc(db, "shops", user.uid));
    
    if (shopDoc.exists()) {
        const shop = shopDoc.data();
        document.getElementById('shopName').value = shop.shopName || '';
        document.getElementById('shopDescription').value = shop.description || '';
        document.getElementById('shopCategories').value = (shop.categoryList || []).join(', ');
    }
}

// Save shop
document.getElementById('shopForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const categories = document.getElementById('shopCategories').value
        .split(',')
        .map(c => c.trim())
        .filter(c => c);
    
    await setDoc(doc(db, "shops", user.uid), {
        vendorId: user.uid,
        shopName: document.getElementById('shopName').value,
        description: document.getElementById('shopDescription').value,
        categoryList: categories,
        isActive: userData.isVerified
    }, { merge: true });
    
    alert('Shop updated!');
});

// Add item
document.getElementById('itemForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const itemData = {
        shopId: user.uid,
        name: document.getElementById('itemName').value,
        price: parseFloat(document.getElementById('itemPrice').value),
        category: document.getElementById('itemCategory').value,
        imageUrl: document.getElementById('itemImage').value || 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg'
    };
    
    await addDoc(collection(db, "items"), itemData);
    alert('Item added!');
    loadVendorItems();
    
    // Clear form
    document.getElementById('itemName').value = '';
    document.getElementById('itemPrice').value = '';
    document.getElementById('itemCategory').value = '';
    document.getElementById('itemImage').value = '';
});

async function loadVendorItems() {
    const itemsQuery = query(
        collection(db, "items"),
        where("shopId", "==", user.uid)
    );
    
    const snapshot = await getDocs(itemsQuery);
    const itemsDiv = document.getElementById('vendorItems');
    
    itemsDiv.innerHTML = '';
    snapshot.forEach(doc => {
        const item = doc.data();
        itemsDiv.innerHTML += `
            <div class="card">
                <img src="${item.imageUrl}" style="width:100%; height:150px; object-fit:cover; border-radius:8px;">
                <h4>${item.name}</h4>
                <p>$${item.price}</p>
                <p>${item.category}</p>
            </div>
        `;
    });
}

// ===== USER FUNCTIONS =====
async function loadMarketplace() {
    const vendorsQuery = query(
        collection(db, "users"),
        where("role", "==", "vendor"),
        where("isVerified", "==", true)
    );
    
    const snapshot = await getDocs(vendorsQuery);
    const itemsDiv = document.getElementById('marketplaceItems');
    
    itemsDiv.innerHTML = '';
    
    for (const vendorDoc of snapshot.docs) {
        const itemsQuery = query(
            collection(db, "items"),
            where("shopId", "==", vendorDoc.id)
        );
        
        const itemsSnapshot = await getDocs(itemsQuery);
        
        itemsSnapshot.forEach(itemDoc => {
            const item = itemDoc.data();
            itemsDiv.innerHTML += `
                <div class="card">
                    <img src="${item.imageUrl}" style="width:100%; height:150px; object-fit:cover; border-radius:8px;">
                    <h4>${item.name}</h4>
                    <p>$${item.price}</p>
                    <button class="btn btn-primary" style="width:100%;">Add to Cart</button>
                </div>
            `;
        });
    }
}