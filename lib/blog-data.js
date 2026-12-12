// Single source of truth for blog posts: home Blog section, /blog, /blog/[slug] and /api/blog.
// `content` is static HTML rendered with dangerouslySetInnerHTML; never put user input here.

// Escapes code samples so JSX/HTML inside them is shown as text, not rendered as elements.
const code = src => `<pre><code>${src.trim().replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</code></pre>`;

export const blogPosts = [{
  id: "1",
  title: "Building Performant React Applications",
  excerpt: "Learn how to optimize your React applications for better performance and user experience.",
  image: "/projects/React.webp",
  date: "Mar 15, 2023",
  readTime: "8 min read",
  tags: ["React", "Performance", "Web Development"],
  slug: "building-performant-react-applications",
  content: `
    <p>React has become one of the most popular JavaScript libraries for building user interfaces. However, as applications grow in complexity, performance can become an issue. In this article, we'll explore various techniques to optimize your React applications for better performance.</p>

    <h2>1. Use React.memo for Component Memoization</h2>
    <p>React.memo is a higher-order component that memoizes your component, preventing unnecessary re-renders when the props haven't changed.</p>
    ${code(`
const MyComponent = React.memo(function MyComponent(props) {
  // Your component logic
});`)}

    <h2>2. Virtualize Long Lists</h2>
    <p>When rendering long lists, consider using virtualization libraries like react-window or react-virtualized to only render items that are currently visible in the viewport.</p>

    <h2>3. Code Splitting with React.lazy</h2>
    <p>Split your code into smaller chunks and load them on demand using React.lazy and Suspense.</p>
    ${code(`
const LazyComponent = React.lazy(() => import('./LazyComponent'));

function MyComponent() {
  return (
    <React.Suspense fallback={<div>Loading...</div>}>
      <LazyComponent />
    </React.Suspense>
  );
}`)}

    <h2>4. Use the useCallback Hook</h2>
    <p>The useCallback hook can be used to memoize functions, preventing them from being recreated on every render.</p>
    ${code(`
const memoizedCallback = useCallback(
  () => {
    doSomething(a, b);
  },
  [a, b],
);`)}

    <h2>5. Optimize Context API Usage</h2>
    <p>When using the Context API, structure your context providers to minimize re-renders of components that consume the context.</p>

    <h2>Conclusion</h2>
    <p>By implementing these optimization techniques, you can significantly improve the performance of your React applications. Remember that premature optimization is the root of all evil, so make sure to measure performance before and after applying these techniques to ensure they're actually beneficial for your specific use case.</p>
  `
}, {
  id: "2",
  title: "Getting Started with Next.js and TypeScript",
  excerpt: "A comprehensive guide to setting up a new project with Next.js and TypeScript.",
  image: "/projects/TypeScript.jpg",
  date: "Feb 22, 2023",
  readTime: "10 min read",
  tags: ["Next.js", "TypeScript", "Tutorial"],
  slug: "getting-started-with-nextjs-and-typescript",
  content: `
    <p>Next.js and TypeScript are a powerful combination for building modern web applications. In this guide, we'll walk through setting up a new project with Next.js and TypeScript from scratch.</p>

    <h2>Prerequisites</h2>
    <p>Before we begin, make sure you have Node.js and npm installed on your machine.</p>

    <h2>Creating a New Project</h2>
    <p>The easiest way to create a new Next.js project with TypeScript is to use the create-next-app command:</p>
    ${code(`
npx create-next-app@latest my-app --typescript
cd my-app`)}

    <h2>Project Structure</h2>
    <p>Let's take a look at the project structure that was created:</p>
    <ul>
      <li><strong>app/</strong>: Your routes, layouts and pages (App Router)</li>
      <li><strong>public/</strong>: Static assets like images</li>
      <li><strong>next.config.js</strong>: Next.js configuration</li>
      <li><strong>tsconfig.json</strong>: TypeScript configuration</li>
    </ul>

    <h2>Creating Your First Component</h2>
    <p>Let's create a simple TypeScript component:</p>
    ${code(`
// components/Button.tsx
interface ButtonProps {
  text: string;
  onClick?: () => void;
}

export default function Button({ text, onClick }: ButtonProps) {
  return (
    <button onClick={onClick} className="btn">
      {text}
    </button>
  );
}`)}

    <h2>Using the Component</h2>
    <p>Now you can use this component in your pages:</p>
    ${code(`
// app/page.tsx
import Button from '@/components/Button';

export default function Home() {
  return (
    <div>
      <h1>Welcome to Next.js with TypeScript</h1>
      <Button text="Click me" />
    </div>
  );
}`)}

    <h2>Conclusion</h2>
    <p>You've now set up a Next.js project with TypeScript and created your first typed component. As you continue to build your application, you'll appreciate the type safety and developer experience that TypeScript provides.</p>
  `
}, {
  id: "3",
  title: "MongoDB Best Practices for Node.js Developers",
  excerpt: "Learn how to effectively use MongoDB in your Node.js applications with these best practices.",
  image: "/projects/MongoDb.jpg",
  date: "Jan 10, 2023",
  readTime: "12 min read",
  tags: ["MongoDB", "Node.js", "Database"],
  slug: "mongodb-best-practices-for-nodejs-developers",
  content: `
    <p>MongoDB pairs naturally with Node.js: both speak JSON, and Mongoose gives you schemas on top of a flexible document store. But flexibility makes it easy to build something slow or inconsistent. These are the practices I rely on in production APIs.</p>

    <h2>1. Reuse a Single Connection</h2>
    <p>Opening a new connection per request exhausts the pool and adds latency. Connect once when the server starts and let the driver manage the pool.</p>
    ${code(`
// db.js
const mongoose = require('mongoose');

async function connectDB() {
  await mongoose.connect(process.env.MONGO_URI, { maxPoolSize: 10 });
  console.log('MongoDB connected');
}

module.exports = connectDB;`)}

    <h2>2. Design Schemas Around Your Queries</h2>
    <p>In MongoDB you model data for how it is read. Embed data that is always read together (an order's line items), and reference data that grows without limit or is shared (a customer's orders).</p>
    ${code(`
const orderSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{ product: String, qty: Number, price: Number }], // embedded
  status: { type: String, enum: ['pending', 'paid', 'delivered'], default: 'pending' },
}, { timestamps: true });`)}

    <h2>3. Index the Fields You Filter and Sort On</h2>
    <p>Without an index, MongoDB scans every document. Add compound indexes that match your most common queries, and check them with <code>explain()</code>.</p>
    ${code(`
