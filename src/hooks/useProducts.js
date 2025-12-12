import { useEffect, useState } from "react";
import api from "@/lib/axios";
import { API_BASE_URL } from "../config/constants";

export function useProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  const [open, setOpen] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [search, setSearch] = useState("");

  const [form, setForm] = useState({
    name: "",
    description: "",
    basePrice: "",
    offerPrice: "",
    l1Price: "",
    l2Price: "",
    l3Price: "",
    category: "",
    brand: "",
    totalQuantity: "",
    banners: "",
    details: "",
    expertNotes: "",
    cancellationPolicy: "",
    warranty: "",
    sevenDaysReturn: "",
  });

  const [productImagesFiles, setProductImagesFiles] = useState([]);
  const [productImagesUrls, setProductImagesUrls] = useState("");
  const [variants, setVariants] = useState([]);

  const convertToFullUrl = (path) =>
    path?.startsWith("http") ? path : `${API_BASE_URL}/${path}`;

  useEffect(() => {
    const loadData = async () => {
      const [p, c, b] = await Promise.all([
        api.get(`/api/products`),
        api.get(`/api/categories`),
        api.get(`/api/brands`),
      ]);
      setProducts(p.data);
      setCategories(c.data);
      setBrands(b.data);
      setLoading(false);
    };
    loadData();
  }, []);

  const resetForm = () => {
    setEditProduct(null);
    setForm({
      name: "",
      description: "",
      basePrice: "",
      offerPrice: "",
      l1Price: "",
      l2Price: "",
      l3Price: "",
      category: "",
      brand: "",
      totalQuantity: "",
      banners: "",
      details: "",
      expertNotes: "",
      cancellationPolicy: "",
      warranty: "",
      sevenDaysReturn: "",
    });

    setProductImagesFiles([]);
    setProductImagesUrls("");
    setVariants([]);
  };

  const openSheet = (product = null) => {
    if (!product) {
      resetForm();
      return setOpen(true);
    }

    setEditProduct(product);

    // Normalize banners
    let bannerVals = product.banners;
    try {
      if (typeof bannerVals === "string") bannerVals = JSON.parse(bannerVals);
    } catch {
      bannerVals = bannerVals?.split(",").map((x) => x.trim());
    }
    if (!Array.isArray(bannerVals)) bannerVals = [];
    bannerVals = [...new Set(bannerVals.filter(Boolean))];

    // Normalize product images
    let productImgVals = product.images;
    try {
      if (typeof productImgVals === "string") productImgVals = JSON.parse(productImgVals);
    } catch {
      productImgVals = productImgVals.split(",").map((x) => x.trim());
    }

    setForm({
      name: product.name || "",
      description: product.description || "",
      basePrice: product.basePrice || "",
      offerPrice: product.offerPrice || "",
      l1Price: product.l1Price || "",
      l2Price: product.l2Price || "",
      l3Price: product.l3Price || "",
      category: product.category?._id || product.category || "",
      brand: product.brand?._id || product.brand || "",
      totalQuantity: product.totalQuantity ?? "",
      banners: bannerVals.join(", "),
      details: product.details || "",
      expertNotes: product.expertNotes || "",
      cancellationPolicy: product.cancellationPolicy || "",
      warranty: product.warranty || "",
      sevenDaysReturn: product.sevenDaysReturn || "",
    });

    setProductImagesUrls(
      Array.isArray(productImgVals)
        ? productImgVals.map(convertToFullUrl).join(", ")
        : ""
    );

    setVariants(
      (product.variants || []).map((v) => ({
        name: v.name || "",
        quantity: v.quantity ?? "",
        price: v.price ?? "",
        offerPrice: v.offerPrice ?? "",
        l1Price: v.l1Price ?? "",
        l2Price: v.l2Price ?? "",
        l3Price: v.l3Price ?? "",
        imagesUrls: Array.isArray(v.images)
          ? v.images.map(convertToFullUrl).join(", ")
          : v.images || "",
        imagesFiles: [],
      }))
    );

    setOpen(true);
  };

  const saveProduct = async (e) => {
    e.preventDefault();

    const data = new FormData();

    // Append product fields
    Object.entries(form).forEach(([key, val]) => {
      if (val !== "" && val !== null && val !== undefined) {
        data.append(key, val);
      }
    });

    // Product Images
    if (productImagesFiles.length > 0) {
      productImagesFiles.forEach((f) => data.append("images", f));
    } else {
      const imgs = productImagesUrls.split(",").map((x) => x.trim()).filter(Boolean);
      data.append("images", JSON.stringify(imgs));
    }

    const bannerArr = form.banners.split(",").map((x) => x.trim()).filter(Boolean);
    data.append("banners", JSON.stringify(bannerArr));

    // Variant Payload
    const variantPayload = variants.map((v) => ({
      name: v.name,
      quantity: Number(v.quantity || 0),
      price: Number(v.price || 0),
      offerPrice: Number(v.offerPrice || 0),
      l1Price: Number(v.l1Price || 0),
      l2Price: Number(v.l2Price || 0),
      l3Price: Number(v.l3Price || 0),
      images: v.imagesUrls.split(",").map((x) => x.trim()).filter(Boolean),
    }));

    data.append("variants", JSON.stringify(variantPayload));

    if (editProduct) await api.put(`/api/products/${editProduct._id}`, data);
    else await api.post(`/api/products`, data);

    setOpen(false);
    const updated = await api.get(`/api/products`);
    setProducts(updated.data);
  };

  const deleteProduct = async (id) => {
    if (!confirm("Delete this product?")) return;
    await api.delete(`/api/products/${id}`);
    setProducts((prev) => prev.filter((p) => p._id !== id));
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return {
    loading,
    products: filteredProducts,
    categories,
    brands,
    form,
    setForm,
    open,
    setOpen,
    openSheet,
    saveProduct,
    deleteProduct,
    productImagesUrls,
    setProductImagesUrls,
    productImagesFiles,
    setProductImagesFiles,
    variants,
    setVariants,
    search,
    setSearch,
    editProduct,
  };
}
