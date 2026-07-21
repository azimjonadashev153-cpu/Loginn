export type Language = "en" | "uz" | "ru";
export type Place = {
  key: string;
  name: string;
  category: string;
  address: string;
  distance: string;
  eta: string;
  rating: number;
  open: boolean;
  x: number;
  y: number;
};

export const copy = {
  en: {
    greeting: "Good morning, Alex",
    question: "Where do you want to go?",
    search: "Search places, routes, or ask Navigator AI…",
    explore: "Explore",
    routes: "Route Planner",
    saved: "Saved",
    more: "More",
    nearby: "Nearby places",
    seeAll: "See all",
    weather: "Weather",
    prayer: "Prayer times",
    currency: "Exchange rates",
    emergency: "Emergency",
    liveMap: "Live map",
    start: "Start route",
    open: "Open",
    closed: "Closed",
    settings: "Settings",
    light: "Light",
    dark: "Dark",
    sound: "Interface sound",
    notifications: "Notifications",
    language: "Language",
    mapStyle: "Map style",
  },
  uz: {
    greeting: "Xayrli tong, Alex",
    question: "Qayerga bormoqchisiz?",
    search: "Joylar, yo‘nalishlarni qidiring yoki AI'dan so‘rang…",
    explore: "Kashf etish",
    routes: "Yo‘nalish",
    saved: "Saqlangan",
    more: "Boshqa",
    nearby: "Yaqin joylar",
    seeAll: "Barchasi",
    weather: "Ob-havo",
    prayer: "Namoz vaqtlari",
    currency: "Valyuta kurslari",
    emergency: "Favqulodda",
    liveMap: "Jonli xarita",
    start: "Yo‘lni boshlash",
    open: "Ochiq",
    closed: "Yopiq",
    settings: "Sozlamalar",
    light: "Yorug‘",
    dark: "Tungi",
    sound: "Interfeys ovozi",
    notifications: "Bildirishnomalar",
    language: "Til",
    mapStyle: "Xarita uslubi",
  },
  ru: {
    greeting: "Доброе утро, Alex",
    question: "Куда вы хотите поехать?",
    search: "Найдите место, маршрут или спросите Navigator AI…",
    explore: "Обзор",
    routes: "Маршруты",
    saved: "Сохранено",
    more: "Ещё",
    nearby: "Рядом с вами",
    seeAll: "Все",
    weather: "Погода",
    prayer: "Время молитв",
    currency: "Курсы валют",
    emergency: "Экстренная помощь",
    liveMap: "Онлайн-карта",
    start: "Начать маршрут",
    open: "Открыто",
    closed: "Закрыто",
    settings: "Настройки",
    light: "Светлая",
    dark: "Тёмная",
    sound: "Звук интерфейса",
    notifications: "Уведомления",
    language: "Язык",
    mapStyle: "Стиль карты",
  },
} as const;

export const categories = [
  { key: "restaurant", label: "Restaurants" },
  { key: "hospital", label: "Hospitals" },
  { key: "fuel", label: "Gas stations" },
  { key: "atm", label: "ATMs" },
  { key: "parking", label: "Parking" },
  { key: "coffee", label: "Cafés" },
];

export const places: Place[] = [
  { key: "besh", name: "Besh Qozon", category: "Restaurant", address: "1 Iftikhor St, Tashkent", distance: "1.2 km", eta: "4 min", rating: 4.9, open: true, x: 70, y: 21 },
  { key: "hilton", name: "Hilton Tashkent City", category: "Hotel", address: "2 Islam Karimov St", distance: "1.8 km", eta: "6 min", rating: 4.8, open: true, x: 44, y: 35 },
  { key: "clinic", name: "AKFA Medline", category: "Hospital", address: "5A Kichik Halqa Rd", distance: "2.4 km", eta: "8 min", rating: 4.7, open: true, x: 25, y: 60 },
  { key: "coffee", name: "Socials Coffee", category: "Café", address: "Amir Temur Avenue", distance: "850 m", eta: "3 min", rating: 4.8, open: true, x: 76, y: 59 },
  { key: "mall", name: "Tashkent City Mall", category: "Shopping", address: "Batyr Zakirov St", distance: "3.1 km", eta: "10 min", rating: 4.9, open: true, x: 52, y: 73 },
  { key: "mosque", name: "Minor Mosque", category: "Mosque", address: "Little Ring Road", distance: "3.8 km", eta: "12 min", rating: 4.9, open: true, x: 17, y: 24 },
];

export const hourlyWeather = [
  { time: "Now", icon: "sun", temp: 23 },
  { time: "11:00", icon: "sun", temp: 24 },
  { time: "12:00", icon: "cloud", temp: 25 },
  { time: "13:00", icon: "cloud", temp: 24 },
  { time: "14:00", icon: "rain", temp: 22 },
];

export const prayerTimes = [
  { name: "Fajr", time: "05:18" },
  { name: "Sunrise", time: "06:43" },
  { name: "Dhuhr", time: "12:32" },
  { name: "Asr", time: "16:21" },
  { name: "Maghrib", time: "18:19" },
];

export const exchangeRates = [
  { code: "USD", symbol: "$", rate: "12,860", trend: "+0.12%" },
  { code: "EUR", symbol: "€", rate: "13,972", trend: "+0.08%" },
  { code: "RUB", symbol: "₽", rate: "142.6", trend: "−0.21%" },
];

export const routeModes = ["driving", "walking", "cycling", "transport"] as const;