orderSchema.index({ customer: 1, createdAt: -1 });

// Verify the query uses the index
await Order.find({ customer: id }).sort({ createdAt: -1 }).explain('executionStats');`)}

    <h2>4. Use lean() and Projections for Reads</h2>
    <p>Read-only endpoints don't need full Mongoose documents. <code>lean()</code> returns plain objects and a projection fetches only the fields you send back.</p>
    ${code(`
const orders = await Order.find({ customer: id })
  .select('status items createdAt')
  .lean();`)}

    <h2>5. Use Transactions for Money and Stock</h2>
    <p>When one action updates several documents (a wallet debit plus an order insert) wrap it in a transaction so a failure halfway never leaves the data inconsistent.</p>
    ${code(`
const session = await mongoose.startSession();
await session.withTransaction(async () => {
  await Wallet.updateOne({ user: id }, { $inc: { balance: -amount } }, { session });
  await Order.create([{ customer: id, items, status: 'paid' }], { session });
});
session.endSession();`)}

    <h2>6. Validate Input and Never Trust Query Objects</h2>
    <p>Validate request bodies before they reach the database, and never pass <code>req.body</code> straight into a query: an object like <code>{ "$gt": "" }</code> can turn a login check into an injection. Libraries such as Joi or Zod plus <code>express-mongo-sanitize</code> close this hole.</p>

    <h2>Conclusion</h2>
    <p>A single pooled connection, query-driven schemas, the right indexes, lean reads and transactions for critical writes will take a Node.js + MongoDB backend a long way before you need anything more exotic.</p>
  `
}, {
  id: "4",
  title: "Mastering CSS Grid Layout",
  excerpt: "A deep dive into CSS Grid Layout and how to use it to create complex layouts with ease.",
  image: "/projects/css.webp",
  date: "Dec 5, 2022",
  readTime: "15 min read",
  tags: ["CSS", "Web Design", "Frontend"],
  slug: "mastering-css-grid-layout",
  content: `
    <p>CSS Grid is a two-dimensional layout system: it controls rows and columns at the same time. Where Flexbox is great for laying items out in a line, Grid shines for whole page layouts and card galleries.</p>

    <h2>1. Creating a Grid</h2>
    <p>Turn any element into a grid container and define its columns. The <code>fr</code> unit splits the free space into fractions.</p>
    ${code(`
.container {
  display: grid;
  grid-template-columns: 1fr 2fr 1fr;
  gap: 1.5rem;
}`)}

    <h2>2. Responsive Columns Without Media Queries</h2>
    <p>Combining <code>repeat()</code>, <code>auto-fit</code> and <code>minmax()</code> gives you a gallery that adds or removes columns automatically as the screen size changes.</p>
    ${code(`
.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
}`)}

    <h2>3. Placing Items on Lines</h2>
    <p>Grid lines are numbered from 1. Use <code>grid-column</code> and <code>grid-row</code> to make an item span several tracks.</p>
    ${code(`
