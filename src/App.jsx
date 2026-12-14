import { useState, useEffect } from 'react';
import {
  HashRouter,
  Routes,
  Route,
  useNavigate,
  useParams,
  useLocation
} from 'react-router-dom';

import Login from './components/Login';
import Hero from './components/Hero';
import Category from './components/Category';
import Company from './components/Company';
import CompanyCards from './components/CompanyCards';
import Search from './components/Search';
import SelectedCard from './components/SelectedCard/SelectedCard';
import Compare from './components/Compare';
import SmartSpend from './components/SmartSpend';
import MyWallet from './components/MyWallet';

import './App.css';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function AppContent() {
  const navigate = useNavigate();

  const [category, setCategory] = useState(null);
  const [company, setCompany] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const setRoute = (route) => {
    const paths = {
      hero: '/',
      company: '/company',
      allcards: '/cards',
      search: '/search',
      compare: '/compare',
      smartspend: '/smart-spend',
      mywallet: '/wallet'
    };

    if (route === 'details') {
      return;
    }

    navigate(paths[route] || '/');
  };

  const setSelectedCardName = (name) => {
    navigate(`/card/${encodeURIComponent(name)}`);
  };

  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route
          path="/"
          element={
            <>
              <Hero
                setRoute={setRoute}
                setCategory={setCategory}
                isLoggedIn={isLoggedIn}
              />
              <Category
                setRoute={setRoute}
                setCategory={setCategory}
              />
            </>
          }
        />

        <Route
          path="/login"
          element={<Login setIsLoggedIn={setIsLoggedIn} />}
        />

        <Route
          path="/smart-spend"
          element={<SmartSpend setRoute={setRoute} />}
        />

        <Route
          path="/wallet"
          element={<MyWallet setRoute={setRoute} />}
        />

        <Route
          path="/company"
          element={
            <Company
              setRoute={setRoute}
              category={category}
              setCategory={setCategory}
              setCompany={setCompany}
            />
          }
        />

        <Route
          path="/cards"
          element={
            <CompanyCards
              setRoute={setRoute}
              category={category}
              company={company}
              setCardName={setSelectedCardName}
            />
          }
        />

        <Route
          path="/search"
          element={
            <Search
              setRoute={setRoute}
              setCardName={setSelectedCardName}
            />
          }
        />

        <Route
          path="/compare"
          element={
            <Compare
              setRoute={setRoute}
            />
          }
        />

        <Route
          path="/card/:cardName"
          element={<CardDetails setRoute={setRoute} />}
        />

        <Route
          path="*"
          element={<h2>404 - Page Not Found</h2>}
        />
      </Routes>
    </>
  );
}

function CardDetails({ setRoute }) {
  const { cardName } = useParams();

  return (
    <SelectedCard
      cardName={decodeURIComponent(cardName)}
      setRoute={setRoute}
    />
  );
}

function App() {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
}

export default App;