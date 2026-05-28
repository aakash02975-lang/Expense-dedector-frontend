import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./components/Home";
import Signup from "./pages/Signup";
import Login from "./pages/login";
import Monthly from "./pages/Monthly";
import Dashboard from "./pages/Dashboard";
import Settings from "./pages/Settings";
import Expenses from "./pages/Expenses";
import Search from "./pages/Search";
import AI from "./pages/Ai";
import Account from "./pages/Account";
import Layout from "./components/Layout";
import Categories from "./pages/Categories";
import './components/Responsive.css'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />

        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/expenses" element={<Expenses />} />
          <Route path="/monthly" element={<Monthly />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/search" element={<Search />} />
          <Route path="/ai" element={<AI />} />
          <Route path="/account" element={<Account />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;