import { Outlet, Link, useLocation, useNavigate } from "react-router";
import { Calendar, Shirt, Package, Users, CheckSquare, Home, LogOut, Heart, Menu } from "lucide-react";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "./ui/sheet";
import Logo from "../../imports/Logo";

export function Layout() {
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { path: "/", label: "Dashboard", icon: Home },
    { path: "/appointments", label: "Appointments", icon: Calendar },
    { path: "/rentals", label: "Rentals", icon: Shirt },
    { path: "/wedding-packages", label: "Wedding Packages", icon: Heart },
    { path: "/products", label: "Products", icon: Package },
    { path: "/clients", label: "Clients", icon: Users },
    { path: "/todo", label: "To-Do Lists", icon: CheckSquare },
  ];

  const handleLogout = () => {
    localStorage.removeItem("isAuthenticated");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Black Header */}
      <header className="bg-black text-white shadow-md">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 flex items-center justify-center">
                <Logo />
              </div>
              <h1 className="text-2xl font-bold">MFStyle</h1>
            </div>
            
            {/* Menu Button */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="bg-transparent border-white text-white hover:bg-gray-800 hover:text-white">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent className="bg-black text-white border-gray-800">
                <SheetHeader>
                  <SheetTitle className="text-white text-xl">Menu</SheetTitle>
                </SheetHeader>
                <nav className="flex flex-col space-y-2 mt-6">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        className={`flex items-center gap-3 px-4 py-3 rounded transition-colors ${
                          isActive
                            ? "bg-pink-500 text-white"
                            : "hover:bg-gray-800"
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                  
                  {/* Logout Button in Menu */}
                  <div className="pt-4 border-t border-gray-800">
                    <Button
                      onClick={handleLogout}
                      variant="outline"
                      className="w-full bg-transparent border-white text-white hover:bg-pink-500 hover:border-pink-500 hover:text-white"
                    >
                      <LogOut className="w-5 h-5 mr-2" />
                      Logout
                    </Button>
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}