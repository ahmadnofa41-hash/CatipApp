import { useMemo } from 'react';
import { useAlert } from '../contexts/AlertContext';
import { createAlertHelpers } from '../utils/alerts';

export const useAlertHelpers = () => {
  const { showAlert } = useAlert();
  
  return useMemo(() => createAlertHelpers(showAlert), [showAlert]);
};
