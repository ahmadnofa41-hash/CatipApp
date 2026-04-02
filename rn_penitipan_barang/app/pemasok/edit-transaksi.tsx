import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';

export default function EditTransaksiRedirect() {
  const params = useLocalSearchParams();
  
  useEffect(() => {
    router.replace(`/pemasok/add-transaksi?transaksiId=${params.transaksiId}`);
  }, []);

  return null;
}
