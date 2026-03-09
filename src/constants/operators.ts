export type OperatorType = {
  id: string;
  name: string;
  color: string;
};

export type CountryType = {
  id: string;
  name: string;
  flag: string;
  operators: OperatorType[];
};

export const PAWAPAY_COUNTRIES: CountryType[] = [
  {
    id: "CM",
    name: "Cameroun",
    flag: "🇨🇲",
    operators: [
      { id: "orange", name: "Orange Money", color: "bg-orange-500" },
      { id: "mtn", name: "MTN MoMo", color: "bg-yellow-400" },
    ],
  },
  {
    id: "CI",
    name: "Côte d'Ivoire",
    flag: "🇨🇮",
    operators: [
      { id: "orange", name: "Orange Money", color: "bg-orange-500" },
      { id: "mtn", name: "MTN MoMo", color: "bg-yellow-400" },
      { id: "wave", name: "Wave", color: "bg-cyan-400" },
      { id: "moov", name: "Moov Africa", color: "bg-blue-600" },
    ],
  },
  {
    id: "SN",
    name: "Sénégal",
    flag: "🇸🇳",
    operators: [
      { id: "orange", name: "Orange Money", color: "bg-orange-500" },
      { id: "wave", name: "Wave", color: "bg-cyan-400" },
      { id: "free", name: "Free Money", color: "bg-red-500" },
    ],
  },
  {
    id: "BJ",
    name: "Bénin",
    flag: "🇧🇯",
    operators: [
      { id: "mtn", name: "MTN MoMo", color: "bg-yellow-400" },
      { id: "moov", name: "Moov Africa", color: "bg-blue-600" },
    ],
  },
  {
    id: "ML",
    name: "Mali",
    flag: "🇲🇱",
    operators: [
      { id: "orange", name: "Orange Money", color: "bg-orange-500" },
      { id: "moov", name: "Moov Africa", color: "bg-blue-600" },
    ],
  },
  {
    id: "BF",
    name: "Burkina Faso",
    flag: "🇧🇫",
    operators: [
      { id: "orange", name: "Orange Money", color: "bg-orange-500" },
      { id: "moov", name: "Moov Africa", color: "bg-blue-600" },
    ],
  },
  {
    id: "GN",
    name: "Guinée Conakry",
    flag: "🇬🇳",
    operators: [
      { id: "orange", name: "Orange Money", color: "bg-orange-500" },
      { id: "mtn", name: "MTN MoMo", color: "bg-yellow-400" },
    ],
  },
  {
    id: "GW",
    name: "Guinée-Bissau",
    flag: "🇬🇼",
    operators: [
      { id: "orange", name: "Orange Money", color: "bg-orange-500" },
      { id: "mtn", name: "MTN MoMo", color: "bg-yellow-400" },
    ],
  },
  {
    id: "GA",
    name: "Gabon",
    flag: "🇬🇦",
    operators: [
      { id: "airtel", name: "Airtel Money", color: "bg-red-600" },
      { id: "moov", name: "Moov Africa", color: "bg-blue-600" },
    ],
  },
  {
    id: "CG",
    name: "Congo Brazzaville",
    flag: "🇨🇬",
    operators: [
      { id: "mtn", name: "MTN MoMo", color: "bg-yellow-400" },
      { id: "airtel", name: "Airtel Money", color: "bg-red-600" },
    ],
  },
  {
    id: "CD",
    name: "RDC (Congo)",
    flag: "🇨🇩",
    operators: [
      { id: "mpesa", name: "M-Pesa", color: "bg-red-600" },
      { id: "orange", name: "Orange Money", color: "bg-orange-500" },
      { id: "airtel", name: "Airtel Money", color: "bg-red-600" },
    ],
  },
  {
    id: "NG",
    name: "Nigeria",
    flag: "🇳🇬",
    operators: [
      { id: "mtn", name: "MTN MoMo", color: "bg-yellow-400" },
      { id: "opay", name: "OPay", color: "bg-green-500" },
      { id: "palmpay", name: "PalmPay", color: "bg-purple-600" },
    ],
  },
  {
    id: "GH",
    name: "Ghana",
    flag: "🇬🇭",
    operators: [
      { id: "mtn", name: "MTN MoMo", color: "bg-yellow-400" },
      { id: "vodafone", name: "Telecel (Vodafone)", color: "bg-red-600" },
      { id: "airtel", name: "AT Money", color: "bg-red-500" },
    ],
  },
  {
    id: "RW",
    name: "Rwanda",
    flag: "🇷🇼",
    operators: [
      { id: "mtn", name: "MTN MoMo", color: "bg-yellow-400" },
      { id: "airtel", name: "Airtel Money", color: "bg-red-600" },
    ],
  },
  {
    id: "UG",
    name: "Ouganda",
    flag: "🇺🇬",
    operators: [
      { id: "mtn", name: "MTN MoMo", color: "bg-yellow-400" },
      { id: "airtel", name: "Airtel Money", color: "bg-red-600" },
    ],
  },
  {
    id: "KE",
    name: "Kenya",
    flag: "🇰🇪",
    operators: [
      { id: "mpesa", name: "M-Pesa", color: "bg-green-600" },
      { id: "airtel", name: "Airtel Money", color: "bg-red-600" },
    ],
  },
  {
    id: "TZ",
    name: "Tanzanie",
    flag: "🇹🇿",
    operators: [
      { id: "mpesa", name: "M-Pesa", color: "bg-red-600" },
      { id: "tigo", name: "Tigo Pesa", color: "bg-blue-500" },
      { id: "airtel", name: "Airtel Money", color: "bg-red-600" },
      { id: "halotel", name: "Halopesa", color: "bg-orange-500" },
    ],
  },
  {
    id: "MW",
    name: "Malawi",
    flag: "🇲🇼",
    operators: [
      { id: "airtel", name: "Airtel Money", color: "bg-red-600" },
      { id: "tnm", name: "TNM Mpamba", color: "bg-green-600" },
    ],
  },
  {
    id: "MZ",
    name: "Mozambique",
    flag: "🇲🇿",
    operators: [
      { id: "mpesa", name: "M-Pesa", color: "bg-red-600" },
      { id: "emola", name: "e-Mola", color: "bg-orange-500" },
      { id: "mkesh", name: "mKesh", color: "bg-blue-600" },
    ],
  },
  {
    id: "ZM",
    name: "Zambie",
    flag: "🇿🇲",
    operators: [
      { id: "mtn", name: "MTN MoMo", color: "bg-yellow-400" },
      { id: "airtel", name: "Airtel Money", color: "bg-red-600" },
      { id: "zamtel", name: "Zamtel", color: "bg-green-600" },
    ],
  },
  {
    id: "LS",
    name: "Lesotho",
    flag: "🇱🇸",
    operators: [
      { id: "mpesa", name: "M-Pesa", color: "bg-red-600" },
      { id: "ecocash", name: "EcoCash", color: "bg-blue-500" },
    ],
  },
  {
    id: "ZA",
    name: "Afrique du Sud",
    flag: "🇿🇦",
    operators: [
      { id: "vodacom", name: "Vodacom", color: "bg-red-600" },
      { id: "mtn", name: "MTN", color: "bg-yellow-400" },
    ],
  },
];
