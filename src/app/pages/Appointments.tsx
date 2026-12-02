import { useState } from "react";
import { Calendar, Clock, User, Plus, Search, ArrowLeft, Pencil } from "lucide-react";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { useNavigate } from "react-router";

export function Appointments() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [appointments, setAppointments] = useState([
    {
      id: 1,
      client: "Maria Santos",
      date: "March 14, 2026",
      time: "10:00 AM",
      service: "Gown Fitting",
      status: "Confirmed",
    },
    {
      id: 2,
      client: "Anna Reyes",
      date: "March 14, 2026",
      time: "2:00 PM",
      service: "Consultation",
      status: "Confirmed",
    },
    {
      id: 3,
      client: "Sofia Cruz",
      date: "March 14, 2026",
      time: "4:30 PM",
      service: "Final Fitting",
      status: "Pending",
    },
    {
      id: 4,
      client: "Jessica Tan",
      date: "March 15, 2026",
      time: "11:00 AM",
      service: "Gown Selection",
      status: "Confirmed",
    },
    {
      id: 5,
      client: "Rachel Lee",
      date: "March 15, 2026",
      time: "3:00 PM",
      service: "Dress Alteration",
      status: "Confirmed",
    },
  ]);

  const [formData, setFormData] = useState({
    client: "",
    date: "",
    time: "",
    service: "",
  });

  const filteredAppointments = appointments.filter(
    (apt) =>
      apt.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
      apt.service.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newAppointment = {
      id: appointments.length + 1,
      ...formData,
      status: "Confirmed",
    };
    setAppointments([...appointments, newAppointment]);
    setFormData({ client: "", date: "", time: "", service: "" });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId !== null) {
      const updatedAppointments = appointments.map((apt) =>
        apt.id === editingId ? { ...apt, ...formData } : apt
      );
      setAppointments(updatedAppointments);
      setEditingId(null);
      setIsEditOpen(false);
      setFormData({ client: "", date: "", time: "", service: "" });
    }
  };

  const handleEditClick = (appointment: any) => {
    setEditingId(appointment.id);
    setFormData({
      client: appointment.client,
      date: appointment.date,
      time: appointment.time,
      service: appointment.service,
    });
    setIsEditOpen(true);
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
            <h2 className="text-3xl font-bold">Appointments</h2>
            <p className="text-gray-600">Manage client appointments and schedules</p>
          </div>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="bg-pink-500 hover:bg-pink-600 text-white">
              <Plus className="w-4 h-4 mr-2" />
              New Appointment
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Schedule New Appointment</DialogTitle>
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
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="time">Time</Label>
                <Input
                  id="time"
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="service">Service</Label>
                <Select
                  value={formData.service}
                  onValueChange={(value) => setFormData({ ...formData, service: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select service" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Consultation">Consultation</SelectItem>
                    <SelectItem value="Gown Fitting">Gown Fitting</SelectItem>
                    <SelectItem value="Gown Selection">Gown Selection</SelectItem>
                    <SelectItem value="Final Fitting">Final Fitting</SelectItem>
                    <SelectItem value="Dress Alteration">Dress Alteration</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full bg-pink-500 hover:bg-pink-600 text-white">
                Schedule Appointment
              </Button>
            </form>
          </DialogContent>
        </Dialog>
        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Appointment</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleEditSubmit} className="space-y-4">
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
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="time">Time</Label>
                <Input
                  id="time"
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="service">Service</Label>
                <Select
                  value={formData.service}
                  onValueChange={(value) => setFormData({ ...formData, service: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select service" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Consultation">Consultation</SelectItem>
                    <SelectItem value="Gown Fitting">Gown Fitting</SelectItem>
                    <SelectItem value="Gown Selection">Gown Selection</SelectItem>
                    <SelectItem value="Final Fitting">Final Fitting</SelectItem>
                    <SelectItem value="Dress Alteration">Dress Alteration</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full bg-pink-500 hover:bg-pink-600 text-white">
                Update Appointment
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <Input
          placeholder="Search appointments by client or service..."
          className="pl-10"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Appointments List */}
      <div className="grid gap-4">
        {filteredAppointments.map((appointment) => (
          <Card key={appointment.id} className="p-6">
            <div className="flex flex-col md:flex-row justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <User className="w-5 h-5 text-pink-500" />
                  <h3 className="text-lg font-semibold">{appointment.client}</h3>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>{appointment.date}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{appointment.time}</span>
                  </div>
                </div>
                <p className="text-sm">
                  <span className="font-medium">Service:</span> {appointment.service}
                </p>
              </div>
              <div className="flex flex-col justify-between items-end gap-2">
                <span
                  className={`px-3 py-1 rounded-full text-sm ${
                    appointment.status === "Confirmed"
                      ? "bg-green-100 text-green-700"
                      : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {appointment.status}
                </span>
                <Button className="bg-pink-500 hover:bg-pink-600 text-white" onClick={() => handleEditClick(appointment)}>
                  <Pencil className="w-4 h-4 mr-2" />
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