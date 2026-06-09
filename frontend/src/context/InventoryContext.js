import React, { createContext, useContext, useState, useEffect } from 'react';
import api, { 
  getProducts, 
  addProduct, 
  updateProduct, 
  deleteProduct, 
  getSales 
} from '../services/api';

const InventoryContext = createContext();

export const useInventory = () => useContext(InventoryContext);

export const InventoryProvider = ({ children }) => {
    const [products, setProducts] = useState([]);
    const [sales, setSales] = useState([]);
    const [purchases, setPurchases] = useState([]);
    const [loading, setLoading] = useState(false);
    const [notification, setNotification] = useState(null);

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        setLoading(true);
        try {
            const [prodRes, salesRes] = await Promise.all([
                getProducts(),
                getSales()
            ]);
            setProducts(prodRes.data);
            setSales(salesRes.data);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const showNotification = (type, message) => {
        setNotification({ type, message });
        setTimeout(() => setNotification(null), 3000);
    };

    const addProductToContext = async (productData) => {
        setLoading(true);
        try {
            console.log('Adding product with data:', productData); // Debug log
            const res = await addProduct(productData);
            console.log('Product added response:', res.data); // Debug log
            
            // Refresh the entire product list to get all fields
            await fetchInitialData();
            
            showNotification('success', 'Product added successfully');
        } catch (error) {
            console.error('Add product error:', error); // Debug log
            showNotification('error', 'Failed to add product');
        } finally {
            setLoading(false);
        }
    };

    const updateProductInContext = async (id, updatedData) => {
        setLoading(true);
        try {
            const res = await updateProduct(id, updatedData);
            setProducts(products.map(p => p._id === id ? res.data : p));
            showNotification('success', 'Product updated successfully');
        } catch (error) {
            showNotification('error', 'Failed to update product');
        } finally {
            setLoading(false);
        }
    };

    const deleteProductFromContext = async (id) => {
        setLoading(true);
        try {
            await deleteProduct(id);
            setProducts(products.filter(p => p._id !== id));
            showNotification('success', 'Product deleted successfully');
        } catch (error) {
            showNotification('error', 'Failed to delete product');
        } finally {
            setLoading(false);
        }
    };

    const addSale = async (saleData) => {
        setLoading(true);
        try {
            const res = await api.post('/sales', saleData);
            setSales([...sales, res.data]);

            const updatedProducts = products.map(p => {
                if (p._id === saleData.productId) {
                    return { ...p, quantity: parseInt(p.quantity) - parseInt(saleData.quantity) };
                }
                return p;
            });
            setProducts(updatedProducts);

            showNotification('success', 'Sale recorded and stock updated');
        } catch (error) {
            showNotification('error', 'Failed to record sale');
        } finally {
            setLoading(false);
        }
    };

    const deleteSale = async (id) => {
        setLoading(true);
        try {
            await api.delete(`/sales/${id}`);

            const saleToDelete = sales.find(s => s._id === id);
            if (saleToDelete) {
                const updatedProducts = products.map(p => {
                    if (p._id === saleToDelete.product) {
                        return { ...p, quantity: parseInt(p.quantity) + parseInt(saleToDelete.quantity) };
                    }
                    return p;
                });
                setProducts(updatedProducts);
            }

            setSales(sales.filter(s => s._id !== id));
            showNotification('success', 'Sale deleted and stock restored');
        } catch (error) {
            showNotification('error', 'Failed to delete sale');
        } finally {
            setLoading(false);
        }
    };

    const addPurchase = async (purchaseData) => {
        try {
            const res = await api.post('/purchases', purchaseData);

            const updatedProducts = products.map(p => {
                if (p._id === purchaseData.productId) {
                    return { ...p, quantity: parseInt(p.quantity) + parseInt(purchaseData.quantity) };
                }
                return p;
            });
            setProducts(updatedProducts);

            setPurchases([...purchases, res.data]);
            showNotification('success', 'Purchase recorded and stock updated');
        } catch (error) {
            showNotification('error', 'Failed to record purchase');
        }
    };

    const restockProduct = async (id, quantity) => {
        setLoading(true);
        try {
            const res = await api.patch(`/products/${id}/restock`, { quantity });
            setProducts(products.map(p => p._id === id ? res.data : p));
            showNotification('success', 'Product restocked successfully');
        } catch (error) {
            console.error('Restock error:', error);
            showNotification('error', 'Failed to restock product');
        } finally {
            setLoading(false);
        }
    };

    return (
        <InventoryContext.Provider value={{
            products,
            sales,
            purchases,
            loading,
            notification,
            addProduct: addProductToContext,
            updateProduct: updateProductInContext,
            deleteProduct: deleteProductFromContext,
            addSale,
            deleteSale,
            addPurchase,
            restockProduct,
            fetchInitialData
        }}>
            {children}
        </InventoryContext.Provider>
    );
};