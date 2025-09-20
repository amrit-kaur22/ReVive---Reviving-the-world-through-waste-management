import React, { useState } from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import {
  ShoppingBag,
  Star,
  Plus,
  Minus,
  ShoppingCart,
  Truck,
  Leaf,
  Award,
  Check
} from 'lucide-react';

interface MarketplaceProps {
  userProfile: any;
  onUpdateProfile: (updates: any) => void;
}

const ecoProducts = [
  {
    id: 'dustbin-3-compartment',
    name: '3-Compartment Dustbin',
    description: 'Segregate waste efficiently with separate compartments for wet, dry, and hazardous waste',
    price: 250,
    originalPrice: 300,
    rating: 4.8,
    reviews: 234,
    category: 'ReVive',
    inStock: true,
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop',
    features: ['Durable plastic construction', 'Color-coded compartments', 'Easy to clean', '15L capacity per compartment'],
    discount: 17
  },
  {
    id: 'compost-kit-starter',
    name: 'Home Composting Kit',
    description: 'Everything you need to start composting at home including bins, tools, and starter mix',
    price: 450,
    originalPrice: 500,
    rating: 4.6,
    reviews: 156,
    category: 'composting',
    inStock: true,
    image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&h=300&fit=crop',
    features: ['2-tier composting system', 'Includes tools & guide', 'Organic starter mix', 'Pest-resistant design'],
    discount: 10
  },
  {
    id: 'reusable-bags-set',
    name: 'Eco-Friendly Bag Set',
    description: 'Set of 5 reusable bags made from recycled materials for all your shopping needs',
    price: 150,
    originalPrice: 200,
    rating: 4.9,
    reviews: 445,
    category: 'reusable',
    inStock: true,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=300&fit=crop',
    features: ['Made from recycled bottles', 'Machine washable', 'Foldable design', 'Different sizes included'],
    discount: 25
  },
  {
    id: 'water-filter-bottle',
    name: 'Portable Water Filter',
    description: 'Reduce plastic waste with this reusable bottle featuring built-in filtration system',
    price: 180,
    originalPrice: 220,
    rating: 4.7,
    reviews: 289,
    category: 'water',
    inStock: true,
    image: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400&h=300&fit=crop',
    features: ['Advanced filtration', 'BPA-free material', '750ml capacity', 'Leak-proof design'],
    discount: 18
  },
  {
    id: 'solar-garden-lights',
    name: 'Solar Garden Lights (Set of 4)',
    description: 'Sustainable outdoor lighting powered by solar energy with auto on/off feature',
    price: 320,
    originalPrice: 400,
    rating: 4.5,
    reviews: 178,
    category: 'solar',
    inStock: false,
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop',
    features: ['Solar powered', 'Weather resistant', 'Auto on/off sensor', '8-hour runtime'],
    discount: 20
  },
  {
    id: 'bamboo-utensil-set',
    name: 'Bamboo Utensil Set',
    description: 'Portable bamboo utensils with carrying case - perfect for reducing single-use plastic',
    price: 80,
    originalPrice: 100,
    rating: 4.8,
    reviews: 356,
    category: 'utensils',
    inStock: true,
    image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&h=300&fit=crop',
    features: ['100% bamboo', 'Travel-friendly case', 'Easy to clean', 'Lightweight & durable'],
    discount: 20
  }
];

