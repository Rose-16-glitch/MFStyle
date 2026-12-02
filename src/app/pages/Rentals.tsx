import { useState } from "react";
import { Shirt, Calendar, User, Plus, Search, DollarSign, History, Printer, ArrowLeft } from "lucide-react";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { useNavigate } from "react-router";

export function Rentals() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("active"); // "active" or "history"
  const [selectedRental, setSelectedRental] = useState<any>(null);
  const [isReturnDialogOpen, setIsReturnDialogOpen] = useState(false);
  const [returnFormData, setReturnFormData] = useState({
    actualReturnDate: "",
    condition: "Excellent",
    notes: "",
  });
  
  const printReceipt = (rental: any, isHistory: boolean = false) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    
    const receiptHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Rental Receipt - ${rental.client}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              max-width: 600px;
              margin: 40px auto;
              padding: 20px;
            }
            .header {
              text-align: center;
              border-bottom: 2px solid #000;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .header h1 {
              margin: 10px 0;
              font-size: 28px;
            }
            .header p {
              margin: 5px 0;
              color: #666;
            }
            .back-button {
              display: inline-block;
              padding: 10px 20px;
              background-color: #ec4899;
              color: white;
              text-decoration: none;
              border-radius: 5px;
              margin-bottom: 20px;
              cursor: pointer;
              border: none;
              font-size: 14px;
            }
            .back-button:hover {
              background-color: #db2777;
            }
            @media print {
              .back-button {
                display: none;
              }
            }
            .section {
              margin: 20px 0;
            }
            .section h2 {
              font-size: 16px;
              margin-bottom: 10px;
              color: #333;
              border-bottom: 1px solid #ddd;
              padding-bottom: 5px;
            }
            .info-row {
              display: flex;
              justify-content: space-between;
              padding: 8px 0;
              border-bottom: 1px solid #f0f0f0;
            }
            .info-label {
              font-weight: bold;
              color: #555;
            }
            .info-value {
              color: #333;
            }
            .total {
              margin-top: 30px;
              padding: 15px;
              background-color: #f8f8f8;
              border: 2px solid #ec4899;
              text-align: right;
            }
            .total-amount {
              font-size: 24px;
              font-weight: bold;
              color: #ec4899;
            }
            .footer {
              margin-top: 40px;
              text-align: center;
              font-size: 12px;
              color: #666;
              border-top: 1px solid #ddd;
              padding-top: 20px;
            }
            .status-badge {
              display: inline-block;
              padding: 5px 15px;
              border-radius: 20px;
              font-size: 14px;
              font-weight: bold;
            }
            .status-active {
              background-color: #dbeafe;
              color: #1e40af;
            }
            .status-returned {
              background-color: #dcfce7;
              color: #166534;
            }
            .status-overdue {
              background-color: #fee2e2;
              color: #991b1b;
            }
            @media print {
              body {
                margin: 0;
                padding: 20px;
              }
            }
          </style>
        </head>
        <body>
          <button class="back-button" onclick="window.close()">← Back to Rentals</button>
          
          <div class="header">
            <h1>MFStyle</h1>
            <p>Boutique Management System</p>
            <p>Fashion Couture & Gown Rentals</p>
          </div>
          
          <div class="section">
            <h2>Receipt Information</h2>
            <div class="info-row">
              <span class="info-label">Receipt Date:</span>
              <span class="info-value">${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Receipt #:</span>
              <span class="info-value">RNT-${String(rental.id).padStart(6, '0')}</span>
            </div>
          </div>

          <div class="section">
            <h2>Client Information</h2>
            <div class="info-row">
              <span class="info-label">Client Name:</span>
              <span class="info-value">${rental.client}</span>
            </div>
          </div>

          <div class="section">
            <h2>Rental Details</h2>
            <div class="info-row">
              <span class="info-label">Item:</span>
              <span class="info-value">${rental.item}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Rental Date:</span>
              <span class="info-value">${rental.rentalDate}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Return Date:</span>
              <span class="info-value">${rental.returnDate}</span>
            </div>
            ${isHistory ? `
            <div class="info-row">
              <span class="info-label">Actual Return Date:</span>
              <span class="info-value">${rental.actualReturnDate}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Return Condition:</span>
              <span class="info-value">${rental.condition}</span>
            </div>
            ${rental.notes ? `
            <div class="info-row">
              <span class="info-label">Notes:</span>
              <span class="info-value">${rental.notes}</span>
            </div>
            ` : ''}
            ` : ''}
            <div class="info-row">
              <span class="info-label">Status:</span>
              <span class="info-value">
                <span class="status-badge status-${rental.status.toLowerCase()}">${rental.status}</span>
              </span>
            </div>
          </div>

          <div class="total">
            <div style="margin-bottom: 10px; font-size: 14px; color: #666;">Total Amount</div>
            <div class="total-amount">${rental.price}</div>
          </div>

          <div class="footer">
            <p>Thank you for choosing MFStyle!</p>
            <p>For inquiries, please contact us at info@mfstyle.com</p>
            <p>This is a computer-generated receipt and does not require a signature.</p>
          </div>
        </body>
      </html>
    `;
    
    printWindow.document.write(receiptHTML);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  const [rentals, setRentals] = useState([
    {
      id: 1,
      client: "Jessica Tan",
      item: "Evening Gown - Gold",
      rentalDate: "March 10, 2026",
      returnDate: "March 20, 2026",
      price: "₱12,500",
      status: "Active",
    },
    {
      id: 2,
      client: "Rachel Lee",
      item: "Pink Bridesmaid Collection",
      rentalDate: "March 12, 2026",
      returnDate: "March 21, 2026",
      price: "₱9,000",
      status: "Active",
    },
    {
      id: 3,
      client: "Diana Garcia",
      item: "Wedding Gown - White",
      rentalDate: "March 8, 2026",
      returnDate: "March 25, 2026",
      price: "₱22,500",
      status: "Active",
    },
    {
      id: 4,
      client: "Olivia Brown",
      item: "Bridesmaid Dress - Lavender",
      rentalDate: "February 28, 2026",
      returnDate: "March 12, 2026",
      price: "₱7,500",
      status: "Overdue",
    },
  ]);

  const [rentalHistory, setRentalHistory] = useState([
    {
      id: 1,
      client: "Emma Wilson",
      item: "Prom Dress - Pink",
      rentalDate: "March 1, 2026",
      returnDate: "March 10, 2026",
      actualReturnDate: "March 9, 2026",
      price: "₱10,000",
      status: "Returned",
      condition: "Excellent",
    },
    {
      id: 2,
      client: "Sophia Martinez",
      item: "Royal Ball Gown",
      rentalDate: "February 20, 2026",
      returnDate: "March 1, 2026",
      actualReturnDate: "March 1, 2026",
      price: "₱22,500",
      status: "Returned",
      condition: "Good",
    },
    {
      id: 3,
      client: "Isabella Davis",
      item: "Green Bridesmaid Collection",
      rentalDate: "February 15, 2026",
      returnDate: "February 28, 2026",
      actualReturnDate: "February 27, 2026",
      price: "₱16,000",
      status: "Returned",
      condition: "Excellent",
    },
    {
      id: 4,
      client: "Mia Johnson",
      item: "Ombre Dream Gown",
      rentalDate: "February 10, 2026",
      returnDate: "February 20, 2026",
      actualReturnDate: "February 21, 2026",
      price: "₱30,000",
      status: "Returned",
      condition: "Good",
      notes: "Returned 1 day late",
    },
    {
      id: 5,
      client: "Charlotte Anderson",
      item: "Purple Bridesmaid Collection",
      rentalDate: "February 5, 2026",
      returnDate: "February 18, 2026",
      actualReturnDate: "February 17, 2026",
      price: "₱14,000",
      status: "Returned",
      condition: "Excellent",
    },
    {
      id: 6,
      client: "Amelia Thomas",
      item: "Emerald Elegance Gown",
      rentalDate: "January 28, 2026",
      returnDate: "February 10, 2026",
      actualReturnDate: "February 10, 2026",
      price: "₱25,000",
      status: "Returned",
      condition: "Good",
    },
    {
      id: 7,
      client: "Harper White",
      item: "Azazie Bridesmaid Collection",
      rentalDate: "January 20, 2026",
      returnDate: "February 5, 2026",
      actualReturnDate: "February 4, 2026",
      price: "₱17,500",
      status: "Returned",
      condition: "Excellent",
    },
    {
      id: 8,
      client: "Evelyn Harris",
      item: "Classic A-Line Gown",
      rentalDate: "January 15, 2026",
      returnDate: "January 28, 2026",
      actualReturnDate: "January 30, 2026",
      price: "₱16,000",
      status: "Returned",
      condition: "Fair",
      notes: "Minor cleaning required, returned 2 days late",
    },
  ]);

  const [formData, setFormData] = useState({
    client: "",
    item: "",
    rentalDate: "",
    returnDate: "",
    price: "",
  });

  const filteredRentals = rentals.filter(
    (rental) =>
      rental.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rental.item.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newRental = {
      id: rentals.length + 1,
      ...formData,
      status: "Active",
    };
    setRentals([...rentals, newRental]);
    setFormData({ client: "", item: "", rentalDate: "", returnDate: "", price: "" });
  };

  const handleReturnSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRental) return;
    
    const updatedRental = {
      ...selectedRental,
      status: "Returned",
      actualReturnDate: returnFormData.actualReturnDate,
      condition: returnFormData.condition,
      notes: returnFormData.notes,
    };
    
    const updatedRentals = rentals.map(rental => 
      rental.id === selectedRental.id ? updatedRental : rental
    );
    
    setRentals(updatedRentals);
    setRentalHistory([...rentalHistory, updatedRental]);
    setIsReturnDialogOpen(false);
    setSelectedRental(null);
    setReturnFormData({ actualReturnDate: "", condition: "Excellent", notes: "" });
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
            <h2 className="text-3xl font-bold">Clothing Rentals</h2>
            <p className="text-gray-600">Manage rental transactions and inventory</p>
          </div>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="bg-pink-500 hover:bg-pink-600 text-white">
              <Plus className="w-4 h-4 mr-2" />
              New Rental
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Rental</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="client">Client Name</Label>
                <Input
                  id="client"
                  value={formData.client}
                  onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="item">Item</Label>
                <Input
                  id="item"
                  placeholder="e.g., Evening Gown - Gold"
                  value={formData.item}
                  onChange={(e) => setFormData({ ...formData, item: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="rentalDate">Rental Date</Label>
                <Input
                  id="rentalDate"
                  type="date"
                  value={formData.rentalDate}
                  onChange={(e) => setFormData({ ...formData, rentalDate: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="returnDate">Return Date</Label>
                <Input
                  id="returnDate"
                  type="date"
                  value={formData.returnDate}
                  onChange={(e) => setFormData({ ...formData, returnDate: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="price">Rental Price</Label>
                <Input
                  id="price"
                  placeholder="₱0"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  required
                />
              </div>
              <Button type="submit" className="w-full bg-pink-500 hover:bg-pink-600 text-white">
                Create Rental
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <Input
          placeholder="Search rentals by client or item..."
          className="pl-10"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* View Mode */}
      <Tabs defaultValue={viewMode} onValueChange={setViewMode}>
        <TabsList className="w-full">
          <TabsTrigger value="active">Active Rentals</TabsTrigger>
          <TabsTrigger value="history">Rental History</TabsTrigger>
        </TabsList>
        <TabsContent value="active">
          {/* Rentals List */}
          <div className="grid gap-4">
            {filteredRentals.map((rental) => (
              <Card key={rental.id} className="p-6">
                <div className="flex flex-col md:flex-row justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Shirt className="w-5 h-5 text-pink-500" />
                      <h3 className="text-lg font-semibold">{rental.item}</h3>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <User className="w-4 h-4" />
                      <span>{rental.client}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span>Rented: {rental.rentalDate}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span>Due: {rental.returnDate}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <DollarSign className="w-4 h-4 text-pink-500" />
                      <span className="font-semibold">{rental.price}</span>
                    </div>
                  </div>
                  <div className="flex flex-col justify-between items-end gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-sm ${
                        rental.status === "Active"
                          ? "bg-blue-100 text-blue-700"
                          : rental.status === "Returned"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {rental.status}
                    </span>
                    <div className="flex gap-2">
                      {rental.status === "Active" && (
                        <Button
                          className="bg-pink-500 hover:bg-pink-600 text-white"
                          onClick={() => {
                            setSelectedRental(rental);
                            setIsReturnDialogOpen(true);
                          }}
                        >
                          Mark Returned
                        </Button>
                      )}
                      <Button variant="outline" onClick={() => printReceipt(rental)}>
                        <Printer className="w-4 h-4 mr-2" />
                        Print Receipt
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>
        <TabsContent value="history">
          {/* Rental History */}
          <div className="grid gap-4">
            {rentalHistory.map((rental) => (
              <Card key={rental.id} className="p-6">
                <div className="flex flex-col md:flex-row justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Shirt className="w-5 h-5 text-pink-500" />
                      <h3 className="text-lg font-semibold">{rental.item}</h3>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <User className="w-4 h-4" />
                      <span>{rental.client}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span>Rented: {rental.rentalDate}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span>Due: {rental.returnDate}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4 text-green-600" />
                        <span className="text-green-600 font-medium">Returned: {rental.actualReturnDate}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <DollarSign className="w-4 h-4 text-pink-500" />
                      <span className="font-semibold">{rental.price}</span>
                    </div>
                    {rental.notes && (
                      <p className="text-sm text-gray-600 italic">Note: {rental.notes}</p>
                    )}
                  </div>
                  <div className="flex flex-col justify-between items-end gap-2">
                    <div className="flex flex-col gap-2 items-end">
                      <span className="px-3 py-1 rounded-full text-sm bg-green-100 text-green-700">
                        {rental.status}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-sm ${
                        rental.condition === "Excellent"
                          ? "bg-emerald-100 text-emerald-700"
                          : rental.condition === "Good"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}>
                        Condition: {rental.condition}
                      </span>
                    </div>
                    <Button variant="outline" onClick={() => printReceipt(rental, true)}>
                      <Printer className="w-4 h-4 mr-2" />
                      Print Receipt
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Return Dialog */}
      <Dialog open={isReturnDialogOpen} onOpenChange={setIsReturnDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mark Rental as Returned</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleReturnSubmit} className="space-y-4">
            <div>
              <Label htmlFor="actualReturnDate">Actual Return Date</Label>
              <Input
                id="actualReturnDate"
                type="date"
                value={returnFormData.actualReturnDate}
                onChange={(e) => setReturnFormData({ ...returnFormData, actualReturnDate: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="condition">Condition</Label>
              <Select
                value={returnFormData.condition}
                onValueChange={(value) => setReturnFormData({ ...returnFormData, condition: value })}
              >
                <SelectTrigger>
                  <SelectValue>{returnFormData.condition}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Excellent">Excellent</SelectItem>
                  <SelectItem value="Good">Good</SelectItem>
                  <SelectItem value="Fair">Fair</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="notes">Notes (optional)</Label>
              <Input
                id="notes"
                value={returnFormData.notes}
                onChange={(e) => setReturnFormData({ ...returnFormData, notes: e.target.value })}
              />
            </div>
            <Button type="submit" className="w-full bg-pink-500 hover:bg-pink-600 text-white">
              Mark as Returned
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}