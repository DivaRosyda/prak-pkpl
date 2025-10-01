// products.js
import { db } from '../../js/firebase/config.js';
import {
    collection,
    getDocs,
    addDoc,
    deleteDoc,
    updateDoc,
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/9.6.10/firebase-firestore.js";

// Initialize Supabase client (Make sure this is installed: npm install @supabase/supabase-js)
const { createClient } = supabase; // Assuming you're using ES modules for Supabase
const supabaseUrl = 'https://xibgystbwugkicnvnnmi.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhpYmd5c3Rid3Vna2ljbnZubm1pIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzYxNjM5MDQsImV4cCI6MjA1MTczOTkwNH0.uqo7MBUaapEFrrQGU4OBCJjVNqAM_FIGG5YAcLnbOXI';
const supabaseClient = createClient(supabaseUrl, supabaseKey);

// Upload image to Supabase
async function uploadImage(file) {
    try {
        const filename = `${Date.now()}-${file.name}`;
        const { data, error } = await supabaseClient.storage
            .from('sale-pisang-bucket') // Replace with your bucket name
            .upload(filename, file, {
                cacheControl: '3600',
                upsert: false,
                contentType: file.type,
            });

        if (error) throw error;

        const { data: { publicUrl } } = supabaseClient.storage
            .from('sale-pisang-bucket') // Replace with your bucket name
            .getPublicUrl(filename);
        return publicUrl;
    } catch (error) {
        console.error('Error uploading image:', error);
        throw error;
    }
}

// Delete image from Supabase
async function deleteImage(imageUrl) {
    try {
        const filename = imageUrl.split('/').pop();
        const { error } = await supabaseClient.storage
            .from('sale-pisang-bucket') // Replace with your bucket name
            .remove([filename]);
        if (error) throw error;
    } catch (error) {
        console.error('Error deleting image:', error);
        throw error;
    }
}

// Fetch and display products
async function fetchAndDisplayProducts() {
    const loadingElement = document.getElementById("loading");
    const productList = document.getElementById("product-list");
    productList.innerHTML = '';

    try {
        loadingElement.style.display = "block";

        const querySnapshot = await getDocs(collection(db, "items"));
        querySnapshot.forEach((doc) => {
            const productData = doc.data();
            const productElement = document.createElement('div');
            productElement.className = 'col-md-4 mb-3';
            productElement.innerHTML = `
        <div class="card">
          <img src="${productData.imageUrl}" class="card-image" alt="${productData.name}">
          <div class="card-body">
            <h5 class="card-title">${productData.name}</h5>
            <p class="card-text">${productData.description}</p>
            <p class="card-text">Price: Rp ${productData.harga}</p>
            <div class="d-flex justify-content-between">
              <button class="btn btn-warning btn-edit" data-id="${doc.id}" 
                data-name="${productData.name}"
                data-description="${productData.description}"
                data-price="${productData.harga}"
                data-image="${productData.imageUrl}">
                <i class="bi bi-pencil"></i> Edit
              </button>
              <button class="btn btn-danger btn-delete" data-id="${doc.id}" data-image="${productData.imageUrl}">
                <i class="bi bi-trash"></i> Delete
              </button>
            </div>
          </div>
        </div>
      `;

            productList.appendChild(productElement);
        });
    } catch (error) {
        console.error('Error fetching products:', error);
        productList.innerHTML = `<p>Failed to load products. Please try again later.</p>`;
    } finally {
        loadingElement.style.display = "none";
    }
}

// Handle edit button click
async function handleEdit(e) {
    const button = e.target.closest('.btn-edit');
    if (!button) return
    const productId = button.dataset.id;
    console.log("Button element:", button); // Debug: Check the button element
    console.log("Product ID:", productId);
    try {
        console.log("Product ID:", productId);
        // Fetch the latest product data from Firestore
        const productDocRef = doc(db, "items", productId);
        const productDocSnap = await getDoc(productDocRef);

        if (!productDocSnap.exists()) {
            console.error("Product not found.");
            alert("Product not found.");
            return;
        }

        const productData = productDocSnap.data();

        // Populate edit modal using fetched data
        document.getElementById('editProductId').value = productId;
        document.getElementById('editProductName').value = productData.name;
        document.getElementById('editProductDescription').value = productData.description;
        document.getElementById('editProductPrice').value = productData.harga;
        document.getElementById('currentImageUrl').value = productData.imageUrl;

        // Show current image in preview
        const editImagePreview = document.getElementById('editImagePreview');
        editImagePreview.innerHTML = `<img src="${productData.imageUrl}" alt="Current Image" style="width: 100%; height: 100%; object-fit: cover;">`;

        // Show edit modal
        const editModal = new bootstrap.Modal(document.getElementById('editProductModal'));
        editModal.show();

    } catch (error) {
        console.error("Error fetching product data:", error);
        alert("Error fetching product data.");
    }
}

// Handle delete button click
async function handleDelete(e) {
    if (!confirm('Are you sure you want to delete this product?')) return;

    const button = e.currentTarget;
    const productId = button.dataset.id;
    const imageUrl = button.dataset.image;

    try {
        // Delete document from Firestore
        await deleteDoc(doc(db, "items", productId));

        // Delete image from Supabase
        await deleteImage(imageUrl);

        // Refresh products display
        fetchAndDisplayProducts();
    } catch (error) {
        console.error('Error deleting product:', error);
        alert('Failed to delete product. Please try again.');
    }
}

// Handle add product form submission
async function handleAddProduct(e) {
    e.preventDefault();

    const formData = {
        name: document.getElementById('productName').value,
        description: document.getElementById('productDescription').value,
        harga: parseFloat(document.getElementById('productPrice').value),
        imageFile: document.getElementById('productImage').files[0]
    };

    try {
        // Upload image to Supabase
        const imageUrl = await uploadImage(formData.imageFile);

        // Add product to Firestore
        await addDoc(collection(db, "items"), {
            name: formData.name,
            description: formData.description,
            harga: formData.harga,
            imageUrl: imageUrl
        });

        // Reset form and close modal
        document.getElementById('addProductForm').reset();
        document.getElementById('imagePreview').innerHTML = `
        <div class="preview-placeholder">
          <i class="bi bi-image fs-1"></i>
          <p>Preview Image</p>
        </div>
      `;
        bootstrap.Modal.getInstance(document.getElementById('addProductModal')).hide();

        // Refresh products display
        fetchAndDisplayProducts();
    } catch (error) {
        console.error('Error adding product:', error);
        alert('Failed to add product. Please try again.');
    }
}

// Handle edit form submission
async function handleEditProduct(e) {
    e.preventDefault();

    const productId = document.getElementById('editProductId').value;
    const formData = {
        name: document.getElementById('editProductName').value,
        description: document.getElementById('editProductDescription').value,
        harga: parseFloat(document.getElementById('editProductPrice').value),
        imageUrl: document.getElementById('currentImageUrl').value
    };

    try {
        // Check if new image was uploaded
        const newImageFile = document.getElementById('editProductImage').files[0];
        if (newImageFile) {
            // Delete old image from Supabase
            await deleteImage(formData.imageUrl);
            // Upload new image
            formData.imageUrl = await uploadImage(newImageFile);
        }

        // Update document in Firestore
        await updateDoc(doc(db, "items", productId), formData);

        // Reset form and close modal
        document.getElementById('editProductForm').reset();
        document.getElementById('editImagePreview').innerHTML = `
      <div class="preview-placeholder">
        <i class="bi bi-image fs-1"></i>
        <p>Preview Image</p>
      </div>
    `;
        bootstrap.Modal.getInstance(document.getElementById('editProductModal')).hide();

        // Refresh products display
        fetchAndDisplayProducts();
    } catch (error) {
        console.error('Error updating product:', error);
        alert('Failed to update product. Please try again.');
    }
}

// Wait for DOM to be fully loaded before adding event listeners
document.addEventListener('DOMContentLoaded', function () {
    // Image preview functionality for Add Product
    const imageInput = document.getElementById('productImage');
    const imagePreview = document.getElementById('imagePreview');

    imageInput.addEventListener('change', function (event) {
        const file = event.target.files[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                alert('Please upload an image file');
                imageInput.value = '';
                return;
            }

            const reader = new FileReader();
            reader.onload = function (e) {
                imagePreview.innerHTML = `<img src="${e.target.result}" alt="Preview" style="width: 100%; height: 100%; object-fit: cover;">`;
            };
            reader.readAsDataURL(file);
        }
    });

    // Image preview functionality for Edit Product
    const editImageInput = document.getElementById('editProductImage');
    const editImagePreview = document.getElementById('editImagePreview');

    editImageInput.addEventListener('change', function (event) {
        const file = event.target.files[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                alert('Please upload an image file');
                editImageInput.value = '';
                return;
            }

            const reader = new FileReader();
            reader.onload = function (e) {
                editImagePreview.innerHTML = `<img src="${e.target.result}" alt="Preview" style="width: 100%; height: 100%; object-fit: cover;">`;
            };
            reader.readAsDataURL(file);
        }
    });

    // Event delegation for edit and delete buttons
    document.getElementById('product-list').addEventListener('click', (e) => {
        if (e.target.classList.contains('btn-edit')) {
            handleEdit(e); // Pass the event object
        } else if (e.target.classList.contains('btn-delete')) {
            handleDelete(e);
        } else if (e.target.closest('.btn-edit')) {
            handleEdit(e); // Pass the event object
        } else if (e.target.closest('.btn-delete')) {
            handleDelete(e.target.closest('.btn-delete'));
        }
    });
    // Attach submit event listener to Add Product form
    document.getElementById('addProductForm').addEventListener('submit', handleAddProduct);

    // Attach submit event listener to Edit Product form
    document.getElementById('editProductForm').addEventListener('submit', handleEditProduct);

    // Initialize the page
    fetchAndDisplayProducts();
});