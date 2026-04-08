import PageHeader from '@/components/ui/PageHeader';
import SaleForm from '@/components/forms/SaleForm';

export default function NewSalePage() {
  return (
    <div>
      <PageHeader title="New Sale" showBackButton />
      <SaleForm />
    </div>
  );
}
