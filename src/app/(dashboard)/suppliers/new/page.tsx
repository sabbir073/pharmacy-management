import PageHeader from '@/components/ui/PageHeader';
import SupplierForm from '@/components/forms/SupplierForm';

export default function NewSupplierPage() {
  return (
    <div>
      <PageHeader title="Add Supplier" showBackButton />
      <SupplierForm />
    </div>
  );
}
