import { useState } from "react";
import { Heart, FileText, Plus, Printer, User, Calendar, Package, DollarSign } from "lucide-react";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Checkbox } from "../components/ui/checkbox";

const packageChoices = [
  { name: "Budget / Solo Bride", rate: "₱3,000 – ₱8,000", suggestedPrice: "5500", style: "Off-the-rack minimalist satin, chiffon, or simple A-line gown (non-designer boutique stock)", inclusions: "Bridal gown only (basic veil or garter sometimes included); minimal alterations", bestFor: "Civil weddings, intimate garden ceremonies, or brides on a strict budget" },
  { name: "Standard Bridal Package", rate: "₱9,000 – ₱15,000", suggestedPrice: "12000", style: "Classic lace, tulle, or lightly beaded ballgown/mermaid silhouette", inclusions: "Bridal gown, long/secondary veil, cord, arrhae, ring/coin pillows, plus Groom's Barong or basic tuxedo", bestFor: "Traditional church weddings covering the couple's core attire and ceremony essentials" },
  { name: "Mid-Range Entourage Bundle", rate: "₱16,000 – ₱25,000", suggestedPrice: "20500", style: "Detailed lace/sequined bridal gown + coordinated entourage outfits", inclusions: "Bride & Groom attire, ceremony accessories, plus 4–8 entourage outfits (Maid of Honor, bridesmaids, groomsmen, flower girls)", bestFor: "Couples wanting a unified color motif across the entire wedding party in one shop" },
  { name: "Designer / Boutique Couture", rate: "₱25,000 – ₱45,000", suggestedPrice: "35000", style: "First-wear or archive designer pieces, intricate hand-beading, dramatic cathedral trains", inclusions: "Designer bridal gown, cathedral veil, custom minor tailoring, bridal robe, and professional dry cleaning", bestFor: "Brides prioritizing luxury fabrics, high-end silhouettes, and editorial photos" },
  { name: "Luxury All-In Couture", rate: "₱50,000 – ₱80,000+", suggestedPrice: "65000", style: "High-fashion or imported couture (e.g., 2-in-1 detachable overskirt or second reception dress)", inclusions: "Ceremony & reception looks, bespoke accessories, full entourage couture set, and on-call steaming/fitting sessions", bestFor: "Grand hotel/destination weddings requiring multiple bridal looks and full white-glove service" },
];
const formatPhp = (value: string) => `₱${Number(String(value).replace(/[^\d.]/g, "") || 0).toLocaleString("en-PH")}`;

