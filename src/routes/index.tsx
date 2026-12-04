import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Trash2,
  ArrowUpRight,
  Check,
  Clock3,
  Crown,
  Instagram,
  MapPin,
  Menu,
  Minus,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { loadMenu, MIN_ORDER_VALUE, type Addon, type Product } from "@/data/menu";
import {
  buildCartItemId,
  formatItemObservation,
  ITEM_OBSERVATION_LIMIT,
  normalizeItemObservation,
  getUnitPrice,
  parseCurrencyInput,
  restoreCart,
  type CartItem,
} from "@/data/order";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Soberano Sandwiches — O melhor de Mogi" },
      {
        name: "description",
        content:
          "Soberano Sandwiches. Hot dogs, hambúrgueres artesanais, pastéis, porções e bebidas " +
          "em Mogi das Cruzes. Peça pelo WhatsApp.",
      },
      { property: "og:title", content: "Soberano Sandwiches — O melhor de Mogi" },
      { property: "og:description", content: "A experiência completa em cada mordida." },
    ],
  }),
  component: HomePage,
});

const money = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const whatsapp = "5511974236649";
const HERO_IMAGE = "/exportacao_cardapio/imagens/super-salada-soberano.webp";
const HERO_NAME = "Super Salada Soberano";
const normalizeSearch = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .trim();
const matchesSearch = (product: Product, query: string) => {
  const text = normalizeSearch([product.name, product.description, product.category].join(" "));
  return normalizeSearch(query)
    .split(/\s+/)
    .every((word) => {
      if (/^(barato|barata|economico|economica)$/.test(word)) return product.price <= 30;
      if (/^(grande|reforcado|reforcada)$/.test(word))
        return /duplo|super|dogao|top|triplo|grande/.test(text);
      return text.includes(word);
    });
};
function productBadge(product: Product): string | undefined {
  if (product.tag) return product.tag;
  const name = normalizeSearch(product.name);
  if (/crocante/.test(name)) return "Crocante";
  if (/cremoso|cremosa/.test(name)) return "Cremoso";
  if (/duplo|super|dogao|triplo/.test(name)) return "Grande fome";
  if (/soberano especiais/i.test(product.category)) return "Especial da casa";
  return undefined;
}

const comboMainCategoryPattern =
  /soberano burguer|soberano frango|soberano especiais|burguer\/ frango duplos|hot dogs e porções/i;

