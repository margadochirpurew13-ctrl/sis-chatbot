// Дэлгэц дээр шууд харагдах үнэ, хуваарь. knowledge.md өөрчлөгдвөл эндхийг хамт засна.

export const plans = [
  { name: "Standard", audience: "FB онлайн дэлгүүр", price: "249,000₮" },
  { name: "Pro", audience: "FB + оффлайн дэлгүүр", price: "849,000₮" },
  { name: "Premium", audience: "Олон сувагтай том брэнд", price: "2,596,000₮" },
];

export const deliveryStops = [
  { time: "18:00–21:00", label: "Барааг татан авна" },
  { time: "22:00–24:00", label: "Агуулахад ялгана" },
  { time: "08:00–10:00", label: "Жолооч хүргэлтэд гарна" },
  { time: "09:00–18:00", label: "Хүлээн авагчид хүргэнэ" },
];

export const deliveryPrice = "7,000₮";

export const questionGroups = [
  {
    title: "SISPro ба SISOne",
    brand: "sis",
    questions: [
      "Standard багцын үнэ хэд вэ?",
      "SISOne дангаар нь авч болох уу?",
      "Жилээр төлбөл хөнгөлөлттэй юу?",
    ],
  },
  {
    title: "Ochloo хүргэлт",
    brand: "ochloo",
    questions: ["Хүргэлтийн үнэ ба хуваарь?", "Аль хороонд хүргэлт очихгүй вэ?"],
  },
] as const;

export const quickQuestions = [
  "Standard багцын үнэ хэд вэ?",
  "Хүргэлтийн үнэ ба хуваарь?",
  "SISOne дангаар нь авч болох уу?",
];

export const contacts = [
  { name: "SISPro", phone: "8970 4470", href: "tel:+97689704470" },
  { name: "Ochloo", phone: "8001 8041", href: "tel:+97680018041", note: "09:00–21:00" },
];
