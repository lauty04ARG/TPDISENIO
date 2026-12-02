import React, { useState } from 'react';
import { SigriProvider } from './store/sigriStore';
import LoginView from './components/LoginView';
import PublicUserView from './components/PublicUserView';
import AdminLayout from './components/AdminLayout';

function SigriApp() {
  // 'login' | 'publico' | 'admin'
  const [vista, setVista] = useState('login');

  return (
    <>
      {vista === 'login' && (
        <LoginView
          onEntrarPublico={() => setVista('publico')}
          onEntrarAdmin={() => setVista('admin')}
        />
      )}
      {vista === 'publico' && <PublicUserView onIrAdmin={() => setVista('login')} />}
      {vista === 'admin' && (
        <AdminLayout
          onVerPublico={() => setVista('publico')}
          onCerrarSesion={() => setVista('login')}
        />
      )}
    </>
  );
}

export default function App() {
  return (
    <SigriProvider>
      <SigriApp />
    </SigriProvider>
  );
}