.featured {
  grid-column: 1 / 3;  /* from line 1 to line 3 = two columns */
  grid-row: span 2;    /* two rows tall */
}`)}

    <h2>4. Named Template Areas</h2>
    <p>For page layouts, <code>grid-template-areas</code> lets you draw the layout in plain text. It is easy to read and easy to rearrange inside a media query.</p>
    ${code(`
.page {
  display: grid;
  grid-template-columns: 220px 1fr;
  grid-template-areas:
    "header header"
    "sidebar main"
    "footer footer";
}
.page header { grid-area: header; }
.page aside  { grid-area: sidebar; }
.page main   { grid-area: main; }
.page footer { grid-area: footer; }

@media (max-width: 768px) {
  .page {
    grid-template-columns: 1fr;
    grid-template-areas: "header" "main" "sidebar" "footer";
  }
}`)}

    <h2>5. Alignment</h2>
    <p><code>justify-items</code> and <code>align-items</code> align items inside their cells, while <code>justify-content</code> and <code>align-content</code> align the whole grid inside its container. <code>place-items: center</code> is the shortest way to center anything.</p>

    <h2>Grid or Flexbox?</h2>
    <ul>
      <li>Use <strong>Grid</strong> when you care about rows and columns together: page layouts, dashboards, galleries.</li>
      <li>Use <strong>Flexbox</strong> for one-dimensional rows of items: navbars, button groups, tag lists.</li>
      <li>They work best together: a Grid page layout with Flexbox inside each component.</li>
    </ul>

    <h2>Conclusion</h2>
    <p>With <code>fr</code> units, <code>minmax()</code>, line placement and template areas you can build almost any layout in a few lines of CSS, without hacks or heavy frameworks.</p>
  `
}, {
  id: "5",
  title: "Introduction to Server-Side Rendering with Next.js",
  excerpt: "Learn how Server-Side Rendering works in Next.js and when to use it in your applications.",
  image: "/projects/nextjs_hero.webp",
  date: "Nov 18, 2022",
  readTime: "10 min read",
  tags: ["Next.js", "SSR", "React"],
  slug: "introduction-to-server-side-rendering-with-nextjs",
  content: `
    <p>In a classic React app the browser downloads an empty HTML page and builds the UI with JavaScript. With Server-Side Rendering (SSR), the server sends ready-made HTML, so users see content sooner and search engines can index it easily.</p>

    <h2>Rendering Strategies in Next.js</h2>
    <ul>
      <li><strong>Static (SSG)</strong>: HTML is built once at build time. Fastest; ideal for blogs and marketing pages.</li>
      <li><strong>Server-Side Rendering</strong>: HTML is built on every request. Use it for data that changes per request or per user.</li>
      <li><strong>Incremental Static Regeneration (ISR)</strong>: static pages that are rebuilt in the background after a set time.</li>
      <li><strong>Client-Side Rendering</strong>: data is fetched in the browser, useful for highly interactive dashboards.</li>
    </ul>

    <h2>Server Components in the App Router</h2>
    <p>In the App Router every component is a Server Component by default. It can be <code>async</code> and fetch data directly, and none of its code is shipped to the browser.</p>
    ${code(`
// app/products/page.js
export default async function ProductsPage() {
  const res = await fetch('https://api.example.com/products', { cache: 'no-store' });
  const products = await res.json();

  return (
    <ul>
      {products.map(p => <li key={p.id}>{p.name}</li>)}
    </ul>
  );
}`)}
    <p><code>cache: 'no-store'</code> makes this page render on every request (SSR). Remove it and Next.js caches the result, making the page static.</p>

    <h2>Revalidating Data (ISR)</h2>
    <p>To get static speed with fresh data, revalidate on an interval:</p>
    ${code(`
const res = await fetch('https://api.example.com/products', {
  next: { revalidate: 60 }, // rebuild at most once a minute
});`)}

    <h2>Adding Interactivity</h2>
    <p>Server Components can't use state or event handlers. Put interactive pieces in a Client Component marked with <code>"use client"</code> and render it from the server page.</p>
    ${code(`
"use client";
import { useState } from "react";

export default function AddToCart() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>Add to cart ({count})</button>;
}`)}

    <h2>When to Use SSR</h2>
    <ul>
      <li>Pages that need SEO and change often (product listings, news).</li>
      <li>Personalised pages that depend on cookies or the logged-in user.</li>
      <li>Prefer static rendering whenever the data is the same for every visitor; it is cheaper and faster.</li>
    </ul>

    <h2>Conclusion</h2>
    <p>Next.js lets you choose the rendering strategy per page, and even per fetch. Start static, switch to SSR only where the data demands it, and keep client-side JavaScript for the parts that are truly interactive.</p>
  `
}, {
  id: "6",
  title: "Building RESTful APIs with Node.js and Express",
  excerpt: "A comprehensive guide to building RESTful APIs using Node.js and Express.",
  image: "/projects/nodejs.webp",
  date: "Oct 22, 2022",
  readTime: "14 min read",
  tags: ["Node.js", "Express", "API", "Backend"],
  slug: "building-restful-apis-with-nodejs-and-express",
  content: `
    <p>Express is a minimal web framework for Node.js and the most common way to build REST APIs in JavaScript. This guide walks through a clean, production-friendly structure for a small API.</p>

    <h2>1. REST in a Nutshell</h2>
    <p>Resources are nouns in the URL, and HTTP methods are the verbs:</p>
    <ul>
      <li><code>GET /api/products</code>: list products</li>
      <li><code>GET /api/products/:id</code>: get one product</li>
      <li><code>POST /api/products</code>: create a product</li>
      <li><code>PATCH /api/products/:id</code>: update part of a product</li>
      <li><code>DELETE /api/products/:id</code>: delete a product</li>
    </ul>

    <h2>2. Setting Up the Server</h2>
    ${code(`
npm init -y
npm install express dotenv`)}
    ${code(`
// app.js
const express = require('express');
const productRoutes = require('./routes/product.routes');

const app = express();
app.use(express.json());
app.use('/api/products', productRoutes);

module.exports = app;`)}

    <h2>3. Routes and Controllers</h2>
    <p>Keep routes thin and put the logic in controllers (and business rules in services). This keeps each file small and testable.</p>
    ${code(`
// routes/product.routes.js
const router = require('express').Router();
const ctrl = require('../controllers/product.controller');

router.get('/', ctrl.list);
router.get('/:id', ctrl.getById);
router.post('/', ctrl.create);

module.exports = router;`)}
    ${code(`
// controllers/product.controller.js
exports.getById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    next(err);
  }
};`)}

    <h2>4. Validate Every Request</h2>
    <p>Never trust the client. Validate bodies with a schema library and reject bad input with <code>400 Bad Request</code> before it reaches your database.</p>

    <h2>5. Centralized Error Handling</h2>
    <p>An error-handling middleware (four arguments) catches everything passed to <code>next(err)</code>, so responses stay consistent and stack traces never leak to clients.</p>
    ${code(`
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.status ? err.message : 'Internal server error' });
});`)}

    <h2>6. Use the Right Status Codes</h2>
    <ul>
      <li><strong>200</strong> OK, <strong>201</strong> Created, <strong>204</strong> No Content</li>
      <li><strong>400</strong> Bad Request, <strong>401</strong> Unauthorized, <strong>403</strong> Forbidden, <strong>404</strong> Not Found</li>
      <li><strong>500</strong> Internal Server Error</li>
    </ul>

    <h2>7. Production Essentials</h2>
    <ul>
      <li>Keep secrets in environment variables, never in code.</li>
      <li>Add <code>helmet</code>, CORS rules and rate limiting.</li>
      <li>Use JWT or sessions for authentication, plus role checks for protected routes.</li>
      <li>Paginate list endpoints instead of returning everything.</li>
    </ul>

    <h2>Conclusion</h2>
    <p>Clear resource URLs, thin routes, validated input, central error handling and correct status codes give you an Express API that is easy to extend and pleasant for frontend and mobile teams to use.</p>
  `
}];

export const getBlogPost = slug => blogPosts.find(post => post.slug === slug);
