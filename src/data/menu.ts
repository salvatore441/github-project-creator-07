export type CustomizationOption = {
  id: string;
  name: string;
  description: string;
  price: number;
  available: boolean;
  groupId: string;
  groupName: string;
};

export type CustomizationGroup = {
  id: string;
  name: string;
  min: number;
  max: number;
  options: CustomizationOption[];
};

export type Addon = CustomizationOption;

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  available: boolean;
  customizations: CustomizationGroup[];
  tag?: string;
};

export const MIN_ORDER_VALUE = 15;

type RawOption = {
  id: string;
  titulo: string;
  descricao?: string | null;
  preco: number;
  disponivel?: boolean;
};

type RawGroup = {
  id: string;
  titulo: string;
  minimo?: number;
  maximo?: number;
  opcoes: RawOption[];
};

type RawProduct = {
  id: string;
  titulo: string;
  descricao?: string | null;
  preco: number;
  imagem_local?: string | null;
  disponivel?: boolean;
  promocao?: boolean;
  personalizacoes?: RawGroup[];
};

type RawMenu = {
  categorias: {
    titulo: string;
    ordem?: number;
    produtos: RawProduct[];
  }[];
};

const FALLBACK_IMAGE = "/soberano-placeholder.svg";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeCategoryTitle(value: string): string {
  const normalized = value.trim().replace(/\s+/g, " ");
  return normalized ? normalized[0]!.toLocaleUpperCase("pt-BR") + normalized.slice(1) : "";
}

function resolveImagePath(value?: string | null): string {
  if (!value) return FALLBACK_IMAGE;

  const normalized = value.replace(/\\/g, "/").replace(/^\/+/, "");
  if (
    !normalized.startsWith("exportacao_cardapio/imagens/") ||
    normalized.split("/").includes("..")
  ) {
    return FALLBACK_IMAGE;
  }

  return "/" + normalized;
}

function assertMenuPayload(value: unknown): asserts value is RawMenu {
  if (!isRecord(value) || !Array.isArray(value["categorias"]) || value["categorias"].length === 0) {
    throw new Error("O cardápio está em um formato inválido: categorias não encontradas.");
  }

  const productIds = new Set<string>();

  for (const category of value["categorias"]) {
    if (
      !isRecord(category) ||
      typeof category["titulo"] !== "string" ||
      !category["titulo"].trim() ||
      (category["ordem"] !== undefined && typeof category["ordem"] !== "number") ||
      !Array.isArray(category["produtos"])
    ) {
      throw new Error("O cardápio contém uma categoria inválida.");
    }

    for (const product of category["produtos"]) {
      if (
        !isRecord(product) ||
        typeof product["id"] !== "string" ||
        !product["id"].trim() ||
        typeof product["titulo"] !== "string" ||
        !product["titulo"].trim() ||
        typeof product["preco"] !== "number" ||
        !Number.isFinite(product["preco"]) ||
        product["preco"] < 0 ||
        (product["descricao"] !== undefined &&
          product["descricao"] !== null &&
          typeof product["descricao"] !== "string") ||
        (product["imagem_local"] !== undefined &&
          product["imagem_local"] !== null &&
          typeof product["imagem_local"] !== "string") ||
        (product["disponivel"] !== undefined && typeof product["disponivel"] !== "boolean") ||
        (product["promocao"] !== undefined && typeof product["promocao"] !== "boolean")
      ) {
        throw new Error("O cardápio contém um produto com identificação, nome ou preço inválido.");
      }

      if (productIds.has(product["id"])) {
        throw new Error(
          "O cardápio contém um identificador de produto duplicado: " + product["id"] + ".",
        );
      }
      productIds.add(product["id"]);

      if (product["personalizacoes"] !== undefined && !Array.isArray(product["personalizacoes"])) {
        throw new Error(
          "As personalizações de " + product["titulo"] + " estão em formato inválido.",
        );
      }

      for (const group of product["personalizacoes"] ?? []) {
        if (
          !isRecord(group) ||
          typeof group["id"] !== "string" ||
          typeof group["titulo"] !== "string" ||
          (group["minimo"] !== undefined && typeof group["minimo"] !== "number") ||
          (group["maximo"] !== undefined && typeof group["maximo"] !== "number") ||
          !Array.isArray(group["opcoes"])
        ) {
          throw new Error("Um grupo de personalização de " + product["titulo"] + " está inválido.");
        }

        const min = Number(group["minimo"] ?? 0);
        const max = Number(group["maximo"] ?? group["opcoes"].length);

        if (!Number.isInteger(min) || !Number.isInteger(max) || min < 0 || max < min) {
          throw new Error("Os limites do grupo " + group["titulo"] + " estão inválidos.");
        }

        for (const option of group["opcoes"]) {
          if (
            !isRecord(option) ||
            typeof option["id"] !== "string" ||
            typeof option["titulo"] !== "string" ||
            typeof option["preco"] !== "number" ||
            !Number.isFinite(option["preco"]) ||
            option["preco"] < 0 ||
            (option["descricao"] !== undefined &&
              option["descricao"] !== null &&
              typeof option["descricao"] !== "string") ||
            (option["disponivel"] !== undefined && typeof option["disponivel"] !== "boolean")
          ) {
            throw new Error("Uma opção do grupo " + group["titulo"] + " está inválida.");
          }
        }
      }
    }
  }
}

export async function loadMenu(): Promise<{ categories: string[]; products: Product[] }> {
  const response = await fetch("/exportacao_cardapio/cardapio-site.json");
  if (!response.ok) {
    throw new Error("Não foi possível carregar o cardápio. Verifique o arquivo cardapio.json.");
  }

  const payload: unknown = await response.json();
  assertMenuPayload(payload);
  const data = payload;

  const categories = [
    ...new Set(
      [...data.categorias]
        .sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0))
        .map((category) => normalizeCategoryTitle(category.titulo))
        .filter(Boolean),
    ),
  ];

  const products = data.categorias.flatMap((category) =>
    category.produtos.map((item): Product => ({
      id: item.id,
      name: item.titulo.trim(),
      description: item.descricao?.trim() ?? "",
      price: Number(item.preco),
      category: normalizeCategoryTitle(category.titulo),
      image: resolveImagePath(item.imagem_local),
      available: item.disponivel !== false,
      customizations: (item.personalizacoes ?? []).map((group) => ({
        id: group.id,
        name: group.titulo.trim(),
        min: group.minimo ?? 0,
        max: group.maximo ?? group.opcoes.length,
        options: group.opcoes.map((option) => ({
          id: option.id,
          name: option.titulo.trim(),
          description: option.descricao?.trim() ?? "",
          price: Number(option.preco),
          available: option.disponivel !== false,
          groupId: group.id,
          groupName: group.titulo.trim(),
        })),
      })),
      ...(item.promocao ? { tag: "Promoção" } : {}),
    })),
  );

  return { categories, products };
}
