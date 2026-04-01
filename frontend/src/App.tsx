import { BrowserRouter, Routes, Route, Navigate} from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Survey from './pages/Survey';
// import type { JSX } from 'react';


function PrivateRoute({ children }: { children: JSX.Element}){
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/" />;
}

function App() {

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/survey" element={
          <PrivateRoute>
            <Survey />
          </PrivateRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default App
