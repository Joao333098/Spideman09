
let editingItemId = null;
let uploadMethod = 'url';

// Load items on page load
window.addEventListener('DOMContentLoaded', () => {
    loadItems();
    loadResetTime();
    
    const fileInput = document.getElementById('itemImageFile');
    if (fileInput) {
        fileInput.addEventListener('change', previewImage);
    }
});

function setUploadMethod(method) {
    uploadMethod = method;
    const urlContainer = document.getElementById('urlInputContainer');
    const fileContainer = document.getElementById('fileInputContainer');
    const urlBtn = document.getElementById('urlMethodBtn');
    const fileBtn = document.getElementById('fileMethodBtn');
    
    if (method === 'url') {
        urlContainer.style.display = 'block';
        fileContainer.style.display = 'none';
        urlBtn.classList.add('active');
        fileBtn.classList.remove('active');
        document.getElementById('itemIcon').required = true;
        document.getElementById('itemImageFile').required = false;
    } else {
        urlContainer.style.display = 'none';
        fileContainer.style.display = 'block';
        urlBtn.classList.remove('active');
        fileBtn.classList.add('active');
        document.getElementById('itemIcon').required = false;
        document.getElementById('itemImageFile').required = true;
    }
}

function previewImage(event) {
    const preview = document.getElementById('imagePreview');
    const file = event.target.files[0];
    
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            preview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
        };
        reader.readAsDataURL(file);
    } else {
        preview.innerHTML = '';
    }
}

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
        container.innerHTML = '<p style="text-align: center; grid-column: 1/-1; font-size: 1.5rem; color: #0066cc; text-shadow: 0 0 10px rgba(0, 102, 204, 0.8);">Nenhum item no estoque. Adicione um item!</p>';
        return;
    }
    
    items.forEach(item => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'stock-item';
        
        itemDiv.innerHTML = `
            <div class="item-icon">
                <img src="${item.icon}" alt="${item.name}" onerror="this.src='https://i.imgur.com/9xQfZhN.png'">
            </div>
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
    document.getElementById('imagePreview').innerHTML = '';
    setUploadMethod('url');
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
            document.getElementById('imagePreview').innerHTML = '';
            setUploadMethod('url');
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
    const name = document.getElementById('itemName').value;
    const price = document.getElementById('itemPrice').value;
    let icon = '';
    
    try {
        if (uploadMethod === 'file') {
            const fileInput = document.getElementById('itemImageFile');
            if (fileInput.files.length > 0) {
                const formData = new FormData();
                formData.append('image', fileInput.files[0]);
                
                const uploadResponse = await fetch('/api/upload', {
                    method: 'POST',
                    body: formData
                });
                
                if (!uploadResponse.ok) {
                    alert('Erro ao fazer upload da imagem');
                    return;
                }
                
                const uploadResult = await uploadResponse.json();
                icon = uploadResult.imageUrl;
            } else {
                alert('Por favor, selecione uma imagem');
                return;
            }
        } else {
            icon = document.getElementById('itemIcon').value;
            if (!icon) {
                alert('Por favor, informe a URL da imagem');
                return;
            }
        }
        
        const itemData = { name, icon, price };
        
        let response;
        if (id) {
            response = await fetch(`/api/items/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(itemData)
            });
        } else {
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

async function saveAsImage() {
    const container = document.getElementById('stockContainer');
    const header = document.querySelector('header');
    const footer = document.querySelector('footer');
    
    if (!window.html2canvas) {
        alert('Erro ao carregar biblioteca de captura. Recarregue a página.');
        return;
    }
    
    const captureElement = document.createElement('div');
    captureElement.style.position = 'absolute';
    captureElement.style.left = '-9999px';
    captureElement.style.background = 'linear-gradient(135deg, rgba(196, 30, 58, 0.9) 0%, rgba(0, 102, 204, 0.9) 50%, rgba(26, 26, 26, 0.95) 100%)';
    captureElement.style.padding = '2rem';
    captureElement.style.borderRadius = '15px';
    
    const title = document.createElement('h1');
    title.textContent = 'MIRAGEM STOCK';
    title.style.cssText = `
        font-family: 'Black Ops One', cursive;
        font-size: 3rem;
        text-align: center;
        color: #FF0000;
        text-shadow: -3px -3px 0 #000, 3px -3px 0 #000, -3px 3px 0 #000, 3px 3px 0 #000;
        margin-bottom: 2rem;
        letter-spacing: 8px;
    `;
    
    captureElement.appendChild(title);
    captureElement.appendChild(container.cloneNode(true));
    
    document.body.appendChild(captureElement);
    
    try {
        const canvas = await html2canvas(captureElement, {
            backgroundColor: '#0d0d0d',
            scale: 2,
            logging: false,
            useCORS: true
        });
        
        const link = document.createElement('a');
        const timestamp = new Date().toISOString().split('T')[0];
        link.download = `miragem-stock-${timestamp}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
        
        document.body.removeChild(captureElement);
        
        alert('✅ Imagem salva com sucesso!');
    } catch (error) {
        console.error('Erro ao gerar imagem:', error);
        alert('❌ Erro ao salvar imagem. Tente novamente.');
        document.body.removeChild(captureElement);
    }
}
