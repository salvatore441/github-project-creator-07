import { describe, expect, it } from "vitest";
import type { Product } from "./menu";
import { buildCartItemId, getUnitPrice, parseCurrencyInput, restoreCart } from "./order";

const product = (overrides: Partial<Product> = {}): Product => ({
  id: "burger-1",
  name: "X Soberano",
  description: "",
  price: 30,
  category: "Soberano burguer",
  image: "/burger.jpg",
  available: true,
  customizations: [],
  ...overrides,
});

describe("order helpers", () => {
  it("creates stable cart ids without losing customization group identity", () => {
    const addons = [
      {
        id: "option-b",
        groupId: "group-b",
        groupName: "Grupo B",
        name: "B",
        description: "",
        price: 2,
        available: true,
      },
      {
        id: "option-a",
        groupId: "group-a",
        groupName: "Grupo A",
        name: "A",
        description: "",
        price: 1,
        available: true,
      },
    ];

    expect(buildCartItemId("burger-1", addons)).toBe(
      buildCartItemId("burger-1", [...addons].reverse()),
    );
    expect(buildCartItemId("burger-1", addons)).not.toBe(
      buildCartItemId("burger-1", [{ ...addons[0]!, groupId: "another-group" }, addons[1]!]),
    );
  });

  it("calculates regular and combo prices from current products", () => {
    const main = product({ price: 30 });
    const side = product({ id: "side-1", price: 12 });
    const drink = product({ id: "drink-1", price: 7 });

    const addon = {
      id: "a",
      groupId: "g",
      groupName: "G",
      name: "A",
      description: "",
      price: 3,
      available: true,
    };

    expect(getUnitPrice({ product: main, addons: [addon] })).toBe(33);
    expect(getUnitPrice({ product: main, addons: [], comboProducts: [main, side, drink] })).toBe(
      49,
    );
  });

  it.each([
    { input: "50", expected: 50 },
    { input: "50,00", expected: 50 },
    { input: "50.00", expected: 50 },
    { input: "1.250,00", expected: 1250 },
    { input: "1,250.00", expected: 1250 },
    { input: "1.250", expected: 1250 },
  ])("parses the currency input $input", ({ input, expected }) => {
    expect(parseCurrencyInput(input)).toBe(expected);
  });

  it("rejects empty or malformed currency values", () => {
    expect(parseCurrencyInput("")).toBeNull();
    expect(parseCurrencyInput("abc")).toBeNull();
    expect(parseCurrencyInput("-10")).toBeNull();
  });

  it("restores only available current products and refreshes their prices", () => {
    const current = product({ price: 35 });
    const unavailable = product({ id: "unavailable", available: false });
    const saved = JSON.stringify([
      { product: { id: "burger-1", price: 20 }, addons: [], quantity: 2 },
      { product: { id: "unavailable" }, addons: [], quantity: 1 },
      { product: { id: "missing" }, addons: [], quantity: 1 },
      { product: { id: "burger-1" }, addons: [], quantity: 0 },
    ]);

    const cart = restoreCart(saved, [current, unavailable]);

    expect(cart).toHaveLength(1);
    expect(cart[0]?.product.price).toBe(35);
    expect(cart[0]?.quantity).toBe(2);
    expect(getUnitPrice(cart[0]!)).toBe(35);
  });

  it("recalculates combo prices using current catalog values", () => {
    const main = product({ price: 35 });
    const side = product({ id: "side-1", price: 14 });
    const drink = product({ id: "drink-1", price: 8 });
    const saved = JSON.stringify([
      {
        product: { id: "combo:burger-1+side-1+drink-1" },
        comboProducts: [{ id: "burger-1" }, { id: "side-1" }, { id: "drink-1" }],
        addons: [],
        quantity: 1,
      },
    ]);

    const cart = restoreCart(saved, [main, side, drink]);

    expect(cart).toHaveLength(1);
    expect(getUnitPrice(cart[0]!)).toBe(57);
  });
});
