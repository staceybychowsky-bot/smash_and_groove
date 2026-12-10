/**
 * Smash & Groove — menu catalogue and promo codes.
 *
 * PLACEHOLDER DATA: dish names, descriptions and prices are sample content for
 * this frontend build. Replace them with the restaurant's real menu (or load it
 * from an API) before launch. `image` values are Unsplash photo IDs.
 */
(function () {
  "use strict";

  const HJ = (window.HJ = window.HJ || {});

  HJ.categories = [
    { id: "all", label: "All" },
    { id: "burgers", label: "Burgers" },
    { id: "pizza", label: "Pizza" },
    { id: "chicken", label: "Fried Chicken" },
    { id: "sandwiches", label: "Sandwiches" },
    { id: "sides", label: "Fries & Sides" },
    { id: "desserts", label: "Desserts" },
    { id: "beverages", label: "Beverages" },
  ];

  /* Reusable size presets: `delta` is added to the base price. */
  const SIZES = {
    burger: [
      { id: "single", label: "Single", delta: 0 },
      { id: "double", label: "Double patty", delta: 3 },
    ],
    pizza: [
      { id: "10in", label: '10" Small', delta: 0 },
      { id: "12in", label: '12" Medium', delta: 3.5 },
      { id: "14in", label: '14" Large', delta: 6.5 },
    ],
    chicken: [
      { id: "6pc", label: "6 pieces", delta: 0 },
      { id: "10pc", label: "10 pieces", delta: 5.5 },
      { id: "16pc", label: "16 pieces", delta: 11 },
    ],
    sandwich: [
      { id: "regular", label: "Regular", delta: 0 },
      { id: "footlong", label: "Footlong", delta: 3.5 },
    ],
    side: [
      { id: "regular", label: "Regular", delta: 0 },
      { id: "large", label: "Large", delta: 1.75 },
    ],
    drink: [
      { id: "small", label: "Small", delta: 0 },
      { id: "medium", label: "Medium", delta: 0.75 },
      { id: "large", label: "Large", delta: 1.5 },
    ],
    single: [{ id: "regular", label: "Regular", delta: 0 }],
  };

  HJ.products = [
    /* ---------------- Burgers ---------------- */
    {
      id: "classic-jam-burger",
      name: "The Classic Smash",
      category: "burgers",
      price: 12.99,
      image: "photo-1568901346375-23c9450c58cd",
      description: "Smashed beef, aged cheddar, house pickles and our signature Groove sauce.",
      details:
        "Our flagship burger: a hand-smashed 100% beef patty seared on a scorching flat-top for crispy edges, aged cheddar, crisp lettuce, tomato, house-made pickles and the secret Groove sauce on a toasted brioche bun.",
      badges: ["bestseller"],
      popular: true,
      calories: 780,
      prepTime: "12 min",
      sizes: SIZES.burger,
    },
    {
      id: "double-smash",
      name: "Double Smash Royale",
      category: "burgers",
      price: 15.49,
      image: "photo-1550547660-d9450f859349",
      description: "Two crispy-edged patties, double American cheese, caramelised onions.",
      details:
        "Two thin smashed patties with lacy, caramelised edges, two slices of melty American cheese, slow-cooked onions, mustard and a smear of garlic aioli. Big, messy, unforgettable.",
      badges: ["hot"],
      popular: true,
      calories: 1040,
      prepTime: "14 min",
      sizes: SIZES.burger,
    },
    {
      id: "bbq-bacon-stack",
      name: "BBQ Bacon Stack",
      category: "burgers",
      price: 14.99,
      image: "photo-1553979459-d2229ba7433b",
      description: "Smoky BBQ glaze, crispy streaky bacon, onion rings and smoked gouda.",
      details:
        "A juicy beef patty brushed with hickory BBQ glaze, layered with crispy streaky bacon, a golden onion ring and smoked gouda. Finished with pickled jalapeños for a gentle kick.",
      badges: [],
      popular: false,
      calories: 960,
      prepTime: "14 min",
      sizes: SIZES.burger,
    },
    {
      id: "crispy-chicken-burger",
      name: "Hot Honey Chicken Burger",
      category: "burgers",
      price: 13.49,
      image: "photo-1606755962773-d324e0a13086",
      description: "Buttermilk fried thigh, hot honey drizzle, slaw and pickles.",
      details:
        "A 24-hour buttermilk-brined chicken thigh, double dredged and fried until shatteringly crisp, then drizzled with chilli-infused hot honey. Topped with tangy slaw and pickles.",
      badges: ["new"],
      popular: true,
      calories: 840,
      prepTime: "13 min",
      sizes: SIZES.burger,
    },
    {
      id: "veggie-jam",
      name: "Garden Groove (Veggie)",
      category: "burgers",
      price: 12.49,
      image: "photo-1520072959219-c595dc870360",
      description: "Charred plant-based patty, avocado, roasted peppers, vegan mayo.",
      details:
        "A smoky plant-based patty with sliced avocado, fire-roasted red peppers, rocket and vegan chipotle mayo on a toasted seeded bun. Ask for a vegan bun swap in special instructions.",
      badges: ["veg"],
      popular: false,
      calories: 620,
      prepTime: "12 min",
      sizes: SIZES.burger,
    },

    /* ---------------- Pizza ---------------- */
    {
      id: "margherita",
      name: "Margherita Vibes",
      category: "pizza",
      price: 11.99,
      image: "photo-1574071318508-1cdbab80d002",
      description: "San Marzano tomato, fior di latte, fresh basil, olive oil.",
      details:
        "Our 48-hour fermented dough, stretched thin and blistered in a scorching oven. Topped with San Marzano tomato sauce, fior di latte, torn basil and a drizzle of extra-virgin olive oil.",
      badges: ["veg"],
      popular: false,
      calories: 820,
      prepTime: "15 min",
      sizes: SIZES.pizza,
    },
    {
      id: "pepperoni-jam",
      name: "Pepperoni Groove",
      category: "pizza",
      price: 13.99,
      image: "photo-1628840042765-356cda07504e",
      description: "Cupping pepperoni, mozzarella, hot honey and chilli flakes.",
      details:
        "Generous layers of cup-and-char pepperoni over mozzarella and tomato, finished with a hot honey drizzle and chilli flakes. Sweet heat in every slice.",
      badges: ["bestseller"],
      popular: true,
      calories: 980,
      prepTime: "15 min",
      sizes: SIZES.pizza,
    },
    {
      id: "bbq-chicken-pizza",
      name: "Smoky BBQ Chicken",
      category: "pizza",
      price: 14.49,
      image: "photo-1565299624946-b28f40a0ae38",
      description: "BBQ base, roast chicken, red onion, smoked mozzarella, coriander.",
      details:
        "A tangy BBQ sauce base topped with roast chicken, thin-sliced red onion, smoked mozzarella and fresh coriander. A crowd favourite for sharing.",
      badges: [],
      popular: false,
      calories: 1010,
      prepTime: "16 min",
      sizes: SIZES.pizza,
    },
    {
      id: "four-cheese",
      name: "Four Cheese Groove",
      category: "pizza",
      price: 13.49,
      image: "photo-1513104890138-7c749659a591",
      description: "Mozzarella, gorgonzola, parmesan and ricotta on a garlic base.",
      details:
        "A white garlic-cream base with mozzarella, gorgonzola, aged parmesan and dollops of ricotta. Finished with cracked black pepper and a little lemon zest.",
      badges: ["veg"],
      popular: false,
      calories: 1080,
      prepTime: "15 min",
      sizes: SIZES.pizza,
    },

    /* ---------------- Fried Chicken ---------------- */
    {
      id: "crispy-bucket",
      name: "Groove Crispy Bucket",
      category: "chicken",
      price: 16.99,
      image: "photo-1626082927389-6cd097cdc6ec",
      description: "Southern-style fried chicken with our 11-spice crunchy coating.",
      details:
        "Bone-in chicken pieces, brined overnight and coated in our 11-spice seasoned flour, fried until deep golden. Served with two dips of your choice — tell us which in special instructions.",
      badges: ["bestseller"],
      popular: true,
      calories: 1350,
      prepTime: "18 min",
      sizes: SIZES.chicken,
    },
    {
      id: "hot-honey-tenders",
      name: "Hot Honey Tenders",
      category: "chicken",
      price: 11.49,
      image: "photo-1562967914-608f82629710",
      description: "Hand-breaded tenders tossed in sticky hot honey glaze.",
      details:
        "Juicy hand-breaded chicken tenders, tossed in sticky chilli honey glaze and sprinkled with sesame. Comes with ranch for dipping.",
      badges: ["hot"],
      popular: false,
      calories: 720,
      prepTime: "12 min",
      sizes: SIZES.chicken,
    },
    {
      id: "buffalo-wings",
      name: "Buffalo Wings",
      category: "chicken",
      price: 12.99,
      image: "photo-1527477396000-e27163b481c2",
      description: "Crispy wings in classic buffalo sauce with blue cheese dip.",
      details:
        "Double-fried chicken wings tossed in tangy, buttery buffalo sauce. Served with celery sticks and a cooling blue cheese dip.",
      badges: [],
      popular: false,
      calories: 890,
      prepTime: "15 min",
      sizes: SIZES.chicken,
    },

    /* ---------------- Sandwiches ---------------- */
    {
      id: "philly-cheesesteak",
      name: "Philly Cheesesteak",
      category: "sandwiches",
      price: 13.99,
      image: "photo-1528735602780-2552fd46c7af",
      description: "Shaved ribeye, peppers, onions and melted provolone on a hoagie.",
      details:
        "Thin-shaved ribeye seared with green peppers and onions, smothered in melted provolone and stuffed into a soft toasted hoagie roll.",
      badges: [],
      popular: false,
      calories: 910,
      prepTime: "12 min",
      sizes: SIZES.sandwich,
    },
    {
      id: "club-sandwich",
      name: "Triple Decker Club",
      category: "sandwiches",
      price: 11.99,
      image: "photo-1567234669003-dce7a7a88821",
      description: "Roast chicken, bacon, egg, lettuce, tomato and mayo, triple stacked.",
      details:
        "Three layers of toasted sourdough with roast chicken breast, crispy bacon, sliced egg, lettuce, tomato and herby mayo. Cut into quarters and served with pickles.",
      badges: [],
      popular: false,
      calories: 760,
      prepTime: "10 min",
      sizes: SIZES.sandwich,
    },
    {
      id: "grilled-cheese-deluxe",
      name: "Grilled Cheese Deluxe",
      category: "sandwiches",
      price: 9.99,
      image: "photo-1553909489-cd47e0907980",
      description: "Three-cheese melt on buttery sourdough with tomato relish.",
      details:
        "Cheddar, mozzarella and gruyère melted between thick slices of butter-griddled sourdough, served with a sweet tomato and chilli relish for dipping.",
      badges: ["veg"],
      popular: false,
      calories: 690,
      prepTime: "9 min",
      sizes: SIZES.sandwich,
    },

    /* ---------------- Fries & Sides ---------------- */
    {
      id: "loaded-fries",
      name: "Loaded Groove Fries",
      category: "sides",
      price: 7.99,
      image: "photo-1573080496219-bb080dd4f877",
      description: "Skin-on fries, cheese sauce, crispy bacon bits and spring onion.",
      details:
        "Our skin-on fries buried under warm cheddar sauce, crispy bacon bits, jalapeños, spring onions and a drizzle of Groove sauce. Built for sharing (or not).",
      badges: ["bestseller"],
      popular: true,
      calories: 740,
      prepTime: "8 min",
      sizes: SIZES.side,
    },
    {
      id: "classic-fries",
      name: "Sea Salt Fries",
      category: "sides",
      price: 3.99,
      image: "photo-1630384060421-cb20d0e0649d",
      description: "Golden skin-on fries, double cooked and dusted with sea salt.",
      details:
        "Hand-cut potatoes, blanched and fried twice for a fluffy inside and a crisp golden shell, finished with flaky sea salt.",
      badges: ["veg"],
      popular: false,
      calories: 380,
      prepTime: "6 min",
      sizes: SIZES.side,
    },
    {
      id: "onion-rings",
      name: "Beer-Battered Onion Rings",
      category: "sides",
      price: 5.49,
      image: "photo-1639024471283-03518883512d",
      description: "Thick-cut sweet onion rings in a light, crunchy batter.",
      details:
        "Thick-cut sweet onions dipped in a light, crunchy batter and fried until golden. Served with smoky chipotle mayo.",
      badges: ["veg"],
      popular: false,
      calories: 450,
      prepTime: "7 min",
      sizes: SIZES.side,
    },

    /* ---------------- Desserts ---------------- */
    {
      id: "lava-cake",
      name: "Molten Chocolate Lava",
      category: "desserts",
      price: 6.99,
      image: "photo-1606313564200-e75d5e30476c",
      description: "Warm chocolate cake with a gooey centre and vanilla ice cream.",
      details:
        "A rich dark chocolate sponge baked to order with a molten centre, served warm with a scoop of vanilla bean ice cream and a dusting of cocoa.",
      badges: ["new"],
      popular: false,
      calories: 610,
      prepTime: "10 min",
      sizes: SIZES.single,
    },
    {
      id: "glazed-donuts",
      name: "Glazed Donut Trio",
      category: "desserts",
      price: 5.49,
      image: "photo-1551024601-bec78aea704b",
      description: "Three fluffy donuts: classic glaze, chocolate and sprinkle.",
      details:
        "Three pillowy yeast-raised donuts, freshly fried and finished three ways: classic vanilla glaze, chocolate fudge and rainbow sprinkles.",
      badges: [],
      popular: false,
      calories: 720,
      prepTime: "5 min",
      sizes: SIZES.single,
    },
    {
      id: "sundae",
      name: "Caramel Crunch Sundae",
      category: "desserts",
      price: 5.99,
      image: "photo-1563805042-7684c019e1cb",
      description: "Vanilla soft serve, salted caramel, brownie bites and whipped cream.",
      details:
        "Creamy vanilla soft serve layered with salted caramel sauce, chewy brownie bites, toasted nuts and whipped cream, topped with a cherry.",
      badges: [],
      popular: false,
      calories: 560,
      prepTime: "4 min",
      sizes: SIZES.single,
    },

    /* ---------------- Beverages ---------------- */
    {
      id: "oreo-shake",
      name: "Cookies & Cream Shake",
      category: "beverages",
      price: 5.99,
      image: "photo-1572490122747-3968b75cc699",
      description: "Thick hand-spun shake with crushed cookies and whipped cream.",
      details:
        "Hand-spun vanilla ice cream blended with crushed chocolate cookies, topped with whipped cream and cookie crumbs. Thick enough to need a spoon.",
      badges: ["bestseller"],
      popular: true,
      calories: 690,
      prepTime: "4 min",
      sizes: SIZES.drink,
    },
    {
      id: "iced-coffee",
      name: "Cold Brew Iced Latte",
      category: "beverages",
      price: 4.49,
      image: "photo-1517701604599-bb29b565090c",
      description: "Slow-steeped cold brew over ice with your choice of milk.",
      details:
        "Our 18-hour cold brew poured over ice with fresh milk. Add oat milk or a shot of vanilla syrup in the special instructions.",
      badges: [],
      popular: false,
      calories: 140,
      prepTime: "3 min",
      sizes: SIZES.drink,
    },
    {
      id: "fresh-lemonade",
      name: "Fresh Mint Lemonade",
      category: "beverages",
      price: 3.99,
      image: "photo-1621263764928-df1444c5e859",
      description: "Freshly squeezed lemons, mint and a touch of cane sugar.",
      details:
        "Squeezed in-house every morning with fresh lemons, muddled mint and a touch of cane sugar. Bright, zingy and seriously refreshing.",
      badges: ["veg"],
      popular: false,
      calories: 120,
      prepTime: "3 min",
      sizes: SIZES.drink,
    },
    {
      id: "soda",
      name: "Classic Soda",
      category: "beverages",
      price: 2.49,
      image: "photo-1554866585-cd94860890b7",
      description: "Ice-cold fountain cola, diet cola or lemon-lime.",
      details: "Ice-cold fountain soda. Let us know your flavour (cola, diet cola or lemon-lime) in special instructions.",
      badges: [],
      popular: false,
      calories: 150,
      prepTime: "1 min",
      sizes: SIZES.drink,
    },

    /* ---------------- Combos (promo-only, not shown in menu tabs) ---------------- */
    {
      id: "jamz-combo",
      name: "The Groove Combo",
      category: "combos",
      price: 18.99,
      image: "photo-1594212699903-ec8a3eca50f5",
      description: "Classic Smash burger, Sea Salt fries and a medium soda.",
      details: "Our signature Classic Smash burger with a regular Sea Salt Fries and a medium Classic Soda. Swap your drink flavour in special instructions.",
      badges: ["hot"],
      popular: false,
      hidden: true,
      calories: 1290,
      prepTime: "14 min",
      sizes: SIZES.single,
    },
    {
      id: "squad-box",
      name: "Squad Sharing Box",
      category: "combos",
      price: 39.99,
      image: "photo-1513104890138-7c749659a591",
      description: "Large pizza, 10pc crispy bucket, loaded fries and 4 sodas.",
      details: "Feeds 3–4: any 14\" pizza (tell us which in special instructions), a 10-piece Crispy Bucket, a large Loaded Groove Fries and four sodas.",
      badges: [],
      popular: false,
      hidden: true,
      calories: 4800,
      prepTime: "20 min",
      sizes: SIZES.single,
    },
  ];

  HJ.getProduct = (id) => HJ.products.find((p) => p.id === id) || null;

  /**
   * Demo promo codes. In production these must be validated server-side —
   * client-side codes are visible to anyone who reads the source.
   * type: "percent" | "fixed" | "freeDelivery"
   */
  HJ.promoCodes = {
    GROOVE10: { type: "percent", value: 10, label: "10% off your order" },
    WELCOME5: { type: "fixed", value: 5, minSubtotal: 25, label: "$5 off orders over $25" },
    FREESHIP: { type: "freeDelivery", value: 0, label: "Free delivery" },
  };

  HJ.badgeLabels = {
    bestseller: { label: "Bestseller", className: "" },
    hot: { label: "Popular", className: "badge--hot" },
    new: { label: "New", className: "badge--new" },
    veg: { label: "Veggie", className: "badge--veg" },
  };
})();
