
let editingItemId = null;

// Load items on page load
window.addEventListener('DOMContentLoaded', () => {
    loadItems();
    loadResetTime();
});

async function loadItems() {
    try {
        const response = await fetch('/api/items');
        const items = await response.json();
        displayItems(items);
    } catch (error) {
        console.error('Error loading items:', error);
    }
}

function displayItems(items) {
    const container = document.getElementById('stockContainer');
    container.innerHTML = '';
    
    if (items.length === 0) {
        container.innerHTML = '<p style="text-align: center; grid-column: 1/-1; font-size: 1.5rem; color: #1E90FF;">Nenhum item no estoque. Adicione um item!</p>';
        return;
    }
    
    items.forEach(item => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'stock-item';
        
        const isUrl = item.icon.startsWith('http');
        const iconHtml = isUrl 
            ? `<img src="${item.icon}" alt="${item.name}">` 
            : item.icon;
        
        itemDiv.innerHTML = `
            <div class="item-icon">${iconHtml}</div>
            <div class="item-content">
                <span class="item-name">${item.name}</span>
                <span class="item-arrow">→</span>
                <span class="item-price">💰${item.price}</span>
            </div>
            <div class="item-actions">
                <button class="edit-btn" onclick="editItem('${item.id}')">✏️ EDITAR</button>
                <button class="delete-btn" onclick="deleteItem('${item.id}')">🗑️ REMOVER</button>
            </div>
        `;
        
        container.appendChild(itemDiv);
    });
}

function openModal() {
    editingItemId = null;
    document.getElementById('modalTitle').textContent = 'ADICIONAR ITEM';
    document.getElementById('itemForm').reset();
    document.getElementById('itemId').value = '';
    document.getElementById('itemModal').style.display = 'block';
}

function closeModal() {
    document.getElementById('itemModal').style.display = 'none';
}

async function editItem(id) {
    try {
        const response = await fetch('/api/items');
        const items = await response.json();
        const item = items.find(i => i.id === id);
        
        if (item) {
            editingItemId = id;
            document.getElementById('modalTitle').textContent = 'EDITAR ITEM';
            document.getElementById('itemId').value = id;
            document.getElementById('itemIcon').value = item.icon;
            document.getElementById('itemName').value = item.name;
            document.getElementById('itemPrice').value = item.price;
            document.getElementById('itemModal').style.display = 'block';
        }
    } catch (error) {
        console.error('Error editing item:', error);
        alert('Erro ao carregar item para edição');
    }
}

async function saveItem(event) {
    event.preventDefault();
    
    const id = document.getElementById('itemId').value;
    const icon = document.getElementById('itemIcon').value;
    const name = document.getElementById('itemName').value;
    const price = document.getElementById('itemPrice').value;
    
    const itemData = { name, icon, price };
    
    try {
        let response;
        if (id) {
            // Update existing item
            response = await fetch(`/api/items/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(itemData)
            });
        } else {
            // Create new item
            response = await fetch('/api/items', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(itemData)
            });
        }
        
        if (response.ok) {
            closeModal();
            loadItems();
        } else {
            alert('Erro ao salvar item');
        }
    } catch (error) {
        console.error('Error saving item:', error);
        alert('Erro ao salvar item');
    }
}

async function deleteItem(id) {
    if (!confirm('Tem certeza que deseja remover este item?')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/items/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            loadItems();
        } else {
            alert('Erro ao remover item');
        }
    } catch (error) {
        console.error('Error deleting item:', error);
        alert('Erro ao remover item');
    }
}

async function loadResetTime() {
    try {
        const response = await fetch('/api/reset-time');
        const data = await response.json();
        document.getElementById('resetTimeDisplay').textContent = data.resetTime;
    } catch (error) {
        console.error('Error loading reset time:', error);
    }
}

async function editResetTime() {
    const newTime = prompt('Digite o novo horário de reset (ex: 11:00):', document.getElementById('resetTimeDisplay').textContent);
    
    if (newTime && /^\d{1,2}:\d{2}$/.test(newTime)) {
        try {
            const response = await fetch('/api/reset-time', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ resetTime: newTime })
            });
            
            if (response.ok) {
                loadResetTime();
            } else {
                alert('Erro ao atualizar horário');
            }
        } catch (error) {
            console.error('Error updating reset time:', error);
            alert('Erro ao atualizar horário');
        }
    } else if (newTime) {
        alert('Formato inválido! Use HH:MM (ex: 11:00)');
    }
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('itemModal');
    if (event.target === modal) {
        closeModal();
    }
}