function HomePage() {
  const [category, setCategory] = useState("Todos");
  const [search, setSearch] = useState("");
  const [hungerPreference, setHungerPreference] = useState("todos");
  const [hungerSize, setHungerSize] = useState("todos");
  const [hungerIngredient, setHungerIngredient] = useState("");
  const [hungerBudget, setHungerBudget] = useState("todos");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuError, setMenuError] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartHydrated, setCartHydrated] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<"cart" | "details">("cart");
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const cartDialogRef = useRef<HTMLElement>(null);
  const featuredTrackRef = useRef<HTMLDivElement>(null);
  const hungerTrackRef = useRef<HTMLDivElement>(null);
  const modalTriggerRef = useRef<HTMLElement | null>(null);
  const checkoutHeadingRef = useRef<HTMLHeadingElement>(null);
  const cartHeadingRef = useRef<HTMLHeadingElement>(null);

  function closeCart() {
    setCartOpen(false);
    setCheckoutStep("cart");
    setMobileSummaryOpen(false);
    setCheckoutError("");
  }
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notes, setNotes] = useState("");
  const [customizingProduct, setCustomizingProduct] = useState<Product | null>(null);
  const [selectedAddons, setSelectedAddons] = useState<Addon[]>([]);
  const [itemObservation, setItemObservation] = useState("");
  const [selectedComplements, setSelectedComplements] = useState<string[]>([]);
  const [addedMessage, setAddedMessage] = useState("");
  const [detailImageWidth, setDetailImageWidth] = useState(0);
  const [customizationError, setCustomizationError] = useState("");
  const [comboMainId, setComboMainId] = useState("");
  const [comboSideId, setComboSideId] = useState("");
  const [comboDrinkId, setComboDrinkId] = useState("");
  const [fulfillment, setFulfillment] = useState<"delivery" | "pickup">("delivery");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryNumber, setDeliveryNumber] = useState("");
  const [deliveryNeighborhood, setDeliveryNeighborhood] = useState("");
  const [deliveryComplement, setDeliveryComplement] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"Pix" | "Dinheiro" | "Cartão">("Pix");
  const [changeFor, setChangeFor] = useState("");
  const [checkoutError, setCheckoutError] = useState("");
  const [featuredPaused, setFeaturedPaused] = useState(false);
  const [featuredAutoplay, setFeaturedAutoplay] = useState(true);
  const [featuredIndex, setFeaturedIndex] = useState(0);

  useEffect(() => {
    if (!addedMessage) return;
    const timer = window.setTimeout(() => setAddedMessage(""), 3000);
    return () => window.clearTimeout(timer);
  }, [addedMessage]);

  useEffect(() => {
    hungerTrackRef.current?.scrollTo({ left: 0, behavior: "instant" });
  }, [hungerPreference, hungerSize, hungerIngredient, hungerBudget]);

  useEffect(() => {
    if (!cartOpen && !customizingProduct) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (customizingProduct) {
          setCustomizingProduct(null);
        } else {
          setCartOpen(false);
          setCheckoutStep("cart");
          setMobileSummaryOpen(false);
          setCheckoutError("");
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [cartOpen, customizingProduct]);

  const anyDialogOpen = cartOpen || Boolean(customizingProduct);

  useEffect(() => {
    if (!anyDialogOpen) return;
    const active = document.activeElement;
    modalTriggerRef.current = active instanceof HTMLElement ? active : null;
    return () => {
      const trigger = modalTriggerRef.current;
      if (trigger?.isConnected) trigger.focus();
    };
  }, [anyDialogOpen]);

  useEffect(() => {
    if (!cartOpen && !customizingProduct) return;
    const dialog = customizingProduct
      ? document.querySelector<HTMLElement>(".addon-modal")
      : cartDialogRef.current;
    if (!dialog) return;
    if (customizingProduct) dialog.querySelector<HTMLElement>(".close-drawer")?.focus();
    else if (checkoutStep === "details") checkoutHeadingRef.current?.focus();
    else cartHeadingRef.current?.focus();

    function trapFocus(event: KeyboardEvent) {
      if (event.key !== "Tab" || !dialog) return;
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]',
        ),
      ).filter((element) => element.getClientRects().length > 0 && !element.closest("[inert]"));
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      const active = document.activeElement;
      if (
        !dialog.contains(active) ||
        (event.shiftKey && (active === first || !focusable.includes(active as HTMLElement)))
      ) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", trapFocus);
    return () => document.removeEventListener("keydown", trapFocus);
  }, [cartOpen, customizingProduct, checkoutStep]);

  useEffect(() => {
    if (!cartHydrated) return;
    try {
      window.localStorage.setItem("soberano-cart-v1", JSON.stringify(cart));
    } catch {
      // A sacola continua funcional mesmo se o navegador bloquear o armazenamento.
    }
  }, [cart, cartHydrated]);

  const scrollFeatured = useCallback((direction: -1 | 1) => {
    const track = featuredTrackRef.current;
    if (!track) return;
    const cards = track.querySelectorAll<HTMLElement>(".featured-card");
    const firstCard = cards[0];
    if (!firstCard) return;
    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;
    const step = firstCard.offsetWidth + gap;
    if (step <= 0) return;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    if (maxScroll <= 0) return;
    const current = Math.max(0, Math.min(maxScroll, track.scrollLeft));
    const next =
      direction === 1
        ? current >= maxScroll - 1
          ? 0
          : Math.min(maxScroll, (Math.floor(current / step + 0.01) + 1) * step)
        : current <= 1
          ? maxScroll
          : Math.max(0, (Math.ceil(current / step - 0.01) - 1) * step);
    track.scrollTo({
      left: next,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }, []);

  useEffect(() => {
    if (
      !featuredAutoplay ||
      featuredPaused ||
      cartOpen ||
      customizingProduct ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const timer = window.setInterval(() => {
      if (!document.hidden) scrollFeatured(1);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [featuredAutoplay, featuredPaused, cartOpen, customizingProduct, scrollFeatured]);

  useEffect(() => {
    let active = true;
    loadMenu()
      .then((menu) => {
        if (!active) return;
        setCategories(menu.categories);
        setProducts(menu.products);
        try {
          setCart(restoreCart(window.localStorage.getItem("soberano-cart-v1"), menu.products));
        } catch {
          setCart([]);
        }
        setCartHydrated(true);
        setMenuError("");
      })
      .catch((error: unknown) => {
        if (!active) return;
        setMenuError(error instanceof Error ? error.message : "Erro ao carregar o cardápio.");
      })
      .finally(() => {
        if (active) setMenuLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const visibleProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory = category === "Todos" || product.category === category;
      return matchesCategory && matchesSearch(product, search);
    });
  }, [category, search, products]);

  useEffect(() => {
    if (cart.length === 0 && checkoutStep === "details") {
      setCheckoutStep("cart");
      setMobileSummaryOpen(false);
      setCheckoutError("");
    }
  }, [cart.length, checkoutStep]);

  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + getUnitPrice(item) * item.quantity, 0);
  const belowMinOrder = total < MIN_ORDER_VALUE;
  const availableProducts = products.filter((product) => product.available);
  const comboMains = availableProducts
    .filter((product) => comboMainCategoryPattern.test(product.category))
    .filter((product) => !/porção|porçao|batata|cebola empanada/i.test(product.name));
  const comboSides = availableProducts.filter((product) =>
    /porção|porçao|batata frita|cebola empanada/i.test(product.name),
  );
  const comboDrinks = availableProducts.filter((product) =>
    /refrigerantes e sucos/i.test(product.category),
  );
  const featuredProducts = availableProducts
    .filter(
      (product) =>
        /soberano especiais/i.test(product.category) ||
        /top soberano burguer duplo especial/i.test(product.name),
    )
    .slice(0, 9);
  const selectedComboProducts = [
    comboMains.find((product) => product.id === comboMainId),
    comboSides.find((product) => product.id === comboSideId),
    comboDrinks.find((product) => product.id === comboDrinkId),
  ].filter((product): product is Product => Boolean(product));
  const comboTotal = selectedComboProducts.reduce((sum, product) => sum + product.price, 0);
  const searchSuggestions = search.trim()
    ? availableProducts
        .filter((product) => matchesSearch(product, search))
        .sort(
          (a, b) =>
            Number(normalizeSearch(b.name).includes(normalizeSearch(search))) -
            Number(normalizeSearch(a.name).includes(normalizeSearch(search))),
        )
        .slice(0, 5)
    : [];
  const recommendations = [
    ...comboMains,
    ...availableProducts.filter((product) => /past[eé]is|salgados/i.test(product.category)),
  ]
    .filter((product) => {
      const text = normalizeSearch(product.name);
      const cat = normalizeSearch(product.category);
      const typeMatches =
        hungerPreference === "todos" ||
        (hungerPreference === "burguer" && /burguer|especiais/.test(cat) && !/frango/.test(text)) ||
        (hungerPreference === "frango" && (/frango/.test(text) || /^soberano frango$/.test(cat))) ||
        (hungerPreference === "dog" && /hot dogs/.test(cat)) ||
        (hungerPreference === "pastel" && /pasteis|salgados/.test(cat));
      const big = /duplo|super|dogao|top|triplo/.test(text);
      return (
        typeMatches &&
        (hungerSize === "todos" || (hungerSize === "grande" ? big : !big)) &&
        matchesSearch(product, hungerIngredient) &&
        (hungerBudget === "todos" || product.price <= Number(hungerBudget))
      );
    })
    .sort((a, b) => (hungerSize === "grande" ? b.price - a.price : a.price - b.price));
  const cartProducts = cart.flatMap((item) => item.comboProducts ?? [item.product]);
  const cartProductIds = new Set(cartProducts.map((product) => product.id));
  const hasMain = cartProducts.some((product) => comboMains.some((main) => main.id === product.id));
  const hasSide = cartProducts.some((product) => comboSides.some((side) => side.id === product.id));
  const hasDrink = cartProducts.some((product) =>
    comboDrinks.some((drink) => drink.id === product.id),
  );
  const missing = (items: Product[]) => items.filter((product) => !cartProductIds.has(product.id));
  const extraProducts = availableProducts.filter(
    (product) => normalizeSearch(product.category) === "adicionais",
  );
  const cartSuggestions = cart.length
    ? [
        ...(!hasMain ? missing(comboMains).slice(0, 1) : []),
        ...(!hasSide ? missing(comboSides).slice(0, 1) : []),
        ...(!hasDrink ? missing(comboDrinks).slice(0, 1) : []),
      ]
    : [];
  if (hasMain && cartSuggestions.length < 3) {
    const extras = missing(extraProducts).filter(
      (product) => !cartSuggestions.some((item) => item.id === product.id),
    );
    cartSuggestions.push(...extras.slice(0, 3 - cartSuggestions.length));
  }
  const heroProduct = products.find(
    (product) => normalizeSearch(product.name) === "super salada soberano",
  );
  const modalComplements =
    customizingProduct && comboMains.some((product) => product.id === customizingProduct.id)
      ? [
          comboSides.find((product) => !product.customizations.length),
          comboDrinks.find((product) => !product.customizations.length),
          extraProducts.find((product) => !product.customizations.length),
        ].filter((product): product is Product => Boolean(product))
      : [];
  const chosenComplements = modalComplements.filter((product) =>
    selectedComplements.includes(product.id),
  );
  const complementsTotal = chosenComplements.reduce((sum, product) => sum + product.price, 0);

  function scrollHunger(direction: -1 | 1) {
    const track = hungerTrackRef.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>(".hunger-product");
    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;
    if (!card) return;
    track.scrollBy({
      left: direction * (card.offsetWidth + gap),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  function addToCart(product: Product, addons: Addon[] = [], rawObservation = "") {
    if (!product.available) return;
    const observation = normalizeItemObservation(rawObservation);
    const cartItemId = buildCartItemId(product.id, addons, observation);
    setCart((current) => {
      const found = current.find((item) => item.cartItemId === cartItemId);
      if (found) {
        return current.map((item) =>
          item.cartItemId === cartItemId ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [
        ...current,
        {
          cartItemId,
          product,
          addons: [...addons],
          quantity: 1,
          ...(observation ? { observation } : {}),
        },
      ];
    });
    setAddedMessage(`${product.name} adicionado ao pedido.`);
    setCartOpen(true);
  }

  function addComboToCart() {
    if (selectedComboProducts.length !== 3) return;
    const main = selectedComboProducts[0]!;
    const side = selectedComboProducts[1]!;
    const drink = selectedComboProducts[2]!;
    const cartItemId = `combo:${selectedComboProducts.map((product) => product.id).join("+")}`;
    const comboProduct: Product = {
      id: cartItemId,
      name: "Combo Soberano",
      description: `${main.name} + ${side.name} + ${drink.name}`,
      price: comboTotal,
      category: "Combos",
      image: main.image,
      available: true,
      customizations: [],
    };
    setCart((current) => {
      const found = current.find((item) => item.cartItemId === cartItemId);
      if (found) {
        return current.map((item) =>
          item.cartItemId === cartItemId ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [
        ...current,
        {
          cartItemId,
          product: comboProduct,
          addons: [],
          comboProducts: [...selectedComboProducts],
          quantity: 1,
        },
      ];
    });
    setAddedMessage("Combo Soberano adicionado ao pedido.");
    setCartOpen(true);
  }

  function openCustomizer(product: Product) {
    setCustomizingProduct(product);
    setItemObservation("");
    setSelectedComplements([]);
    setDetailImageWidth(0);
    setSelectedAddons([]);
    setCustomizationError("");
  }

  function toggleAddon(addon: Addon, groupMax: number) {
    setCustomizationError("");
    setSelectedAddons((current) => {
      const alreadySelected = current.some((item) => item.id === addon.id);
      if (alreadySelected) return current.filter((item) => item.id !== addon.id);
      const withoutGroup = current.filter((item) => item.groupId !== addon.groupId);
      const groupSelections = current.filter((item) => item.groupId === addon.groupId);
      if (groupSelections.length >= groupMax) {
        return groupMax === 1 ? [...withoutGroup, addon] : current;
      }
      return [...current, addon];
    });
  }

  function confirmCustomization() {
    if (!customizingProduct?.available) return;
    const missingGroup = customizingProduct.customizations.find((group) => {
      const selectedCount = selectedAddons.filter((item) => item.groupId === group.id).length;
      return selectedCount < group.min;
    });
    if (missingGroup) {
      setCustomizationError(
        `Selecione pelo menos ${missingGroup.min} opção(ões) em "${missingGroup.name}".`,
      );
      return;
    }
    addToCart(customizingProduct, selectedAddons, itemObservation);
    for (const complement of chosenComplements) addToCart(complement);
    if (chosenComplements.length) setAddedMessage("Lanche e complementos adicionados ao pedido.");
    setCustomizingProduct(null);
    setSelectedAddons([]);
    setCustomizationError("");
  }

  function changeQuantity(cartItemId: string, delta: number) {
    setCart((current) =>
      current
        .map((item) =>
          item.cartItemId === cartItemId ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  function removeCartItem(cartItemId: string) {
    setCart((current) => current.filter((item) => item.cartItemId !== cartItemId));
    setCheckoutError("");
  }

  function sendOrder() {
    setCheckoutError("");

    if (cart.length === 0) {
      setCheckoutError("Adicione pelo menos um item ao pedido antes de continuar.");
      return;
    }

    if (belowMinOrder) {
      setCheckoutError(
        `O pedido mínimo é ${money(MIN_ORDER_VALUE)}. Adicione mais ${money(
          MIN_ORDER_VALUE - total,
        )} para continuar.`,
      );
      return;
    }

    if (!customerName.trim() || !customerPhone.trim()) {
      setCheckoutError("Informe seu nome e telefone para a equipe identificar seu pedido.");
      return;
    }

    const phoneDigits = customerPhone.replace(/\D/g, "");
    const validBrazilianPhone =
      phoneDigits.length === 10 ||
      phoneDigits.length === 11 ||
      (phoneDigits.startsWith("55") && (phoneDigits.length === 12 || phoneDigits.length === 13));

    if (!validBrazilianPhone) {
      setCheckoutError("Informe um telefone válido com DDD, por exemplo (11) 99999-9999.");
      return;
    }

    if (paymentMethod === "Dinheiro" && changeFor.trim()) {
      const changeAmount = parseCurrencyInput(changeFor);
      if (changeAmount === null || changeAmount < total) {
        setCheckoutError(
          "O valor informado para troco precisa ser válido e igual ou maior que o total do pedido.",
        );
        return;
      }
    }
    if (
      fulfillment === "delivery" &&
      (!deliveryAddress.trim() || !deliveryNumber.trim() || !deliveryNeighborhood.trim())
    ) {
      setCheckoutError("Para entrega, informe endereço, número e bairro.");
      return;
    }
    const lines = cart
      .map((item) => {
        const unitPrice = getUnitPrice(item);
        const addonsText =
          item.addons.length > 0
            ? `\n   Opções: ${item.addons
                .map(
                  (addon) =>
                    `${addon.groupName}: ${addon.name}${
                      addon.price > 0 ? ` (${money(addon.price)})` : ""
                    }`,
                )
                .join("; ")}`
            : "";
        const comboDetails = item.comboProducts?.length
          ? `\n   Combo: ${item.comboProducts
              .map((product) => `${product.name} (${money(product.price)})`)
              .join(" + ")}`
          : "";
        return `${item.quantity}x ${item.product.name} — ${money(
          unitPrice * item.quantity,
        )}${comboDetails}${addonsText}${formatItemObservation(item.observation)}`;
      })
      .join("\n");
    const fulfillmentText =
      fulfillment === "delivery"
        ? [
            `Entrega: ${deliveryAddress}, ${deliveryNumber} — ${deliveryNeighborhood}`,
            deliveryComplement.trim() ? `Complemento: ${deliveryComplement.trim()}` : "",
          ]
            .filter(Boolean)
            .join(" — ")
        : "Retirada no estabelecimento";
    const changeAmount = parseCurrencyInput(changeFor);
    const paymentText =
      paymentMethod === "Dinheiro" && changeAmount !== null
        ? `Dinheiro (troco para ${money(changeAmount)})`
        : paymentMethod;
    const message = encodeURIComponent(
      [
        "Olá, Soberano! Quero solicitar este pedido:",
        "",
        `Cliente: ${customerName.trim()}`,
        `Telefone: ${customerPhone.trim()}`,
        `Modalidade: ${fulfillmentText}`,
        `Pagamento pretendido: ${paymentText}`,
        "",
        "ITENS:",
        lines,
        "",
        `Total calculado no site: ${money(total)}`,
        `Observações: ${notes.trim() || "Nenhuma"}`,
        "",
        "Aguardo a confirmação da disponibilidade, taxa/tempo de entrega " +
          "e valor final pela equipe.",
        "Ainda não considero o pedido confirmado.",
      ].join("\n"),
    );
    window.open(`https://wa.me/${whatsapp}?text=${message}`, "_blank", "noopener,noreferrer");
  }

  const customizingUnitTotal = customizingProduct
    ? customizingProduct.price + selectedAddons.reduce((sum, a) => sum + a.price, 0)
    : 0;

  return (
    <main>
      <div className="announcement">
        <Crown size={14} /> SOBERANO SANDWICHES <span>•</span> O MELHOR DE MOGI <span>•</span>{" "}
        PEDIDO MÍN. {money(MIN_ORDER_VALUE)}
      </div>

      <header className="site-header">
        <a className="brand" href="#inicio" aria-label="Soberano Sandwiches início">
          <span className="brand-emblem">
            <Crown size={25} />
            <b>S</b>
          </span>
          <span className="brand-name">
            SOBERANO<span>SANDWICHES</span>
          </span>
        </a>
        <nav id="site-navigation" className={mobileMenu ? "nav-links open" : "nav-links"}>
          <a href="#cardapio" onClick={() => setMobileMenu(false)}>
            Cardápio
          </a>
          <a href="#sua-fome" onClick={() => setMobileMenu(false)}>
            Sua fome
          </a>
          <a href="#monte-seu-combo" onClick={() => setMobileMenu(false)}>
            Monte seu combo
          </a>
          <a href="#sobre" onClick={() => setMobileMenu(false)}>
            Nossa marca
          </a>
          <a href="#contato" onClick={() => setMobileMenu(false)}>
            Contato
          </a>
        </nav>
        <div className="header-actions">
          <a
            className="header-phone"
            href={`https://wa.me/${whatsapp}`}
            target="_blank"
            rel="noreferrer"
          >
            <Phone size={15} /> Peça pelo WhatsApp
          </a>
          <button
            className="cart-button"
            onClick={() => setCartOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={cartOpen}
          >
            <ShoppingBag size={17} />
            <span>Meu pedido</span>
            <b>{count}</b>
          </button>
          <button
            className="mobile-toggle"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label={mobileMenu ? "Fechar menu" : "Abrir menu"}
            aria-expanded={mobileMenu}
            aria-controls="site-navigation"
          >
            {mobileMenu ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      <section className="hero" id="inicio">
        <div className="hero-copy">
          <div className="eyebrow">
            <span /> SABOR QUE IMPÕE RESPEITO
          </div>
          <h1>
            O MELHOR
            <br />
            <em>DE MOGI.</em>
          </h1>
          <p>
            Sanduíches artesanais, hot dogs completos, pastéis e porções preparados para quem leva
            sabor a sério. Escolha o seu favorito e personalize com nossos adicionais.
          </p>
          <div className="hero-buttons">
            <a className="button button-primary" href="#cardapio">
              CONHEÇA O CARDÁPIO <ArrowUpRight size={17} />
            </a>
            <a
              className="text-link"
              href="https://www.instagram.com/soberano_sandwiches25/"
              target="_blank"
              rel="noreferrer"
            >
              <Instagram size={16} /> Siga no Instagram
            </a>
          </div>
          <div className="hero-proof">
            <div className="proof-icon">
              <Crown size={20} />
            </div>
            <div>
              <strong>Soberano Sandwiches</strong>
              <small>Pedido mínimo {money(MIN_ORDER_VALUE)} • O melhor da região.</small>
            </div>
          </div>
        </div>
        <div className="hero-visual">
          <img
            src={heroProduct?.image ?? HERO_IMAGE}
            alt={heroProduct?.name ?? HERO_NAME}
            fetchPriority="high"
            decoding="async"
          />
          <div className="hero-stamp">
            <Crown size={22} />
            <strong>SOBERANO</strong>
            <small>SANDWICHES</small>
          </div>
          <div className="hero-caption">
            A EXPERIÊNCIA COMPLETA <span>EM CADA MORDIDA.</span>
          </div>
        </div>
      </section>

      <section className="store-info-bar" aria-label="Informações de atendimento">
        <div>
          <Clock3 size={20} />
          <span>
            <strong>ATENDIMENTO</strong>
            <small>Consulte horários e disponibilidade com a equipe.</small>
          </span>
        </div>
        <div>
          <MapPin size={20} />
          <span>
            <strong>MOGI DAS CRUZES</strong>
            <small>Regiões, taxa e prazo de entrega sob confirmação.</small>
          </span>
        </div>
        <div>
          <ShoppingBag size={20} />
          <span>
            <strong>ENTREGA OU RETIRADA</strong>
            <small>Pedido mínimo {money(MIN_ORDER_VALUE)}.</small>
          </span>
        </div>
        <a href="#contato">
          INFORMAÇÕES DE CONTATO <ArrowRight size={15} />
        </a>
      </section>
      <section className="ticker" aria-label="Soberano Sandwiches">
        <div className="ticker-track">
          <span>
            {" "}
            SOBERANO SANDWICHES <b>✦</b> O MELHOR DE MOGI <b>✦</b> SABOR IRRESISTÍVEL <b>✦</b> A
            EXPERIÊNCIA COMPLETA <b>✦</b>
          </span>
          <span aria-hidden="true">
            {" "}
            SOBERANO SANDWICHES <b>✦</b> O MELHOR DE MOGI <b>✦</b> SABOR IRRESISTÍVEL <b>✦</b> A
            EXPERIÊNCIA COMPLETA <b>✦</b>
          </span>
          <span aria-hidden="true">
            {" "}
            SOBERANO SANDWICHES <b>✦</b> O MELHOR DE MOGI <b>✦</b> SABOR IRRESISTÍVEL <b>✦</b> A
            EXPERIÊNCIA COMPLETA <b>✦</b>
          </span>
          <span aria-hidden="true">
            {" "}
            SOBERANO SANDWICHES <b>✦</b> O MELHOR DE MOGI <b>✦</b> SABOR IRRESISTÍVEL <b>✦</b> A
            EXPERIÊNCIA COMPLETA <b>✦</b>
          </span>
          <span aria-hidden="true">
            {" "}
            SOBERANO SANDWICHES <b>✦</b> O MELHOR DE MOGI <b>✦</b> SABOR IRRESISTÍVEL <b>✦</b> A
            EXPERIÊNCIA COMPLETA <b>✦</b>
          </span>
          <span aria-hidden="true">
            {" "}
            SOBERANO SANDWICHES <b>✦</b> O MELHOR DE MOGI <b>✦</b> SABOR IRRESISTÍVEL <b>✦</b> A
            EXPERIÊNCIA COMPLETA <b>✦</b>
          </span>
        </div>
      </section>

      <section className="featured-section section-wrap" aria-label="Destaques da casa">
        <div className="section-heading">
          <div>
            <div className="eyebrow">
              <span /> OS FAVORITOS DA CASA
            </div>
            <h2>
              DESTAQUES <em>SOBERANOS.</em>
            </h2>
          </div>
          <p>Conheça alguns dos especiais da casa e escolha seu próximo favorito.</p>
        </div>
        <div
          className="featured-carousel"
          onMouseEnter={() => setFeaturedPaused(true)}
          onMouseLeave={() => setFeaturedPaused(false)}
          onFocusCapture={() => setFeaturedPaused(true)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setFeaturedPaused(false);
          }}
        >
          <button
            type="button"
            className="featured-carousel-control is-previous"
            onClick={() => scrollFeatured(-1)}
            aria-label="Ver destaque anterior"
          >
            <ChevronLeft size={22} />
          </button>
          <div
            className="featured-track"
            ref={featuredTrackRef}
            onScroll={(event) => {
              const firstCard = event.currentTarget.querySelector<HTMLElement>(".featured-card");
              const gap =
                Number.parseFloat(window.getComputedStyle(event.currentTarget).columnGap) || 0;
              const step = (firstCard?.offsetWidth ?? 280) + gap;
              if (step > 0) setFeaturedIndex(Math.round(event.currentTarget.scrollLeft / step));
            }}
          >
            {featuredProducts.map((product) => (
              <article
                className="featured-card"
                key={product.id}
                onClick={() => openCustomizer(product)}
              >
                <img src={product.image} alt={product.name} decoding="async" />
                <div className="featured-card-copy">
                  <span>ESPECIAL DA CASA</span>
                  <h3>
                    <button
                      type="button"
                      className="featured-name-button"
                      onClick={(event) => {
                        event.stopPropagation();
                        openCustomizer(product);
                      }}
                    >
                      {product.name}
                    </button>
                  </h3>
                  <strong>{money(product.price)}</strong>
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      if (product.customizations.length > 0) {
                        openCustomizer(product);
                      } else {
                        addToCart(product);
                      }
                    }}
                  >
                    ADICIONAR AO PEDIDO <Plus size={14} />
                  </button>
                </div>
              </article>
            ))}
          </div>
          <button
            type="button"
            className="featured-carousel-control is-next"
            onClick={() => scrollFeatured(1)}
            aria-label="Ver próximo destaque"
          >
            <ChevronRight size={22} />
          </button>
          <button
            type="button"
            className="featured-autoplay-toggle"
            onClick={() => setFeaturedAutoplay((current) => !current)}
            aria-pressed={!featuredAutoplay}
          >
            {featuredAutoplay ? "Pausar rotação automática" : "Ativar rotação automática"}
          </button>
          <div className="featured-carousel-status" aria-hidden="true">
            {featuredProducts.map((product, index) => (
              <span className={index === featuredIndex ? "active" : undefined} key={product.id} />
            ))}
          </div>
        </div>
      </section>
      <section className="hunger-section section-wrap" id="sua-fome">
        <div className="section-heading">
          <div>
            <div className="eyebrow">
              <span /> ENCONTRE SEU FAVORITO
            </div>
            <h2>
              QUAL COMBINA <em>COM SUA FOME?</em>
            </h2>
          </div>
          <p>Escolha suas preferências e descubra opções do cardápio que combinam com você.</p>
        </div>
        <div className="hunger-filters">
          <label>
            Preferência
            <select
              value={hungerPreference}
              onChange={(event) => setHungerPreference(event.target.value)}
            >
              <option value="todos">Qualquer sabor</option>
              <option value="burguer">Hambúrguer</option>
              <option value="frango">Frango</option>
              <option value="dog">Hot dog</option>
              <option value="pastel">Pastéis e salgados</option>
            </select>
          </label>
          <label>
            Minha fome
            <select value={hungerSize} onChange={(event) => setHungerSize(event.target.value)}>
              <option value="todos">Qualquer opção</option>
              <option value="normal">Um lanche simples</option>
              <option value="grande">Quero um especial ou duplo</option>
            </select>
          </label>
          <label>
            Ingrediente
            <input
              value={hungerIngredient}
              onChange={(event) => setHungerIngredient(event.target.value)}
              placeholder="Ex.: bacon, queijo..."
            />
          </label>
          <label>
            Até quanto?
            <select value={hungerBudget} onChange={(event) => setHungerBudget(event.target.value)}>
              <option value="todos">Sem limite</option>
              <option value="20">R$ 20</option>
              <option value="30">R$ 30</option>
              <option value="40">R$ 40</option>
              <option value="50">R$ 50</option>
            </select>
          </label>
        </div>
        <div className="hunger-navigation">
          <span aria-live="polite">{recommendations.length} opções encontradas</span>
          <div>
            <button
              type="button"
              aria-label="Ver recomendações anteriores"
              onClick={() => scrollHunger(-1)}
              disabled={recommendations.length < 2}
            >
              <ChevronLeft size={22} />
            </button>
            <button
              type="button"
              aria-label="Ver próximas recomendações"
              onClick={() => scrollHunger(1)}
              disabled={recommendations.length < 2}
            >
              <ChevronRight size={22} />
            </button>
          </div>
        </div>
        <div className="hunger-results" ref={hungerTrackRef} aria-label="Recomendações de lanches">
          {menuLoading ? (
            <p>Carregando sugestões...</p>
          ) : menuError ? (
            <p>Cardápio temporariamente indisponível.</p>
          ) : recommendations.length ? (
            recommendations.map((product) => (
              <button
                type="button"
                key={product.id}
                className="hunger-product"
                onClick={() => openCustomizer(product)}
              >
                <img src={product.image} alt="" loading="lazy" decoding="async" />
                <span>
                  <strong>{product.name}</strong>
                  {productBadge(product) && (
                    <small className="hunger-badge">{productBadge(product)}</small>
                  )}
                  <b>{money(product.price)}</b>
                  <small>Ver detalhes</small>
                </span>
              </button>
            ))
          ) : (
            <p>
              Nenhum lanche combina com todos os filtros. Experimente alterar suas preferências.
            </p>
          )}
        </div>
      </section>
      <section className="combo-section section-wrap" id="monte-seu-combo">
        <div className="section-heading">
          <div>
            <div className="eyebrow">
              <span /> DO SEU JEITO
            </div>
            <h2>
              MONTE SEU <em>COMBO.</em>
            </h2>
          </div>
        </div>
        <div className="combo-intro">
          <strong>Seu combo, suas escolhas.</strong>
          <p>Escolha um lanche, um acompanhamento e uma bebida.</p>
          <small>O total é a soma dos preços individuais, sem desconto automático.</small>
        </div>
        <div className="combo-builder">
          <div className="combo-live-summary" aria-live="polite">
            <div>
              <strong>SEU COMBO</strong>
              <span>{selectedComboProducts.length} de 3 itens escolhidos</span>
            </div>
            <div className="combo-live-names">
              {selectedComboProducts.length ? (
                selectedComboProducts.map((product) => <span key={product.id}>{product.name}</span>)
              ) : (
                <span>Escolha os seus favoritos abaixo</span>
              )}
            </div>
            <strong>{money(comboTotal)}</strong>
            <button
              type="button"
              className="button button-primary"
              disabled={selectedComboProducts.length !== 3}
              onClick={addComboToCart}
            >
              ADICIONAR <Plus size={16} />
            </button>
          </div>
          <div className="combo-choice-group">
            <div className="combo-choice-heading">
              <strong>1. ESCOLHA SEU LANCHE</strong>
              <span>{comboMains.length} opções</span>
            </div>
            <div className="combo-option-list">
              {comboMains.map((product) => (
                <button
                  type="button"
                  key={product.id}
                  className={comboMainId === product.id ? "combo-option active" : "combo-option"}
                  onClick={() => setComboMainId(product.id)}
                  aria-pressed={comboMainId === product.id}
                >
                  <img src={product.image} alt="" loading="lazy" />
                  <span>
                    <strong>{product.name}</strong>
                    <small>{product.description}</small>
                    <b>{money(product.price)}</b>
                  </span>
                  {comboMainId === product.id && <Check size={17} />}
                </button>
              ))}
            </div>
          </div>
          <div className="combo-choice-group">
            <div className="combo-choice-heading">
              <strong>2. ESCOLHA UM ACOMPANHAMENTO</strong>
              <span>{comboSides.length} opções</span>
            </div>
            <div className="combo-option-list">
              {comboSides.map((product) => (
                <button
                  type="button"
                  key={product.id}
                  className={comboSideId === product.id ? "combo-option active" : "combo-option"}
                  onClick={() => setComboSideId(product.id)}
                  aria-pressed={comboSideId === product.id}
                >
                  <img src={product.image} alt="" loading="lazy" />
                  <span>
                    <strong>{product.name}</strong>
                    <small>{product.description}</small>
                    <b>{money(product.price)}</b>
                  </span>
                  {comboSideId === product.id && <Check size={17} />}
                </button>
              ))}
            </div>
          </div>
          <div className="combo-choice-group">
            <div className="combo-choice-heading">
              <strong>3. ESCOLHA UMA BEBIDA</strong>
              <span>{comboDrinks.length} opções</span>
            </div>
            <div className="combo-option-list">
              {comboDrinks.map((product) => (
                <button
                  type="button"
                  key={product.id}
                  className={comboDrinkId === product.id ? "combo-option active" : "combo-option"}
                  onClick={() => setComboDrinkId(product.id)}
                  aria-pressed={comboDrinkId === product.id}
                >
                  <img src={product.image} alt="" loading="lazy" />
                  <span>
                    <strong>{product.name}</strong>
                    <small>{product.description}</small>
                    <b>{money(product.price)}</b>
                  </span>
                  {comboDrinkId === product.id && <Check size={17} />}
                </button>
              ))}
            </div>
          </div>
          <div className="combo-preview" aria-label="Composição do combo">
            {[
              {
                label: "Lanche",
                product: comboMains.find((product) => product.id === comboMainId),
              },
              {
                label: "Acompanhamento",
                product: comboSides.find((product) => product.id === comboSideId),
              },
              {
                label: "Bebida",
                product: comboDrinks.find((product) => product.id === comboDrinkId),
              },
            ].map(({ label, product }) => (
              <div key={label}>
                {product ? (
                  <img src={product.image} alt="" loading="lazy" decoding="async" />
                ) : (
                  <span className="combo-preview-empty">
                    <Plus size={24} />
                  </span>
                )}
                <span>
                  <small>{label}</small>
                  <strong>{product?.name ?? "Escolha uma opção"}</strong>
                  {product && <b>{money(product.price)}</b>}
                </span>
              </div>
            ))}
          </div>
          <div className="combo-summary">
            <div>
              <span>{selectedComboProducts.length} de 3 itens escolhidos</span>
              <strong>{money(comboTotal)}</strong>
            </div>
            <button
              type="button"
              className="button button-primary"
              disabled={selectedComboProducts.length !== 3}
              onClick={addComboToCart}
            >
              ADICIONAR COMBO AO PEDIDO <Plus size={16} />
            </button>
          </div>
        </div>
      </section>
      <section className="menu-section section-wrap" id="cardapio">
        <div className="section-heading">
          <div>
            <div className="eyebrow">
              <span /> ESCOLHA O SEU FAVORITO
            </div>
            <h2>
              RESPEITO À FOME.
              <br />
              <em>SABOR SOBERANO.</em>
            </h2>
          </div>
          <p>
            Monte seu pedido com hambúrgueres artesanais, hot dogs, pastéis, porções, adicionais e
            bebidas geladas.
          </p>
        </div>

        <div className="menu-controls">
          <div className="menu-search">
            <Search size={16} />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar prato, ingrediente ou bebida..."
              aria-label="Buscar no cardápio"
            />
            {search && (
              <button
                type="button"
                className="clear-search"
                onClick={() => setSearch("")}
                aria-label="Limpar busca"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <span className="menu-count">
            {visibleProducts.length} {visibleProducts.length === 1 ? "item" : "itens"}
          </span>
        </div>

        {search.trim() && searchSuggestions.length > 0 && (
          <div className="instant-suggestions" aria-label="Sugestões de busca">
            <strong>SUGESTÕES NO CARDÁPIO COMPLETO</strong>
            {searchSuggestions.map((product) => (
              <button type="button" key={product.id} onClick={() => openCustomizer(product)}>
                <img src={product.image} alt="" loading="lazy" decoding="async" />
                <span>
                  {product.name}
                  <small>{product.category}</small>
                </span>
                <b>{money(product.price)}</b>
                <ChevronRight size={16} />
              </button>
            ))}
          </div>
        )}
        <nav className="category-bar" aria-label="Categorias do cardápio">
          {["Todos", ...categories].map((item) => (
            <button
              key={item}
              onClick={(event) => {
                setCategory(item);
                event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
              }}
              aria-pressed={category === item}
              className={category === item ? "category active" : "category"}
            >
              {item}
            </button>
          ))}
        </nav>

        {menuLoading ? (
          <div className="menu-empty">
            <p>Carregando cardápio...</p>
          </div>
        ) : menuError ? (
          <div className="menu-empty">
            <p>{menuError}</p>
            <button className="button button-primary" onClick={() => window.location.reload()}>
              TENTAR NOVAMENTE
            </button>
          </div>
        ) : visibleProducts.length === 0 ? (
          <div className="menu-empty">
            <p>Nenhum item encontrado para &ldquo;{search}&rdquo; nesta categoria.</p>
            <button
              type="button"
              className="button button-primary"
              onClick={() => {
                setSearch("");
                setCategory("Todos");
              }}
            >
              VER CARDÁPIO COMPLETO
            </button>
          </div>
        ) : (
          <div className="product-grid">
            {visibleProducts.map((product) => (
              <article
                className="product-card"
                key={product.id}
                onClick={() => openCustomizer(product)}
              >
                <div className="product-image">
                  <img src={product.image} alt={product.name} loading="lazy" decoding="async" />
                  {productBadge(product) && (
                    <span className="product-tag">{productBadge(product)}</span>
                  )}
                  <button
                    type="button"
                    className="quick-add"
                    onClick={(event) => {
                      event.stopPropagation();
                      if (product.customizations.length > 0) {
                        openCustomizer(product);
                      } else {
                        addToCart(product);
                      }
                    }}
                    aria-label={`Adicionar ${product.name}`}
                    title={product.customizations.length > 0 ? "Personalizar" : "Adicionar rápido"}
                    disabled={!product.available}
                  >
                    <Plus size={20} />
                  </button>
                </div>
                <div className="product-info">
                  <div className="product-category">{product.category}</div>
                  <div className="product-title-row">
                    <h3>
                      <button
                        type="button"
                        className="product-name-button"
                        onClick={(event) => {
                          event.stopPropagation();
                          openCustomizer(product);
                        }}
                      >
                        {product.name}
                      </button>
                    </h3>
                    <strong>{money(product.price)}</strong>
                  </div>
                  <p>{product.description}</p>
                  <div className="product-actions">
                    <button
                      type="button"
                      className="add-link"
                      onClick={(event) => {
                        event.stopPropagation();
                        if (product.customizations.length > 0) {
                          openCustomizer(product);
                        } else {
                          addToCart(product);
                        }
                      }}
                      disabled={!product.available}
                    >
                      {product.available ? (
                        <>
                          ADICIONAR <Plus size={14} />
                        </>
                      ) : (
                        "INDISPONÍVEL"
                      )}
                    </button>
                    {product.customizations.length > 0 && product.available && (
                      <button
                        className="customize-link"
                        onClick={(event) => {
                          event.stopPropagation();
                          openCustomizer(product);
                        }}
                      >
                        <SlidersHorizontal size={13} /> PERSONALIZAR
                      </button>
                    )}
                    {!product.available && <span className="customize-link">INDISPONÍVEL</span>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="manifesto" id="sobre">
        <div className="manifesto-image">
          <img
            src="https://images.unsplash.com/photo-1550547660-d9450f859349?w=1200&q=85"
            alt="Sanduíche artesanal com queijo derretido"
          />
        </div>
        <div className="manifesto-copy">
          <div className="eyebrow">
            <span /> NOSSA ESSÊNCIA
          </div>
          <h2>
            O SABOR
            <br />
            <em>É SOBERANO.</em>
          </h2>
          <p>
            Uma boa experiência começa no primeiro olhar e fica na memória depois da última mordida.
            A Soberano Sandwiches acredita em sanduíches caprichados, combinações generosas e sabor
            que faz voltar.
          </p>
          <div className="manifesto-signature">
            <Crown size={18} /> SOBERANO SANDWICHES <span>— O MELHOR DE MOGI.</span>
          </div>
        </div>
      </section>

      <section className="service-strip">
        <div>
          <Clock3 />
          <strong>FEITO COM CAPRICHO</strong>
          <span>Sabor em cada detalhe.</span>
        </div>
        <div>
          <ShoppingBag />
          <strong>DELIVERY</strong>
          <span>Pedido mínimo {money(MIN_ORDER_VALUE)}.</span>
        </div>
        <div>
          <MapPin />
          <strong>MOGI DAS CRUZES</strong>
          <span>O sabor da nossa região.</span>
        </div>
      </section>

      <section className="visit section-wrap" id="contato">
        <div>
          <div className="eyebrow">
            <span /> PEÇA AGORA
          </div>
          <h2>
            BORA DE
            <br />
            <em>SOBERANO?</em>
          </h2>
          <p>Escolha seus favoritos e fale com a nossa equipe pelo WhatsApp.</p>
          <a
            href={`https://wa.me/${whatsapp}`}
            target="_blank"
            rel="noreferrer"
            className="button button-primary"
          >
            PEDIR PELO WHATSAPP <ArrowRight size={17} />
          </a>
          <div className="contact-details">
            <p>
              <strong>Atendimento:</strong> consulte a equipe para confirmar horários,
              disponibilidade e tempo de preparo.
            </p>
            <p>
              <strong>Entrega e retirada:</strong> confirme seu bairro, taxa e prazo pelo WhatsApp.
              A taxa não está incluída no subtotal.
            </p>
            <p>
              <strong>Pagamento:</strong> Pix, dinheiro ou cartão, sujeitos à confirmação da equipe.
            </p>
            <a
              href="https://www.instagram.com/soberano_sandwiches25/"
              target="_blank"
              rel="noreferrer"
            >
              <Instagram size={16} /> Instagram da Soberano
            </a>
          </div>
          <div className="contact-numbers">
            <a href="tel:+5511974314533">(11) 97431-4533</a>
            <a href="tel:+5511974236649">(11) 97423-6649</a>
          </div>
        </div>
        <div className="visit-card">
          <div className="visit-card-top">
            <span>SOBERANO</span>
            <Crown />
          </div>
          <h3>
            O MELHOR
            <br />
            DE MOGI.
          </h3>
          <div className="visit-card-bottom">
            <span>SANDWICHES</span>
            <span>PEDIDO MÍN. {money(MIN_ORDER_VALUE)}</span>
          </div>
        </div>
      </section>

      <footer className="footer">
        <a className="brand brand-footer" href="#inicio">
          <span className="brand-emblem">
            <Crown size={21} />
            <b>S</b>
          </span>
          <span className="brand-name">
            SOBERANO<span>SANDWICHES</span>
          </span>
        </a>
        <p>O melhor da região, favorecendo um sabor irresistível.</p>
        <div className="footer-social">
          <a
            href="https://www.instagram.com/soberano_sandwiches25/"
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram"
          >
            <Instagram size={18} />
          </a>
          <a href="#inicio">VOLTAR AO TOPO ↑</a>
        </div>
        <small>
          © {new Date().getFullYear()} SOBERANO SANDWICHES. TODOS OS DIREITOS RESERVADOS.
        </small>
      </footer>

      {customizingProduct && (
        <div className="modal-backdrop" onClick={() => setCustomizingProduct(null)}>
          <div
            className="addon-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`Detalhes de ${customizingProduct.name}`}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="addon-modal-header">
              <button
                className="close-drawer"
                onClick={() => setCustomizingProduct(null)}
                aria-label="Fechar"
              >
                <X />
              </button>
            </div>
            <div className="product-detail-layout">
              <div className="product-detail-media">
                <img
                  key={customizingProduct.id}
                  src={customizingProduct.image}
                  alt={customizingProduct.name}
                  decoding="async"
                  onLoad={(event) => setDetailImageWidth(event.currentTarget.naturalWidth)}
                  style={
                    detailImageWidth ? { maxWidth: Math.round(detailImageWidth * 1.5) } : undefined
                  }
                />
                {customizingProduct.tag && (
                  <span className="product-tag">{customizingProduct.tag}</span>
                )}
              </div>
              <div className="product-detail-content">
                <div className="product-detail-heading">
                  <span>{customizingProduct.category}</span>
                  <h3>{customizingProduct.name}</h3>
                  <p>{customizingProduct.description || "Um dos sabores do cardápio Soberano."}</p>
                  <strong>{money(customizingProduct.price)}</strong>
                </div>
                <label className="item-observation">
                  <strong>Observação para este item (opcional)</strong>
                  <textarea
                    value={itemObservation}
                    onChange={(event) => setItemObservation(event.target.value)}
                    maxLength={ITEM_OBSERVATION_LIMIT}
                    rows={3}
                    placeholder="Ex.: sem cebola, molho à parte..."
                  />
                  <small>
                    {itemObservation.length}/{ITEM_OBSERVATION_LIMIT} caracteres · A equipe
                    confirmará o pedido.
                  </small>
                </label>
                {customizingProduct.customizations.length > 0 && (
                  <div className="product-detail-options">
                    {customizingProduct.customizations.map((group) => (
                      <section className="addon-group" key={group.id}>
                        <div className="addon-list-title">
                          <strong>{group.name.toUpperCase()}</strong>
                          <span>
                            {selectedAddons.filter((item) => item.groupId === group.id).length}{" "}
                            selecionada(s)
                            {group.min > 0 ? ` • obrigatório` : ""}
                          </span>
                        </div>
                        <div className="addon-grid">
                          {group.options
                            .filter((option) => option.available)
                            .map((option) => {
                              const active = selectedAddons.some((item) => item.id === option.id);
                              return (
                                <button
                                  key={option.id}
                                  type="button"
                                  className={active ? "addon-option active" : "addon-option"}
                                  onClick={() => toggleAddon(option, group.max)}
                                >
                                  <span className="addon-check">
                                    {active && <Check size={12} />}
                                  </span>
                                  <span className="addon-name">{option.name}</span>
                                  <strong>
                                    {option.price > 0 ? money(option.price) : "Incluso"}
                                  </strong>
                                </button>
                              );
                            })}
                        </div>
                      </section>
                    ))}
                    {customizationError && (
                      <p className="min-order-warning">{customizationError}</p>
                    )}
                  </div>
                )}
                {modalComplements.length > 0 && (
                  <section className="modal-complements">
                    <strong>QUE TAL COMPLETAR SEU PEDIDO?</strong>
                    {modalComplements.map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        aria-pressed={selectedComplements.includes(product.id)}
                        onClick={() =>
                          setSelectedComplements((current) =>
                            current.includes(product.id)
                              ? current.filter((id) => id !== product.id)
                              : [...current, product.id],
                          )
                        }
                      >
                        <img src={product.image} alt="" loading="lazy" />
                        <span>
                          {product.name}
                          <b>{money(product.price)}</b>
                        </span>
                        {selectedComplements.includes(product.id) ? (
                          <Check size={18} />
                        ) : (
                          <Plus size={18} />
                        )}
                      </button>
                    ))}
                  </section>
                )}
              </div>
            </div>
            <div className="addon-modal-footer">
              <div>
                <span>{chosenComplements.length ? "Item + complementos" : "Total do item"}</span>
                <strong>{money(customizingUnitTotal + complementsTotal)}</strong>
              </div>
              <button
                type="button"
                className="button button-primary"
                onClick={confirmCustomization}
                disabled={!customizingProduct.available}
              >
                ADICIONAR AO PEDIDO <Plus size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {cartOpen && (
        <div className="drawer-backdrop" onClick={closeCart}>
          <aside
            ref={cartDialogRef}
            className={`cart-drawer soberano-checkout${checkoutStep === "details" && cart.length > 0 ? " is-expanded" : ""}${mobileSummaryOpen ? " summary-open" : ""}`}
            role="dialog"
            aria-modal={customizingProduct ? undefined : true}
            inert={Boolean(customizingProduct)}
            aria-label="Sacola e finalização do pedido"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="drawer-header checkout-header">
              <div>
                <span>
                  SEU PEDIDO ·{" "}
                  {checkoutStep === "details" && cart.length > 0 ? "ETAPA 2 DE 2" : "ETAPA 1 DE 2"}
                </span>
                <h2 ref={cartHeadingRef} tabIndex={-1}>
                  Minha sacola <b>({count})</b>
                </h2>
              </div>
              <button
                type="button"
                className="close-drawer"
                onClick={closeCart}
                aria-label="Fechar sacola"
              >
                <X />
              </button>
            </div>
            {addedMessage && (
              <div className="added-feedback" role="status">
                <Check size={18} /> {addedMessage}
              </div>
            )}
            {cart.length === 0 ? (
              <div className="empty-cart">
                <ShoppingBag size={38} />
                <h3>Sua sacola está vazia.</h3>
                <p>Tem coisa boa esperando por você.</p>
                <button type="button" className="button button-primary" onClick={closeCart}>
                  CONTINUAR COMPRANDO
                </button>
              </div>
            ) : (
              <div className="checkout-layout">
                {checkoutStep === "details" && (
                  <button
                    type="button"
                    className="checkout-mobile-summary"
                    aria-expanded={mobileSummaryOpen}
                    aria-controls="checkout-cart-panel"
                    onClick={() => setMobileSummaryOpen((open) => !open)}
                  >
                    <span>
                      <ShoppingBag size={18} /> {count} {count === 1 ? "item" : "itens"} ·{" "}
                      {mobileSummaryOpen ? "Ocultar sacola" : "Editar sacola"}
                    </span>
                    <strong>{money(total)}</strong>
                    <ChevronDown size={18} />
                  </button>
                )}
                <section
                  className="checkout-cart-panel"
                  id="checkout-cart-panel"
                  aria-label="Revisar produtos"
                >
                  <div className="checkout-cart-scroll">
                    <h3 className="checkout-panel-title">Seus produtos</h3>
                    <div className="cart-items">
                      {cart.map((item) => (
                        <div className="cart-item" key={item.cartItemId}>
                          <img src={item.product.image} alt="" />
                          <div className="cart-item-main">
                            <strong>{item.product.name}</strong>
                            <span>{money(getUnitPrice(item) * item.quantity)}</span>
                            {item.comboProducts?.length ? (
                              <div className="cart-item-addons">
                                <strong>COMPOSIÇÃO DO COMBO</strong>
                                {item.comboProducts.map((product) => (
                                  <div key={product.id}>
                                    {product.name} — {money(product.price)}
                                  </div>
                                ))}
                              </div>
                            ) : null}
                            {item.addons.length > 0 && (
                              <div className="cart-item-addons">
                                {item.addons
                                  .map((addon) => `${addon.groupName}: ${addon.name}`)
                                  .join(" • ")}
                              </div>
                            )}
                            {item.observation && (
                              <p className="cart-item-observation">
                                <strong>Observação:</strong> {item.observation}
                              </p>
                            )}
                            <div className="quantity">
                              <button
                                type="button"
                                className="remove-cart-item"
                                onClick={() => removeCartItem(item.cartItemId)}
                                aria-label={`Remover ${item.product.name}`}
                              >
                                <Trash2 size={16} />
                              </button>
                              <button
                                onClick={() => changeQuantity(item.cartItemId, -1)}
                                type="button"
                                aria-label={`Diminuir quantidade de ${item.product.name}`}
                              >
                                <Minus size={13} />
                              </button>
                              <b>{item.quantity}</b>
                              <button
                                onClick={() => changeQuantity(item.cartItemId, 1)}
                                type="button"
                                aria-label={`Aumentar quantidade de ${item.product.name}`}
                              >
                                <Plus size={13} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <label className="notes-label" htmlFor="order-notes">
                      OBSERVAÇÕES DO PEDIDO
                    </label>
                    <textarea
                      id="order-notes"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Ex.: retirar cebola ou incluir uma observação..."
                    />
                    {cartSuggestions.length > 0 && (
                      <section className="cart-suggestions" aria-label="Sugestões da casa">
                        <strong>QUE TAL COMPLETAR SEU PEDIDO?</strong>
                        <div>
                          {cartSuggestions.map((product) => (
                            <article key={product.id}>
                              <img src={product.image} alt="" loading="lazy" />
                              <span>
                                <b>{product.name}</b>
                                <small>{money(product.price)}</small>
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  product.customizations.length
                                    ? openCustomizer(product)
                                    : addToCart(product)
                                }
                                aria-label={`Adicionar ${product.name}`}
                              >
                                <Plus size={15} />
                              </button>
                            </article>
                          ))}
                        </div>
                      </section>
                    )}
                  </div>
                  <div className="checkout-footer checkout-cart-footer">
                    {belowMinOrder && (
                      <p className="min-order-warning" role="status">
                        Pedido mínimo de {money(MIN_ORDER_VALUE)}. Faltam{" "}
                        {money(MIN_ORDER_VALUE - total)}.
                      </p>
                    )}
                    <div className="cart-total">
                      <span>Subtotal dos produtos</span>
                      <strong>{money(total)}</strong>
                    </div>
                    <p className="checkout-note">
                      Taxa de entrega, se houver, será confirmada pela equipe.
                    </p>
                    {checkoutStep === "cart" ? (
                      <button
                        type="button"
                        className="button button-primary checkout-button"
                        disabled={belowMinOrder}
                        onClick={() => {
                          setCheckoutStep("details");
                          setMobileSummaryOpen(false);
                          setCheckoutError("");
                        }}
                      >
                        CONTINUAR <ArrowRight size={18} />
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="checkout-secondary"
                        onClick={() => {
                          setCheckoutStep("cart");
                          setMobileSummaryOpen(false);
                          setCheckoutError("");
                        }}
                      >
                        <ArrowLeft size={16} /> Voltar à revisão
                      </button>
                    )}
                    <button type="button" className="checkout-secondary" onClick={closeCart}>
                      Continuar comprando
                    </button>
                  </div>
                </section>
                {checkoutStep === "details" && (
                  <section
                    className="checkout-details-panel"
                    aria-labelledby="checkout-details-heading"
                  >
                    <div className="checkout-details-scroll">
                      <button
                        type="button"
                        className="checkout-secondary checkout-back"
                        onClick={() => {
                          setCheckoutStep("cart");
                          setMobileSummaryOpen(false);
                          setCheckoutError("");
                        }}
                      >
                        <ArrowLeft size={16} /> Voltar à sacola
                      </button>
                      <h2 id="checkout-details-heading" ref={checkoutHeadingRef} tabIndex={-1}>
                        Finalizar pedido
                      </h2>
                      <div className="checkout-fields">
                        <h3>Seus dados</h3>
                        <label>
                          Seu nome
                          <input
                            value={customerName}
                            onChange={(event) => setCustomerName(event.target.value)}
                            placeholder="Como podemos te chamar?"
                            autoComplete="name"
                          />
                        </label>
                        <label>
                          Telefone / WhatsApp
                          <input
                            value={customerPhone}
                            onChange={(event) => setCustomerPhone(event.target.value)}
                            placeholder="(11) 99999-9999"
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                          />
                        </label>
                        <div className="checkout-choice">
                          <span>Como deseja receber?</span>
                          <div>
                            <button
                              type="button"
                              className={fulfillment === "delivery" ? "choice active" : "choice"}
                              aria-pressed={fulfillment === "delivery"}
                              onClick={() => setFulfillment("delivery")}
                            >
                              Entrega
                            </button>
                            <button
                              type="button"
                              className={fulfillment === "pickup" ? "choice active" : "choice"}
                              aria-pressed={fulfillment === "pickup"}
                              onClick={() => setFulfillment("pickup")}
                            >
                              Retirada
                            </button>
                          </div>
                        </div>
                        {fulfillment === "delivery" && (
                          <div className="address-fields">
                            <label>
                              Endereço
                              <input
                                value={deliveryAddress}
                                onChange={(event) => setDeliveryAddress(event.target.value)}
                                placeholder="Rua / Avenida"
                                autoComplete="street-address"
                              />
                            </label>
                            <div className="address-row">
                              <label>
                                Número
                                <input
                                  value={deliveryNumber}
                                  onChange={(event) => setDeliveryNumber(event.target.value)}
                                  placeholder="Nº"
                                />
                              </label>
                              <label>
                                Bairro
                                <input
                                  value={deliveryNeighborhood}
                                  onChange={(event) => setDeliveryNeighborhood(event.target.value)}
                                  placeholder="Bairro"
                                />
                              </label>
                            </div>
                            <label>
                              Complemento (opcional)
                              <input
                                value={deliveryComplement}
                                onChange={(event) => setDeliveryComplement(event.target.value)}
                                placeholder="Apartamento, referência..."
                              />
                            </label>
                          </div>
                        )}
                        <label>
                          Como pretende pagar?
                          <select
                            value={paymentMethod}
                            onChange={(event) =>
                              setPaymentMethod(event.target.value as "Pix" | "Dinheiro" | "Cartão")
                            }
                          >
                            <option value="Pix">Pix</option>
                            <option value="Dinheiro">Dinheiro</option>
                            <option value="Cartão">Cartão</option>
                          </select>
                        </label>
                        {paymentMethod === "Dinheiro" && (
                          <label>
                            Troco para quanto? (opcional)
                            <input
                              value={changeFor}
                              onChange={(event) => setChangeFor(event.target.value)}
                              placeholder="Ex.: 50,00"
                              inputMode="decimal"
                            />
                          </label>
                        )}
                      </div>
                    </div>
                    <div className="checkout-footer checkout-submit-footer">
                      <div className="cart-total">
                        <span>Subtotal dos produtos</span>
                        <strong>{money(total)}</strong>
                      </div>
                      {belowMinOrder && (
                        <p className="min-order-warning" role="status">
                          Faltam {money(MIN_ORDER_VALUE - total)} para o pedido mínimo.
                        </p>
                      )}
                      {checkoutError && (
                        <p className="checkout-error" role="alert">
                          {checkoutError}
                        </p>
                      )}
                      <button
                        type="button"
                        className="button checkout-button checkout-whatsapp"
                        onClick={sendOrder}
                        disabled={belowMinOrder}
                      >
                        ENVIAR PELO WHATSAPP <ArrowRight size={17} />
                      </button>
                      <p className="checkout-note">
                        A equipe confirmará os itens, valores, entrega e taxas pelo WhatsApp.
                      </p>
                    </div>
                  </section>
                )}
              </div>
            )}
          </aside>
        </div>
      )}
    </main>
  );
}
