"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import api from "@/lib/api";
import { removeToken, isAuthenticated } from "@/lib/auth";
import { Plus, Edit, Trash2, LogOut, User } from "lucide-react";

type User = {
  id: number;
  name: string;
  email: string;
  gender: string;
};

type Product = {
  id: number;
  name: string;
  price: string;
  created_at: string;
  updated_at: string;
};

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Array<Product>>([]);
  const [loading, setLoading] = useState(true);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push("/login");
      return;
    }
    fetchData();
  }, [router]);

  const fetchData = async () => {
    try {
      const [userRes, productsRes] = await Promise.all([
        api.get("/profile"),
        api.get("/products"),
      ]);
      setUser(userRes.data);
      setProducts(productsRes.data);
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    removeToken();
    router.push("/login");
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const response = await api.post("/products", {
        name: productName,
        price: parseFloat(productPrice),
      });
      setProducts([response.data, ...products]);
      setProductName("");
      setProductPrice("");
      setShowProductForm(false);
    } catch (err: any) {
      setError(err.response?.data?.error || "Gagal membuat produk");
    }
  };

  const handleUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setError("");

    try {
      const response = await api.put(`/products/${editingProduct.id}`, {
        name: productName,
        price: parseFloat(productPrice),
      });
      setProducts(
        products.map((p) => (p.id === editingProduct.id ? response.data : p))
      );
      setEditingProduct(null);
      setProductName("");
      setProductPrice("");
      setShowProductForm(false);
    } catch (err: any) {
      setError(err.response?.data?.error || "Gagal mengupdate produk");
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (!confirm("Apakah Anda yakin ingin menghapus produk ini?")) return;

    try {
      await api.delete(`/products/${id}`);
      setProducts(products.filter((p) => p.id !== id));
    } catch (err: any) {
      alert(err.response?.data?.error || "Gagal menghapus produk");
    }
  };

  const startEdit = (product: Product) => {
    setEditingProduct(product);
    setProductName(product.name);
    setProductPrice(product.price);
    setShowProductForm(true);
  };

  const cancelEdit = () => {
    setEditingProduct(null);
    setProductName("");
    setProductPrice("");
    setShowProductForm(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Loading...</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold">Portal Autentikasi</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/dashboard/profile">
                <Button variant="ghost" size="sm">
                  <User className="mr-2 h-4 w-4" />
                  Profile
                </Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold">Produk Saya</h2>
          <Button
            onClick={() => {
              cancelEdit();
              setShowProductForm(!showProductForm);
            }}
          >
            <Plus className="mr-2 h-4 w-4" />
            {showProductForm ? "Batal" : "Tambah Produk"}
          </Button>
        </div>

        {showProductForm && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>
                {editingProduct ? "Edit Produk" : "Tambah Produk Baru"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={
                  editingProduct ? handleUpdateProduct : handleCreateProduct
                }
                className="space-y-4"
              >
                {error && (
                  <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">
                    {error}
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="productName">Nama Produk</Label>
                  <Input
                    id="productName"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="productPrice">Harga</Label>
                  <Input
                    id="productPrice"
                    type="number"
                    step="0.01"
                    min="0"
                    value={productPrice}
                    onChange={(e) => setProductPrice(e.target.value)}
                    required
                  />
                </div>
                <div className="flex space-x-2">
                  <Button type="submit">
                    {editingProduct ? "Update" : "Simpan"}
                  </Button>
                  <Button type="button" variant="outline" onClick={cancelEdit}>
                    Batal
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {products.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-500">
                Belum ada produk. Tambahkan produk pertama Anda!
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <Card key={product.id}>
                <CardHeader>
                  <CardTitle>{product.name}</CardTitle>
                  <CardDescription>
                    Rp {parseFloat(product.price).toLocaleString("id-ID")}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => startEdit(product)}
                    >
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteProduct(product.id)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Hapus
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
