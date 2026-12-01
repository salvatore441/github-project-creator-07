import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Crown, Clock3, Flame, Instagram, MapPin, Menu, Minus, Plus, ShoppingBag, X, Phone } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Soberano Sandwiches — O melhor de Mogi" },
      { name: "description", content: "Soberano Sandwiches. Sanduíches caprichados e sabor irresistível em Mogi das Cruzes. Peça pelo WhatsApp." },
      { property: "og:title", content: "Soberano Sandwiches — O melhor de Mogi" },
      { property: "og:description", content: "A experiência completa em cada mordida." },
    ],
  }),
  component: HomePage,
});

type Product = { id: number; name: string; description: string; price: number; category: string; image: string; tag?: string };
type CartItem = { product: Product; quantity: number };

// Conteúdo demonstrativo: substitua pelos itens, descrições e preços confirmados pela Soberano.
const products: Product[] = [
  { id: 1, name: "Soberano Clássico", description: "Pão macio, hambúrguer suculento, queijo, salada fresca e molho da casa.", price: 29.9, category: "Sanduíches", image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900&q=85", tag: "O clássico" },
  { id: 2, name: "X-Bacon", description: "Hambúrguer, queijo derretido, bacon crocante e combinação especial da casa.", price: 31.0, category: "Sanduíches", image: "https://images.unsplash.com/photo-1553979459-d2229ba7433a?w=900&q=85", tag: "Queridinho" },
  { id: 3, name: "Duplo Soberano", description: "Dois hambúrgueres, queijo em dobro e muito sabor em cada camada.", price: 38.9, category: "Sanduíches", image: "https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=900&q=85" },
  { id: 4, name: "Cheddar & Bacon", description: "Hambúrguer grelhado, cheddar cremoso e bacon crocante.", price: 36.9, category: "Sanduíches", image: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=900&q=85" },
  { id: 5, name: "Frango Crocante", description: "Frango empanado, queijo, salada e molho especial.", price: 29.9, category: "Sanduíches", image: "https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=900&q=85" },
  { id: 6, name: "Batata Soberana", description: "Porção de batatas douradas, crocantes por fora e macias por dentro.", price: 18.9, category: "Porções", image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=900&q=85" },
  { id: 7, name: "Fritas com Cheddar", description: "Batatas cobertas com cheddar cremoso.", price: 24.9, category: "Porções", image: "https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?w=900&q=85", tag: "Para compartilhar" },
  { id: 8, name: "Milk-shake", description: "Cremoso e gelado. Consulte os sabores disponíveis.", price: 19.9, category: "Bebidas", image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=900&q=85" },
  { id: 9, name: "Refrigerante", description: "Consulte os sabores e tamanhos disponíveis.", price: 7.0, category: "Bebidas", image: "https://images.unsplash.com/photo-1581636625402-29b2a704ef13?w=900&q=85" },
];

const categories = ["Todos", "Sanduíches", "Porções", "Bebidas"];
const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const whatsapp = "5511974236649";

function HomePage() {
  const [category, setCategory] = useState("Todos");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notes, setNotes] = useState("");
  const visibleProducts = useMemo(() => category === "Todos" ? products : products.filter((p) => p.category === category), [category]);
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  function add(product: Product) {
    setCart((current) => {
      const found = current.find((item) => item.product.id === product.id);
      return found ? current.map((item) => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item) : [...current, { product, quantity: 1 }];
    });
  }
  function changeQuantity(id: number, delta: number) {
    setCart((current) => current.map((item) => item.product.id === id ? { ...item, quantity: item.quantity + delta } : item).filter((item) => item.quantity > 0));
  }
  function sendOrder() {
    const lines = cart.map((item) => `${item.quantity}x ${item.product.name} — ${money(item.product.price * item.quantity)}`).join("\n");
    const message = encodeURIComponent(`Olá, Soberano! Quero fazer este pedido:\n\n${lines}\n\nTotal parcial: ${money(total)}\nObservações: ${notes || "Nenhuma"}\n\nPor favor, confirme disponibilidade, entrega e valor final.`);
    window.open(`https://wa.me/${whatsapp}?text=${message}`, "_blank", "noopener,noreferrer");
  }

  return (
    <main>
      <div className="announcement"><Crown size={14} /> SOBERANO SANDWICHES <span>•</span> O MELHOR DE MOGI</div>
      <header className="site-header">
        <a className="brand" href="#inicio" aria-label="Soberano Sandwiches início"><span className="brand-emblem"><Crown size={25} /><b>S</b></span><span className="brand-name">SOBERANO<span>SANDWICHES</span></span></a>
        <nav className={mobileMenu ? "nav-links open" : "nav-links"}>
          <a href="#cardapio" onClick={() => setMobileMenu(false)}>Cardápio</a><a href="#sobre" onClick={() => setMobileMenu(false)}>Nossa marca</a><a href="#contato" onClick={() => setMobileMenu(false)}>Contato</a>
        </nav>
        <div className="header-actions"><a className="header-phone" href="https://wa.me/5511974236649" target="_blank" rel="noreferrer"><Phone size={15} /> Peça pelo WhatsApp</a><button className="cart-button" onClick={() => setCartOpen(true)}><ShoppingBag size={17} /><span>Meu pedido</span><b>{count}</b></button><button className="mobile-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Abrir menu">{mobileMenu ? <X /> : <Menu />}</button></div>
      </header>

      <section className="hero" id="inicio">
        <div className="hero-copy"><div className="eyebrow"><span /> SABOR QUE IMPÕE RESPEITO</div><h1>O MELHOR<br /><em>DE MOGI.</em></h1><p>Sanduíches preparados para quem leva sabor a sério. Escolha o seu favorito e descubra uma experiência completa em cada mordida.</p><div className="hero-buttons"><a className="button button-primary" href="#cardapio">CONHEÇA O CARDÁPIO <ArrowUpRight size={17} /></a><a className="text-link" href="https://www.instagram.com/soberano_sandwiches25/" target="_blank" rel="noreferrer"><Instagram size={16} /> Siga no Instagram</a></div><div className="hero-proof"><div className="proof-icon"><Crown size={20} /></div><div><strong>Soberano Sandwiches</strong><small>O melhor da região, com sabor irresistível.</small></div></div></div>
        <div className="hero-visual"><img src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1400&q=90" alt="Hambúrguer artesanal com queijo e salada" /><div className="hero-stamp"><Crown size={22} /><strong>SOBERANO</strong><small>SANDWICHES</small></div><div className="hero-caption">A EXPERIÊNCIA COMPLETA <span>EM CADA MORDIDA.</span></div></div>
      </section>

      <section className="ticker" aria-label="Soberano Sandwiches"><div>SOBERANO SANDWICHES <span>✦</span> O MELHOR DE MOGI <span>✦</span> SABOR IRRESISTÍVEL <span>✦</span> A EXPERIÊNCIA COMPLETA <span>✦</span> SOBERANO SANDWICHES <span>✦</span></div></section>

      <section className="menu-section section-wrap" id="cardapio">
        <div className="section-heading"><div><div className="eyebrow"><span /> ESCOLHA O SEU FAVORITO</div><h2>RESPEITO À FOME.<br /><em>SABOR SOBERANO.</em></h2></div><p>Seu próximo favorito pode estar a um clique. Monte seu pedido e fale diretamente com a nossa equipe.</p></div>
        <div className="menu-notice">CARDÁPIO DEMONSTRATIVO — produtos, descrições e preços precisam ser confirmados pela Soberano.</div>
        <div className="category-bar">{categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={category === item ? "category active" : "category"}>{item}</button>)}</div>
        <div className="product-grid">{visibleProducts.map((product) => <article className="product-card" key={product.id}><div className="product-image"><img src={product.image} alt={product.name} loading="lazy" />{product.tag && <span className="product-tag">{product.tag}</span>}<button className="quick-add" onClick={() => add(product)} aria-label={`Adicionar ${product.name}`}><Plus size={20} /></button></div><div className="product-info"><div className="product-category">{product.category}</div><div className="product-title-row"><h3>{product.name}</h3><strong>{money(product.price)}</strong></div><p>{product.description}</p><button className="add-link" onClick={() => add(product)}>ADICIONAR AO PEDIDO <Plus size={14} /></button></div></article>)}</div>
      </section>

      <section className="manifesto" id="sobre"><div className="manifesto-image"><img src="https://images.unsplash.com/photo-1550547660-d9450f859349?w=1200&q=85" alt="Sanduíche artesanal com queijo derretido" /></div><div className="manifesto-copy"><div className="eyebrow"><span /> NOSSA ESSÊNCIA</div><h2>O SABOR<br /><em>É SOBERANO.</em></h2><p>Uma boa experiência começa no primeiro olhar e fica na memória depois da última mordida. A Soberano Sandwiches acredita em sanduíches caprichados, combinações generosas e sabor que faz voltar.</p><div className="manifesto-signature"><Crown size={18} /> SOBERANO SANDWICHES <span>— O MELHOR DE MOGI.</span></div></div></section>

      <section className="service-strip"><div><Clock3 /><strong>FEITO COM CAPRICHO</strong><span>Sabor em cada detalhe.</span></div><div><ShoppingBag /><strong>DELIVERY</strong><span>Peça e receba em casa.</span></div><div><MapPin /><strong>MOGI DAS CRUZES</strong><span>O sabor da nossa região.</span></div></section>

      <section className="visit section-wrap" id="contato"><div><div className="eyebrow"><span /> PEÇA AGORA</div><h2>BORA DE<br /><em>SOBERANO?</em></h2><p>Escolha seus favoritos e fale com a nossa equipe pelo WhatsApp.</p><a href="https://wa.me/5511974236649" target="_blank" rel="noreferrer" className="button button-primary">PEDIR PELO WHATSAPP <ArrowRight size={17} /></a><div className="contact-numbers"><a href="tel:+5511974314533">(11) 97431-4533</a><a href="tel:+5511974236649">(11) 97423-6649</a></div></div><div className="visit-card"><div className="visit-card-top"><span>SOBERANO</span><Crown /></div><h3>O MELHOR<br />DE MOGI.</h3><div className="visit-card-bottom"><span>SANDWICHES</span><span>DESDE SEMPRE</span></div></div></section>

      <footer className="footer"><a className="brand brand-footer" href="#inicio"><span className="brand-emblem"><Crown size={21} /><b>S</b></span><span className="brand-name">SOBERANO<span>SANDWICHES</span></span></a><p>O melhor da região, favorecendo um sabor irresistível.</p><div className="footer-social"><a href="https://www.instagram.com/soberano_sandwiches25/" target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={18} /></a><a href="#inicio">VOLTAR AO TOPO ↑</a></div><small>© {new Date().getFullYear()} SOBERANO SANDWICHES. TODOS OS DIREITOS RESERVADOS.</small></footer>

      {cartOpen && <div className="drawer-backdrop" onClick={() => setCartOpen(false)}><aside className="cart-drawer" onClick={(event) => event.stopPropagation()}><div className="drawer-header"><div><span>SEU PEDIDO</span><h2>NA SACOLA <b>({count})</b></h2></div><button className="close-drawer" onClick={() => setCartOpen(false)} aria-label="Fechar"><X /></button></div>{cart.length === 0 ? <div className="empty-cart"><ShoppingBag size={38} /><h3>Sua sacola está vazia.</h3><p>Tem coisa boa esperando por você.</p><button className="button button-primary" onClick={() => setCartOpen(false)}>VER CARDÁPIO</button></div> : <><div className="cart-items">{cart.map((item) => <div className="cart-item" key={item.product.id}><img src={item.product.image} alt="" /><div className="cart-item-main"><strong>{item.product.name}</strong><span>{money(item.product.price)}</span><div className="quantity"><button onClick={() => changeQuantity(item.product.id, -1)} aria-label="Diminuir"><Minus size={13} /></button><b>{item.quantity}</b><button onClick={() => changeQuantity(item.product.id, 1)} aria-label="Aumentar"><Plus size={13} /></button></div></div></div>)}</div><label className="notes-label" htmlFor="order-notes">OBSERVAÇÕES DO PEDIDO</label><textarea id="order-notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Algum detalhe para o seu pedido..." /><div className="cart-total"><span>Total parcial demonstrativo</span><strong>{money(total)}</strong></div><button className="button button-primary checkout-button" onClick={sendOrder}>ENVIAR PELO WHATSAPP <ArrowRight size={17} /></button><p className="checkout-note">A equipe confirmará os itens, valores, entrega e taxas pelo WhatsApp.</p></>}</aside></div>}
    </main>
  );
}
