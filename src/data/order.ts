import type { Addon, Product } from "./menu";

export type CartItem = {
  cartItemId: string;
  product: Product;
  addons: Addon[];
  comboProducts?: Product[];
  quantity: number;
  observation?: string;
};

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export const ITEM_OBSERVATION_LIMIT = 300;

export function normalizeItemObservation(value: unknown): string {
  return typeof value === "string" ? value.trim().slice(0, ITEM_OBSERVATION_LIMIT) : "";
}

export function formatItemObservation(value: unknown): string {
  const observation = normalizeItemObservation(value);
  return observation ? "\n   Observação do item: " + observation.replace(/\s+/g, " ") : "";
}

export function buildCartItemId(productId: string, addons: Addon[], observation = ""): string {
  const addonIds = addons
    .map((addon) => addon.groupId + ":" + addon.id)
    .sort((a, b) => a.localeCompare(b));
  const base = productId + ":" + addonIds.join(",");
  const note = normalizeItemObservation(observation);
  return note ? base + ":note:" + JSON.stringify(note) : base;
}

export function getUnitPrice(item: Pick<CartItem, "product" | "addons" | "comboProducts">): number {
  if (item.comboProducts?.length) {
    return item.comboProducts.reduce((sum, product) => sum + product.price, 0);
  }
  return item.product.price + item.addons.reduce((sum, addon) => sum + addon.price, 0);
}

export function parseCurrencyInput(raw: string): number | null {
  const value = raw.trim().replace(/[^\d,.-]/g, "");
  if (!value || !/\d/.test(value)) return null;

  const lastComma = value.lastIndexOf(",");
  const lastDot = value.lastIndexOf(".");
  let normalized = value;

  if (lastComma >= 0 && lastDot >= 0) {
    const decimalSeparator = lastComma > lastDot ? "," : ".";
    const groupingSeparator = decimalSeparator === "," ? "." : ",";
    normalized = value.split(groupingSeparator).join("");
    normalized = normalized.replace(decimalSeparator, ".");
  } else if (lastComma >= 0 || lastDot >= 0) {
    const separator = lastComma >= 0 ? "," : ".";
    const position = value.lastIndexOf(separator);
    const decimalDigits = value.length - position - 1;
    normalized =
      decimalDigits === 3 ? value.split(separator).join("") : value.replace(separator, ".");
  }

  const parsed = Number(normalized);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function resolveSavedAddons(product: Product, savedAddons: unknown): Addon[] | null {
  if (!Array.isArray(savedAddons)) return null;

  const savedIds = savedAddons
    .map((addon) => (isRecord(addon) && typeof addon["id"] === "string" ? addon["id"] : null))
    .filter((id): id is string => id !== null);

  if (savedIds.length !== savedAddons.length || new Set(savedIds).size !== savedIds.length) {
    return null;
  }

  const selected = product.customizations.flatMap((group) =>
    group.options.filter((option) => option.available && savedIds.includes(option.id)),
  );

  if (selected.length !== savedIds.length) return null;

  for (const group of product.customizations) {
    const count = selected.filter((option) => option.groupId === group.id).length;
    if (count < group.min || count > group.max) return null;
  }

  return selected;
}

export function restoreCart(serialized: string | null, products: Product[]): CartItem[] {
  if (!serialized) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(serialized);
  } catch {
    return [];
  }

  if (!Array.isArray(parsed)) return [];

  const restored: CartItem[] = [];

  for (const savedItem of parsed) {
    if (!isRecord(savedItem)) continue;

    const quantity = savedItem["quantity"];
    if (!Number.isInteger(quantity) || (quantity as number) < 1 || (quantity as number) > 99) {
      continue;
    }

    const savedComboProducts = savedItem["comboProducts"];
    if (Array.isArray(savedComboProducts) && savedComboProducts.length > 0) {
      if (savedComboProducts.length !== 3) continue;

      const comboProducts = savedComboProducts.map((savedProduct) => {
        if (!isRecord(savedProduct) || typeof savedProduct["id"] !== "string") return undefined;
        return products.find((product) => product.id === savedProduct["id"] && product.available);
      });

      if (comboProducts.some((product) => !product)) continue;
      const validComboProducts = comboProducts as Product[];
      const cartItemId = "combo:" + validComboProducts.map((product) => product.id).join("+");
      const main = validComboProducts[0];

      if (!main) continue;

      const product: Product = {
        id: cartItemId,
        name: "Combo Soberano",
        description: validComboProducts.map((item) => item.name).join(" + "),
        price: validComboProducts.reduce((sum, item) => sum + item.price, 0),
        category: "Combos",
        image: main.image,
        available: true,
        customizations: [],
      };

      restored.push({
        cartItemId,
        product,
        addons: [],
        comboProducts: validComboProducts,
        quantity: quantity as number,
      });
      continue;
    }

    const savedProduct = savedItem["product"];
    if (!isRecord(savedProduct) || typeof savedProduct["id"] !== "string") continue;

    const savedProductId = savedProduct["id"];
    const product = products.find(
      (candidate) => candidate.id === savedProductId && candidate.available,
    );
    if (!product) continue;

    const addons = resolveSavedAddons(product, savedItem["addons"]);
    if (!addons) continue;

    const observation = normalizeItemObservation(savedItem["observation"]);
    restored.push({
      cartItemId: buildCartItemId(product.id, addons, observation),
      ...(observation ? { observation } : {}),
      product,
      addons,
      quantity: quantity as number,
    });
  }

  return restored.reduce<CartItem[]>((items, item) => {
    const existing = items.find((candidate) => candidate.cartItemId === item.cartItemId);
    if (existing) {
      existing.quantity = Math.min(99, existing.quantity + item.quantity);
      return items;
    }
    items.push(item);
    return items;
  }, []);
}
