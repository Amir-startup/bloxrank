import { MapInfo, QueueMode, RegionCode, TierInfo } from "./types";

export const TIERS: TierInfo[] = [
  {
    level: 1,
    name: "Рекрут I",
    minBr: 0,
    maxBr: 699,
    color: "#94A3B8",
    bgClass: "bg-slate-500/15",
    borderClass: "border-slate-500/40",
    textClass: "text-slate-300",
  },
  {
    level: 2,
    name: "Рекрут II",
    minBr: 700,
    maxBr: 849,
    color: "#94A3B8",
    bgClass: "bg-slate-400/15",
    borderClass: "border-slate-400/40",
    textClass: "text-slate-200",
  },
  {
    level: 3,
    name: "Оперативник I",
    minBr: 850,
    maxBr: 999,
    color: "#38BDF8",
    bgClass: "bg-sky-500/15",
    borderClass: "border-sky-500/40",
    textClass: "text-sky-300",
  },
  {
    level: 4,
    name: "Оперативник II",
    minBr: 1000,
    maxBr: 1149,
    color: "#22D3EE",
    bgClass: "bg-cyan-500/15",
    borderClass: "border-cyan-500/40",
    textClass: "text-cyan-300",
  },
  {
    level: 5,
    name: "Авангард I",
    minBr: 1150,
    maxBr: 1299,
    color: "#10B981",
    bgClass: "bg-emerald-500/15",
    borderClass: "border-emerald-500/40",
    textClass: "text-emerald-300",
  },
  {
    level: 6,
    name: "Авангард II",
    minBr: 1300,
    maxBr: 1499,
    color: "#34D399",
    bgClass: "bg-emerald-400/15",
    borderClass: "border-emerald-400/40",
    textClass: "text-emerald-200",
  },
  {
    level: 7,
    name: "Страйкер I",
    minBr: 1500,
    maxBr: 1699,
    color: "#A855F7",
    bgClass: "bg-purple-500/15",
    borderClass: "border-purple-500/40",
    textClass: "text-purple-300",
  },
  {
    level: 8,
    name: "Страйкер II",
    minBr: 1700,
    maxBr: 1899,
    color: "#C084FC",
    bgClass: "bg-fuchsia-500/15",
    borderClass: "border-fuchsia-500/40",
    textClass: "text-fuchsia-300",
  },
  {
    level: 9,
    name: "Апекс",
    minBr: 1900,
    maxBr: 2149,
    color: "#F59E0B",
    bgClass: "bg-amber-500/15",
    borderClass: "border-amber-500/40",
    textClass: "text-amber-300",
  },
  {
    level: 10,
    name: "Суверен",
    minBr: 2150,
    maxBr: 99999,
    color: "#F43F5E",
    bgClass: "bg-rose-500/20",
    borderClass: "border-rose-500/50",
    textClass: "text-rose-300",
  },
];

export function getTierForBr(br: number): TierInfo {
  for (let i = TIERS.length - 1; i >= 0; i--) {
    if (br >= TIERS[i].minBr) {
      return TIERS[i];
    }
  }
  return TIERS[0];
}

export const BLOXSTRIKE_MAPS: MapInfo[] = [
  {
    id: "oasis",
    name: "Oasis",
    code: "bs_oasis",
    environment: "Mirage",
    accent: "from-amber-500/25 to-slate-900",
  },
  {
    id: "helena",
    name: "Helena",
    code: "bs_helena",
    environment: "Dust 2",
    accent: "from-cyan-500/25 to-slate-900",
  },
  {
    id: "reactor",
    name: "Reactor",
    code: "bs_reactor",
    environment: "Nuke",
    accent: "from-emerald-500/25 to-slate-900",
  },
  {
    id: "japan",
    name: "Japan",
    code: "bs_japan",
    environment: "Японский квартал",
    accent: "from-rose-500/25 to-slate-900",
  },
  {
    id: "launch_site",
    name: "Launch Site",
    code: "bs_launch_site",
    environment: "Cache",
    accent: "from-blue-500/25 to-slate-900",
  },
];

export const QUEUE_MODES: {
  id: QueueMode;
  title: string;
  subtitle: string;
  teamSize: number;
  ranked: boolean;
  avgWait: string;
}[] = [
    {
      id: "5v5_ranked",
      title: "5v5 Рейтинговый",
      subtitle: "Классический тактический режим • Бан карт • Влияет на ELO",
      teamSize: 5,
      ranked: true,
      avgWait: "~18 сек",
    },
    {
      id: "2v2_wingman",
      title: "2v2 Напарники",
      subtitle: "Быстрые дуэли на 1 точку • Бан карт • Влияет на ELO",
      teamSize: 2,
      ranked: true,
      avgWait: "~12 сек",
    },
    {
      id: "5v5_casual",
      title: "5v5 Без рейтинга",
      subtitle: "Тренировка тактик и разминка • Без потери ELO",
      teamSize: 5,
      ranked: false,
      avgWait: "~10 сек",
    },
  ];

export const REGIONS: { code: RegionCode; label: string; ping: string }[] = [
  { code: "EU-West", label: "Европа Запад (Франкфурт)", ping: "34 мс" },
  { code: "EU-East", label: "Европа Восток (Варшава)", ping: "26 мс" },
  { code: "NA-East", label: "США Восток (Вирджиния)", ping: "98 мс" },
  { code: "NA-West", label: "США Запад (Калифорния)", ping: "145 мс" },
  { code: "Asia", label: "Азия (Сингапур)", ping: "130 мс" },
];
