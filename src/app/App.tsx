import { Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { HomePage } from './HomePage';
import { NotFoundPage } from './NotFoundPage';
import { ToolRoute } from './ToolRoute';

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<HomePage />} />
        <Route path="category/:categoryId" element={<HomePage />} />
        <Route path="tools/:toolId" element={<ToolRoute />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
