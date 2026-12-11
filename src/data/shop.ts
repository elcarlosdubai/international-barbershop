export type Language = "es" | "en";

export interface ServiceItem {
  id: string;
  category: "cuts" | "beard" | "vip" | "extras";
  name: { es: string; en: string };
  description: { es: string; en: string };
  price: number;
  durationMin: number;
  popular?: boolean;
}

export interface BarberItem {
  id: string;
  name: string;
  role: { es: string; en: string };
  specialty: { es: string; en: string };
  experience: string;
  initials: string;
  photo?: string;
}

export const SHOP_INFO = {
  name: "International Barbershop",
  instagramHandle: "@alex13_barbershop",
  instagramUrl: "https://instagram.com/alex13_barbershop",
  phoneDisplay: "413-612-7415",
  phoneHref: "tel:+14136127415",
  location: "322 St. James Ave., Springfield, MA",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=322+St+James+Ave+Springfield+MA",
  tagline: {
    es: "Más que un corte, es un estilo de vida",
    en: "More than a haircut, it's a lifestyle",
  },
  hours: [
    { day: { es: "Lunes – Jueves", en: "Monday – Thursday" }, time: "9:00 AM – 7:30 PM" },
    { day: { es: "Viernes – Sábado", en: "Friday – Saturday" }, time: "8:30 AM – 8:00 PM" },
    { day: { es: "Domingo", en: "Sunday" }, time: "10:00 AM – 5:00 PM" },
  ],
};

export const SERVICES: ServiceItem[] = [
  {
    id: "skin-fade",
    category: "cuts",
    name: { es: "Skin Fade / Degradado", en: "Signature Skin Fade" },
    description: {
      es: "Degradado de precisión a navaja o cero, perfilado limpio y peinado con productos premium.",
      en: "Precision zero or razor skin fade, crisp line-up, and styled finish with premium products.",
    },
    price: 35,
    durationMin: 40,
    popular: true,
  },
  {
    id: "classic-cut",
    category: "cuts",
    name: { es: "Corte Clásico / Tijera", en: "Classic Scissor Cut" },
    description: {
      es: "Corte a tijera y máquina adaptado a tu rostro, con acabado natural y lavado refrescante.",
      en: "Tailored scissor and clipper cut matched to your head shape with a clean natural finish.",
    },
    price: 30,
    durationMin: 35,
  },
  {
    id: "cut-and-beard",
    category: "vip",
    name: { es: "Corte + Barba Deluxe", en: "Haircut & Beard Sculpt" },
    description: {
      es: "Nuestro combo estrella: corte o fade a elección más diseño de barba, navaja y toalla caliente.",
      en: "Our signature combo: tailored haircut or fade plus full beard sculpt, razor work, and hot towel.",
    },
    price: 50,
    durationMin: 55,
    popular: true,
  },
  {
    id: "vip-royal",
    category: "vip",
    name: { es: "Experiencia VIP Gold", en: "VIP Gold Experience" },
    description: {
      es: "Corte premium, diseño de barba, doble toalla caliente, mascarilla facial negra y masaje relajante.",
      en: "Premium haircut, beard sculpt, double hot towel ritual, black peel facial mask, and scalp massage.",
    },
    price: 70,
    durationMin: 75,
    popular: true,
  },
  {
    id: "beard-sculpt",
    category: "beard",
    name: { es: "Diseño de Barba & Perfilado", en: "Beard Sculpt & Line-Up" },
    description: {
      es: "Rebaje estructurado, contornos exactos con navaja dorada y aceite hidratante de argán.",
      en: "Structured beard trim, razor-sharp cheek and neck contours, finished with nourishing beard oil.",
    },
    price: 25,
    durationMin: 25,
  },
  {
    id: "hot-towel-shave",
    category: "beard",
    name: { es: "Afeitado Toalla Caliente", en: "Hot Towel Straight Razor Shave" },
    description: {
      es: "Ritual tradicional con espuma tibia, aceites esenciales, navaja de precisión y bálsamo frío.",
      en: "Traditional ritual with warm lather, essential oils, straight razor shave, and cooling balm.",
    },
    price: 30,
    durationMin: 30,
  },
  {
    id: "kids-cut",
    category: "cuts",
    name: { es: "Corte Niño (Menores de 12)", en: "Kids Cut (Under 12)" },
    description: {
      es: "Corte moderno o clásico con paciencia, estilo y detalle para los más pequeños.",
      en: "Clean modern or classic cut with patience and style for young gentlemen.",
    },
    price: 25,
    durationMin: 30,
  },
  {
    id: "line-up",
    category: "extras",
    name: { es: "Cerquillo / Shape-Up", en: "Razor Line-Up / Shape-Up" },
    description: {
      es: "Contorno exacto de frente, patillas y nuca con navaja para mantener el corte impecable.",
      en: "Ultra-sharp hairline, temple, and neck contour with straight razor between cuts.",
    },
    price: 18,
    durationMin: 15,
  },
  {
    id: "eyebrows",
    category: "extras",
    name: { es: "Perfilado de Cejas", en: "Eyebrow Shaping" },
    description: {
      es: "Limpieza natural y simétrica de cejas a navaja para enmarcar la mirada.",
      en: "Clean, natural razor eyebrow grooming for a sharp, balanced look.",
    },
    price: 10,
    durationMin: 10,
  },
];

export const BARBERS: BarberItem[] = [
  {
    id: "any",
    name: "Cualquier Barbero / Any Barber",
    role: { es: "Primer Disponible", en: "First Available" },
    specialty: { es: "Reserva más rápida disponible", en: "Fastest available slot" },
    experience: "Team",
    initials: "★",
  },
  {
    id: "alex",
    name: "Alex",
    role: { es: "Founder & Master Barber", en: "Founder & Master Barber" },
    specialty: { es: "Skin Fades, Navaja & VIP", en: "Skin Fades, Razor Art & VIP" },
    experience: "10+ yrs",
    initials: "AX",
    photo: "/images/barber-alex.jpg",
  },
  {
    id: "carlos",
    name: "Carlos",
    role: { es: "Senior Barber", en: "Senior Barber" },
    specialty: { es: "Barba, Toalla Caliente & Clásicos", en: "Beards, Hot Towel & Classics" },
    experience: "8 yrs",
    initials: "CR",
    photo: "/images/barber-carlos.jpg",
  },
  {
    id: "mateo",
    name: "Mateo",
    role: { es: "Style Specialist", en: "Style Specialist" },
    specialty: { es: "Tapers, Textured Crops & Diseños", en: "Tapers, Textured Crops & Designs" },
    experience: "6 yrs",
    initials: "MT",
    photo: "/images/barber-mateo.jpg",
  },
  {
    id: "david",
    name: "David",
    role: { es: "Precision Barber", en: "Precision Barber" },
    specialty: { es: "Low/Mid Fades & Cerquillos", en: "Low/Mid Fades & Line-Ups" },
    experience: "5 yrs",
    initials: "DV",
    photo: "/images/barber-david.jpg",
  },
];

export const TIME_SLOTS = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
  "18:00",
  "18:30",
  "19:00",
];

export function formatTime12h(time24: string): string {
  const [hStr, mStr] = time24.split(":");
  const h = Number(hStr);
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${mStr} ${period}`;
}
