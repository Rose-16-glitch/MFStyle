import { useState } from "react";
import { Package, Search, Plus, Tag } from "lucide-react";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import imgSketch1 from "figma:asset/04fe3db55c17fcc0da9dd5797d6690b1d41a5fec.png";
import imgSketch2 from "figma:asset/8e15e5e160760b52e64b7bcce1ebe551bbecfb54.png";
import imgSketch3 from "figma:asset/3622d60f6981da9976d65718d532053e4ca18b73.png";
import imgSketch4 from "figma:asset/eba6f441fd17a8349c7cdfdb02e7a448b207a93c.png";
import imgPinkBridesmaids from "figma:asset/51c5798957c7843bd81833a0f539b17fd74e4251.png";
import imgGreenBridesmaids from "figma:asset/8ce8b5042c90eb3cddd16362217fd13e91d73175.png";
import imgAzazieBridesmaids from "figma:asset/d67401750f62f3fc5e6f3cf2e19bfb3666702626.png";
import imgPurpleBridesmaids from "figma:asset/b6762a88e5705cf0ff0d436b9e9909f734c92e18.png";

export function Products() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [viewMode, setViewMode] = useState("products"); // "products" or "sketches"
  
  const [products, setProducts] = useState([
    {
      id: 1,
      name: "Royal Ball Gown",
      category: "gowns",
      description: "Elegant ball gown with intricate beading",
      price: "$1,200",
      rentalPrice: "$450",
      available: true,
      image: "https://images.unsplash.com/photo-1770757588092-6fd47f8a2985?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080",
    },
    {
      id: 2,
      name: "Modern Wedding Dress",
      category: "wedding",
      description: "Contemporary wedding dress with lace details",
      price: "$2,500",
      rentalPrice: "$800",
      available: true,
      image: "https://images.unsplash.com/photo-1604531825858-a8e24ed6b43d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080",
    },
    {
      id: 3,
      name: "Prom Dress - Elegant",
      category: "prom",
      description: "Stunning elegant prom dress",
      price: "$750",
      rentalPrice: "$200",
      available: false,
      image: "https://images.unsplash.com/photo-1763959951409-430bfebd5515?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080",
    },
    {
      id: 4,
      name: "Pink Bridesmaid Collection",
      category: "bridesmaid",
      description: "Elegant pink bridesmaid dresses in Pearl Pink, Rose Quartz, Dusty Rose, Desert Rose, Peach Pink, and Rose Pink",
      price: "$450",
      rentalPrice: "$150",
      available: true,
      image: imgPinkBridesmaids,
    },
    {
      id: 5,
      name: "Green Bridesmaid Collection",
      category: "bridesmaid",
      description: "Beautiful green bridesmaid dresses in Sage Green, Fennel Seed, Seafoam, Deep Sea, Green Olive, and Hunter Green",
      price: "$450",
      rentalPrice: "$150",
      available: true,
      image: imgGreenBridesmaids,
    },
    {
      id: 6,
      name: "Classic A-Line Gown",
      category: "gowns",
      description: "Timeless A-line gown with satin finish",
      price: "$950",
      rentalPrice: "$320",
      available: true,
      image: "https://images.unsplash.com/photo-1742626181963-1244929d2fdb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080",
    },
    {
      id: 7,
      name: "Azazie Bridesmaid Collection",
      category: "bridesmaid",
      description: "Sophisticated Azazie bridesmaid dresses in Rose Gold, Bronzer, Copper, Auburn, and Cabernet",
      price: "$480",
      rentalPrice: "$160",
      available: true,
      image: imgAzazieBridesmaids,
    },
    {
      id: 8,
      name: "Purple Bridesmaid Collection",
      category: "bridesmaid",
      description: "Stunning purple bridesmaid dresses in Lilac, Mauve, Regency, and Grape",
      price: "$450",
      rentalPrice: "$150",
      available: true,
      image: imgPurpleBridesmaids,
    },
  ]);

  const [sketches] = useState([
    {
      id: 1,
      name: "Ombre Dream Gown",
      category: "gowns",
      description: "Stunning purple to pink ombre gown with floral details",
      price: "$1,800",
      rentalPrice: "$600",
      available: true,
      image: imgSketch1,
    },
    {
      id: 2,
      name: "Emerald Elegance",
      category: "gowns",
      description: "Sophisticated emerald green halter gown",
      price: "$1,500",
      rentalPrice: "$500",
      available: true,
      image: imgSketch2,
    },
    {
      id: 3,
      name: "Royal Blue Ball Gown",
      category: "prom",
      description: "Classic royal blue ball gown with sweetheart neckline",
      price: "$2,200",
      rentalPrice: "$750",
      available: true,
      image: imgSketch3,
    },
    {
      id: 4,
      name: "Sparkle Mermaid Gown",
      category: "gowns",
      description: "Glamorous pink-red ombre mermaid gown with sequins",
      price: "$2,800",
      rentalPrice: "$900",
      available: true,
      image: imgSketch4,
    },
  ]);

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    description: "",
    price: "",
    rentalPrice: "",
  });

  const currentItems = viewMode === "products" ? products : sketches;
  
  const filteredProducts = currentItems.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newProduct = {
      id: products.length + 1,
      ...formData,
      available: true,
      image: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=400&h=600&fit=crop",
    };
    setProducts([...products, newProduct]);
    setFormData({ name: "", category: "", description: "", price: "", rentalPrice: "" });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold">Product Catalog</h2>
          <p className="text-gray-600">Browse and manage your product collection</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="bg-pink-500 hover:bg-pink-600 text-white">
              <Plus className="w-4 h-4 mr-2" />
              Add Product
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Product</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Product Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="category">Category</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gowns">Gowns</SelectItem>
                    <SelectItem value="wedding">Wedding</SelectItem>
                    <SelectItem value="prom">Prom</SelectItem>
                    <SelectItem value="bridesmaid">Bridesmaid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="price">Purchase Price</Label>
                <Input
                  id="price"
                  placeholder="$0"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="rentalPrice">Rental Price</Label>
                <Input
                  id="rentalPrice"
                  placeholder="$0"
                  value={formData.rentalPrice}
                  onChange={(e) => setFormData({ ...formData, rentalPrice: e.target.value })}
                  required
                />
              </div>
              <Button type="submit" className="w-full bg-pink-500 hover:bg-pink-600 text-white">
                Add Product
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* View Mode Tabs */}
      <Tabs value={viewMode} onValueChange={setViewMode}>
        <TabsList>
          <TabsTrigger value="products">Product Photos</TabsTrigger>
          <TabsTrigger value="sketches">Design Sketches</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Search and Filter */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Search products..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full md:w-auto">
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="gowns">Gowns</TabsTrigger>
            <TabsTrigger value="wedding">Wedding</TabsTrigger>
            <TabsTrigger value="prom">Prom</TabsTrigger>
            <TabsTrigger value="bridesmaid">Bridesmaid</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map((product) => (
          <Card key={product.id} className="overflow-hidden">
            <div className="aspect-[2/3] bg-gray-200">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-lg">{product.name}</h3>
                <span
                  className={`px-2 py-1 rounded text-xs ${
                    product.available
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {product.available ? "Available" : "Rented"}
                </span>
              </div>
              <p className="text-sm text-gray-600">{product.description}</p>
              <div className="flex items-center gap-2 text-sm">
                <Tag className="w-4 h-4 text-pink-500" />
                <span className="capitalize">{product.category}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t">
                <div>
                  <p className="text-xs text-gray-600">Purchase</p>
                  <p className="font-semibold text-pink-500">{product.price}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-600">Rental</p>
                  <p className="font-semibold text-pink-500">{product.rentalPrice}</p>
                </div>
              </div>
              <Button className="w-full bg-pink-500 hover:bg-pink-600 text-white">
                View Details
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}