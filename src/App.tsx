import React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { PwaUpdatePrompt } from './components/PwaUpdatePrompt';
import { KitchenProvider } from './hooks/useKitchenStore';
import { CookingHubPage } from './pages/Cooking/CookingHubPage';
import { CookingModePage } from './pages/Cooking/CookingModePage';
import { FridgePage } from './pages/Fridge/FridgePage';
import { HomePage } from './pages/Home/HomePage';
import { ProfilePage } from './pages/Profile/ProfilePage';
import { RecipeDetailPage } from './pages/RecipeDetail/RecipeDetailPage';
import { FatLossPage } from './pages/Recipes/FatLossPage';
import { RecipesPage } from './pages/Recipes/RecipesPage';
import { SeasoningPage } from './pages/Seasoning/SeasoningPage';
import { ShoppingPage } from './pages/Shopping/ShoppingPage';
import { AirFryerChartPage } from './pages/Timer/AirFryerChartPage';

export const App: React.FC = () => {
  return (
    <KitchenProvider>
      <HashRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/recipes" element={<RecipesPage />} />
            <Route path="/recipe/:id" element={<RecipeDetailPage />} />
            <Route path="/fridge" element={<FridgePage />} />
            <Route path="/cooking" element={<CookingHubPage />} />
            <Route path="/cook/:id" element={<CookingModePage />} />
            <Route path="/airfryer-chart" element={<AirFryerChartPage />} />
            <Route path="/seasoning" element={<SeasoningPage />} />
            <Route path="/shopping" element={<ShoppingPage />} />
            <Route path="/fat-loss" element={<FatLossPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
        <PwaUpdatePrompt />
      </HashRouter>
    </KitchenProvider>
  );
};

export default App;
