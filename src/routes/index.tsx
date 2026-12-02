import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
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
import {
  loadMenu,
  MIN_ORDER_VALUE,
  type Addon,
  type Product,
} from "@/data/menu";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Soberano Sandwiches — O melhor de Mogi" },
      {
        name: "description",
        content:
          "Soberano Sandwiches. Hot dogs, hambúrgueres artesanais, pastéis, porções e bebidas em Mogi das Cruzes. Peça pelo WhatsApp.",
      },
      { property: "og:title", content: "Soberano Sandwiches — O melhor de Mogi" },
      { property: "og:description", content: "A experiência completa em cada mordida." },
    ],
  }),
  component: HomePage,
});

type CartItem = {
  cartItemId: string;
  product: Product;
  addons: Addon[];
  quantity: number;
};

const money = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const whatsapp = "5511974236649";

function buildCartItemId(productId: string, addons: Addon[]) {
  const addonIds = addons
    .map((a) => a.id)
    .sort((a, b) => a.localeCompare(b))
    .join(",");
  return `${productId}:${addonIds}`;
}

function getUnitPrice(item: { product: Product; addons: Addon[] }) {
  return item.product.price + item.addons.reduce((sum, addon) => sum + addon.price, 0);
}

function HomePage() {
  const [category, setCategory] = useState("Todos");
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuError, setMenuError] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notes, setNotes] = useState("");
  const [customizingProduct, setCustomizingProduct] = useState<Product | null>(null);
  const [selectedAddons, setSelectedAddons] = useState<Addon[]>([]);
  const [customizationError, setCustomizationError] = useState("");

  useEffect(() => {
    let active = true;
    loadMenu()
      .then((menu) => {
        if (!active) return;
        setCategories(menu.categories);
        setProducts(menu.products);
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
    const term = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        category === "Todos"
          ? true
          : product.category === category;
      if (!matchesCategory) return false;
      if (!term) return true;
      return (
        product.name.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term) ||
        product.category.toLowerCase().includes(term)
      );
    });
  }, [category, search, products]);

  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + getUnitPrice(item) * item.quantity, 0);
  const belowMinOrder = total < MIN_ORDER_VALUE;

  function addToCart(product: Product, addons: Addon[] = []) {
    const cartItemId = buildCartItemId(product.id, addons);
    setCart((current) => {
      const found = current.find((item) => item.cartItemId === cartItemId);
      if (found) {
        return current.map((item) =>
          item.cartItemId === cartItemId ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...current, { cartItemId, product, addons: [...addons], quantity: 1 }];
    });
  }

  function openCustomizer(product: Product) {
    setCustomizingProduct(product);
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
    if (!customizingProduct) return;
    const missingGroup = customizingProduct.customizations.find((group) => {
      const selectedCount = selectedAddons.filter((item) => item.groupId === group.id).length;
      return selectedCount < group.min;
    });
    if (missingGroup) {
      setCustomizationError(`Selecione pelo menos ${missingGroup.min} opção(ões) em "${missingGroup.name}".`);
      return;
    }
    addToCart(customizingProduct, selectedAddons);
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

  function sendOrder() {
    const lines = cart
      .map((item) => {
        const unitPrice = getUnitPrice(item);
        const addonsText =
          item.addons.length > 0
            ? `\n   Opções: ${item.addons.map((a) => `${a.groupName}: ${a.name}${a.price > 0 ? ` (${money(a.price)})` : ""}`).join("; ")}`
            : "";
        return `${item.quantity}x ${item.product.name} — ${money(unitPrice * item.quantity)}${addonsText}`;
      })
      .join("\n");
    const message = encodeURIComponent(
      `Olá, Soberano! Quero fazer este pedido:\n\n${lines}\n\nTotal: ${money(total)}\nObservações: ${notes || "Nenhuma"}\n\nPor favor, confirme disponibilidade, entrega e valor final.`,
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
        <nav className={mobileMenu ? "nav-links open" : "nav-links"}>
          <a href="#cardapio" onClick={() => setMobileMenu(false)}>
            Cardápio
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
          <button className="cart-button" onClick={() => setCartOpen(true)}>
            <ShoppingBag size={17} />
            <span>Meu pedido</span>
            <b>{count}</b>
          </button>
          <button
            className="mobile-toggle"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Abrir menu"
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
            src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1400&q=90"
            alt="Hambúrguer artesanal com queijo e salada"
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

      <section className="ticker" aria-label="Soberano Sandwiches">
        <div>
          SOBERANO SANDWICHES <span>✦</span> O MELHOR DE MOGI <span>✦</span> SABOR IRRESISTÍVEL{" "}
          <span>✦</span> A EXPERIÊNCIA COMPLETA <span>✦</span> SOBERANO SANDWICHES <span>✦</span>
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

        <div className="category-bar">
          {["Todos", ...categories].map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={category === item ? "category active" : "category"}
            >
              {item}
            </button>
          ))}
        </div>

        {menuLoading ? (
          <div className="menu-empty"><p>Carregando cardápio...</p></div>
        ) : menuError ? (
          <div className="menu-empty">
            <p>{menuError}</p>
            <button className="button button-primary" onClick={() => window.location.reload()}>TENTAR NOVAMENTE</button>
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
              <article className="product-card" key={product.id}>
                <div className="product-image">
                  <img src={product.image} alt={product.name} loading="lazy" />
                  {product.tag && <span className="product-tag">{product.tag}</span>}
                  <button
                    className="quick-add"
                    onClick={() => product.customizations.length > 0 ? openCustomizer(product) : addToCart(product)}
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
                    <h3>{product.name}</h3>
                    <strong>{money(product.price)}</strong>
                  </div>
                  <p>{product.description}</p>
                  <div className="product-actions">
                    <button className="add-link" onClick={() => product.customizations.length > 0 ? openCustomizer(product) : addToCart(product)} disabled={!product.available}>
                      {product.available ? <>ADICIONAR <Plus size={14} /></> : "INDISPONÍVEL"}
                    </button>
                    {product.customizations.length > 0 && product.available && (
                      <button className="customize-link" onClick={() => openCustomizer(product)}>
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
            aria-label={`Personalizar ${customizingProduct.name}`}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="addon-modal-header">
              <div>
                <span>PERSONALIZAR LANCHE</span>
                <h3>{customizingProduct.name}</h3>
                <p>{customizingProduct.description}</p>
              </div>
              <button
                className="close-drawer"
                onClick={() => setCustomizingProduct(null)}
                aria-label="Fechar"
              >
                <X />
              </button>
            </div>
            {customizingProduct.customizations.map((group) => (
              <section className="addon-group" key={group.id}>
                <div className="addon-list-title">
                  <strong>{group.name.toUpperCase()}</strong>
                  <span>
                    {selectedAddons.filter((item) => item.groupId === group.id).length} selecionada(s)
                    {group.min > 0 ? ` • obrigatório` : ""}
                  </span>
                </div>
                <div className="addon-grid">
                  {group.options.filter((option) => option.available).map((option) => {
                    const active = selectedAddons.some((item) => item.id === option.id);
                    return (
                      <button
                        key={option.id}
                        type="button"
                        className={active ? "addon-option active" : "addon-option"}
                        onClick={() => toggleAddon(option, group.max)}
                      >
                        <span className="addon-check">{active && <Check size={12} />}</span>
                        <span className="addon-name">{option.name}</span>
                        <strong>{option.price > 0 ? money(option.price) : "Incluso"}</strong>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
            {customizationError && <p className="min-order-warning">{customizationError}</p>}
            <div className="addon-modal-footer">
              <div>
                <span>Total do item</span>
                <strong>{money(customizingUnitTotal)}</strong>
              </div>
              <button
                type="button"
                className="button button-primary"
                onClick={confirmCustomization}
              >
                ADICIONAR AO PEDIDO <Plus size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {cartOpen && (
        <div className="drawer-backdrop" onClick={() => setCartOpen(false)}>
          <aside className="cart-drawer" onClick={(event) => event.stopPropagation()}>
            <div className="drawer-header">
              <div>
                <span>SEU PEDIDO</span>
                <h2>
                  NA SACOLA <b>({count})</b>
                </h2>
              </div>
              <button
                className="close-drawer"
                onClick={() => setCartOpen(false)}
                aria-label="Fechar"
              >
                <X />
              </button>
            </div>
            {cart.length === 0 ? (
              <div className="empty-cart">
                <ShoppingBag size={38} />
                <h3>Sua sacola está vazia.</h3>
                <p>Tem coisa boa esperando por você.</p>
                <button className="button button-primary" onClick={() => setCartOpen(false)}>
                  VER CARDÁPIO
                </button>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map((item) => (
                    <div className="cart-item" key={item.cartItemId}>
                      <img src={item.product.image} alt="" />
                      <div className="cart-item-main">
                        <strong>{item.product.name}</strong>
                        <span>{money(getUnitPrice(item))}</span>
                        {item.addons.length > 0 && (
                          <div className="cart-item-addons">
                            {item.addons.map((addon) => `${addon.groupName}: ${addon.name}`).join(" • ")}
                          </div>
                        )}
                        <div className="quantity">
                          <button
                            onClick={() => changeQuantity(item.cartItemId, -1)}
                            aria-label="Diminuir"
                          >
                            <Minus size={13} />
                          </button>
                          <b>{item.quantity}</b>
                          <button
                            onClick={() => changeQuantity(item.cartItemId, 1)}
                            aria-label="Aumentar"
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
                  placeholder="Ponto da carne, retirar algum ingrediente, troco, endereço..."
                />
                {belowMinOrder && (
                  <div className="min-order-warning">
                    Pedido mínimo de {money(MIN_ORDER_VALUE)}. Faltam{" "}
                    {money(MIN_ORDER_VALUE - total)}.
                  </div>
                )}
                <div className="cart-total">
                  <span>Total do pedido</span>
                  <strong>{money(total)}</strong>
                </div>
                <button className="button button-primary checkout-button" onClick={sendOrder}>
                  ENVIAR PELO WHATSAPP <ArrowRight size={17} />
                </button>
                <p className="checkout-note">
                  A equipe confirmará os itens, valores, entrega e taxas pelo WhatsApp.
                </p>
              </>
            )}
          </aside>
        </div>
      )}
    </main>
  );
}
