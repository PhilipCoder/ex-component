# ex-component

**ex-component** is a lightweight, dependency-free JavaScript UI framework built entirely on
native Web Components and modern ES modules. It lets you create dynamic,
data-bound web interfaces by simply dropping a script into an HTML page — **no build step, no node_modules, no TypeScript required.**

## ✨ Features

- **Zero build / zero dependencies** – just `<script type="module">` and go.
- **Native Web Components** – every HTML tag can be extended with `ex-*` behavior.
- **Attribute-driven templates** – Angular/Vue-like directives (`ex-if`, `ex-loop`, `ex-bind`, `ex-model`, …) expressed as HTML attributes.
- **Reactive state engine** – fine-grained reactivity powered by JavaScript `Proxy` and a tiny signal system.
- **Simple routing** – hash-based SPA navigation via `ex-route`.
- **Dynamic HTML includes** – `ex-include` to lazy-load and insert HTML snippets.
- **Composable and tiny** – the core is only a few dozen files, easy to read and hack.

## 🖥 Run Demo App

1. Clone or download the repository.

2. Install Node and the HTTP server module __npm install http-server__.

3. Run the demo __> npx http-server ./demo -c-1__.


## 🚀 Quick Start

1. **Clone or download** the repository.

2. **Include the framework** in your page:
   ```html
   <script src="/js/ex-component.js" type="module"></script>
   ```

3. **Write your app** using plain HTML enhanced with `ex-*` attributes:
   ```html
   <div ex-state="{'counter': '/state.js'}">
     <button ex-on="click: counter++">+</button>
     <span ex-bind="counter"></span>
   </div>
   ```

## 📂 Project Structure

```
js/ex-component/
├── container.js                 # main entry; registers all elements/attributes
├── framework/                   # core engine
│   ├── base/                    # exElement & exAttribute base classes
│   ├── dom/                     # attach/detach helpers
│   ├── state-engine/            # reactive proxy system
│   └── ui/                      
│       ├── hashRoute.js         # hash-based router helper
│       └── request.js           # simple fetch helpers
├── implementations/             # built-in attributes and elements
│   ├── ex-attributes/           # ex-bind, ex-if, ex-loop, ex-model, ex-on*, ex-route, ex-state, ...
│   └── ex-elements/             # ex-include, etc.
└── registry/                    # central attribute/element registration
```

## 🧩 Splitting Logic and State

In **ex-component**, application **state** and **logic** are deliberately separated:

- **State** – plain, serializable data (objects, arrays, primitives) wrapped in a reactive `Proxy`.  
  Any mutation (`state.counter++`, `state.user.name = 'Alice'`) is automatically detected and reflected in the DOM (`ex-bind`, `ex-if`, `ex-loop`, `ex-model`, …).  
  State should contain *only* data, no DOM manipulation or side effects.

- **Logic** – methods and business rules that *read and mutate* state.  
  Logic modules contain API calls, computations, validations, and other behavior. They receive a direct handle to the underlying mutable state target so they can change it freely while the UI updates automatically.

