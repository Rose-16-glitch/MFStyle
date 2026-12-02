import { Calendar, Shirt, Package, Users, TrendingUp } from "lucide-react";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Link } from "react-router";

export function Dashboard() {
  const stats = [
    { label: "Today's Appointments", value: "8", icon: Calendar, color: "text-pink-500" },
    { label: "Active Rentals", value: "23", icon: Shirt, color: "text-pink-500" },
    { label: "Products in Catalog", value: "156", icon: Package, color: "text-pink-500" },
    { label: "Total Clients", value: "342", icon: Users, color: "text-pink-500" },
  ];

  const recentAppointments = [
    { id: 1, client: "Maria Santos", time: "10:00 AM", service: "Gown Fitting" },
    { id: 2, client: "Anna Reyes", time: "2:00 PM", service: "Consultation" },
    { id: 3, client: "Sofia Cruz", time: "4:30 PM", service: "Final Fitting" },
  ];

  const upcomingRentals = [
    { id: 1, client: "Jessica Tan", item: "Evening Gown - Gold", dueDate: "March 20, 2026" },
    { id: 2, client: "Rachel Lee", item: "Cocktail Dress - Navy", dueDate: "March 21, 2026" },
    { id: 3, client: "Diana Garcia", item: "Wedding Gown - White", dueDate: "March 25, 2026" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold mb-2">Welcome to MFStyle</h2>
        <p className="text-gray-600">Manage your boutique operations efficiently</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold">{stat.value}</p>
                </div>
                <Icon className={`w-10 h-10 ${stat.color}`} />
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Appointments */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold">Today's Appointments</h3>
            <Link to="/appointments">
              <Button className="bg-pink-500 hover:bg-pink-600 text-white">
                View All
              </Button>
            </Link>
          </div>
          <div className="space-y-4">
            {recentAppointments.map((appointment) => (
              <div
                key={appointment.id}
                className="flex items-center justify-between p-4 border rounded-lg"
              >
                <div>
                  <p className="font-semibold">{appointment.client}</p>
                  <p className="text-sm text-gray-600">{appointment.service}</p>
                </div>
                <span className="text-sm font-medium text-pink-500">
                  {appointment.time}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* Upcoming Rental Returns */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold">Upcoming Rental Returns</h3>
            <Link to="/rentals">
              <Button className="bg-pink-500 hover:bg-pink-600 text-white">
                View All
              </Button>
            </Link>
          </div>
          <div className="space-y-4">
            {upcomingRentals.map((rental) => (
              <div
                key={rental.id}
                className="flex items-center justify-between p-4 border rounded-lg"
              >
                <div>
                  <p className="font-semibold">{rental.client}</p>
                  <p className="text-sm text-gray-600">{rental.item}</p>
                </div>
                <span className="text-sm font-medium text-pink-500">
                  {rental.dueDate}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="p-6">
        <h3 className="text-xl font-bold mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link to="/appointments">
            <Button className="w-full bg-pink-500 hover:bg-pink-600 text-white py-6">
              <Calendar className="w-5 h-5 mr-2" />
              Schedule Appointment
            </Button>
          </Link>
          <Link to="/rentals">
            <Button className="w-full bg-pink-500 hover:bg-pink-600 text-white py-6">
              <Shirt className="w-5 h-5 mr-2" />
              New Rental
            </Button>
          </Link>
          <Link to="/clients">
            <Button className="w-full bg-pink-500 hover:bg-pink-600 text-white py-6">
              <Users className="w-5 h-5 mr-2" />
              Add Client
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}