import { WorkspaceProvider } from './context/WorkspaceContext.jsx';
import NexoraLandingPage from './pages/NexoraLandingPage.jsx';

export default function App() {
  return (
    <WorkspaceProvider>
      <NexoraLandingPage />
    </WorkspaceProvider>
  );
}