The [`ex-state`](#ex-state) attribute wires both **state modules** and **logic modules** into the current scope.  
For each `{ name: '/module.js' }` entry it:

1. **Plain object export** → wrapped in a reactive `Proxy` and attached as a `scope[name]`.
2. **Class export** → instantiated with the *raw state target* (`new MyLogic(stateTarget)`) and attached as a `scope[name]`.
3. **Function export** → invoked as `factory(stateTarget)` and the returned value is attached.

This allows you to colocate pure data and service-like logic side by side.

### Example: Using both logic and state

```html
<div
  ex-state="{
    'app': '/state/app.js',         /* reactive state */
    'userLogic': '/logic/user.js'   /* business logic */
  }"
>
  <input ex-model="app.user.name" placeholder="Your name">
  <button ex-on-click="userLogic.save()">Save</button>
  <p ex-bind="app.status"></p>
</div>
```

---

### Creating a State Module (data only)

State modules export **plain objects**:

```js
// /state/app.js
export default {
  user: { name: "" },
  status: "idle",
  todos: []
};
```

All mutations are automatically tracked:

```js
// inside logic
state.status = "saving";
state.todos.push({ text: "Buy milk" });
```

---

### Creating a Logic Module (as a class)

Logic modules export a **class** with methods that mutate the provided state:

```js
// /logic/user.js
export default class UserLogic {
  constructor(state) {
    this.state = state; // underlying raw object
  }

  async save() {
    if (!this.state.user.name?.trim()) {
      this.state.status = "error: name required";
      return;
    }
    this.state.status = "saving";
    try {
      await new Promise(r => setTimeout(r, 300));
      this.state.status = "saved ✓";
    } catch (e) {
      this.state.status = "error: " + e.message;
    }
  }

  setName(name) {
    this.state.user.name = name;
  }
}
```

---

### Using a Factory Function (optional)

Instead of a class, you can export a function that returns an object of methods:

```js
// /logic/counterFactory.js
export default (state) => ({
  inc() { state.count = (state.count ?? 0) + 1; },
  dec() { state.count = (state.count ?? 0) - 1; }
});
```

Attach it in HTML:

```html
<div ex-state="{
  'app': '/state/app.js',
  'counter': '/logic/counterFactory.js'
}">
  <button ex-on-click="counter.inc()">+</button>
  <span ex-bind="app.count"></span>
  <button ex-on-click="counter.dec()">−</button>
</div>
```

---

### Guidelines

- **State is shape, logic is behavior.** Keep state serializable; put all side effects in logic.
- **No DOM in logic or state.** Let directives (`ex-bind`, `ex-if`, etc.) handle rendering.
- **Async belongs in logic.** Perform API calls or timers and write the results back to state.
- **Easy testing.** Logic is pure JavaScript and can be unit-tested without a browser.

This clean separation ensures that your UI always reacts automatically to changes, while your application logic remains easy to reason about and test.


## 🧩 Built-in Attributes and Usage

The framework ships with a rich set of built-in attributes. Here are the most important ones with examples:

### `ex-bind`
Bind text or HTML content to a reactive expression.
```html
<p ex-bind="user.name"></p>
```
> Updates whenever `user.name` changes.

### `ex-if`
Conditionally render an element.
```html
<div ex-if="user.isAdmin">
  <p>Welcome, admin!</p>
</div>
```
> Element is inserted or removed based on the truthiness of the expression.

### `ex-loop`
Repeat an element for each item in an array.
```html
<ul>
  <li ex-loop="item of users" ex-bind="item.name"></li>
</ul>
```
> Iterates through `users` and binds each item.

### `ex-model`
Two-way data binding for form inputs.
```html
<input type="text" ex-model="user.name">
<p ex-bind="user.name"></p>
```
> Changes in the input update `user.name`, and vice versa.

### `ex-on` and `ex-on-*`
Attach event listeners.
```html
<button ex-on="click: saveUser()"></button>
<!-- or the shorthand -->
<button ex-on-click="saveUser()"></button>
```
> Supports all standard DOM events and complex expressions.

### `ex-route`
Track URL hash changes and expose them to your scope.
```html
<div ex-route="">
  Current path: <span ex-bind="route.path"></span>
</div>
```
> Keeps `route.path` updated as the hash changes.

### `ex-state`
Load a JavaScript module as reactive state.
```html
<div ex-state="{'store': '/state/store.js'}">
  <p ex-bind="store.title"></p>
</div>
```
> Imports `store.js`, instantiates the default export, and keeps it reactive.

### `ex-include`
Dynamically include external HTML.
```html
<div ex-include ex-data-path="/partials/footer.html"></div>
```
> Loads the HTML file and inserts it in place.

…and many more (see `js/ex-component/implementations/ex-attributes` for the full list).

## 🛠 Creating Your Own Attribute

Create a class extending `exAttribute` and register it:
```js
import exAttribute from "../../framework/base/ex-attribute.js";
import attributeRegistry from "../registry/attribute-registry.js";

class exUppercase extends exAttribute {
  dataCallback(data) {
    this.element.textContent = String(data).toUpperCase();
  }
}

attributeRegistry.registerAttribute("ex-uppercase", exUppercase);
```
Use it in HTML:
```html
<p ex-uppercase="'hello world'"></p>
```

## 🧬 Reactive State in Depth

State is represented by JavaScript objects wrapped in a **Proxy** (see `observerProxy.js`).  
Every `scope` is also a Proxy. Accessing or mutating properties automatically notifies bound attributes.

```js
const user = scope();
user.name = "Alice";
user.observe("name"); // make name reactive
```

## 🏗 Writing and Registering Custom Components

**ex-component** makes it easy to create your own reusable UI components using pure HTML and JavaScript.  
A custom component is simply a class that extends the built‑in `exElement` base and is registered with the browser’s Custom Elements API.

This guide shows you how it works internally and how to create, structure, and register your own components.

---

### How Components Work

- **exElement base**: wraps native `HTMLElement` (or a more specific element type like `HTMLButtonElement`) and provides built‑in features:
  - automatic data scope creation and inheritance
  - lifecycle hooks (`connectedCallback`, `disconnectedCallback`)
  - helpers to attach/detach or persist DOM nodes
  - a `DOM` utility object with methods like `isAttached`, `persistInstance`, `attachReplacement`

- **Custom element definition**: you define a class by calling `exElement()` with the base type you want to extend, e.g. `exElement(HTMLElement)`, and pass it to `customElements.define()` with an `ex-*` tag name.

- **Registration**: you can register components manually or through the built‑in `element-registry.js`, which already pre-registers many extended HTML tags.

### Creating a Simple Component

Suppose you want a custom `<ex-hello>` component that greets a user.

Create a file `js/ex-component/implementations/ex-elements/ex-hello.js`:

```js
import exElement from "../../framework/base/ex-element.js";

class ExHello extends exElement(HTMLElement) {
  async connectedCallback() {
    await super.connectedCallback();
    this.innerHTML = `<p>Hello <span ex-bind="name"></span>!</p>`;
    // initialize a default scope property
    this.scope.name = "World";
    this.scope.observe("name");
  }
}

export default ExHello;
```

Register it in `js/ex-component/registry/element-registry.js`:

```js
import ExHello from "../implementations/ex-elements/ex-hello.js";
customElements.define("ex-hello", ExHello);
```

Use it in HTML:

```html
<ex-hello></ex-hello>
```

You can now bind to `name` anywhere inside `<ex-hello>` or from outside by manipulating its scope.

---

### Passing Data and Props

Use `ex-data-*` attributes to pass initial data into a component:

```html
<ex-hello ex-data-name="Philip"></ex-hello>
```

Inside the component, `this.data.name` will contain `"Philip"`.  
If you set `this.shouldInheritScope = true` (default), the parent scope values are also visible.

---

### Adding Interactivity

Use reactive properties and built-in directives inside the template:

```js
class ExCounter extends exElement(HTMLElement) {
  async connectedCallback() {
    await super.connectedCallback();
    this.innerHTML = `
      <button ex-on-click="count++">+</button>
      <span ex-bind="count"></span>
      <button ex-on-click="count--">−</button>
    `;
    this.scope.count = 0;
    this.scope.observe("count");
  }
}
```

Register and use:
```html
<ex-counter></ex-counter>
```

Every time the user clicks, the scope’s `count` updates and the view refreshes automatically.

---

### Inheriting or Isolating Scope

`exElement` provides flexible scope creation:

| Property              | Effect |
|-----------------------|-------|
| `shouldInheritScope`  | `true` (default): inherits the parent scope values. |
| `shouldCreateNewScope`| `true`: creates a fresh, isolated scope. |
| `isVirtual`           | `true`: element acts as a placeholder until its content is ready, then replaces itself. |

For example, a component that always starts with a clean scope:
```js
class ExIsolated extends exElement(HTMLElement) {
  shouldInheritScope = false;
  shouldCreateNewScope = true;
  async connectedCallback() {
    await super.connectedCallback();
    this.scope.title = "Independent";
    this.scope.observe("title");
  }
}
```

---

### Lifecycle Hooks

`exElement` gives you familiar lifecycle callbacks:

- **connectedCallback()** – element inserted into the DOM. Ideal for initializing scope and rendering.
- **disconnectedCallback()** – element removed. Use this to clean up event listeners, timers, or subscriptions.
- **onConnected / onDisconnected** – optional async methods you can define and call from inside `connectedCallback` for clearer separation.

Example with cleanup:

```js
class ExTimer extends exElement(HTMLElement) {
  async connectedCallback() {
    await super.connectedCallback();
    this.scope.seconds = 0;
    this.scope.observe("seconds");
    this._interval = setInterval(() => this.scope.seconds++, 1000);
  }
  disconnectedCallback() {
    clearInterval(this._interval);
    super.disconnectedCallback();
  }
}
```

---

### Registering Components

You can register components in two ways:

1. **Directly with Custom Elements API**
   ```js
   import ExTimer from "../implementations/ex-elements/ex-timer.js";
   customElements.define("ex-timer", ExTimer);
   ```

2. **Through the central element registry**
   - Add an import and a `customElements.define` call inside `js/ex-component/registry/element-registry.js`.  
   - This keeps all component definitions in one place and ensures they load with the main library.

Both methods are valid; choose based on your project’s organization.

---

### Advanced: Using Templates and Includes

A component can load external HTML templates using the built-in `ex-include` directive, or fetch templates dynamically in JavaScript.

```js
class ExCard extends exElement(HTMLElement) {
  async connectedCallback() {
    await super.connectedCallback();
    const html = await fetch("/templates/card.html").then(r => r.text());
    this.innerHTML = html;
    this.scope.title = "Dynamic Card";
    this.scope.observe("title");
  }
}
```

---

### Best Practices

- Keep rendering inside the component’s template; put data fetching and mutations inside `ex-state` logic modules.
- Clean up subscriptions and timers in `disconnectedCallback` to avoid leaks.
- Expose a minimal public API via properties or custom events for parent components to interact with your element.
- Reuse existing built-in attributes inside component templates to stay consistent and concise.

---

With these techniques you can create everything from simple UI widgets to complex application layouts as self-contained, reusable components — all with plain JavaScript and zero build tools.


## 📄 Pages, Views, Routing and URL Parameters

**ex-component** provides a lightweight, hash‑based routing system built directly on browser features, with no external dependencies.  
You can create **pages** and **views** as plain HTML files and use the built‑in `ex-route` attribute and `<ex-include>` element to load and swap content dynamically based on the URL hash.

### How Routing Works

- ex-component uses the part of the URL **after the `#` symbol** (the hash) to represent the current route.  
  For example:  
  - `http://example.com/#/home` → route path = `/home`
  - `http://example.com/#/users/42` → route path = `/users/42`

- The router watches `window.onpopstate` and hash changes to keep the `route` object in your scope up to date.

### Basic Route Binding

Use the `ex-route` attribute to expose the current path to your component scope:

```html
<div ex-route>
  Current path: <span ex-bind="route.path"></span>
</div>
```

The `route` object will always contain the latest `{ path: '/...' }`.

### Creating Pages and Views

A **page** can be a full HTML file. A **view** can be any reusable HTML fragment or component.

You typically create a container that includes other files based on the current route:

```html
<div ex-route ex-include ex-data-path="`/views/${route.path}.html`"></div>
```

- `ex-include` loads the HTML file whose path is computed from the current `route.path`.
- When the URL hash changes, the `route.path` updates and the correct view is reloaded automatically.

### Example: Multi-Page Application

```
/index.html
/views/home.html
/views/about.html
/views/contact.html
```

`index.html`:

```html
<nav>
  <a href="#/home">Home</a>
  <a href="#/about">About</a>
  <a href="#/contact">Contact</a>
</nav>

<!-- dynamic view container -->
<div ex-route ex-include ex-data-path="`/views/${route.path}.html`"></div>
```

`/views/home.html`:
```html
<h1>Welcome Home</h1>
<p>This is the home page.</p>
```

`/views/about.html`:
```html
<h1>About Us</h1>
<p>Information about our project.</p>
```

…and so on.

When a user clicks a link, the hash changes and ex-component reloads the correct view.

### URL Parameters

Routes can contain dynamic parameters. You can parse them from `route.path` directly.

Example URL:  
```
http://example.com/#/user/42/details
```
`route.path` will be `/user/42/details`.

You can split and extract values inside your scope:

```html
<div ex-route>
  <p>User ID: <span ex-bind="route.path.split('/')[2]"></span></p>
</div>
```

For more structured parsing, create a small helper module:

```js
// /helpers/params.js
export function getUserId(path) {
  const parts = path.split('/');
  return parts[2];
}
```

Then use it inside a bound expression or a logic module.

### Conditional Views Based on Parameters

You can conditionally include different fragments based on parameters:

```html
<div ex-route>
  <ex-include ex-data-path="`/views/user-${route.path.split('/')[2]}.html`"></ex-include>
</div>
```

### Nested Routes and Layouts

Because ex-component is pure HTML+JS, you can nest `ex-route` containers:

```html
<div ex-route>
  <header ex-include ex-data-path="'/partials/header.html'"></header>
  <main ex-include ex-data-path="`/views/${route.path}.html`"></main>
  <footer ex-include ex-data-path="'/partials/footer.html'"></footer>
</div>
```

This makes layouts easy to maintain and reuse.

### Programmatic Navigation

You can navigate by simply changing `window.location.hash`:

```js
window.location.hash = "/profile/42";
```

This triggers `ex-route` to update `route.path` and refresh bound views.

### Putting It All Together

A full page might look like this:

```html
<body>
  <nav>
    <a href="#/home">Home</a>
    <a href="#/user/42/details">User 42</a>
  </nav>

  <div ex-route>
    <ex-include ex-data-path="`/views/${route.path}.html`"></ex-include>
  </div>

  <template id="views/user/42/details.html">
    <h1>User Details</h1>
    <p>ID: <span ex-bind="route.path.split('/')[2]"></span></p>
  </template>
</body>
```

This example demonstrates how to create a true single-page application with native HTML and the ex-component directives alone.

### Tips & Best Practices

- Always include a **default route** (like `/home`) to handle empty or unknown hashes.
- When building large apps, create a small router helper to map patterns (`/user/:id`) to actual include paths.
- Combine with `ex-state` and logic modules to fetch data based on parameters (e.g., load user details when the `id` parameter changes).

---

With these simple primitives — `ex-route` for reactive paths, `ex-include` for HTML composition, and plain JavaScript for parameter parsing — you can build rich, multi-page single-page applications without any build tools or external routing libraries.


## ⚡ Performance & Best Practices

- Prefer `textContent` bindings to avoid unnecessary HTML parsing.
- Clean up listeners or subscriptions in `disconnectedCallback` if you create custom directives.
- Use `ex-key` (planned) in `ex-loop` for stable list rendering.

## 🧭 Roadmap

- Keyed list reconciliation (`ex-key`).
- Optional `effect()` primitive for easier reactive computations.
- Developer overlay for live error/debug feedback.

## 💡 Philosophy

ex-component was built to **escape modern JS toolchain bloat**:
- no transpilation,
- no package-lock churn,
- no TypeScript build steps.

Just **HTML + JavaScript** as the browser intended, with a touch of modern reactivity.

## 📄 License

MIT
