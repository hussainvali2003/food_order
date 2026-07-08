interface Menu {
  id: string;
  date: string;
  lunch_veg: string;
  lunch_nonveg: string;
  dinner_veg: string;
  dinner_nonveg: string;
  price: number;
  lunch_cutoff?: string;
  dinner_cutoff?: string;
}

interface Order {
  id: string;
  date: string;
  meal: string;
  choice: string;
  student_name: string;
  room_no: string;
  screenshot_url: string;
  verified: boolean;
  created_at: string;
}

interface Settings {
  qr_code_url: string | null;
}

// Ensure the local dev server retains this state in hot module reloading
declare global {
  var mockMenus: Menu[];
  var mockOrders: Order[];
  var mockSettings: Settings;
}

if (!globalThis.mockMenus) {
  const today = new Date();
  const todayStr = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().split('T')[0];
  globalThis.mockMenus = [
    {
      id: 'menu-today',
      date: todayStr,
      lunch_veg: 'Paneer Masala, Jeera Rice, Dal Fry, Phulka',
      lunch_nonveg: 'Butter Chicken Curry, Steamed Rice, Butter Roti',
      dinner_veg: 'Mix Vegetable Korma, Tandoori Roti, Veg Pulao',
      dinner_nonveg: 'Kadhai Egg Masala, Phulka, Jeera Rice',
      price: 70,
      lunch_cutoff: '11:00',
      dinner_cutoff: '18:00',
    }
  ];
}

if (!globalThis.mockOrders) {
  const today = new Date();
  const todayStr = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().split('T')[0];
  globalThis.mockOrders = [
    {
      id: 'order-1',
      date: todayStr,
      meal: 'lunch',
      choice: 'veg',
      student_name: 'Amit Patel',
      room_no: '202-A',
      screenshot_url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=500&q=80',
      verified: false,
      created_at: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      id: 'order-2',
      date: todayStr,
      meal: 'lunch',
      choice: 'nonveg',
      student_name: 'Siddharth Sen',
      room_no: '105',
      screenshot_url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=500&q=80',
      verified: true,
      created_at: new Date(Date.now() - 7200000).toISOString(),
    }
  ];
}

if (!globalThis.mockSettings) {
  globalThis.mockSettings = {
    // Standard mock QR code image pointing to a custom text payload
    qr_code_url: 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=upi://pay?pa=pgfood@upi&pn=PGFood&am=70&cu=INR',
  };
}

export const mockDb = {
  isMock: !process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL.includes('your-'),
  
  getMenu: (date: string) => {
    return globalThis.mockMenus.find((m) => m.date === date) || null;
  },
  
  upsertMenu: (data: any) => {
    const idx = globalThis.mockMenus.findIndex((m) => m.date === data.date);
    const item: Menu = {
      id: data.id || `menu-${Date.now()}`,
      date: data.date,
      lunch_veg: data.lunch_veg ?? '',
      lunch_nonveg: data.lunch_nonveg ?? '',
      dinner_veg: data.dinner_veg ?? '',
      dinner_nonveg: data.dinner_nonveg ?? '',
      price: Number(data.price ?? 70),
      lunch_cutoff: data.lunch_cutoff ?? '11:00',
      dinner_cutoff: data.dinner_cutoff ?? '18:00',
    };
    if (idx >= 0) {
      globalThis.mockMenus[idx] = item;
    } else {
      globalThis.mockMenus.push(item);
    }
    return item;
  },
  
  getOrders: (date: string) => {
    return globalThis.mockOrders.filter((o) => o.date === date);
  },
  
  hasOrder: (name: string, room: string, meal: string, date: string) => {
    return globalThis.mockOrders.some(
      (o) =>
        o.student_name.toLowerCase().trim() === name.toLowerCase().trim() &&
        o.room_no.toLowerCase().trim() === room.toLowerCase().trim() &&
        o.meal === meal &&
        o.date === date
    );
  },
  
  createOrder: (data: any) => {
    const item: Order = {
      id: `order-${Date.now()}`,
      date: data.date,
      meal: data.meal,
      choice: data.choice,
      student_name: data.student_name,
      room_no: data.room_no,
      screenshot_url: data.screenshot_url || 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=500&q=80',
      verified: false,
      created_at: new Date().toISOString(),
    };
    globalThis.mockOrders.unshift(item);
    return item;
  },
  
  toggleVerify: (id: string, verified: boolean) => {
    const order = globalThis.mockOrders.find((o) => o.id === id);
    if (order) {
      order.verified = verified;
    }
    return order || null;
  },
  
  deleteOrder: (id: string) => {
    const lengthBefore = globalThis.mockOrders.length;
    globalThis.mockOrders = globalThis.mockOrders.filter((o) => o.id !== id);
    return globalThis.mockOrders.length < lengthBefore;
  },
  
  getSettings: () => {
    return globalThis.mockSettings;
  },
  
  updateSettings: (qrCodeUrl: string) => {
    globalThis.mockSettings.qr_code_url = qrCodeUrl;
    return globalThis.mockSettings;
  },
  
  cleanupOrders: () => {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const limitDate = sevenDaysAgo.toISOString().split('T')[0];
    globalThis.mockOrders = globalThis.mockOrders.filter((o) => o.date >= limitDate);
  }
};