export function Marketplace({ userProfile, onUpdateProfile }: MarketplaceProps) {
  const [cart, setCart] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showCheckout, setShowCheckout] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  const categories = [
    { id: 'all', label: 'All Products', icon: ShoppingBag },
    { id: 'ReVive', label: 'ReVive', icon: Leaf },
    { id: 'composting', label: 'Composting', icon: Award },
    { id: 'reusable', label: 'Reusable Items', icon: Truck }
  ];

  const filteredProducts = selectedCategory === 'all'
    ? ecoProducts
    : ecoProducts.filter(product => product.category === selectedCategory);

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId, change) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.id === productId) {
          const newQuantity = item.quantity + change;
          return newQuantity > 0 ? { ...item, quantity: newQuantity } : null;
        }
        return item;
      }).filter(Boolean);
    });
  };

  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const handleCheckout = () => {
    const total = getTotalPrice();
    const currentPoints = userProfile?.reward_points || 0;

    if (currentPoints >= total) {
      // Process order
      const newPoints = currentPoints - total;
      onUpdateProfile({ reward_points: newPoints });
      setCart([]);
      setOrderPlaced(true);
      setShowCheckout(false);

      setTimeout(() => setOrderPlaced(false), 5000);
    }
  };

  const canAfford = (price) => {
    return (userProfile?.reward_points || 0) >= price;
  };

  if (orderPlaced) {
    return (
      <div className="flex items-center justify-center py-20">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold text-green-800 mb-2">Order Placed Successfully!</h3>
            <p className="text-gray-600 mb-4">
              Your eco-friendly products will be delivered within 3-5 business days.
            </p>
            <Badge className="bg-green-100 text-green-700">
              Order processing
            </Badge>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Eco Marketplace</h2>
          <p className="text-gray-600">Buy sustainable products with your reward points</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500">Your Points</p>
          <p className="text-2xl font-bold text-green-600">{userProfile?.reward_points || 0}</p>
        </div>
      </div>

      {/* Category Filters */}
      <div className="flex space-x-2 overflow-x-auto pb-2">
        {categories.map((category) => {
          const Icon = category.icon;
          return (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory(category.id)}
              className="flex-shrink-0 flex items-center space-x-2"
            >
              <Icon className="h-4 w-4" />
              <span>{category.label}</span>
            </Button>
          );
        })}
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredProducts.map((product) => (
          <Card key={product.id} className={`${!product.inStock ? 'opacity-75' : ''}`}>
            <div className="relative">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-48 object-cover rounded-t-lg"
              />
              {product.discount > 0 && (
                <Badge className="absolute top-2 left-2 bg-red-500 text-white">
                  -{product.discount}%
                </Badge>
              )}
              {!product.inStock && (
                <Badge className="absolute top-2 right-2 bg-gray-500 text-white">
                  Out of Stock
                </Badge>
              )}
            </div>

            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-base">{product.name}</CardTitle>
                  <CardDescription className="text-sm mt-1">
                    {product.description}
                  </CardDescription>
                </div>
              </div>

              <div className="flex items-center space-x-2 mt-2">
                <div className="flex items-center space-x-1">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm font-medium">{product.rating}</span>
                </div>
                <span className="text-sm text-gray-500">({product.reviews})</span>
              </div>
            </CardHeader>

            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <span className="text-lg font-bold text-green-600">{product.price} pts</span>
                  {product.originalPrice > product.price && (
                    <span className="text-sm text-gray-500 line-through">
                      {product.originalPrice} pts
                    </span>
                  )}
                </div>

                <ul className="text-xs text-gray-600 space-y-1">
                  {product.features.slice(0, 2).map((feature, index) => (
                    <li key={index} className="flex items-center space-x-1">
                      <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  onClick={() => addToCart(product)}
                  disabled={!product.inStock || !canAfford(product.price)}
                  className="w-full"
                  variant={canAfford(product.price) ? 'default' : 'outline'}
                >
                  {!product.inStock ? (
                    'Out of Stock'
                  ) : !canAfford(product.price) ? (
                    `Need ${product.price - (userProfile?.reward_points || 0)} more points`
                  ) : (
                    <div className="flex items-center space-x-2">
                      <Plus className="h-4 w-4" />
                      <span>Add to Cart</span>
                    </div>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Cart Summary */}
      {cart.length > 0 && (
        <Card className="fixed bottom-20 left-4 right-4 z-40 shadow-lg border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">{getTotalItems()} items in cart</p>
                <p className="text-sm text-gray-600">Total: {getTotalPrice()} points</p>
              </div>
              <Dialog open={showCheckout} onOpenChange={setShowCheckout}>
                <DialogTrigger asChild>
                  <Button className="flex items-center space-x-2">
                    <ShoppingCart className="h-4 w-4" />
                    <span>Checkout</span>
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Review Your Order</DialogTitle>
                    <DialogDescription>
                      Confirm your purchase and use your reward points
                    </DialogDescription>
                  </DialogHeader>

                  <div className="space-y-4">
                    {cart.map((item) => (
                      <div key={item.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-12 object-cover rounded"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{item.name}</p>
                          <p className="text-xs text-gray-500">{item.price} pts each</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateQuantity(item.id, -1)}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="text-sm w-8 text-center">{item.quantity}</span>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateQuantity(item.id, 1)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}

                    <div className="border-t pt-4">
                      <div className="flex justify-between items-center mb-4">
                        <span className="font-medium">Total Points:</span>
                        <span className="text-lg font-bold text-green-600">{getTotalPrice()}</span>
                      </div>

                      <div className="flex justify-between items-center mb-4 text-sm">
                        <span>Your Current Points:</span>
                        <span>{userProfile?.reward_points || 0}</span>
                      </div>

                      <div className="flex justify-between items-center mb-4 text-sm">
                        <span>Remaining Points:</span>
                        <span className={getTotalPrice() > (userProfile?.reward_points || 0) ? 'text-red-600' : 'text-green-600'}>
                          {(userProfile?.reward_points || 0) - getTotalPrice()}
                        </span>
                      </div>

                      <Button
                        onClick={handleCheckout}
                        disabled={getTotalPrice() > (userProfile?.reward_points || 0)}
                        className="w-full"
                      >
                        {getTotalPrice() > (userProfile?.reward_points || 0)
                          ? 'Insufficient Points'
                          : 'Place Order'
                        }
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}