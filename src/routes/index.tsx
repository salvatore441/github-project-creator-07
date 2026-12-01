import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, ChefHat, Clock3, Flame, Instagram, MapPin, Menu, Minus, Plus, ShoppingBag, X } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Chapa 07 — Hambúrguer de verdade" },
      { name: "description", content: "Hambúrguer artesanal feito na chapa, com ingredientes de verdade. Escolha o seu e peça." },
      { property: "og:title", content: "Chapa 07 — Hambúrguer de verdade" },
      { property: "og:description", content: "Do clássico ao mais parrudo. Tudo montado na hora." },
    ],
  }),
  component: HomePage,
});

type Product = { id: number; name: string; description: string; price: number; category: string; image: string; tag?: string };
type CartItem = { product: Product; quantity: number };

const products: Product[] = [
  { id: 1, name: "Cheese Salada", description: "Pão brioche, burger smash 160g, queijo prato, alface, tomate e maionese da casa.", price: 29.9, category: "Clássicos", image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900&q=85", tag: "O queridinho" },
  { id: 2, name: "Cheese Bacon", description: "Burger 160g, queijo cheddar, bacon crocante e molho especial no brioche.", price: 34.9, category: "Clássicos", image: "https://images.unsplash.com/photo-1553979459-d2229ba7433a?w=900&q=85" },
  { id: 3, name: "Duplo Smash", description: "Dois smash burgers, dobro de queijo, cebola na chapa e molho da casa.", price: 38.9, category: "Parrudos", image: "https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=900&q=85", tag: "Pra matar a fome" },
  { id: 4, name: "Barbecue Melt", description: "Burger 180g, cheddar cremoso, cebola caramelizada e barbecue defumado.", price: 39.9, category: "Parrudos", image: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=900&q=85" },
  { id: 5, name: "Chicken Crispy", description: "Frango empanado crocante, queijo, alface e maionese levemente picante.", price: 31.9, category: "Diferentões", image: "https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=900&q=85" },
  { id: 6, name: "Veggie da Chapa", description: "Burger vegetal, queijo, rúcula, tomate e molho verde no pão brioche.", price: 32.9, category: "Diferentões", image: "https://images.unsplash.com/photo-1520072959219-c595dc870360?w=900&q=85" },
  { id: 7, name: "Fritas da Casa", description: "Porção de batatas douradas, crocantes por fora e macias por dentro.", price: 18.9, category: "Acompanhamentos", image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=900&q=85" },
  { id: 8, name: "Fritas com Cheddar & Bacon", description: "Batatas cobertas com cheddar cremoso e bacon crocante.", price: 27.9, category: "Acompanhamentos", image: "https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?w=900&q=85", tag: "Favorita" },
  { id: 9, name: "Milk-shake de Chocolate", description: "Cremoso, gelado e feito para acompanhar seu burger.", price: 19.9, category: "Bebidas", image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=900&q=85" },
  { id: 10, name: "Refrigerante Lata", description: "Consulte os sabores disponíveis.", price: 7.0, category: "Bebidas", image: "https://images.unsplash.com/photo-1581636625402-29b2a704ef13?w=900&q=85" },
];

const categories = ["Todos", "Clássicos", "Parrudos", "Diferentões", "Acompanhamentos", "Bebidas"];
const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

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
    const phone = ""; // Configure com DDI + DDD + número, somente dígitos.
    if (!phone) {
      alert("Para ativar os pedidos pelo WhatsApp, configure o número da hamburgueria na função sendOrder em src/routes/index.tsx.");
      return;
    }
    const lines = cart.map((item) => `${item.quantity}x ${item.product.name} — ${money(item.product.price * item.quantity)}`).join("\n");
    const message = encodeURIComponent(`Olá! Quero fazer este pedido:\n\n${lines}\n\nTotal: ${money(total)}\nObservações: ${notes || "Nenhuma"}`);
    window.open(`https://wa.me/${phone}?text=${message}`, "_blank", "noopener,noreferrer");
  }

  return (
    <main>
      <div className="announcement"><Flame size={14} /> FEITO NA CHAPA. FEITO NA HORA. <span>•</span> PEÇA SEM COMPLICAÇÃO.</div>
      <header className="site-header">
        <a className="brand" href="#inicio" aria-label="Chapa 07 início"><span className="brand-mark">C<span>07</span></span><span className="brand-name">CHAPA<span>BURGER & GRILL</span></span></a>
        <nav className={mobileMenu ? "nav-links open" : "nav-links"}>
          <a href="#cardapio" onClick={() => setMobileMenu(false)}>Cardápio</a><a href="#sobre" onClick={() => setMobileMenu(false)}>Nossa chapa</a><a href="#visite" onClick={() => setMobileMenu(false)}>Onde estamos</a>
        </nav>
        <div className="header-actions"><button className="cart-button" onClick={() => setCartOpen(true)}><ShoppingBag size={17} /><span>Meu pedido</span><b>{count}</b></button><button className="mobile-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Abrir menu">{mobileMenu ? <X /> : <Menu />}</button></div>
      </header>

      <section className="hero" id="inicio">
        <div className="hero-copy"><div className="eyebrow"><span /> HAMBÚRGUER ARTESANAL</div><h1>SEM FRESCURA.<br /><em>SÓ</em> <span>SABOR.</span></h1><p>Do clássico ao mais parrudo, tudo montado na hora. Escolha o seu, escreva as observações e deixe a chapa com a gente.</p><div className="hero-buttons"><a className="button button-primary" href="#cardapio">VER CARDÁPIO <ArrowUpRight size={17} /></a><a className="text-link" href="#sobre">Conheça a Chapa <ArrowRight size={15} /></a></div><div className="hero-proof"><div className="proof-icon"><ChefHat size={19} /></div><div><strong>Feito na hora</strong><small>Do preparo à sua primeira mordida.</small></div></div></div>
        <div className="hero-visual"><img src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1400&q=90" alt="Hambúrguer artesanal suculento com queijo e salada" /><div className="hero-sticker"><span>NA</span><strong>CHAPA</strong><small>DESDE SEMPRE</small></div><div className="hero-caption">BATEU A FOME? <span>A GENTE RESOLVE.</span></div></div>
      </section>

      <section className="ticker" aria-label="Diferenciais"><div>CARNE DE VERDADE <span>✳</span> PÃO MACIO <span>✳</span> QUEIJO DERRETIDO <span>✳</span> MOLHO DA CASA <span>✳</span> SEM ECONOMIZAR NO RECHEIO <span>✳</span> CARNE DE VERDADE <span>✳</span></div></section>

      <section className="menu-section section-wrap" id="cardapio">
        <div className="section-heading"><div><div className="eyebrow"><span /> ESCOLHA O SEU</div><h2>O CARDÁPIO<br /><em>DA CASA.</em></h2></div><p>Ingredientes de verdade, combinações sem miséria e aquele cuidado em cada pedido.</p></div>
        <div className="category-bar">{categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={category === item ? "category active" : "category"}>{item}</button>)}</div>
        <div className="product-grid">{visibleProducts.map((product) => <article className="product-card" key={product.id}><div className="product-image"><img src={product.image} alt={product.name} loading="lazy" />{product.tag && <span className="product-tag">{product.tag}</span>}<button className="quick-add" onClick={() => add(product)} aria-label={`Adicionar ${product.name}`}><Plus size={20} /></button></div><div className="product-info"><div className="product-category">{product.category}</div><div className="product-title-row"><h3>{product.name}</h3><strong>{money(product.price)}</strong></div><p>{product.description}</p><button className="add-link" onClick={() => add(product)}>ADICIONAR AO PEDIDO <Plus size={14} /></button></div></article>)}</div>
      </section>

      <section className="manifesto" id="sobre"><div className="manifesto-image"><img src="https://images.unsplash.com/photo-1550547660-d9450f859349?w=1200&q=85" alt="Hambúrguer artesanal preparado na chapa" /></div><div className="manifesto-copy"><div className="eyebrow"><span /> NOSSO JEITO DE FAZER</div><h2>RESPEITO AO<br />BURGER. <em>E À FOME.</em></h2><p>Aqui não tem atalho: pão no ponto, carne bem selada, queijo derretendo e montagem caprichada. A gente acredita que um bom hambúrguer não precisa de discurso complicado. Precisa ser bom de verdade.</p><div className="manifesto-signature">CHAPA 07 <span>— SEM ECONOMIZAR NO RECHEIO.</span></div></div></section>

      <section className="service-strip"><div><Clock3 /><strong>PREPARO NA HORA</strong><span>Pedido feito, burger na chapa.</span></div><div><ShoppingBag /><strong>DELIVERY</strong><span>Receba sem sair de casa.</span></div><div><MapPin /><strong>RETIRADA</strong><span>Passou, pegou, partiu.</span></div></section>

      <section className="visit section-wrap" id="visite"><div><div className="eyebrow"><span /> CHEGA MAIS</div><h2>BORA matar<br /><em>ESSA FOME?</em></h2><p>Escolha seus favoritos e monte seu pedido. A chapa já está quente.</p><a href="#cardapio" className="button button-primary">MONTAR MEU PEDIDO <ArrowRight size={17} /></a></div><div className="visit-card"><div className="visit-card-top"><span>CHAPA 07</span><Flame /></div><h3>UM BOM BURGER<br />MUDA O DIA.</h3><div className="visit-card-bottom"><span>BURGER & GRILL</span><span>07 / 07</span></div></div></section>

      <footer className="footer"><a className="brand brand-footer" href="#inicio"><span className="brand-mark">C<span>07</span></span><span className="brand-name">CHAPA<span>BURGER & GRILL</span></span></a><p>Hambúrguer de verdade. Sem conversa fiada.</p><div className="footer-social"><a href="#visite" aria-label="Instagram"><Instagram size={18} /></a><a href="#inicio">VOLTAR AO TOPO ↑</a></div><small>© {new Date().getFullYear()} CHAPA 07. TODOS OS DIREITOS RESERVADOS.</small></footer>

      {cartOpen && <div className="drawer-backdrop" onClick={() => setCartOpen(false)}><aside className="cart-drawer" onClick={(event) => event.stopPropagation()}><div className="drawer-header"><div><span>SEU PEDIDO</span><h2>NA SACOLA <b>({count})</b></h2></div><button className="close-drawer" onClick={() => setCartOpen(false)} aria-label="Fechar"><X /></button></div>{cart.length === 0 ? <div className="empty-cart"><ShoppingBag size={38} /><h3>Sua sacola está vazia.</h3><p>Tem coisa boa esperando por você.</p><button className="button button-primary" onClick={() => setCartOpen(false)}>VER CARDÁPIO</button></div> : <><div className="cart-items">{cart.map((item) => <div className="cart-item" key={item.product.id}><img src={item.product.image} alt="" /><div className="cart-item-main"><strong>{item.product.name}</strong><span>{money(item.product.price)}</span><div className="quantity"><button onClick={() => changeQuantity(item.product.id, -1)} aria-label="Diminuir"><Minus size={13} /></button><b>{item.quantity}</b><button onClick={() => changeQuantity(item.product.id, 1)} aria-label="Aumentar"><Plus size={13} /></button></div></div></div>)}</div><label className="notes-label" htmlFor="order-notes">OBSERVAÇÕES DO PEDIDO</label><textarea id="order-notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Sem cebola, ponto da carne, algum detalhe..." /><div className="cart-total"><span>Total parcial</span><strong>{money(total)}</strong></div><button className="button button-primary checkout-button" onClick={sendOrder}>CONTINUAR PEDIDO <ArrowRight size={17} /></button><p className="checkout-note">Entrega e taxas são confirmadas no atendimento.</p></>}</aside></div>}
    </main>
  );
}
