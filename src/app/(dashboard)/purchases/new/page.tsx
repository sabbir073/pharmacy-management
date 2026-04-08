import PageHeader from '@/components/ui/PageHeader';
import PurchaseForm from '@/components/forms/PurchaseForm';

export default function NewPurchasePage() {
  return (
    <div>
      <PageHeader title="New Purchase Order" showBackButton />
      <PurchaseForm />
    </div>
  );
}
