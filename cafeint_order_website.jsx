import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion } from "framer-motion";
import { ShoppingCart, Plus, Minus, Upload } from "lucide-react";

// 🔗 REPLACE WITH YOUR GOOGLE APPS SCRIPT WEB APP URL
const GOOGLE_SCRIPT_URL = "PASTE_YOUR_GOOGLE_SCRIPT_URL_HERE";

const menu = [
  { id: 1, name: "Spanish Latte", price: 120, image: "https://images.unsplash.com/photo-1587734195503-904fca47e0e9" },
  { id: 2, name: "Caramel Macchiato", price: 130, image: "https://images.unsplash.com/photo-1572441713132-51c75654db73" },
  { id: 3, name: "Matcha Latte", price: 140, image: "https://images.unsplash.com/photo-1515823662972-da6a2e4d3002" },
  { id: 4, name: "Americano", price: 100, image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93" },
  { id: 5, name: "Mocha Latte", price: 135, image: "https://images.unsplash.com/photo-1498804103079-a6351b050096" }
];

export default function CafeintOrderWebsite() {
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [orderType, setOrderType] = useState("");
  const [notes, setNotes] = useState("");
  const [gcashPreview, setGcashPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const addToCart = (item) => {
    const existing = cart.find((i) => i.id === item.id);
    if (existing) {
      setCart(cart.map((i) => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i));
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
  };

  const increaseQty = (id) => {
    setCart(cart.map((item) => item.id === id ? { ...item, quantity: item.quantity + 1 } : item));
  };

  const decreaseQty = (id) => {
    setCart(cart.map((item) => item.id === id ? { ...item, quantity: item.quantity - 1 } : item).filter((item) => item.quantity > 0));
  };

  const getTotal = () => cart.reduce((total, item) => total + item.price * item.quantity, 0);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setGcashPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleCheckout = async () => {
    setLoading(true);

    const orderData = {
      name: customerName,
      orderType,
      paymentMethod,
      notes,
      items: cart.map(i => `${i.name} x${i.quantity}`),
      total: getTotal(),
      date: new Date().toLocaleString()
    };

    try {
      await fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData)
      });

      alert("☕ Order sent successfully to Cafeint!");
    } catch (error) {
      alert("Error sending order.");
    }

    setCart([]);
    setCustomerName("");
    setPaymentMethod("");
    setOrderType("");
    setNotes("");
    setGcashPreview(null);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 pb-24">
      <div className="max-w-md mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between py-6">
          <h1 className="text-2xl font-bold">☕ Cafeint</h1>
          <div className="flex items-center gap-2">
            <ShoppingCart size={20} />
            <span className="font-semibold text-sm">{cart.length}</span>
          </div>
        </motion.div>

        <div className="space-y-4">
          {menu.map((item) => (
            <Card key={item.id} className="rounded-2xl shadow-lg overflow-hidden">
              <img src={item.image} alt={item.name} className="h-32 w-full object-cover" />
              <CardContent className="p-4 space-y-2">
                <div className="flex justify-between text-sm font-semibold">
                  <span>{item.name}</span>
                  <span>₱{item.price}</span>
                </div>
                <Button className="w-full" onClick={() => addToCart(item)}>Add</Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Bottom Mobile Cart Section */}
        <div className="fixed bottom-0 left-0 right-0 bg-white shadow-2xl rounded-t-3xl p-4 max-w-md mx-auto">
          <div className="max-h-40 overflow-y-auto space-y-2">
            {cart.map((item) => (
              <div key={item.id} className="flex justify-between items-center text-sm">
                <span>{item.name} x{item.quantity}</span>
                <div className="flex items-center gap-1">
                  <Button size="icon" onClick={() => decreaseQty(item.id)}><Minus size={14} /></Button>
                  <Button size="icon" onClick={() => increaseQty(item.id)}><Plus size={14} /></Button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between font-bold mt-2">
            <span>Total</span>
            <span>₱{getTotal()}</span>
          </div>

          <Input placeholder="Your Name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="mt-2" />

          <Select onValueChange={setOrderType}>
            <SelectTrigger className="mt-2"><SelectValue placeholder="Pickup or Delivery" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Pickup">Pickup</SelectItem>
              <SelectItem value="Delivery">Delivery</SelectItem>
            </SelectContent>
          </Select>

          <Select onValueChange={setPaymentMethod}>
            <SelectTrigger className="mt-2"><SelectValue placeholder="Payment Method" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Cash">Cash</SelectItem>
              <SelectItem value="GCash">GCash</SelectItem>
              <SelectItem value="Card">Card</SelectItem>
            </SelectContent>
          </Select>

          {paymentMethod === "GCash" && (
            <div className="mt-2 space-y-2">
              <label className="text-xs font-medium">Upload GCash Receipt</label>
              <Input type="file" accept="image/*" onChange={handleImageUpload} />
              {gcashPreview && (
                <img src={gcashPreview} alt="GCash Preview" className="h-24 w-full object-cover rounded-xl" />
              )}
            </div>
          )}

          <Textarea placeholder="Order Notes" value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-2" />

          <Button
            className="w-full mt-3 text-base"
            disabled={!customerName || !paymentMethod || !orderType || cart.length === 0 || loading}
            onClick={handleCheckout}
          >
            {loading ? "Processing..." : "Confirm Order"}
          </Button>
        </div>
      </div>
    </div>
  );
}
