# 📈 Mock Stocks Trading Simulator# [STONKS Trading Platform](https://epic-swanson-085a9a.netlify.app/)



A full-stack real-time stock trading simulation platform where users can buy, sell, and manage stock portfolios with live price updates, AI-powered trading assistants, and automated trading rules.## Overview



![React](https://img.shields.io/badge/React-17.0.2-blue?logo=react)STONKS is a trading and investment platform simulation built with the [MERN](https://www.mongodb.com/mern-stack) stack and utilizing [Socket.IO](https://socket.io/) for real time price updates. It is not a reflection of the real world markets and stock performance. You can visit the site [here.](https://epic-swanson-085a9a.netlify.app/)

![Node.js](https://img.shields.io/badge/Node.js-Express-green?logo=node.js)

![MongoDB](https://img.shields.io/badge/Database-MongoDB-brightgreen?logo=mongodb)## Table of Contents

![Socket.IO](https://img.shields.io/badge/Realtime-Socket.IO-black?logo=socket.io)

- [Tech](#tech)<br/>

## ✨ Features- [Data](#data)<br/>

- [Developing](#developing)<br/>

### 🎯 Core Trading- [Architecture](#architecture)<br/>

- **Real-time Price Updates** - Live stock prices via WebSocket connections- [Front-End Insights](#front-end-insights)<br/>

- **Portfolio Management** - Buy, sell, and track your stock holdings- [Back-End Insights](#back-end-insights)<br/>

- **Transaction History** - Complete audit trail of all trades- [Demos](#demo-gifs)<br/>

- **Balance Management** - Virtual currency system with real-time updates

## Tech

### 🤖 AI-Powered Trading

- **Natural Language Commands** - Execute trades using plain EnglishThis project utilizes the [MERN](https://www.mongodb.com/mern-stack) stack and [Socket.IO](https://socket.io/) library. For authentication, a [JWT](https://jwt.io/) solution was implemented.

- **AI Trading Assistant** - Get market insights and trading recommendations

- **Automated Trading Rules** - Set condition-based buy/sell triggers**Front-End**

- **Smart Order Execution** - AI parses commands like "buy 10 shares of AAPL when price drops below $150"

- [React](https://reactjs.org/)

### 📊 Market Features- [Redux](https://redux.js.org/)

- **Live Market Data** - Integration with Finnhub API for real stock prices- [TailwindCSS](https://tailwindcss.com/)

- **Interactive Charts** - Price history visualization with Chart.js- [Chart.JS](https://www.chartjs.org/)

- **Stock Search & Filtering** - Find stocks by name, ticker, or performance

- **Favorites System** - Save and track your preferred stocks**Back-End**

- **Market Overview** - View trending stocks and market movers

- [Node.JS](https://nodejs.org/en/)

### 🔐 Security & Auth- [Express.JS](https://expressjs.com/)

- **JWT Authentication** - Secure token-based login system- [Mongoose.JS](https://mongoosejs.com/)

- **Password Reset** - OTP-based password recovery via email- [Socket.IO](https://socket.io/)

- **Protected Routes** - Role-based access control

- **Secure Sessions** - HttpOnly cookies and token refresh**Database**



### 🎨 User Experience- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)

- **Dark/Light Mode** - Theme toggle with persistent preferences

- **Responsive Design** - Mobile-first Tailwind CSS design**Authentication**

- **Real-time Notifications** - Instant feedback on trades and events

- **Activity Logs** - Track all account actions- [JSON Web Tokens](https://jwt.io/)

- **Profile Management** - Update username and account settings

## Data

## 🛠️ Tech Stack

Stock data in this project was generated via [Mockaroo](https://www.mockaroo.com/) and is not reflective of real world market prices.

### Frontend

- **React 17** - Component-based UI framework**Design**

- **Redux** - State management with Redux Thunk

- **React Router v5** - Client-side routingRefer to the `Database Architecture` diagram in the [Architecture](#architecture)<br/> section below to see the various data models used in the database. See the [`/backend/models`](https://github.com/JackyTea/Mock-Stocks/tree/main/backend/models) directory for implementation details.

- **Tailwind CSS** - Utility-first styling

- **Chart.js** - Data visualization**Stock**

- **Socket.IO Client** - Real-time WebSocket communication

- **Axios** - HTTP client for API requestsThis project uses [JSON](https://www.json.org/json-en.html) to represent stock data in the form of:



### Backend```json

- **Node.js** - JavaScript runtime[

- **Express** - Web application framework  {

- **Socket.IO** - Real-time bidirectional event-based communication    "id": 0,

- **Mongoose** - MongoDB object modeling    "ticker": "String",

- **JWT** - JSON Web Token authentication    "exchange": "String",

- **bcryptjs** - Password hashing    "name": "String",

- **Nodemailer** - Email service for password resets    "initialPrice": 0.00,

    "currentPrice": 0.00,

### AI Integration    "description": "String",

- **Google Generative AI** - Natural language processing for trading commands    "ipoDate": "String",

- **Custom Rules Engine** - Automated trade execution based on market conditions    "siteURL": "String",

    "industries": ["String", "String"],

### Database    "icon": "URL",

- **MongoDB Atlas** - Cloud-hosted NoSQL database    "favorited": true,

- **Mongoose ODM** - Schema validation and data modeling    "timesBought": 0

  }

### External APIs]

- **Finnhub** - Real-time stock market data```

- **Clearbit** - Company logos and branding

The [schema](https://mongoosejs.com/docs/guide.html) of this model can be found in [`/backend/models/stock.js`](https://github.com/JackyTea/Mock-Stocks/blob/main/backend/models/stock.js)

## 📋 Prerequisites

## Developing

Before you begin, ensure you have:

To run this application locally, you will need the following prerequisite programs:

- **Node.js** (v14 or higher)

- **npm** or **yarn**- [Node.JS and NPM](https://nodejs.org/en/)

- **MongoDB Atlas Account** (free tier available)- [Create React App](https://github.com/facebook/create-react-app)

- **Finnhub API Key** (optional, for live data)- [MongoDB](https://www.mongodb.com/)

- **Google AI API Key** (optional, for AI features)

- **Gmail Account** (for SMTP email functionality)**Back-End Setup**



## 🚀 Getting StartedFirst, install the necessary packages via:



### 1. Clone the Repository```

npm i

```bash```

git clone https://github.com/Nickel-26/SE-PROJECT.git

cd SE-PROJECTRefer to the [`package.json`](https://github.com/JackyTea/Mock-Stocks/blob/main/backend/package.json) in the [`/backend`](https://github.com/JackyTea/Mock-Stocks/tree/main/backend) directory for more information about what is being installed.

```

Then, setup the `.env` file in the root of the [`/backend`](https://github.com/JackyTea/Mock-Stocks/tree/main/backend) directory. (**Note**: this will be gitignored)

### 2. Backend Setup

```bash

```bash# for mongodb connection

cd backendMONGO_CONNECTION_STRING=mongo_secret_here

npm install

```# for authentication via signing tokens

JWT_SECRET=jwt_secret_here

Create a `.env` file in the `backend` directory:

# for guest account login (mongo objectID)

```envGUEST_ID=guest_id_here

# Server Configuration```

PORT=3000

Now you can spin up the backend. Default port is `5000`. This can be changed in [`index.js`](https://github.com/JackyTea/Mock-Stocks/blob/main/backend/index.js#L54).

# MongoDB Connection

CONNECTION_URL=mongodb+srv://username:password@cluster.mongodb.net/stocks?retryWrites=true&w=majority```bash

# start server

# JWT Secret (generate a random string)node .

JWT_SECRET=your_super_secure_jwt_secret_key_here

# explicit command

# Guest Account (optional, for demo purposes)node index.js

GUEST_ID=your_guest_user_mongodb_id```



# Finnhub API (optional, for live stock data)**Front-End Setup**

FINNHUB_API_KEY=your_finnhub_api_key

First, install the necessary packages via:

# Google AI (optional, for AI trading assistant)

GOOGLE_AI_API_KEY=your_google_ai_api_key```

npm i

# SMTP Email Configuration (for password reset)```

SMTP_HOST=smtp.gmail.com

SMTP_PORT=587Refer to the [`package.json`](https://github.com/JackyTea/Mock-Stocks/blob/main/frontend/package.json) in the [`/frontend`](https://github.com/JackyTea/Mock-Stocks/tree/main/frontend) directory for more information about what is being installed.

SMTP_SECURE=false

SMTP_USER=your_email@gmail.comThen, setup the `.env` file in the root of the [`/frontend`](https://github.com/JackyTea/Mock-Stocks/tree/main/frontend) directory. (**Note**: this will be gitignored) Also see that `REACT_APP_GUEST_EMAIL` and `REACT_APP_GUEST_PASS` take [base64](https://en.wikipedia.org/wiki/Base64) encoded strings. You can easily encode your credentials using this [site](https://www.base64encode.org/) or with the [btoa()](https://developer.mozilla.org/en-US/docs/Web/API/WindowOrWorkerGlobalScope/btoa) function.

SMTP_PASS=your_app_password

SMTP_FROM=Mock Stocks <noreply@mockstocks.com>```bash

```# backend connection to REST API

REACT_APP_STOCKS_API=api_url

**Note:** For Gmail SMTP, you need to generate an [App Password](https://support.google.com/accounts/answer/185833).

# email of the guest account (encoded)

### 3. Frontend SetupREACT_APP_GUEST_EMAIL=base64_encoded_string



```bash# password of the guest account (encoded)

cd ../frontendREACT_APP_GUEST_PASS=base64_encoded_string

npm install```

```

Now you can spin up the frontend. Default port is `3000` for a [create-react-app](https://github.com/facebook/create-react-app) project.

Create a `.env` file in the `frontend` directory:

```bash

```env# start react app

REACT_APP_STOCKS_API=http://localhost:3000npm start

``````



### 4. Run the Application## Architecture



**Start Backend Server:**The overall architecture is a front-end [React](https://reactjs.org/) application connected to [Express](https://expressjs.com/) [REST API](https://www.redhat.com/en/topics/api/what-is-a-rest-api#:~:text=A%20REST%20API%20also%20known,by%20computer%20scientist%20Roy%20Fielding) with a [MongoDB](https://www.mongodb.com/) database.

```bash

cd backend**System Architecture**

npm start

```Big picture view of the application at a glance.

Server runs on `http://localhost:3000`

![System Architecture](./architecture_diagrams/MockStocksSystem.png "System Architecture")

**Start Frontend Development Server:**

```bash**Database Architecture**

cd frontend

npm startMongoDB database structure following [normalized data models.](https://docs.mongodb.com/manual/core/data-model-design/#normalized-data-models)

```

Frontend runs on `http://localhost:3001`![Database Architecture](./architecture_diagrams/MockStocksDatabase.png "Database Architecture")



### 5. Access the Application**Back-End Architecture**



Open your browser and navigate to:[MVC-like](https://codedec.com/tutorials/workflow-and-folder-structure-for-mern-application/) architecture for manipulating, reading and writing data to the database, returning it as JSON responses to the frontend.

```

http://localhost:3001![Back-End Architecture](./architecture_diagrams/MockStocksBackend.png "Back-End Architecture")

```

**Front-End Architecture**

## 📁 Project Structure

[Component hierarchy](https://reactjs.org/docs/thinking-in-react.html#step-1-break-the-ui-into-a-component-hierarchy) of the React application that splits the UI into reusable components to avoid code duplication and increase maintainability.

```

mock-stocks-simulator/![Front-End Architecture](./architecture_diagrams/MockStocksFrontend.png "Front-End Architecture")

├── backend/

│   ├── controllers/        # Request handlers## Front-End Insights

│   │   ├── users.js       # Auth & user management

│   │   ├── stocks.js      # Stock data endpoints**Technical Decisions**

│   │   ├── purchased_stocks.js  # Portfolio operations

│   │   ├── transactions.js      # Trade history*Why React?*

│   │   └── ai.js          # AI assistant logic

│   ├── models/            # MongoDB schemas[React](https://reactjs.org/) provides the component based front-end framework needed to easily organize the project's many parts into easy to maintain and reuseable modules. React also provides many tools to help develop, debug and test your web application (e.g. [Context API](https://reactjs.org/docs/context.html) for light state management, [React Profiler](https://reactjs.org/docs/profiler.html) for optimizations, and [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) for unit and integration testing). Additionally, it is a well-documented framework with a large community backing it to provide support.

│   │   ├── user.js

│   │   ├── stock.js*Why Redux?*

│   │   ├── purchased_stock.js

│   │   └── transaction.js[Redux](https://redux.js.org/) provides a robust state-management system for the amount of data that this project handles. It provides a centralized store of data that is independent from the main app and can be accessed by any component without having to pass data down the component tree or lift state up. The app has data models for stocks, investments, activity logs, transactions logs and user profile data, making Redux a good choice for managing data as opposed to the [Context API](https://reactjs.org/docs/context.html) which is not as good for large amounts of data.

│   ├── routes/            # API route definitions

│   ├── middleware/        # Auth middleware*Why Redux Thunk?*

│   ├── services/          # Business logic

│   │   ├── stockApi.js   # Finnhub integration[Redux Thunk](https://github.com/reduxjs/redux-thunk) is middleware for [Redux](https://redux.js.org/) that allows for actions to be called with a function as the return value (the thunk itself). This function contains a `dispatch` parameter for dispatching actions to the reducer. This allows for [side effects](https://www.yld.io/blog/the-not-so-scary-guide-to-functional-programming/#:~:text=A%20side%20effect%20is%20when,described%20as%20having%20side%20effects.) to occur first (e.g. an asynchronous API call) before dispatching the synchronous action.

│   │   └── rulesEngine.js # Automated trading rules

│   ├── web_sockets/       # Socket.IO handlers*Why TailwindCSS?*

│   └── index.js           # Server entry point

│[TailwindCSS](https://tailwindcss.com/) is utility-first CSS framework that provides a set of primitive classes known as utilities for styling the application in a unopinionated way. These primitive classes include borders, colours, displays, positioning and spacing. TailwindCSS also allows for purging of unused css to reduce production file sizes via [PurgeCSS](https://purgecss.com/). It also provides easy configuration for [dark mode](https://tailwindcss.com/docs/dark-mode).

├── frontend/

│   ├── public/*Why Chart.JS?*

│   ├── src/

│   │   ├── components/    # React components[Chart.JS](https://www.chartjs.org/) is an easily configurable library for rendering charts via Javascript. It is quick to setup and use, offering animations out of the box and responsive properties.

│   │   │   ├── Auth/      # Login/Register

│   │   │   ├── Dashboard/ # User dashboard

│   │   │   ├── Markets/   # Stock listings**Maintainability**

│   │   │   ├── PurchasedStocks/ # Portfolio view

│   │   │   └── ...*File Structure*

│   │   ├── actions/       # Redux action creators

│   │   ├── reducers/      # Redux reducersAn organized file hierarchy is used to keep things easy to find.

│   │   ├── api/           # API service layer

│   │   ├── contexts/      # React contexts (theme)```

│   │   └── App.jsx        # Main app componentcypress

│   └── package.jsonpublic

│src

└── README.md|_actions

```|_api

|_assets

## 🔧 Configuration|_components

| |_componentA

### MongoDB Setup| |_componentB

| |_componentC

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)|_constants

2. Create a new cluster|_contexts

3. Add a database user|_reducers

4. Whitelist your IP address (or use `0.0.0.0/0` for development)|_tests

5. Get your connection string and add it to backend `.env`App.jsx

index.js

### Finnhub API Setupindex.css

setupTests.js

1. Sign up at [Finnhub](https://finnhub.io/)```

2. Get your free API key

3. Add it to backend `.env` as `FINNHUB_API_KEY`*Component Based Architecture*

4. Without this key, the app uses simulated price data

The application is organized into reusable components that can be plugged into any part of application to avoid code duplication and maintain a clean structure. This also helps with performance as state changes for that component only re-render it instead of the whole virtual DOM._

### Google AI Setup

*Redux and Context for Loose Coupling*

1. Get API key from [Google AI Studio](https://makersuite.google.com/app/apikey)

2. Add it to backend `.env` as `GOOGLE_AI_API_KEY`For global states, [Redux](https://redux.js.org/)  and [Context API](https://reactjs.org/docs/context.html) are used to keep data in a centralized location and avoid the root `App` component become a monolith. This promotes loose coupling between components with different responsibilities. Props are only passed to sub-components of components that are related to each other. (e.g. the `StockView` passes props to its children components of `ListView` and `GridView` but not to other independent modules).

3. This enables the AI trading assistant features

*Naming Conventions*

## 🚢 Deployment

Components have a descriptive name about their role in the UI. (e.g. `StockCard` displays a stock and its info in a card-like container).

### Option 1: Vercel (Recommended)

*Future Plans To Improve Maintainability*

**Frontend:**

1. Push code to GitHub- Further componentization of UI modules

2. Import repository on [Vercel](https://vercel.com)- Linting via [ESLint](https://eslint.org/) to enforce strict coding style and standards such as the [AirBnB style guide](https://github.com/airbnb/javascript/tree/master/react). (This will also help with open-sourcing as contributors will have to follow a standard.)

3. Set root directory to `frontend`- Migration to [TypeScript](https://www.typescriptlang.org/) for type-safety, self-documentation and improved intellisense. TS makes it easy for the project to scale by catching errors before run time and enforcing stricter coding.

4. Add environment variable: `REACT_APP_STOCKS_API=<your-backend-url>`

5. Deploy**Scalability**



**Backend:***Codebase*

1. Create new Vercel project for backend

2. Set root directory to `backend`As described in the **Maintainability** section above, the codebase is organized into independent units with a incoming data being globally accessible and not store in a monolithic component. This makes the application scalable from a code standpoint, allowing for multiple developers to contribute and maintain easily.

3. Add all environment variables from `.env`

4. Deploy*Components*



### Option 2: RailwayThe component architecture promotes single responsibility and separation of concerns. (e.g. `GridView` is responsible for displaying a grid like view, while `Dashboard` displays user settings and info, very different responsibilities that are loosely coupled.)



1. Create account at [Railway](https://railway.app)*Testing Strategy*

2. Create two services (frontend & backend)

3. Connect GitHub repositorySmall [Jest](https://jestjs.io/) unit tests to verify correctly loading UI components and a small end-to-end [Cypress](https://www.cypress.io/) test were implement. Testing strategy still has to be expanded.

4. Add environment variables

5. Deploy both servicesPriority (work from bottom up)

1. High Value features (stock market display and investments display, transaction form)

### Option 3: Render2. Edge cases in high value features (entering too many shares in the transaction form should display an error and not let the transaction go through)

3. Things easy to break (to be discovered)

**Backend:**4. Basic component testing

- Create Web Service

- Root Directory: `backend`Future plans include:

- Build Command: `npm install`- increasing unit test coverage for all components

- Start Command: `node index.js`- end-to-end tests for common user flows such as selling investments and making changes to the profile



**Frontend:**

- Create Static Site**Performance**

- Root Directory: `frontend`

- Build Command: `npm run build`*Using The Production React Build*

- Publish Directory: `build`

The [production build of React](https://reactjs.org/docs/optimizing-performance.html#use-the-production-build) minifies code and bundles it for smaller size, optimizations and better performance.

### Important Deployment Notes

*Removing Unused CSS*

1. **Update CORS:** In `backend/index.js`, change:

   ```javascript[TailwindCSS](https://tailwindcss.com/) takes advantage of [PurgeCSS](https://purgecss.com/) to remove unused CSS for smaller file sizes in the final production build.

   origin: "http://localhost:3001"

   ```*Avoiding Data Mutation in States*

   to your deployed frontend URL.

React makes a copy of state and compares it to a previous snapshot of the state before re-rendering a component if there are differences. Creating new objects via methods like `filter()` and `map()` will mean React only has to do a shallow check before deciding to re-render or not. Mutation causes issues as React has to traverse the mutated object like an array (since the array still has the same address but different values, React will have to do a deep check) to find the difference, taking much more time.

2. **Environment Variables:** Ensure all `.env` variables are set in your deployment platform.

*Asynchronous API Calls*

3. **MongoDB:** Use MongoDB Atlas for production (free tier available).

Asynchronous API calls prevent the UI from being unresponsive while requests are made to the backend. They are done in the background while the user can still interact with the UI. Synchronous calls will take time and hinder the loading of the page, leading to a bad user experience.

4. **SMTP:** Configure proper email service for production password resets.

*Pagination of Large Data Collections*

## 🎮 Usage Guide

Pagination is to display incoming stock data for both user experience and avoiding too many DOM elements on the page at the same time. (This can let us scale to bigger data collections later on). The chart animations may hinder webpage performance so limiting them on the screen helps with performance.

### Creating an Account

1. Navigate to the homepage*Future Plans To Improve Performance*

2. Click "Sign Up"

3. Enter email, username, and password- Elimination of unused code and optimizing algorithms used in methods.

4. Start with $10,000 virtual currency

- Optimization using [React Profiler](https://reactjs.org/docs/profiler.html) and "how often a React application renders and what the “cost” of rendering is. Its purpose is to help identify parts of an application that are slow and may benefit from optimizations such as memoization"

### Trading Stocks

1. Browse markets from the navigation- Use [code-splitting](https://reactjs.org/docs/code-splitting.html) to lazily load things on-demand instead of all at the time.

2. Click on any stock to view details

3. Click "Buy" or "Sell"- Caching API calls for stocks so a request only has to be made once. There will still be open WebSocket connections for updating the stock prices. (With stock data being dynamic, this may or may not be feasible)

4. Enter quantity (1-100 shares per transaction)

5. Confirm trade- Implement caching for static content (such as certain homepage and header components) and delivering them via a [CDN](https://en.wikipedia.org/wiki/Content_delivery_network) or using [SSR](https://www.omnisci.com/technical-glossary/server-side-rendering#:~:text=Server%2Dside%20rendering%20(SSR),rendered%20page%20to%20the%20client.) (server side rendering) to improve load times.



### Using AI Assistant- Converting the application to a PWA ([Progressive Web App](https://web.dev/what-are-pwas/)) to take advantage of caching, offline availability and native mobile features.

1. Go to Dashboard → AI Assistant

2. Type natural language commands:

   - "Buy 5 shares of Apple"**Security**

   - "Sell all my Tesla stock"

   - "Buy MSFT when price is below 300"*Client Side Validation Only For UX*

3. AI parses and executes or creates automated rules

All validations will be made server-side and any validations made on the client-end will be purely for UI/UX (e.g. showing an error on buying too many shares of a stock). The server will do the real validations. All clients will be treated as if they are malicious, so incoming requests must be validated server-side.

### Setting Trading Rules

1. Navigate to Dashboard → Rules*Future Plans To Improve Security*

2. Create condition-based rules:

   - Stock symbol- Store JWT Tokens in `httpOnly` cookie to avoid Cross-Site Scripting [XSS](https://owasp.org/www-community/attacks/xss/) attacks. There is still a vulnerability to Cross-Site Request Forgery [CRSF](https://owasp.org/www-community/attacks/csrf) attacks that the `SameSite=strict` flag may mitigate slightly but there is no foolproof security. See this [StackOverflow article on storing JWT tokens](https://stackoverflow.com/a/65956741).

   - Price threshold

   - Action (buy/sell)**Accessibility**

   - Quantity

3. Rules execute automatically when conditions are met*Future Plans to Improve Accessibility*



### Viewing Portfolio- Using an accessibility checker such as one from the [list here](https://www.w3.org/WAI/ER/tools/) to meet Web Content Accessibility Guidelines [WCAG 2.1](https://www.w3.org/WAI/WCAG21/quickref/) to make sure the site is accessible to visually, audio impaired with semantic tags, labels and structure of the DOM.

1. Dashboard → General shows overview

2. See total invested, current worth, and profit/loss- Implement [i18next](https://react.i18next.com/) for  internationalization. (Supporting various languages for non-English speakers).

3. Click individual holdings for detailed view

4. Real-time price updates via WebSocket## Back-End Insights



## 🔒 Security Best Practices**Technical Decisions**



- Never commit `.env` files to version control*Why Node.JS?*

- Use strong JWT secrets (minimum 32 characters)

- Enable HTTPS in production[Node.JS](https://nodejs.org/en/) allows for JS to be written on the  back-end, enabling rapid development and lower learning curve for developers. It is a flexible, unopinionated environment that supports many libraries for building custom solutions. Its single-threaded event loop architecture eliminates the need for thread management or the management of connections/pools. It’s also resource-efficient, using a fraction of the memory of typical event processing systems and is whyNode.js is used by some of the most high traffic sites on the web, including Twitter, Zillow and Discord. It is also well documented and has a large community backing it for support.

- Use environment-specific configurations

- Rotate API keys regularly*Why Express.JS*

- Implement rate limiting for production APIs

- Use MongoDB Atlas IP whitelisting[Express.JS](https://expressjs.com/) is a fast, unopinionated, minimalist web framework for Node.js, it is widely used and has a good community behind it. It allows for quick development of a web server supporting RESTful methods (GET, POST, PUT, PATCH, DELETE, etc...).



## 🐛 Troubleshooting*Why MongoDB?*



### Port Already in Use[MongoDB](https://www.mongodb.com/) is a widely used NoSQL database that allows for a flexible schema without always having to write schema migrations like in relational databases. It is also performant, highly scalable and supports indexing. For me, MongoDB is easy to setup and deploy, allowing for fast development. Also supports [ACID](https://database.guide/what-is-acid-in-databases/) transactions [unlike other NoSQL databases](https://www.mongodb.com/nosql-explained/nosql-vs-sql).

```bash

# Windows*Why SocketIO?*

netstat -ano | findstr :3000

taskkill /PID <PID> /F[Socket.IO](https://socket.io/) is a WebSocket library that enables realtime, bi-directional communication between web clients and servers. For the purpose of updating stock prices frequently, a websocket solution is better than constantly polling the server.



# Linux/Mac**Maintainability**

lsof -ti:3000 | xargs kill -9

```*MVC-Like Structure*



### MongoDB Connection FailedThe MVC-Like structure separates parts of the backend into manageable and maintainable sections. Views (routes), models (Mongo schemas) and controllers that are accessed via the routes.

- Check connection string format

- Verify IP whitelist in Atlas*Future Plans to Improve Maintainability*

- Ensure database user credentials are correct

- Enforce a strict linting standard for code style and practices

### SMTP Email Not Sending

- Verify Gmail App Password (not regular password)**Scalability**

- Check SMTP port and security settings

- Review console logs for OTP in development*Future Plans to Improve Scalability*



### WebSocket Connection Issues- Horizontal scaling of servers with more [Heroku Dynos](https://www.heroku.com/dynos#:~:text=The%20containers%20used%20at%20Heroku,on%20a%20user%2Dspecified%20command.&text=Dynos%20are%20the%20building%20blocks,app%2C%20from%20simple%20to%20sophisticated.) and using load balancing to distribute network requests.

- Ensure backend is running on port 3000

- Check CORS configuration- Adding redundancy and high availability with [replication](https://docs.mongodb.com/manual/replication/)

- Verify frontend API URL matches backend

- Vertical scaling not really the best idea as you can only make a machine so powerful to handle load.

## 🤝 Contributing

**Performance**

Contributions are welcome! Please follow these steps:

*Future Plans To Improve Performance*

1. Fork the repository

2. Create a feature branch (`git checkout -b feature/amazing-feature`)- Possibly caching stock data in memory on the server to avoid too many database queries.

3. Commit your changes (`git commit -m 'Add amazing feature'`)

4. Push to the branch (`git push origin feature/amazing-feature`)- Make use of more [indexes](https://docs.mongodb.com/manual/indexes/) to improve lookup times and avoid collection traversals.

5. Open a Pull Request



## 📝 License**Security**



This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.*JWT and Future Plans to Improve Security*



## 👨‍💻 Authors[JWT](https://jwt.io/) was chosen as the authentication method as they are lightweight and do not take up space on server memory, instead they are stored client side and allows the server to horizontally scale easier as opposed to sessions. Only issue is the security vulnerability against XSS attacks where a malicious client may abuse the token. This is why I enforced a short expiry time, only use server-side validation for requests and am looking into storing the token in an httpOnly cookie as opposed to in localStorage where it can be easily read by malicious javascript injections.



- **Original Project** - [JackyTea](https://github.com/JackyTea)**Testing Strategy**

- **Enhanced Version** - SE-PROJECT Team

No current testing strategy for the backend portion of this application.

## 🙏 Acknowledgments

*Future Plans To Improve Testing Strategy*

- Stock data powered by [Finnhub](https://finnhub.io/)

- Company logos from [Clearbit](https://clearbit.com/)- Implement unit, integration and e2e tests starting from small units and using those tests to build up to critical features.

- AI capabilities by Google Generative AI

- UI components inspired by modern fintech platforms## Demo GIFs



## 📞 Support**Home Page**



For issues, questions, or suggestions:![Home Page](./demo_gifs/MockStocksHomePage.gif "Home Page")

- Open an issue on GitHub

- Check the troubleshooting section above**Browsing Markets**



## 🗺️ Roadmap![Markets](./demo_gifs/MockStocksBrowsing.gif "Markets")



- [ ] Mobile app (React Native)**Buying A Stock**

- [ ] Real-time portfolio analytics

- [ ] Social trading features---

- [ ] Advanced charting tools

- [ ] Paper trading competitions## Quick start (Windows)

- [ ] Options and futures trading

- [ ] News and sentiment analysisIf you're on Windows and want a quick way to install dependencies and start both backend and frontend in separate command windows, I've added a helper batch file `start-all.bat` at the project root.

- [ ] Multi-currency support

1. Make sure you have created the required `.env` files:

---

  - `backend\.env` — copy `backend\.env.example` to `backend\.env` and fill `MONGO_CONNECTION_STRING`, `JWT_SECRET`, and optionally `GUEST_ID`.

**⚠️ Disclaimer:** This is a simulation platform for educational purposes only. Not intended for real financial advice or actual trading.  - `frontend\.env` — copy `frontend\.env.example` to `frontend\.env` and fill `REACT_APP_GUEST_EMAIL` and `REACT_APP_GUEST_PASS` (base64 encoded), and `REACT_APP_STOCKS_API` if needed.


2. Double-click `start-all.bat` or run it from cmd.exe in the repository root:

```cmd
cd "C:\path\to\mock-stocks-main"
start-all.bat
```

What `start-all.bat` does:

- Warns if `backend\.env` or `frontend\.env` are missing (you can choose to continue).
- Opens a new cmd window for the backend, runs `npm install` and then `npm run dev` (uses `nodemon` if present).
- Opens a new cmd window for the frontend, runs `npm install` and then `npm start` (CRACO dev server).

Notes:

- The batch file doesn't commit or expose secrets; keep `.env` out of version control.
- If you haven't created a guest user in MongoDB, see `backend/scripts/createGuestUser.js` and `backend/README.md` for creating a guest user and copying its ObjectId into `backend/.env`.
- I cannot run the servers from here; the batch file will run on your machine when you execute it.


![Buying](./demo_gifs/MockStocksBuying.gif "Buying")

**User Settings and Logging**

![Settings](./demo_gifs/MockStocksSettings.gif "Settings")
