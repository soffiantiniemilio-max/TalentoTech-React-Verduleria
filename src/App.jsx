import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './componentes/Layout/Layout.jsx';
import Inicio from './paginas/Inicio.jsx';
import Productos from './paginas/Productos.jsx';
import NotFound from './paginas/NotFound.jsx';
import Nosotros from './paginas/Nosotros.jsx';
import Login from './paginas/Login.jsx';
import Registro from './paginas/Registro.jsx';
import Panel from './paginas/admin/Panel.jsx';
import GestionProductos from './paginas/admin/GestionProductos.jsx';
import GestionCupones from './paginas/admin/GestionCupones.jsx';
import RutaProtegida from './componentes/RutaProtegida/RutaProtegida.jsx';
import ItemDetailContainer from './componentes/ItemDetailContainer/ItemDetailContainer.jsx';
import Cart from './componentes/Cart/Cart.jsx';

function App() {
  return (
    <Routes>
      {/* Layout tiene Header + <Outlet /> + Footer. Cada ruta se pinta en el Outlet. */}
      <Route element={<Layout />}>
        <Route path="/" element={<Inicio />} />
        <Route path="/productos" element={<Productos />} />
        <Route path="/producto/:id" element={<ItemDetailContainer />} />
        <Route path="/nosotros" element={<Nosotros />} />
        <Route path="/carrito" element={<Cart />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />

        {/* Rutas protegidas: solo el admin */}
        <Route
          path="/admin"
          element={
            <RutaProtegida rolesPermitidos={['admin']}>
              <Panel />
            </RutaProtegida>
          }
        >
          {/* Rutas hijas: se pintan en el <Outlet /> del Panel */}
          <Route index element={<Navigate to="productos" replace />} />
          <Route path="productos" element={<GestionProductos />} />
          <Route path="cupones" element={<GestionCupones />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
