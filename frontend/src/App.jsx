import React from "react";
import ScrollToTop from "./components/ScrollToTop/ScrollToTop";
import Markets from "./components/Markets/Markets";
import Navigation from './components/Navigation/Navigation';
import Home from "./components/Home/Home";
import Footer from "./components/Footer/Footer";
import StockDetails from "./components/StockDetails/StockDetails";
import NotFound from "./components/NotFound/NotFound";
import Auth from "./components/Auth/Auth";
import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute";
import PurchasedStocks from "./components/PurchasedStocks/PurchasedStocks";
import TransactionForm from "./components/TransactionForm/TransactionForm";
import PurchasedStockDetails from "./components/PurchasedStockDetails/PurchasedStockDetails";
import Dashboard from "./components/Dashboard/Dashboard";
import Rules from "./components/Rules/Rules";
import History from "./components/History/History";
import RuleChat from "./components/RuleChat/RuleChat";
import { Route, Switch } from "react-router-dom";

const App = () => {
  return (
    <div className="font-inter">
      <ScrollToTop>
        <Navigation />
        <Switch>
          <ProtectedRoute exact path='/' comp={Home} />
          { /* Guide removed */ }
          <ProtectedRoute exact path='/markets' comp={Markets} />
          <Route exact path='/auth' render={() => (<Auth />)} />
          <Route exact path='/stock/:id' render={(props) => (<StockDetails id={props.match.params.id} />)} />
          <ProtectedRoute exact path='/dashboard' comp={Dashboard} />
          <ProtectedRoute exact path='/purchased' comp={PurchasedStocks} />
          <ProtectedRoute exact path='/purchased/:id' comp={PurchasedStockDetails} />
          <ProtectedRoute exact path='/transaction/:id' comp={TransactionForm} />
          <ProtectedRoute exact path='/history' comp={History} />
          <ProtectedRoute exact path='/rules' comp={Rules} />
          <ProtectedRoute exact path='/rule-chat' comp={RuleChat} />
          <Route render={() => (<NotFound />)} />
        </Switch>
        <Footer />
      </ScrollToTop>
    </div>
  );
}

export default App;
