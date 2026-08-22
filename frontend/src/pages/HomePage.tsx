import React from 'react';
import { PredictionForm } from '../components/PredictionForm';
import type { PropertyInput, UserMode } from '../types/prediction';

interface HomePageProps {
  mode: UserMode;
  formData: PropertyInput;
  setFormData: React.Dispatch<React.SetStateAction<PropertyInput>>;
  onSubmit: (e: React.FormEvent) => void;
  isLoading: boolean;
}

export const HomePage: React.FC<HomePageProps> = (props) => {
  return (
    <div>
      <PredictionForm {...props} />
    </div>
  );
};