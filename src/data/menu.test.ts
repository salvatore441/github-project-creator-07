import { afterEach, describe, expect, it, vi } from "vitest";
import { loadMenu } from "./menu";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("loadMenu", () => {
  it("normalizes category labels and maps local image paths", async () => {
    const payload = {
      categorias: [
        {
          titulo: "  soberano   burguer ",
          ordem: 1,
          produtos: [
            {
              id: "burger-1",
              titulo: " X Soberano ",
              descricao: null,
              preco: 30,
              imagem_local: "exportacao_cardapio/imagens/x-soberano.jpg",
              disponivel: true,
              personalizacoes: [],
            },
          ],
        },
      ],
    };

    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => payload }));

    const menu = await loadMenu();

    expect(fetch).toHaveBeenCalledWith("/exportacao_cardapio/cardapio-site.json");
    expect(menu.categories).toEqual(["Soberano burguer"]);
    expect(menu.products[0]).toMatchObject({
      id: "burger-1",
      name: "X Soberano",
      category: "Soberano burguer",
      image: "/exportacao_cardapio/imagens/x-soberano.jpg",
      price: 30,
    });
  });

  it("uses a safe fallback for missing or unsafe image paths", async () => {
    const payload = {
      categorias: [
        {
          titulo: "Bebidas",
          produtos: [
            { id: "water", titulo: "Água", preco: 5, imagem_local: "../private/file.jpg" },
            { id: "juice", titulo: "Suco", preco: 7, imagem_local: null },
          ],
        },
      ],
    };

    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => payload }));

    const menu = await loadMenu();

    expect(menu.products.map((product) => product.image)).toEqual([
      "/soberano-placeholder.svg",
      "/soberano-placeholder.svg",
    ]);
  });

  it("rejects malformed menu data instead of silently assigning zero prices", async () => {
    const payload = {
      categorias: [
        {
          titulo: "Bebidas",
          produtos: [{ id: "water", titulo: "Água", preco: "inválido" }],
        },
      ],
    };

    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => payload }));

    await expect(loadMenu()).rejects.toThrow(/preço inválido/i);
  });

  it("rejects duplicate product ids", async () => {
    const product = { id: "same", titulo: "Produto", preco: 5 };
    const payload = {
      categorias: [
        { titulo: "Categoria A", produtos: [product] },
        { titulo: "Categoria B", produtos: [product] },
      ],
    };

    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => payload }));

    await expect(loadMenu()).rejects.toThrow(/identificador de produto duplicado/i);
  });
});
