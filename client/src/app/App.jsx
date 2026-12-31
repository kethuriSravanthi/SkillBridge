import { Routes, Route } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import HomePage from '../pages/HomePage.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';

// All application routes live here. The Layout route wraps every page
// so the navbar and footer stay consistent across the app.
function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
