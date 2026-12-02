import { useState } from "react";
import { User, Mail, Phone, MapPin, Plus, Search, Calendar, ArrowLeft, Pencil } from "lucide-react";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { useNavigate } from "react-router";

export function Clients() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [clients, setClients] = useState([
    {
      id: 1,
      name: "Maria Santos",
      email: "maria.santos@email.com",
      phone: "+1 (555) 123-4567",
      address: "123 Fashion Ave, New York, NY",
      notes: "Prefers elegant evening gowns",
      totalRentals: 8,
      lastVisit: "March 10, 2026",
    },
    {
      id: 2,
      name: "Anna Reyes",
      email: "anna.reyes@email.com",
      phone: "+1 (555) 234-5678",
      address: "456 Style Street, Brooklyn, NY",
      notes: "Wedding scheduled for June 2026",
      totalRentals: 3,
      lastVisit: "March 12, 2026",
    },
    {
      id: 3,
      name: "Sofia Cruz",
      email: "sofia.cruz@email.com",
      phone: "+1 (555) 345-6789",
      address: "789 Boutique Blvd, Manhattan, NY",
      notes: "Regular client, loves vintage styles",
      totalRentals: 15,
      lastVisit: "March 8, 2026",
    },
    {
      id: 4,
      name: "Jessica Tan",
      email: "jessica.tan@email.com",
      phone: "+1 (555) 456-7890",
      address: "321 Couture Court, Queens, NY",
      notes: "Bridesmaid for upcoming wedding",
      totalRentals: 5,
      lastVisit: "March 5, 2026",
    },
    {
      id: 5,
      name: "Rachel Lee",
      email: "rachel.lee@email.com",
      phone: "+1 (555) 567-8901",
      address: "654 Dress Drive, Staten Island, NY",
      notes: "Prom season customer",
      totalRentals: 2,
      lastVisit: "March 1, 2026",
    },
  ]);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    notes: "",
  });

  const filteredClients = clients.filter(
    (client) =>
      client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.phone.includes(searchTerm)
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newClient = {
      id: clients.length + 1,
      ...formData,
      totalRentals: 0,
      lastVisit: "March 14, 2026",
    };
    setClients([...clients, newClient]);
    setFormData({ name: "", email: "", phone: "", address: "", notes: "" });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId !== null) {
      const updatedClients = clients.map((client) =>
        client.id === editingId ? { ...client, ...formData } : client
      );
      setClients(updatedClients);
      setEditingId(null);
      setIsEditOpen(false);
    }
  };

  const handleEditClick = (id: number) => {
    const client = clients.find((c) => c.id === id);
    if (client) {
      setFormData({
        name: client.name,
        email: client.email,
        phone: client.phone,
        address: client.address,
        notes: client.notes,
      });
      setEditingId(id);
      setIsEditOpen(true);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            size="icon"
            onClick={() => navigate('/')}
            className="shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h2 className="text-3xl font-bold">Clients</h2>
            <p className="text-gray-600">Manage your customer database</p>
          </div>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="bg-pink-500 hover:bg-pink-600 text-white">
              <Plus className="w-4 h-4 mr-2" />
              Add Client
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Client</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Client preferences, special requirements..."
                />
              </div>
              <Button type="submit" className="w-full bg-pink-500 hover:bg-pink-600 text-white">
                Add Client
              </Button>
            </form>
          </DialogContent>
        </Dialog>
        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Client</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Client preferences, special requirements..."
                />
              </div>
              <Button type="submit" className="w-full bg-pink-500 hover:bg-pink-600 text-white">
                Save Changes
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <Input
          placeholder="Search clients by name, email, or phone..."
          className="pl-10"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Clients Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredClients.map((client) => (
          <Card key={client.id} className="p-6">
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-pink-500" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{client.name}</h3>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar className="w-3 h-3" />
                      <span>Last visit: {client.lastVisit}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-pink-500">{client.totalRentals}</p>
                  <p className="text-xs text-gray-600">Total Rentals</p>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <Mail className="w-4 h-4" />
                  <span>{client.email}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Phone className="w-4 h-4" />
                  <span>{client.phone}</span>
                </div>
                <div className="flex items-start gap-2 text-gray-600">
                  <MapPin className="w-4 h-4 mt-0.5" />
                  <span>{client.address}</span>
                </div>
              </div>

              {client.notes && (
                <div className="p-3 bg-gray-50 rounded">
                  <p className="text-sm text-gray-700">
                    <span className="font-medium">Notes:</span> {client.notes}
                  </p>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <Button className="flex-1 bg-pink-500 hover:bg-pink-600 text-white">
                  View Details
                </Button>
                <Button variant="outline" className="flex-1" onClick={() => handleEditClick(client.id)}>
                  Edit
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}