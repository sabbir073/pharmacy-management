import PageHeader from '@/components/ui/PageHeader';
import CustomerForm from '@/components/forms/CustomerForm';

export default function NewCustomerPage() {
  return (
    <div>
      <PageHeader title="Add Customer" showBackButton />
      <CustomerForm />
    </div>
  );
}
