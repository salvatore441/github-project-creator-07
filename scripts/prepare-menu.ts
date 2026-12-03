import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

type ExportOption = {
  id: string;
  titulo: string;
  descricao?: string | null;
  preco: number;
  disponivel?: boolean;
};

type ExportGroup = {
  id: string;
  titulo: string;
  minimo?: number;
  maximo?: number;
  opcoes: ExportOption[];
};

type ExportProduct = {
  id: string;
  titulo: string;
  descricao?: string | null;
  preco: number;
  imagem_local?: string | null;
  disponivel?: boolean;
  promocao?: boolean;
  personalizacoes?: ExportGroup[];
};

type ExportMenu = {
  categorias: {
    titulo: string;
    ordem?: number;
    produtos: ExportProduct[];
  }[];
};

const sourcePath = resolve("public/exportacao_cardapio/cardapio.json");
const outputPath = resolve("public/exportacao_cardapio/cardapio-site.json");

const sourceContent = await readFile(sourcePath, "utf8");
const source = JSON.parse(sourceContent) as ExportMenu;
if (!Array.isArray(source.categorias)) {
  throw new Error("O arquivo original do cardápio não contém uma lista de categorias.");
}

const optimized = {
  categorias: source.categorias.map((category) => ({
    titulo: category.titulo,
    ordem: category.ordem,
    produtos: category.produtos.map((product) => ({
      id: product.id,
      titulo: product.titulo,
      descricao: product.descricao ?? null,
      preco: product.preco,
      imagem_local: product.imagem_local ?? null,
      disponivel: product.disponivel !== false,
      promocao: product.promocao === true,
      personalizacoes: (product.personalizacoes ?? []).map((group) => ({
        id: group.id,
        titulo: group.titulo,
        minimo: group.minimo ?? 0,
        maximo: group.maximo ?? group.opcoes.length,
        opcoes: group.opcoes.map((option) => ({
          id: option.id,
          titulo: option.titulo,
          descricao: option.descricao ?? null,
          preco: option.preco,
          disponivel: option.disponivel !== false,
        })),
      })),
    })),
  })),
};

const output = JSON.stringify(optimized) + "\n";
await writeFile(outputPath, output, "utf8");

const outputBytes = new TextEncoder().encode(output).length;
const sourceBytes = new TextEncoder().encode(sourceContent).length;

console.log(
  "Cardápio otimizado: " +
    outputBytes +
    " bytes (origem: " +
    sourceBytes +
    " bytes).",
);
