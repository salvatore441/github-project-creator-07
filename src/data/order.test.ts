import { describe, expect, it } from "vitest";
import type { Product } from "./menu";
import {
  buildCartItemId,
  formatItemObservation,
  getUnitPrice,
  normalizeItemObservation,
  parseCurrencyInput,
  restoreCart,
} from "./order";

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

  it("restores current customization labels and prices instead of stale saved values", () => {
    const current = product({
      customizations: [
        {
          id: "flavor-group",
          name: "Sabores",
          min: 1,
          max: 1,
          options: [
            {
              id: "cola",
              name: "Coca-Cola",
              description: "",
              price: 2,
              available: true,
              groupId: "flavor-group",
              groupName: "Sabores",
            },
          ],
        },
      ],
    });
    const saved = JSON.stringify([
      {
        product: { id: "burger-1" },
        addons: [
          {
            id: "cola",
            name: "Nome antigo",
            price: 0,
            groupId: "flavor-group",
            groupName: "Grupo antigo",
          },
        ],
        quantity: 1,
      },
    ]);

    const cart = restoreCart(saved, [current]);

    expect(cart).toHaveLength(1);
    expect(cart[0]?.addons[0]).toMatchObject({
      name: "Coca-Cola",
      price: 2,
      groupName: "Sabores",
    });
    expect(getUnitPrice(cart[0]!)).toBe(32);
  });

  it("drops restored products when required customization choices are missing", () => {
    const current = product({
      customizations: [
        {
          id: "required-group",
          name: "Escolha",
          min: 1,
          max: 1,
          options: [
            {
              id: "required-option",
              name: "Opção",
              description: "",
              price: 0,
              available: true,
              groupId: "required-group",
              groupName: "Escolha",
            },
          ],
        },
      ],
    });
    const saved = JSON.stringify([{ product: { id: "burger-1" }, addons: [], quantity: 1 }]);

    expect(restoreCart(saved, [current])).toEqual([]);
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

describe("item observations", () => {
  it("keeps the existing id for blank notes and separates different preparation requests", () => {
    expect(buildCartItemId("burger-1", [], "  ")).toBe(buildCartItemId("burger-1", []));
    expect(buildCartItemId("burger-1", [], " sem cebola ")).toBe(
      buildCartItemId("burger-1", [], "sem cebola"),
    );
    expect(buildCartItemId("burger-1", [], "sem cebola")).not.toBe(
      buildCartItemId("burger-1", [], "sem tomate"),
    );
  });

  it("restores distinct notes and combines only identical items", () => {
    const current = product();
    const saved = JSON.stringify([
      { product: { id: current.id }, addons: [], quantity: 1, observation: "sem cebola" },
      { product: { id: current.id }, addons: [], quantity: 1, observation: "sem tomate" },
      { product: { id: current.id }, addons: [], quantity: 2, observation: " sem cebola " },
      { product: { id: current.id }, addons: [], quantity: 1 },
    ]);
    const cart = restoreCart(saved, [current]);
    expect(cart).toHaveLength(3);
    expect(cart.find((item) => item.observation === "sem cebola")?.quantity).toBe(3);
    expect(cart.find((item) => item.observation === "sem tomate")?.quantity).toBe(1);
    expect(cart.find((item) => !item.observation)?.quantity).toBe(1);
  });

  it("limits notes and formats a single preparation instruction for WhatsApp", () => {
    expect(normalizeItemObservation("x".repeat(400))).toHaveLength(300);
    expect(normalizeItemObservation({})).toBe("");
    expect(formatItemObservation(" sem cebola\n molho à parte ")).toBe(
      "\n   Observação do item: sem cebola molho à parte",
    );
    expect(formatItemObservation(undefined)).toBe("");
  });
});
