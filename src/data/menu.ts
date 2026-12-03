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

const FALLBACK_IMAGES: Record<string, string> = {
  burger: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900&q=85",
  hotdog: "https://images.unsplash.com/photo-1619740455993-9e612b1af08a?w=900&q=85",
  pastel: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=900&q=85",
  fries: "https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?w=900&q=85",
  drink: "https://images.unsplash.com/photo-1581636625402-29b2a704ef13?w=900&q=85",
  dessert: "https://images.unsplash.com/photo-1551024506-0lye9b2b4c3e?w=900&q=85",
  default: "https://images.unsplash.com/photo-1544025162-d76694265947?w=900&q=85",
};

function fallbackImageFor(category: string, productName: string) {
  const value = `${category} ${productName}`.toLocaleLowerCase("pt-BR");
  if (value.includes("burguer") || value.includes("frango") || value.includes("sandu"))
    return FALLBACK_IMAGES.burger;
  if (value.includes("hot dog") || value.includes("dog")) return FALLBACK_IMAGES.hotdog;
  if (value.includes("pastel")) return FALLBACK_IMAGES.pastel;
  if (value.includes("batata") || value.includes("porção") || value.includes("salgado"))
    return FALLBACK_IMAGES.fries;
  if (
    value.includes("bebida") ||
    value.includes("refrigerante") ||
    value.includes("suco") ||
    value.includes("cerveja") ||
    value.includes("energético")
  )
    return FALLBACK_IMAGES.drink;
  if (value.includes("açai") || value.includes("chocolate") || value.includes("bala"))
    return FALLBACK_IMAGES.dessert;
  return FALLBACK_IMAGES.default;
}

export async function loadMenu(): Promise<{ categories: string[]; products: Product[] }> {
  const response = await fetch("/exportacao_cardapio/cardapio.json");
  if (!response.ok) {
    throw new Error("Não foi possível carregar o cardápio. Verifique o arquivo cardapio.json.");
  }

  const data = (await response.json()) as RawMenu;
  const categories = [...data.categorias]
    .sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0))
    .map((category) => category.titulo.trim());

  const products = data.categorias.flatMap((category) =>
    category.produtos.map((item): Product => ({
      id: item.id,
      name: item.titulo,
      description: item.descricao ?? "",
      price: Number(item.preco) || 0,
      category: category.titulo.trim(),
      image: item.imagem_local
        ? `/${item.imagem_local.split("/").filter(Boolean).join("/")}`
        : fallbackImageFor(category.titulo, item.titulo),
      available: item.disponivel !== false,
      customizations: (item.personalizacoes ?? []).map((group) => ({
        id: group.id,
        name: group.titulo,
        min: group.minimo ?? 0,
        max: group.maximo ?? group.opcoes.length,
        options: group.opcoes.map((option) => ({
          id: option.id,
          name: option.titulo,
          description: option.descricao ?? "",
          price: Number(option.preco) || 0,
          available: option.disponivel !== false,
          groupId: group.id,
          groupName: group.titulo,
        })),
      })),
      tag: item.promocao ? "Promoção" : undefined,
    })),
  );

  return { categories, products };
}