export function WeddingPackages() {
  const [agreements, setAgreements] = useState([
    {
      id: 1,
      brideName: "Sarah Johnson",
      groomName: "Michael Chen",
      weddingDate: "April 15, 2026",
      packageType: "Premium Wedding Package",
      items: ["Wedding Gown - Classic White", "Bridesmaid Dresses (5)", "Flower Girl Dress"],
      totalPrice: "$3,500",
      deposit: "$1,000",
      status: "Active",
      createdDate: "March 10, 2026",
    },
    {
      id: 2,
      brideName: "Emily Rodriguez",
      groomName: "David Martinez",
      weddingDate: "May 20, 2026",
      packageType: "Deluxe Wedding Package",
      items: ["Wedding Gown - A-Line", "Bridesmaid Dresses (4)", "Mother of Bride Dress"],
      totalPrice: "$4,200",
      deposit: "$1,500",
      status: "Pending",
      createdDate: "March 12, 2026",
    },
  ]);

  const [formData, setFormData] = useState({
    brideName: "",
    groomName: "",
    weddingDate: "",
    packageType: "",
    weddingGown: "",
    bridesmaidsCount: "",
    groomsmen: "",
    flowerGirl: false,
    ringBearer: false,
    motherBride: false,
    motherGroom: false,
    totalPrice: "",
    deposit: "",
    contactPhone: "",
    contactEmail: "",
    weddingVenue: "",
    additionalNotes: "",
  });

  const printAgreement = (agreement: any) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    
    const agreementHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Wedding Package Agreement - ${agreement.brideName} & ${agreement.groomName}</title>
          <style>
            body {
              font-family: Georgia, serif;
              max-width: 800px;
              margin: 40px auto;
              padding: 20px;
              line-height: 1.6;
            }
            .header {
              text-align: center;
              border-bottom: 3px solid #ec4899;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .header h1 {
              margin: 10px 0;
              font-size: 32px;
              color: #000;
            }
            .header .subtitle {
              font-size: 18px;
              color: #ec4899;
              font-style: italic;
            }
            .section {
              margin: 30px 0;
              page-break-inside: avoid;
            }
            .section-title {
              font-size: 18px;
              font-weight: bold;
              color: #000;
              border-bottom: 2px solid #ec4899;
              padding-bottom: 8px;
              margin-bottom: 15px;
            }
            .info-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 15px;
              margin: 15px 0;
            }
            .info-item {
              padding: 10px;
              background-color: #f9f9f9;
              border-left: 3px solid #ec4899;
            }
            .info-label {
              font-weight: bold;
              color: #555;
              font-size: 12px;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            .info-value {
              color: #000;
              font-size: 16px;
              margin-top: 5px;
            }
            .items-list {
              margin: 15px 0;
            }
            .items-list li {
              padding: 8px;
              margin: 5px 0;
              background-color: #f9f9f9;
              border-left: 3px solid #ec4899;
            }
            .terms {
              background-color: #f9f9f9;
              padding: 20px;
              border-radius: 8px;
              margin: 20px 0;
              font-size: 14px;
            }
            .terms ol {
              margin-left: 20px;
            }
            .terms li {
              margin: 10px 0;
            }
            .signature-section {
              margin-top: 50px;
              page-break-inside: avoid;
            }
            .signature-block {
              margin: 30px 0;
              padding-top: 20px;
            }
            .signature-line {
              border-top: 2px solid #000;
              margin-top: 60px;
              padding-top: 8px;
            }
            .price-summary {
              background-color: #fce7f3;
              padding: 20px;
              border-radius: 8px;
              margin: 20px 0;
            }
            .price-row {
              display: flex;
              justify-content: space-between;
              padding: 10px 0;
              border-bottom: 1px solid #ec4899;
            }
            .total-row {
              font-size: 20px;
              font-weight: bold;
              color: #ec4899;
              margin-top: 10px;
            }
            .footer {
              margin-top: 50px;
              text-align: center;
              font-size: 12px;
              color: #666;
              border-top: 2px solid #ec4899;
              padding-top: 20px;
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
          <div class="header">
            <h1>MFStyle</h1>
            <div class="subtitle">Wedding Package Agreement</div>
            <p style="margin-top: 10px; font-size: 14px;">Fashion Couture & Bridal Services</p>
          </div>
          
          <div class="section">
            <div class="section-title">Couple Information</div>
            <div class="info-grid">
              <div class="info-item">
                <div class="info-label">Bride's Name</div>
                <div class="info-value">${agreement.brideName}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Groom's Name</div>
                <div class="info-value">${agreement.groomName}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Wedding Date</div>
                <div class="info-value">${agreement.weddingDate}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Agreement Date</div>
                <div class="info-value">${agreement.createdDate}</div>
              </div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">Package Details</div>
            <div class="info-item" style="margin-bottom: 15px;">
              <div class="info-label">Selected Package</div>
              <div class="info-value">${agreement.packageType}</div>
            </div>
            <div class="info-label" style="margin-bottom: 10px;">Items Included:</div>
            <ul class="items-list">
              ${agreement.items.map((item: string) => `<li>${item}</li>`).join('')}
            </ul>
          </div>

          <div class="section">
            <div class="section-title">Payment Summary</div>
            <div class="price-summary">
              <div class="price-row">
                <span>Total Package Price:</span>
                <span>${formatPhp(agreement.totalPrice)}</span>
              </div>
              <div class="price-row">
                <span>Deposit Paid:</span>
                <span>${formatPhp(agreement.deposit)}</span>
              </div>
              <div class="price-row total-row">
                <span>Balance Due:</span>
                <span>${formatPhp(String(Number(String(agreement.totalPrice).replace(/[^\d.]/g, "")) - Number(String(agreement.deposit).replace(/[^\d.]/g, ""))))}</span>
              </div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">Terms and Conditions</div>
            <div class="terms">
              <ol>
                <li><strong>Deposit:</strong> A non-refundable deposit of ${agreement.deposit} is required to secure your wedding package reservation.</li>
                <li><strong>Balance Payment:</strong> The remaining balance must be paid in full no later than 14 days before the wedding date.</li>
                <li><strong>Fittings:</strong> The bride and bridal party are entitled to complimentary fittings and alterations as needed up to 7 days before the wedding.</li>
                <li><strong>Rental Period:</strong> All rental items must be picked up 2 days before the wedding and returned within 2 days after the wedding date.</li>
                <li><strong>Damage Policy:</strong> The client is responsible for any damages beyond normal wear and tear. Cleaning fees may apply.</li>
                <li><strong>Cancellation:</strong> Cancellations made more than 60 days before the wedding will receive a 50% refund (excluding deposit). Cancellations within 60 days are non-refundable.</li>
                <li><strong>Late Returns:</strong> A late fee of $50 per day will be charged for items returned after the agreed return date.</li>
                <li><strong>Agreement:</strong> Both parties agree to the terms and conditions outlined in this agreement.</li>
              </ol>
            </div>
          </div>

          <div class="signature-section">
            <div class="section-title">Signatures</div>
            <div class="info-grid">
              <div class="signature-block">
                <div class="info-label">Bride's Signature</div>
                <div class="signature-line">${agreement.brideName}</div>
                <div style="margin-top: 10px; color: #666;">Date: _________________</div>
              </div>
              <div class="signature-block">
                <div class="info-label">Groom's Signature</div>
                <div class="signature-line">${agreement.groomName}</div>
                <div style="margin-top: 10px; color: #666;">Date: _________________</div>
              </div>
            </div>
            <div class="signature-block">
              <div class="info-label">MFStyle Representative</div>
              <div class="signature-line">Authorized Signature</div>
              <div style="margin-top: 10px; color: #666;">Date: _________________</div>
            </div>
          </div>

          <div class="footer">
            <p><strong>MFStyle - Fashion Couture & Bridal Services</strong></p>
            <p>Email: info@mfstyle.com | Phone: (123) 456-7890</p>
            <p>Thank you for choosing MFStyle for your special day!</p>
          </div>
        </body>
      </html>
    `;
    
    printWindow.document.write(agreementHTML);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const items = [];
    if (formData.weddingGown) items.push(`Wedding Gown - ${formData.weddingGown}`);
    if (formData.bridesmaidsCount) items.push(`Bridesmaid Dresses (${formData.bridesmaidsCount})`);
    if (formData.groomsmen) items.push(`Groomsmen Suits (${formData.groomsmen})`);
    if (formData.flowerGirl) items.push("Flower Girl Dress");
    if (formData.ringBearer) items.push("Ring Bearer Outfit");
    if (formData.motherBride) items.push("Mother of Bride Dress");
    if (formData.motherGroom) items.push("Mother of Groom Dress");
    
    const newAgreement = {
      id: agreements.length + 1,
      brideName: formData.brideName,
      groomName: formData.groomName,
      weddingDate: formData.weddingDate,
      packageType: formData.packageType,
      items,
      totalPrice: formData.totalPrice,
      deposit: formData.deposit,
      status: "Pending",
      createdDate: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
    };
    
    setAgreements([...agreements, newAgreement]);
    setFormData({
      brideName: "",
      groomName: "",
      weddingDate: "",
      packageType: "",
      weddingGown: "",
      bridesmaidsCount: "",
      groomsmen: "",
      flowerGirl: false,
      ringBearer: false,
      motherBride: false,
      motherGroom: false,
      totalPrice: "",
      deposit: "",
      contactPhone: "",
      contactEmail: "",
      weddingVenue: "",
      additionalNotes: "",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold">Wedding Packages</h2>
          <p className="text-gray-600">Create and manage wedding package agreements</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="bg-pink-500 hover:bg-pink-600 text-white">
              <Plus className="w-4 h-4 mr-2" />
              New Wedding Agreement
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create Wedding Package Agreement</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Couple Information */}
              <div className="space-y-3">
                <h3 className="font-semibold border-b pb-2">Couple Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="brideName" className="text-sm">Bride's Name *</Label>
                    <Input
                      id="brideName"
                      value={formData.brideName}
                      onChange={(e) => setFormData({ ...formData, brideName: e.target.value })}
                      required
                      className="h-9"
                    />
                  </div>
                  <div>
                    <Label htmlFor="groomName" className="text-sm">Groom's Name *</Label>
                    <Input
                      id="groomName"
                      value={formData.groomName}
                      onChange={(e) => setFormData({ ...formData, groomName: e.target.value })}
                      required
                      className="h-9"
                    />
                  </div>
                  <div>
                    <Label htmlFor="contactPhone" className="text-sm">Phone *</Label>
                    <Input
                      id="contactPhone"
                      type="tel"
                      value={formData.contactPhone}
                      onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                      required
                      className="h-9"
                    />
                  </div>
                  <div>
                    <Label htmlFor="contactEmail" className="text-sm">Email *</Label>
                    <Input
                      id="contactEmail"
                      type="email"
                      value={formData.contactEmail}
                      onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                      required
                      className="h-9"
                    />
                  </div>
                </div>
              </div>

              {/* Wedding Details */}
              <div className="space-y-3">
                <h3 className="font-semibold border-b pb-2">Wedding Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="weddingDate" className="text-sm">Wedding Date *</Label>
                    <Input
                      id="weddingDate"
                      type="date"
                      value={formData.weddingDate}
                      onChange={(e) => setFormData({ ...formData, weddingDate: e.target.value })}
                      required
                      className="h-9"
                    />
                  </div>
                  <div>
                    <Label htmlFor="weddingVenue" className="text-sm">Venue</Label>
                    <Input
                      id="weddingVenue"
                      value={formData.weddingVenue}
                      onChange={(e) => setFormData({ ...formData, weddingVenue: e.target.value })}
                      placeholder="Optional"
                      className="h-9"
                    />
                  </div>
                </div>
              </div>

              {/* Package Selection */}
              <div className="space-y-3">
                <h3 className="font-semibold border-b pb-2">Package Selection</h3>
                <div>
                  <Label htmlFor="packageType" className="text-sm">Package Type *</Label>
                  <select
                    id="packageType"
                    value={formData.packageType}
                    onChange={(e) => {
                      const selected = packageChoices.find((choice) => choice.name === e.target.value);
                      setFormData({ ...formData, packageType: e.target.value, totalPrice: selected?.suggestedPrice ?? formData.totalPrice });
                    }}
                    required
                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm"
                  ><option value="">Choose a package tier</option>{packageChoices.map((choice) => <option key={choice.name} value={choice.name}>{choice.name} · {choice.rate}</option>)}</select>
                </div>
                {packageChoices.filter((choice) => choice.name === formData.packageType).map((choice) => <div key={choice.name} className="rounded-lg border border-pink-200 bg-pink-50 p-4 text-sm space-y-2"><p className="font-semibold text-pink-700">Estimated rate: {choice.rate}</p><p><strong>Gown & design style:</strong> {choice.style}</p><p><strong>Typical inclusions:</strong> {choice.inclusions}</p><p><strong>Best for:</strong> {choice.bestFor}</p><p className="text-gray-600">Suggested total is prefilled and can be adjusted within the package range.</p></div>)}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <Label htmlFor="weddingGown" className="text-sm">Gown Style</Label>
                    <Input
                      id="weddingGown"
                      value={formData.weddingGown}
                      onChange={(e) => setFormData({ ...formData, weddingGown: e.target.value })}
                      placeholder="e.g., A-Line"
                      className="h-9"
                    />
                  </div>
                  <div>
                    <Label htmlFor="bridesmaidsCount" className="text-sm">Bridesmaids</Label>
                    <Input
                      id="bridesmaidsCount"
                      type="number"
                      min="0"
                      value={formData.bridesmaidsCount}
                      onChange={(e) => setFormData({ ...formData, bridesmaidsCount: e.target.value })}
                      className="h-9"
                    />
                  </div>
                  <div>
                    <Label htmlFor="groomsmen" className="text-sm">Groomsmen</Label>
                    <Input
                      id="groomsmen"
                      type="number"
                      min="0"
                      value={formData.groomsmen}
                      onChange={(e) => setFormData({ ...formData, groomsmen: e.target.value })}
                      className="h-9"
                    />
                  </div>
                </div>

                {/* Additional Items */}
                <div className="space-y-2">
                  <Label className="text-sm">Additional Items</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="flowerGirl"
                        checked={formData.flowerGirl}
                        onCheckedChange={(checked) => setFormData({ ...formData, flowerGirl: checked as boolean })}
                      />
                      <label htmlFor="flowerGirl" className="text-xs cursor-pointer">
                        Flower Girl
                      </label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="ringBearer"
                        checked={formData.ringBearer}
                        onCheckedChange={(checked) => setFormData({ ...formData, ringBearer: checked as boolean })}
                      />
                      <label htmlFor="ringBearer" className="text-xs cursor-pointer">
                        Ring Bearer
                      </label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="motherBride"
                        checked={formData.motherBride}
                        onCheckedChange={(checked) => setFormData({ ...formData, motherBride: checked as boolean })}
                      />
                      <label htmlFor="motherBride" className="text-xs cursor-pointer">
                        Mother of Bride
                      </label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="motherGroom"
                        checked={formData.motherGroom}
                        onCheckedChange={(checked) => setFormData({ ...formData, motherGroom: checked as boolean })}
                      />
                      <label htmlFor="motherGroom" className="text-xs cursor-pointer">
                        Mother of Groom
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pricing */}
              <div className="space-y-3">
                <h3 className="font-semibold border-b pb-2">Pricing</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="totalPrice" className="text-sm">Total Price *</Label>
                    <Input
                      id="totalPrice"
                      type="number"
                      min="0"
                      step="100"
                      placeholder="PHP 0"
                      value={formData.totalPrice}
                      onChange={(e) => setFormData({ ...formData, totalPrice: e.target.value })}
                      required
                      className="h-9"
                    />
                  </div>
                  <div>
                    <Label htmlFor="deposit" className="text-sm">Deposit *</Label>
                    <Input
                      id="deposit"
                      type="number"
                      min="0"
                      step="100"
                      placeholder="PHP 0"
                      value={formData.deposit}
                      onChange={(e) => setFormData({ ...formData, deposit: e.target.value })}
                      required
                      className="h-9"
                    />
                  </div>
                </div>
              </div>

              {/* Additional Notes */}
              <div>
                <Label htmlFor="additionalNotes" className="text-sm">Additional Notes</Label>
                <Textarea
                  id="additionalNotes"
                  value={formData.additionalNotes}
                  onChange={(e) => setFormData({ ...formData, additionalNotes: e.target.value })}
                  placeholder="Special requests..."
                  rows={3}
                  className="text-sm"
                />
              </div>

              <Button type="submit" className="w-full bg-pink-500 hover:bg-pink-600 text-white h-9">
                Create Agreement
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Agreements List */}
      <div className="grid gap-4">
        {agreements.map((agreement) => (
          <Card key={agreement.id} className="p-6">
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                <div className="space-y-3 flex-1">
                  <div className="flex items-center gap-3">
                    <Heart className="w-6 h-6 text-pink-500" />
                    <div>
                      <h3 className="text-xl font-semibold">
                        {agreement.brideName} & {agreement.groomName}
                      </h3>
                      <p className="text-sm text-gray-600">Wedding Date: {agreement.weddingDate}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-2 text-sm">
                      <Package className="w-4 h-4 text-pink-500" />
                      <span className="font-medium">{agreement.packageType}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-pink-500" />
                      <span>Agreement Created: {agreement.createdDate}</span>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-medium mb-2">Items Included:</p>
                    <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                      {agreement.items.map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-2">
                    <div>
                      <p className="text-xs text-gray-600">Total Price</p>
                      <p className="text-lg font-semibold text-pink-500">{formatPhp(agreement.totalPrice)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600">Deposit Paid</p>
                      <p className="text-lg font-semibold text-green-600">{formatPhp(agreement.deposit)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600">Balance Due</p>
                      <p className="text-lg font-semibold text-orange-600">
                        {formatPhp(String(Number(String(agreement.totalPrice).replace(/[^\d.]/g, "")) - Number(String(agreement.deposit).replace(/[^\d.]/g, ""))))}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2 items-end">
                  <span
                    className={`px-3 py-1 rounded-full text-sm ${
                      agreement.status === "Active"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {agreement.status}
                  </span>
                  <Button
                    variant="outline"
                    onClick={() => printAgreement(agreement)}
                    className="w-full"
                  >
                    <Printer className="w-4 h-4 mr-2" />
                    Print Agreement
                  </Button>
                  <Button className="bg-pink-500 hover:bg-pink-600 text-white w-full">
                    <FileText className="w-4 h-4 mr-2" />
                    View Details
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
