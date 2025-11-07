import PluginShell from './components/PluginShell';
import { AuthProvider } from './modules/auth/AuthContext';

function App() {
  return (
    <AuthProvider>
      <PluginShell />
    </AuthProvider>
  );
}

export default App;
