export const REMESSA_CONFORME_LIMIT_USD = 50.0;
export const MAX_IDENTICAL_UNITS_PER_BOX = 3;

export type DropshipOrderItem = {
  sku: string;
  title: string;
  quantity: number;
  cogsUsd: number;
  /** `true` quando o item opera em dropshipping (sem estoque físico local). */
  isDropshipping: boolean;
};

export type SplitBoxItem = {
  sku: string;
  title: string;
  quantity: number;
  unitCogsUsd: number;
  subtotalCogsUsd: number;
};

export type SplitBox = {
  boxNumber: number;
  totalCogsUsd: number;
  items: SplitBoxItem[];
};

export type SplitFulfillmentPlan = {
  requiresSplit: boolean;
  totalDropshipCogsUsd: number;
  maxIdenticalSkuQuantity: number;
  boxes: SplitBox[];
  erpNote: string;
};

/**
 * Calcula a divisão mínima de pacotes (First-Fit Decreasing por COGS) mantendo:
 * 1) COGS total por caixa <= US$ 50,00 (salvo item unitário cujo COGS já exceda US$ 50, que vai isolado);
 * 2) Máximo de 3 unidades idênticas do mesmo SKU por caixa.
 */
export function calculateSplitFulfillment(
  items: readonly DropshipOrderItem[],
): SplitFulfillmentPlan {
  const dropshipItems = items.filter(
    (item) => item.isDropshipping && item.quantity > 0 && item.cogsUsd >= 0,
  );

  if (dropshipItems.length === 0) {
    return {
      requiresSplit: false,
      totalDropshipCogsUsd: 0,
      maxIdenticalSkuQuantity: 0,
      boxes: [],
      erpNote: "",
    };
  }

  const skuTotals = new Map<string, number>();
  let totalDropshipCogsUsd = 0;

  for (const item of dropshipItems) {
    totalDropshipCogsUsd += item.cogsUsd * item.quantity;
    skuTotals.set(item.sku, (skuTotals.get(item.sku) ?? 0) + item.quantity);
  }
  totalDropshipCogsUsd = roundUsd(totalDropshipCogsUsd);

  const maxIdenticalSkuQuantity = Math.max(0, ...Array.from(skuTotals.values()));
  const requiresSplit =
    totalDropshipCogsUsd > REMESSA_CONFORME_LIMIT_USD ||
    maxIdenticalSkuQuantity > MAX_IDENTICAL_UNITS_PER_BOX;

  if (!requiresSplit) {
    return {
      requiresSplit: false,
      totalDropshipCogsUsd,
      maxIdenticalSkuQuantity,
      boxes: [],
      erpNote: "",
    };
  }

  const units: Array<{ sku: string; title: string; cogsUsd: number }> = [];
  for (const item of dropshipItems) {
    for (let i = 0; i < item.quantity; i += 1) {
      units.push({ sku: item.sku, title: item.title, cogsUsd: roundUsd(item.cogsUsd) });
    }
  }
  units.sort((a, b) => b.cogsUsd - a.cogsUsd);

  type MutableBox = {
    totalCogsUsd: number;
    skuCounts: Map<string, number>;
    itemsBySku: Map<string, SplitBoxItem>;
  };

  const mutableBoxes: MutableBox[] = [];

  for (const unit of units) {
    let placed = false;

    for (const box of mutableBoxes) {
      const currentSkuQty = box.skuCounts.get(unit.sku) ?? 0;
      const nextCogs = roundUsd(box.totalCogsUsd + unit.cogsUsd);
      const fitsCogs = nextCogs <= REMESSA_CONFORME_LIMIT_USD;
      const fitsSkuQty = currentSkuQty + 1 <= MAX_IDENTICAL_UNITS_PER_BOX;

      if (fitsCogs && fitsSkuQty) {
        addUnitToBox(box, unit);
        placed = true;
        break;
      }
    }

    if (!placed) {
      const newBox: MutableBox = {
        totalCogsUsd: 0,
        skuCounts: new Map(),
        itemsBySku: new Map(),
      };
      addUnitToBox(newBox, unit);
      mutableBoxes.push(newBox);
    }
  }

  const boxes: SplitBox[] = mutableBoxes.map((box, index) => ({
    boxNumber: index + 1,
    totalCogsUsd: roundUsd(box.totalCogsUsd),
    items: Array.from(box.itemsBySku.values()).map((entry) => ({
      ...entry,
      subtotalCogsUsd: roundUsd(entry.subtotalCogsUsd),
    })),
  }));

  const erpNote = formatErpSplitNote(boxes, totalDropshipCogsUsd);

  return {
    requiresSplit: true,
    totalDropshipCogsUsd,
    maxIdenticalSkuQuantity,
    boxes,
    erpNote,
  };
}

function addUnitToBox(
  box: {
    totalCogsUsd: number;
    skuCounts: Map<string, number>;
    itemsBySku: Map<string, SplitBoxItem>;
  },
  unit: { sku: string; title: string; cogsUsd: number },
): void {
  box.totalCogsUsd = roundUsd(box.totalCogsUsd + unit.cogsUsd);
  box.skuCounts.set(unit.sku, (box.skuCounts.get(unit.sku) ?? 0) + 1);
  const existing = box.itemsBySku.get(unit.sku);
  if (existing) {
    existing.quantity += 1;
    existing.subtotalCogsUsd = roundUsd(existing.subtotalCogsUsd + unit.cogsUsd);
  } else {
    box.itemsBySku.set(unit.sku, {
      sku: unit.sku,
      title: unit.title,
      quantity: 1,
      unitCogsUsd: unit.cogsUsd,
      subtotalCogsUsd: unit.cogsUsd,
    });
  }
}

function formatErpSplitNote(boxes: readonly SplitBox[], totalUsd: number): string {
  const header = `[SPLIT FULFILLMENT - REMESSA CONFORME] Total COGS: US$ ${totalUsd.toFixed(2)} | Pacotes: ${boxes.length}`;
  const lines = boxes.map((box) => {
    const itemsSummary = box.items
      .map(
        (item) =>
          `${item.quantity}x ${item.sku} (${item.title}) [US$ ${item.subtotalCogsUsd.toFixed(2)}]`,
      )
      .join(" + ");
    return `Caixa ${box.boxNumber}/${boxes.length} (COGS US$ ${box.totalCogsUsd.toFixed(2)}): ${itemsSummary}`;
  });
  return [header, ...lines].join("\n");
}

function roundUsd(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
