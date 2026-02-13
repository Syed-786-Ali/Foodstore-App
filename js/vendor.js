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
    getDocs,
    deleteDoc
} from './firebase-config.js';

// Check authentication - only vendors allowed
const { user, userData } = await requireAuth(['vendor']);

// DOM Elements
const vendorEmail = document.getElementById('vendorEmail');
const verifyBadge = document.getElementById('verifyBadge');
const verificationAlert = document.getElementById('verificationAlert');
const logoutBtn = document.getElementById('logoutBtn');
const shopName = document.getElementById('shopName');
const shopDescription = document.getElementById('shopDescription');
const categoryList = document.getElementById('categoryList');
const newCategory = document.getElementById('newCategory');
const itemCategory = document.getElementById('itemCategory');
const itemsList = document.getElementById('itemsList');

// Display vendor info
vendorEmail.textContent = user.email;

// Show verification status
if (userData.isVerified) {
    verifyBadge.textContent = '✓ Verified';
    verifyBadge.className = 'badge badge-verified';
    verificationAlert.style.display = 'none';
} else {
    verifyBadge.textContent = '⏳ Pending';
    verifyBadge.className = 'badge badge-pending';
    verificationAlert.style.display = 'block';
}

// Shop reference
const shopRef = doc(db, "shops", user.uid);
let shopCategories = [];

// Load shop data
async function loadShopData() {
    const shopDoc = await getDoc(shopRef);
    
    if (shopDoc.exists()) {
        const shop = shopDoc.data();
        shopName.value = shop.shopName || '';
        shopDescription.value = shop.description || '';
        shopCategories = shop.categoryList || [];
        updateCategoryUI();
    }
}

// Update category UI
function updateCategoryUI() {
    categoryList.innerHTML = shopCategories.map(cat => `
        <span class="badge" style="background:#f0f0f0; padding:0.5rem 1rem; margin:0.25rem; display:inline-block;">
            ${cat} 
            <button onclick="removeCategory('${cat}')" style="background:none; border:none; cursor:pointer; margin-left:5px;">✕</button>
        </span>
    `).join('');
    
    itemCategory.innerHTML = '<option value="">Select category</option>' + 
        shopCategories.map(cat => `<option value="${cat}">${cat}</option>`).join('');
}

// Add category
window.addCategory = function() {
    const cat = newCategory.value.trim();
    if (cat && !shopCategories.includes(cat)) {
        shopCategories.push(cat);
        updateCategoryUI();
        newCategory.value = '';
    }
};

// Remove category
window.removeCategory = function(category) {
    shopCategories = shopCategories.filter(c => c !== category);
    updateCategoryUI();
};

// Save shop
document.getElementById('shopForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    await setDoc(shopRef, {
        vendorId: user.uid,
        shopName: shopName.value.trim(),
        description: shopDescription.value.trim(),
        categoryList: shopCategories,
        isActive: userData.isVerified
    }, { merge: true });
    
    alert('Shop updated! ✅');
});

// Add item
document.getElementById('itemForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const itemData = {
        shopId: user.uid,
        name: document.getElementById('itemName').value,
        price: parseFloat(document.getElementById('itemPrice').value),
        category: itemCategory.value,
        imageUrl: document.getElementById('itemImage').value || 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg',
        createdAt: new Date().toISOString()
    };
    
    await addDoc(collection(db, "items"), itemData);
    alert('Item added! ✅');
    loadItems();
    
    // Clear form
    document.getElementById('itemName').value = '';
    document.getElementById('itemPrice').value = '';
    document.getElementById('itemImage').value = '';
});

// Load vendor's items
async function loadItems() {
    const itemsQuery = query(
        collection(db, "items"),
        where("shopId", "==", user.uid)
    );
    
    const snapshot = await getDocs(itemsQuery);
    
    if (snapshot.empty) {
        itemsList.innerHTML = '<p>No items yet. Add your first item!</p>';
        return;
    }
    
    itemsList.innerHTML = snapshot.docs.map(doc => {
        const item = doc.data();
        return `
            <div class="card">
                <img src="${item.imageUrl}" style="width:100%; height:150px; object-fit:cover; border-radius:8px;">
                <h4>${item.name}</h4>
                <p>$${item.price} - ${item.category}</p>
                <button onclick="deleteItem('${doc.id}')" class="btn btn-outline" style="width:100%;">Delete</button>
            </div>
        `;
    }).join('');
}

// Delete item
window.deleteItem = async function(itemId) {
    if (confirm('Delete this item?')) {
        await deleteDoc(doc(db, "items", itemId));
        loadItems();
    }
};

// Logout
logoutBtn.addEventListener('click', logout);

// Initialize
loadShopData();
loadItems();