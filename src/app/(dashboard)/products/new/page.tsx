import PageHeader from '@/components/ui/PageHeader';
import ProductForm from '@/components/forms/ProductForm';

export default function NewProductPage() {
  return (
    <div>
      <PageHeader title="Add Product" showBackButton />
      <ProductForm />
    </div>
  );
}
