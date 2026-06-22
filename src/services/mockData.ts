import type { Floor, Store, Zone, ExitPoint, Point } from '../types';

const MAP_W = 1000;
const MAP_H = 600;

function rect(x: number, y: number, w: number, h: number): Point[] {
  return [
    { x, y },
    { x: x + w, y },
    { x: x + w, y: y + h },
    { x, y: y + h },
  ];
}

function createStoresForFloor(floorId: string): Store[] {
  const baseStores: Array<{ name: string; category: string }> = [
    { name: '优衣库', category: '服饰' },
    { name: 'ZARA', category: '服饰' },
    { name: 'H&M', category: '服饰' },
    { name: '星巴克', category: '餐饮' },
    { name: '喜茶', category: '餐饮' },
    { name: '海底捞', category: '餐饮' },
    { name: 'Apple Store', category: '数码' },
    { name: '小米之家', category: '数码' },
    { name: '屈臣氏', category: '美妆' },
    { name: '丝芙兰', category: '美妆' },
    { name: '耐克', category: '运动' },
    { name: '阿迪达斯', category: '运动' },
    { name: '无印良品', category: '生活' },
    { name: '名创优品', category: '生活' },
    { name: '西西弗书店', category: '文化' },
    { name: '玩具反斗城', category: '亲子' },
  ];

  const cols = 4;
  const rows = 4;
  const padX = 60;
  const padY = 60;
  const gap = 30;
  const w = (MAP_W - padX * 2 - gap * (cols - 1)) / cols;
  const h = (MAP_H - padY * 2 - gap * (rows - 1)) / rows;

  const stores: Store[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      if (idx >= baseStores.length) break;
      const s = baseStores[idx];
      const x = padX + c * (w + gap);
      const y = padY + r * (h + gap);
      stores.push({
        id: `${floorId}-store-${idx}`,
        name: s.name,
        category: s.category,
        polygon: rect(x, y, w, h),
        entrance: { x: x + w / 2, y: y + h },
      });
    }
  }
  return stores;
}

function createZones(stores: Store[]): Zone[] {
  const centerZone: Zone = {
    id: 'zone-center',
    name: '中庭广场',
    polygon: rect(380, 220, 240, 160),
  };

  const corridorZones: Zone[] = [
    { id: 'zone-north', name: '北区走廊', polygon: rect(50, 20, MAP_W - 100, 50) },
    { id: 'zone-south', name: '南区走廊', polygon: rect(50, MAP_H - 70, MAP_W - 100, 50) },
    { id: 'zone-east', name: '东区走廊', polygon: rect(MAP_W - 70, 50, 50, MAP_H - 100) },
    { id: 'zone-west', name: '西区走廊', polygon: rect(20, 50, 50, MAP_H - 100) },
  ];

  const storeZones: Zone[] = stores.map((s) => ({
    id: `zone-${s.id}`,
    name: s.name,
    polygon: s.polygon,
  }));

  return [centerZone, ...corridorZones, ...storeZones];
}

function createExits(): ExitPoint[] {
  return [
    { id: 'exit-n', name: '北出口', position: { x: MAP_W / 2, y: 15 } },
    { id: 'exit-s', name: '南出口', position: { x: MAP_W / 2, y: MAP_H - 15 } },
    { id: 'exit-e', name: '东出口', position: { x: MAP_W - 15, y: MAP_H / 2 } },
    { id: 'exit-w', name: '西出口', position: { x: 15, y: MAP_H / 2 } },
  ];
}

export const FLOORS: Floor[] = ['B1', 'L1', 'L2', 'L3', 'L4'].map((id, idx) => {
  const stores = createStoresForFloor(id);
  return {
    id,
    name: id === 'B1' ? 'B1 地下层' : `${id} 层`,
    width: MAP_W,
    height: MAP_H,
    stores,
    zones: createZones(stores),
    exits: createExits(),
  };
});

export const FLOOR_IDS = FLOORS.map((f) => f.id);

export function getFloor(id: string): Floor | undefined {
  return FLOORS.find((f) => f.id === id);
}

export function getAllStores(): Store[] {
  return FLOORS.flatMap((f) => f.stores);
}

export function getStoreById(id: string): Store | undefined {
  return FLOORS.flatMap((f) => f.stores).find((s) => s.id === id);
}
