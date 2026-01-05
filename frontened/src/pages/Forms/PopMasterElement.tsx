import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PopMasterForm from "../../components/form/form-elements/PopMasterForm";
import PageMeta from "../../components/common/PageMeta";

export default function PopMasterElement() {
  return (
    <div>
      <PageMeta
        title="GeeCom India | Empowering Farmers and Rural India"
        description="This is React.js Form Elements Dashboard page for TailAdmin - React.js Tailwind CSS Admin Dashboard Template"
      />
      
      {/* Breadcrumb */}
      <PageBreadcrumb pageTitle="Create POP Master" />

      <div>
        <div className="space-y-6">
          {/* Importing Pop Master Form */}
          <PopMasterForm />
        </div>
      </div>
    </div>
  );
}